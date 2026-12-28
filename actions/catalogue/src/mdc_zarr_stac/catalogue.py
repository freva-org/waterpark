"""Build the STAC catalogue."""

from __future__ import annotations

import re
import shutil
import tempfile
from collections import defaultdict
from collections.abc import Callable, Iterable
from pathlib import Path
from typing import Any

import pystac

from .config import PICTURES, ConfigError, Dataset, Stac
from .stores import (
    Store,
    bbox,
    by_store,
    geometry,
    inspect,
    names,
    time_range,
    union,
    values,
)

ZARR = "application/vnd+zarr"
DATACUBE = "https://stac-extensions.github.io/datacube/v2.2.0/schema.json"
SCIENTIFIC = "https://stac-extensions.github.io/scientific/v1.0.0/schema.json"
# Facets of the crawler that become properties of an item. Not `data_type`:
# STAC uses that name for something else.
FACETS = (
    *("project", "product", "institute", "model", "experiment", "ensemble", "realm"),
    *("driving_model", "rcm_name", "time_frequency", "time_aggregation", "grid_label"),
    *("level_type", "processing_level"),
)
# Filled in by the crawler when a store says nothing, so they say nothing here either.
CRAWLER_DEFAULTS = {("grid_label", "gn"), ("level_type", "2d"), ("time_aggregation", "mean")}


class EmptyCatalogue(Exception):
    """The crawl found nothing to show."""


def _facets(records: Iterable[dict[str, Any]]) -> dict[str, Any]:
    records = list(records)
    found = {}
    for facet in FACETS:
        unique = sorted({str(v) for record in records for v in values(record, facet)})
        if unique and (facet, unique[0]) not in CRAWLER_DEFAULTS:
            found[facet] = unique[0] if len(unique) == 1 else unique
    return found


def _doi(text: str) -> str:
    return re.sub(r"^(https?://(dx\.)?doi\.org/|doi:)", "", text.strip())


def example_group(groups: list[str]) -> str:
    """Return the group for the example: a small one, so that it opens quickly.

    In a pyramid that is the coarsest level of the first group.
    """

    def natural(text: str) -> list[Any]:
        return [int(part) if part.isdigit() else part for part in re.split(r"(\d+)", text)]

    return min(groups, key=natural)


def how_to_open(href: str, groups: list[str], storage_options: dict[str, Any]) -> str:
    """Return Markdown that shows how to open a store with xarray."""
    options = ""
    needs = "xarray zarr fsspec aiohttp"
    if href.startswith("s3://"):
        # Only what everybody may see: never a key from the config.
        endpoint = storage_options.get("endpoint_url") or (storage_options.get("client_kwargs") or {}).get("endpoint_url")
        shown = {"anon": True, **({"endpoint_url": endpoint} if endpoint else {})}
        options = f"\n    storage_options={shown!r},".replace("'", '"')
        needs = "xarray zarr s3fs"
    if not any(groups):
        return f"""One Zarr store.

```python
import xarray as xr

ds = xr.open_dataset(
    "{href}",
    engine="zarr",{options}
)
```

Needs `pip install -U {needs}`. Data is only downloaded when you use it."""
    listed = [group for group in groups if group]
    contents = "\n".join(f"- `{group}`" for group in listed)
    return f"""One Zarr store with {len(listed)} group{"s" if len(listed) > 1 else ""}.

```python
import xarray as xr

ds = xr.open_dataset(
    "{href}",
    engine="zarr",
    group="{example_group(listed)}",{options}
)
```

Needs `pip install -U {needs}`. Data is only downloaded when you use it.

The groups:

{contents}"""


def build_item(identifier: str, store: Store, storage_options: dict[str, Any]) -> pystac.Item | None:
    """Return the item of a store, or None if it has no time: STAC needs one."""
    records = [store.groups[group] for group in sorted(store.groups)]
    span = time_range(records)
    if span is None:
        return None
    box = bbox(records)
    item = pystac.Item(
        id=identifier,
        geometry=geometry(box),
        bbox=box,
        datetime=None,
        start_datetime=span[0],
        end_datetime=span[1],
        properties={
            "title": store.attributes.get("title", store.name),
            "description": how_to_open(store.href, sorted(store.groups), storage_options),
            **_facets(records),
        },
    )
    variables = store.variables or {
        str(v): {"type": "data", "dimensions": []} for record in records for v in values(record, "variable")
    }
    if variables:
        item.stac_extensions.append(DATACUBE)
        item.properties["variables"] = sorted(variables)
        item.properties["cube:variables"] = {name: variables[name] for name in sorted(variables)}
        dimensions = sorted({d for variable in variables.values() for d in variable["dimensions"]})
        item.properties["cube:dimensions"] = {
            "time": {"type": "temporal", "extent": [pystac.utils.datetime_to_str(time) for time in span]},
            **{name: {"type": "index", "extent": [None, None]} for name in dimensions if name != "time"},
        }
    item.add_asset("zarr", pystac.Asset(store.href, title=f"{store.name}.zarr", media_type=ZARR, roles=["data"]))
    listed = sorted(group for group in store.groups if group)
    for group in listed:
        roles = ["data", "overview"] if group == example_group(listed) else ["data"]
        item.add_asset(group, pystac.Asset(f"{store.href}/{group}", title=group, media_type=ZARR, roles=roles))
    return item


