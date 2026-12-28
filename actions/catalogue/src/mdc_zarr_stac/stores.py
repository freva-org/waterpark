"""What a crawl found, by Zarr store, and what the stores say about themselves."""

from __future__ import annotations

import re
from collections import defaultdict
from collections.abc import Iterable
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any

# Attributes of a store that fill gaps of the ``stac`` table.
ATTRIBUTES = {
    "title": ("title",),
    "description": ("summary", "description", "comment"),
    "license": ("license", "licence"),
    "citation": ("citation",),
    "doi": ("doi", "source_doi"),
    "institution": ("institution", "institute"),
}
BOUNDS = re.compile(r"_(bnds|bounds|vertices)$")


@dataclass
class Store:
    """A Zarr store and the records of its groups."""

    href: str
    groups: dict[str, dict[str, Any]] = field(default_factory=dict)
    attributes: dict[str, str] = field(default_factory=dict)
    variables: dict[str, dict[str, Any]] = field(default_factory=dict)

    @property
    def name(self) -> str:
        """Return the name of the store without ``.zarr``."""
        return self.href.rsplit("/", 1)[1][: -len(".zarr")]


def split(address: str) -> tuple[str, str] | None:
    """Return the address of the store and the group in it; None if it is no store.

    A store is the first folder that ends in ``.zarr``.
    """
    match = re.match(r"(.+?/[^/]+?\.zarr)(?:/(.*))?$", address.rstrip("/"))
    return (match[1], match[2] or "") if match else None


def by_store(records: Iterable[dict[str, Any]]) -> tuple[dict[str, Store], int]:
    """Return the stores by address, and how many records are not in one."""
    stores: dict[str, Store] = {}
    other = 0
    for record in records:
        # `file` is what a browser can open (https://), if the storage has that.
        place = str(record.get("file") or "")
        found = split(place if place.startswith("http") else str(record.get("uri") or place))
        if found is None:
            other += 1
            continue
        href, group = found
        stores.setdefault(href, Store(href)).groups[group] = record
    return stores, other


def values(record: dict[str, Any], key: str) -> list[Any]:
    """Return the values of a facet as a list."""
    value = record.get(key)
    if value is None or value == "":
        return []
    return list(value) if isinstance(value, (list, tuple)) else [value]


def _time(value: Any) -> datetime | None:
    if isinstance(value, str):
        try:
            value = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
        except ValueError:
            return None
    if not isinstance(value, datetime):
        return None
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def time_range(records: Iterable[dict[str, Any]]) -> tuple[datetime, datetime] | None:
    """Return the first and last time. Fixed fields have none (year 1 to 9999)."""
    times: list[datetime] = []
    for record in records:
        span = [time for time in map(_time, values(record, "time")) if time]
        if span and not (min(span).year <= 1 and max(span).year >= 9999):
            times += span
    return (min(times), max(times)) if times else None


def bbox(records: Iterable[dict[str, Any]]) -> list[float]:
    """Return west, south, east, north; the whole globe if nothing is known.

    The crawler has them as west, east, south, north, with longitudes up to 360.
    """
    boxes = []
    for record in records:
        try:
            lon0, lon1, lat0, lat1 = map(float, values(record, "bbox"))
        except (TypeError, ValueError):
            continue
        if lon1 - lon0 >= 360:
            lon0, lon1 = -180.0, 180.0
        else:
            lon0, lon1 = (lon - 360 if lon > 180 else lon for lon in (lon0, lon1))
        boxes.append((lon0, max(-90.0, min(lat0, lat1)), lon1, min(90.0, max(lat0, lat1))))
    return union(boxes)


def union(boxes: Iterable[Iterable[float]]) -> list[float]:
    """Return the box around boxes. One that crosses 180 degrees has west > east."""
    west, south, east, north = zip(*boxes, strict=True) if (boxes := list(boxes)) else ((-180.0,), (-90.0,), (180.0,), (90.0,))
    if len(set(zip(west, east, strict=True))) > 1 and any(w > e for w, e in zip(west, east, strict=True)):
        west, east = (-180.0,), (180.0,)
    return [min(west), min(south), max(east), max(north)]


def geometry(box: list[float]) -> dict[str, Any]:
    """Return the GeoJSON geometry of a box."""
    west, south, east, north = box

    def ring(w: float, e: float) -> list[list[list[float]]]:
        return [[[w, south], [e, south], [e, north], [w, north], [w, south]]]

    if west > east:
        return {"type": "MultiPolygon", "coordinates": [ring(west, 180.0), ring(-180.0, east)]}
    return {"type": "Polygon", "coordinates": ring(west, east)}


def inspect(store: Store, storage_options: dict[str, Any]) -> None:
    """Read titles, units and dimensions from the metadata of a store. Raises what zarr raises."""
    import zarr

    options = storage_options if not store.href.startswith("http") else None
    root = zarr.open_group(store.href, mode="r", storage_options=options or None)
    wanted = sorted(group for group in store.groups if group)
    groups = [root[group] for group in wanted] if wanted else [root]
    attributes = [dict(root.attrs)] + [dict(group.attrs) for group in groups]
    for name, keys in ATTRIBUTES.items():
        texts = (attrs.get(key) for attrs in attributes for key in keys)
        if text := next((t.strip() for t in texts if isinstance(t, str) and t.strip()), None):
            store.attributes[name] = text
    data = {str(v) for record in store.groups.values() for v in values(record, "variable")}
    for group in groups:
        for name, array in group.arrays():
            if name in store.variables or BOUNDS.search(name) or (data and name not in data):
                continue
            attrs = dict(array.attrs)
            dimensions = getattr(array.metadata, "dimension_names", None) or attrs.get("_ARRAY_DIMENSIONS") or []
            store.variables[name] = {
                "type": "data",
                "dimensions": [str(d) for d in dimensions],
                **({"description": str(text)} if (text := attrs.get("long_name") or attrs.get("standard_name")) else {}),
                **({"unit": str(attrs["units"])} if attrs.get("units") else {}),
            }


def names(stores: Iterable[Store]) -> dict[str, str]:
    """Return an id for every store: its name, with folders before it where two are the same."""
    stores = sorted(stores, key=lambda store: store.href)
    same: dict[str, list[Store]] = defaultdict(list)
    for store in stores:
        same[store.name].append(store)
    ids = {}
    for name, group in same.items():
        folders = [store.href.split("/")[:-1] for store in group]
        for store, folder in zip(group, folders, strict=True):
            extra = [] if len(group) == 1 else [part for i, part in enumerate(folder) if len({tuple(f[i : i + 1]) for f in folders}) > 1]
            ids[store.href] = re.sub(r"[^A-Za-z0-9._-]+", "-", "-".join([*extra, name]))
    return ids
