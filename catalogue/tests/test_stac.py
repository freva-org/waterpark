from __future__ import annotations

import json
from pathlib import Path

import pytest

FIXTURES = Path(__file__).resolve().parent / "fixtures"
CMORPH = "observations/atmos/gridded/satellite/noaa-cpc/cmorph"


def fixture_records():
    return [json.loads(line) for line in
            (FIXTURES / "crawler-records.jsonl").read_text().splitlines()]


def with_second_version(records):
    """A made-up wp2 of CMORPH, one group only, ending a year later."""
    extra = []
    for record in records:
        if "cmorph-cdr-v1-0-wp1.zarr/day/mean/level_00" in record["uri"]:
            copy = json.loads(json.dumps(record).replace("-wp1", "-wp2"))
            copy["version"] = "wp2"
            copy["time"] = [copy["time"][0], "2026-12-31T00:00:00"]
            extra.append(copy)
    return records + extra


@pytest.fixture
def built(stac, tmp_path):
    out = tmp_path / "stac"
    stac.write(stac.build(with_second_version(fixture_records()), "Waterpark", "test"),
               out)
    return out


def load(path):
    return json.loads(path.read_text())


def test_layout(built):
    files = sorted(str(p.relative_to(built)) for p in built.rglob("*.json"))
    assert files == sorted([
        "catalog.json",
        f"{CMORPH}/collection.json",
        f"{CMORPH}/cmorph-cdr-v1-0-wp1/cmorph-cdr-v1-0-wp1.json",
        f"{CMORPH}/cmorph-cdr-v1-0-wp2/cmorph-cdr-v1-0-wp2.json",
        "observations/atmos/gridded/satellite/nasa-gsfc/gpm-imerg/collection.json",
        "observations/atmos/gridded/satellite/nasa-gsfc/gpm-imerg/"
        "gpm-imerg-final-v07b-wp1/gpm-imerg-final-v07b-wp1.json",
        "observations/atmos/gridded/satellite/nasa-larc/ceres/collection.json",
        "observations/atmos/gridded/satellite/nasa-larc/ceres/"
        "ceres-syn1deg-ed4b-wp1/ceres-syn1deg-ed4b-wp1.json",
        "reanalysis/atmos/dwd/icon-dream/collection.json",
        "reanalysis/atmos/dwd/icon-dream/"
        "icon-dream-global-v1-wp1/icon-dream-global-v1-wp1.json",
    ])


def test_item(built):
    item = load(built / CMORPH / "cmorph-cdr-v1-0-wp1/cmorph-cdr-v1-0-wp1.json")
    assert item["stac_version"] == "1.1.0"
    assert item["collection"] == "observations-atmos-gridded-satellite-noaa-cpc-cmorph"
    root = ("s3://example-bucket/observations/atmos/gridded/satellite/"
            "noaa-cpc/cmorph/cmorph-cdr-v1-0-wp1.zarr")
    assets = item["assets"]
    assert list(assets)[0] == "zarr"
    assert assets["zarr"]["href"] == root
    assert assets["zarr"]["alternate"]["https"]["href"] == (
        "https://s3.dkrz.cloud/example-bucket/observations/atmos/gridded/"
        "satellite/noaa-cpc/cmorph/cmorph-cdr-v1-0-wp1.zarr")
    groups = {k: v for k, v in assets.items() if k != "zarr"}
    assert sorted(a["title"] for a in groups.values()) == [
        "30min/mean/level_00", "30min/mean/level_01",
        "day/mean/level_00", "day/mean/level_01"]
    for asset in groups.values():
        assert asset["href"] == f"{root}/{asset['title']}"
        assert asset["type"] == "application/vnd+zarr"
        assert asset["roles"] == ["data"]
    props = item["properties"]
    assert props["datetime"] is None
    assert props["start_datetime"] == "1998-01-01T00:00:00Z"
    assert props["end_datetime"] == "2025-12-31T23:30:00Z"
    assert props["variables"] == ["pr"]
    assert props["time_frequency"] == ["30min", "day"]
    assert props["healpix_levels"] == [0, 1]
    assert props["version"] == "wp1"
    assert props["institute"] == "NOAA-CPC"
    assert item["bbox"] == [0.0, -60.0, 180.0, 60.0] or item["bbox"] == [
        -180.0, -60.0, 180.0, 60.0]
    assert item["geometry"]["type"] == "Polygon"


