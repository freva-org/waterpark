"""Tests of ``waterpark-crawler-config``."""

from __future__ import annotations

import tomllib
from pathlib import Path

import pytest

CATALOGUE = Path(__file__).resolve().parents[1]


class FakeS3:
    """Listings of a few buckets, one level per call, like the endpoint."""

    def __init__(self, keys: list[str]) -> None:
        self.keys = keys
        self.listed: list[str] = []

    def ls(self, path: str, detail: bool = True, refresh: bool = False) -> list:
        assert ".zarr" not in path, f"listed inside a store: {path}"
        self.listed.append(path)
        prefix = f"{path}/" if path else ""
        children: dict[str, str] = {}
        for key in self.keys:
            if key.startswith(prefix):
                head, _, tail = key[len(prefix) :].partition("/")
                children.setdefault(prefix + head, "directory" if tail else "file")
        return [{"name": n, "type": t} for n, t in sorted(children.items())]


STORE_KEYS = [
    # one kind, two versions: the folder is the root
    "observations/atmos/gridded/satellite/x/prod/prod-v1-wp1.zarr/zarr.json",
    "observations/atmos/gridded/satellite/x/prod/prod-v1-wp2.zarr/zarr.json",
    # two kinds in one folder, again in a second folder: one section per kind
    "regional/atmos/cordex/d/hist/run-a-wp1.zarr/zarr.json",
    "regional/atmos/cordex/d/hist/run-b-wp1.zarr/zarr.json",
    "regional/atmos/cordex/d/hist/run-b-wp2.zarr/zarr.json",
    "regional/atmos/cordex/d/ssp/run-a-wp1.zarr/zarr.json",
    "regional/atmos/cordex/d/ssp/run-b-wp1.zarr/zarr.json",
    # an old store without a version, next to a file
    "reanalysis/atmos/old/old-store.zarr/zarr.json",
    "reanalysis/atmos/old/README.md",
    # left out
    "scratch/atmos/junk-wp1.zarr/zarr.json",
]


def test_discovery_finds_every_kind(crawler_config):
    fs = FakeS3(STORE_KEYS)
    stores, others = crawler_config.discover(fs, {"scratch"})
    assert len(stores) == 8
    assert others["reanalysis/atmos/old"] is True
    assert not any(path.startswith("scratch") for path in fs.listed)
    table = crawler_config.sections(stores, others=others)
    roots = {name: s["root_path"] for name, s in table.items()}
    assert roots == {
        "prod-v1": "s3://observations/atmos/gridded/satellite/x/prod",
        "run-a-hist": "s3://regional/atmos/cordex/d/hist/run-a-wp1.zarr",
        "run-b-hist": "s3://regional/atmos/cordex/d/hist/run-b-wp2.zarr",
        "run-a-ssp": "s3://regional/atmos/cordex/d/ssp/run-a-wp1.zarr",
        "run-b-ssp": "s3://regional/atmos/cordex/d/ssp/run-b-wp1.zarr",
        "old-store": "s3://reanalysis/atmos/old/old-store.zarr",
    }
    assert table["prod-v1"]["storage_options"] == {
        "anon": True,
        "endpoint_url": "https://s3.waterpark.dkrz.de",
    }


def test_whole_file_parses_and_has_the_dialect(crawler_config):
    data = tomllib.loads(crawler_config.config(FakeS3(STORE_KEYS), set()))
    dialect = data.pop("drs_settings")["dialect"]["waterpark"]
    assert dialect["path_specs"]["version_pattern"] == r"-(?P<version>wp\d+)\.zarr$"
    assert "junk" in data  # nothing excluded
    with pytest.raises(ValueError, match="no stores"):
        crawler_config.config(FakeS3([]), set())


def test_given_buckets_are_not_listed(crawler_config):
    fs = FakeS3(STORE_KEYS)
    stores, _ = crawler_config.discover(fs, set(), ["reanalysis"])
    assert [s.path for s in stores] == ["reanalysis/atmos/old/old-store.zarr"]
    assert "" not in fs.listed
    names = crawler_config.open_buckets(CATALOGUE.parent / "landingpage/buckets.toml")
    assert "observations" in names


def test_products_fill_the_defaults_of_every_section(crawler_config):
    texts = tomllib.loads("""
        [products.run]
        title = "Run"
        [products.run.facets]
        institute = "X"
    """)
    facets = crawler_config.product_facets(texts)
    data = tomllib.loads(
        crawler_config.config(FakeS3(STORE_KEYS), {"scratch"}, facets=facets))
    with_institute = {n for n, s in data.items() if "institute" in s.get("defaults", {})}
    assert with_institute == {"run-a-hist", "run-b-hist", "run-a-ssp", "run-b-ssp"}
    assert data["run-a-hist"]["defaults"] == {
        "institute": "X", "data_type": "regional", "product": "run", "realm": "atmos"}


def test_facets_from_the_path_cannot_be_set(crawler_config):
    with pytest.raises(ValueError, match="products.a.facets: realm cannot be set"):
        crawler_config.product_facets({"products": {"a": {"facets": {"realm": "land"}}}})


def test_the_products_file_is_usable(crawler_config):
    texts = tomllib.loads((CATALOGUE / "products.toml").read_text())
    assert crawler_config.product_facets(texts)["era5"]["institute"] == "ECMWF"


def test_excluded_buckets(crawler_config, tmp_path):
    path = tmp_path / "excluded.txt"
    path.write_text("# comment\nscratch  # old\n\n  test\n")
    assert crawler_config.excluded_buckets(path) == {"scratch", "test"}
    with pytest.raises(ValueError, match="no bucket list"):
        crawler_config.excluded_buckets(tmp_path / "missing.txt")


@pytest.mark.parametrize(
    ("path", "facets"),
    [
        (
            "observations/atmos/gridded/satellite/noaa-cpc/cmorph/cmorph-cdr-v1-0-wp1.zarr",
            {"data_type": "observations", "product": "cmorph", "realm": "atmos"},
        ),
        (
            "reanalysis/land/ecmwf/era5-land/era5-land-wp0.zarr",
            {"data_type": "reanalysis", "product": "era5-land", "realm": "land"},
        ),
        (
            "regional/atmos/cordex/ceu-3/evaluation/nukleus-gerics-era5-wp1.zarr",
            {"data_type": "regional", "product": "nukleus", "realm": "atmos"},
        ),
        (
            "global/atmos/nextgems/cycle4/icon-ngc4008-wp1.zarr",
            {"data_type": "global", "product": "nextgems", "realm": "atmos"},
        ),
    ],
)
def test_path_facets(crawler_config, path, facets):
    assert crawler_config.path_facets(path) == facets