def build_collection(name: str, stac: Stac, stores: list[Store], items: list[pystac.Item]) -> pystac.Collection:
    """Return the collection of a dataset section with its items."""

    def text(key: str) -> str | None:
        """Return the text of the stac table, else what all stores agree on."""
        if stac.get(key):
            return str(stac.get(key))
        found = {store.attributes.get(key) for store in stores}
        return found.pop() if len(found) == 1 else None

    spans = [(item.common_metadata.start_datetime, item.common_metadata.end_datetime) for item in items]
    providers = [pystac.Provider(p["name"], roles=p.get("roles"), url=p.get("url"), description=p.get("description")) for p in stac.get("providers") or []]
    if not providers and (institution := text("institution")):
        providers = [pystac.Provider(institution, roles=[pystac.ProviderRole.PRODUCER])]
    title = text("title") or name
    collection = pystac.Collection(
        id=name,
        title=title,
        description=text("description") or title,
        license=text("license") or "other",
        keywords=stac.get("keywords") or ["Zarr"],
        providers=providers or None,
        extent=pystac.Extent(
            pystac.SpatialExtent([union(item.bbox for item in items)]),
            pystac.TemporalExtent([[min(span[0] for span in spans), max(span[1] for span in spans)]]),
        ),
    )
    summary: dict[str, set[str]] = defaultdict(set)
    for item in items:
        for facet in ("variables", *FACETS):
            found = item.properties.get(facet, [])
            summary[facet] |= set(found if isinstance(found, list) else [found])
    for facet, found in summary.items():
        if found:
            collection.summaries.add(facet, sorted(found))
    if doi := text("doi"):
        doi = _doi(doi)
        collection.extra_fields["sci:doi"] = doi
        collection.add_link(pystac.Link("cite-as", f"https://doi.org/{doi}", "text/html", "How to cite"))
    if citation := text("citation"):
        collection.extra_fields["sci:citation"] = citation
    if doi or citation:
        collection.stac_extensions.append(SCIENTIFIC)
    if docs := stac.get("docs"):
        collection.add_link(pystac.Link("about", docs, "text/html", "About this dataset"))
    collection.add_items(items)
    return collection


def write(
    records: Iterable[dict[str, Any]],
    datasets: dict[str, Dataset],
    out: Path,
    title: str,
    description: str,
    warn: Callable[[str], None],
    look_inside: bool = True,
) -> dict[str, int]:
    """Write the catalogue to *out* and return the number of stores of each dataset.

    *out* is replaced as a whole, and only once everything is written.
    """
    if out.exists() and any(out.iterdir()) and not (out / "catalog.json").is_file():
        raise ConfigError(f"{out} has files that are not a catalogue: choose another folder")
    stores, other = by_store(records)
    if other:
        warn(f"{other} records are not in a folder that ends in .zarr and were left out")
    by_dataset: dict[str, list[Store]] = defaultdict(list)
    for store in stores.values():
        by_dataset[str(next(iter(store.groups.values())).get("dataset") or "data")].append(store)

    catalogue = pystac.Catalog(id=re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "catalogue", title=title, description=description or "Zarr stores, ready to open in Python.")
    pictures: dict[str, tuple[str, bytes]] = {}
    counts: dict[str, int] = {}
    order = [name for name in datasets if name in by_dataset]
    for name in [*order, *sorted(set(by_dataset) - set(order))]:
        dataset = datasets.get(name) or Dataset(Stac(""))
        found = sorted((s for s in by_dataset[name] if dataset.has(s.href)), key=lambda store: store.href)
        ids = names(found)
        items, shown = [], []
        for store in found:
            if look_inside:
                try:
                    inspect(store, dataset.storage_options)
                except Exception as error:  # noqa: BLE001 (one broken store must not stop the others)
                    warn(f"{store.href}: could not read its metadata, units and titles are missing ({type(error).__name__}: {error})")
            item = build_item(ids[store.href], store, dataset.storage_options)
            if item is None:
                warn(f"{store.href}: no time range, left out. Set `time` in the defaults of [{name}]")
                continue
            items.append(item)
            shown.append(store)
        if not items:
            continue
        collection = build_collection(name, dataset.stac, shown, items)
        if picture := dataset.stac.picture():
            pictures[name] = picture
            kind = PICTURES[picture[0]]
            collection.add_link(pystac.Link("preview", f"./card{picture[0]}", kind, collection.title))
        missing = [key for key in ("title", "description", "license", "picture") if not dataset.stac.get(key) and not any(s.attributes.get(key) for s in shown)]
        if missing:
            warn(f"[{name}.stac] has no {', '.join(missing)}")
        catalogue.add_child(collection)
        counts[name] = len(items)
    for name in datasets:
        if name not in counts:
            warn(f"[{name}] no store found")
    if not counts:
        raise EmptyCatalogue("the crawl found no Zarr store that can be shown; nothing is written")

    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent, prefix=f".{out.name}-") as temporary:
        new = Path(temporary) / "new"
        catalogue.normalize_and_save(str(new), catalog_type=pystac.CatalogType.SELF_CONTAINED)
        for name, (ending, data) in pictures.items():
            (new / name / f"card{ending}").write_bytes(data)
        if out.exists():
            shutil.rmtree(out)
        new.rename(out)
    return counts