def test_versions(built):
    old = load(built / CMORPH / "cmorph-cdr-v1-0-wp1/cmorph-cdr-v1-0-wp1.json")
    new = load(built / CMORPH / "cmorph-cdr-v1-0-wp2/cmorph-cdr-v1-0-wp2.json")
    rels = {link["rel"]: link["href"] for link in old["links"]}
    assert rels["latest-version"] == "../cmorph-cdr-v1-0-wp2/cmorph-cdr-v1-0-wp2.json"
    assert rels["successor-version"] == rels["latest-version"]
    assert old["properties"]["deprecated"] is True
    assert "deprecated" not in new["properties"]
    rels = {link["rel"]: link["href"] for link in new["links"]}
    assert rels["predecessor-version"] == (
        "../cmorph-cdr-v1-0-wp1/cmorph-cdr-v1-0-wp1.json")
    assert "latest-version" not in rels


def test_collection_extent_is_the_union(built):
    collection = load(built / CMORPH / "collection.json")
    assert collection["extent"]["temporal"]["interval"] == [
        ["1998-01-01T00:00:00Z", "2026-12-31T00:00:00Z"]]
    assert collection["summaries"]["version"] == ["wp1", "wp2"]
    assert collection["license"] == "other"


def test_bbox(stac):
    assert stac.stac_bbox([0, 360, -60, 60]) == [-180.0, -60.0, 180.0, 60.0]
    assert stac.stac_bbox([10, 40, -5, 5]) == [10.0, -5.0, 40.0, 5.0]
    assert stac.stac_bbox([170, 190, 0, 1]) == [170.0, 0.0, -170.0, 1.0]
    assert stac.stac_bbox([350, 370, 0, 1]) == [-10.0, 0.0, 10.0, 1.0]
    assert stac.geometry([170.0, 0.0, -170.0, 1.0])["type"] == "MultiPolygon"


def test_links_are_relative(built):
    for path in built.rglob("*.json"):
        for link in load(path)["links"]:
            assert "://" not in link["href"], (path, link)
            assert (path.parent / link["href"]).resolve().is_file(), (path, link)


def test_deterministic(stac, built, tmp_path):
    again = tmp_path / "again"
    records = with_second_version(fixture_records())
    stac.write(stac.build(list(reversed(records)), "Waterpark", "test"), again)
    first = {p.relative_to(built): p.read_bytes() for p in built.rglob("*.json")}
    second = {p.relative_to(again): p.read_bytes() for p in again.rglob("*.json")}
    assert first == second


def test_removes_what_went_away(stac, built):
    records = [r for r in fixture_records() if "imerg" not in r["uri"]]
    written, removed = stac.write(stac.build(records, "Waterpark", "test"), built)
    assert removed == 3      # wp2 item, imerg item and its collection
    assert not (built / "observations/atmos/gridded/satellite/nasa-gsfc").exists()


def test_refuses_a_foreign_directory(stac, tmp_path):
    (tmp_path / "keep.txt").write_text("not ours")
    with pytest.raises(stac.Unusable):
        stac.write({"catalog.json": {}}, tmp_path)


def test_reads_normalised_catalogues(stac, normalise, crawl, tmp_path):
    normalise.normalise(crawl, tmp_path / "intake")
    assert stac.main([str(tmp_path / "intake" / "obs.yaml"),
                      "--out", str(tmp_path / "stac")]) == 0
    assert (tmp_path / "stac" / "catalog.json").is_file()


def test_pystac_validates(built):
    pystac = pytest.importorskip("pystac")
    pytest.importorskip("jsonschema")
    catalog = pystac.Catalog.from_file(str(built / "catalog.json"))
    assert len(list(catalog.get_items(recursive=True))) == 5
    try:
        catalog.validate_all()
    except pystac.errors.STACValidationError:
        raise
    except Exception as exc:    # the schemas come from the network
        pytest.skip(f"schemas not reachable: {exc}")
