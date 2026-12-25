from __future__ import annotations

import json
from pathlib import Path

FIXTURES = Path(__file__).resolve().parent / "fixtures"
CMORPH = ("s3://example-bucket/observations/atmos/gridded/satellite/noaa-cpc/"
          "cmorph/cmorph-cdr-v1-0-wp1.zarr/")


def found(search_index):
    return search_index.stores([FIXTURES / "crawler-records.jsonl"])


def test_entries(search_index):
    index = search_index.build(found(search_index), {"example-bucket": "Example"})
    entries = {e["id"]: e for e in index["entries"]}
    datasets = [e for e in index["entries"] if e["kind"] == "dataset"]
    assert len(datasets) == 4
    cmorph = entries[CMORPH]
    assert cmorph == {
        "id": CMORPH, "kind": "dataset", "name": "cmorph-cdr-v1-0-wp1.zarr",
        "path": CMORPH, "ancestors": [
            {"id": "s3://example-bucket/", "name": "Example"},
            {"id": "s3://example-bucket/observations/", "name": "observations"},
            {"id": "s3://example-bucket/observations/atmos/", "name": "atmos"},
            {"id": "s3://example-bucket/observations/atmos/gridded/",
             "name": "gridded"},
            {"id": "s3://example-bucket/observations/atmos/gridded/satellite/",
             "name": "satellite"},
            {"id": "s3://example-bucket/observations/atmos/gridded/satellite/"
                   "noaa-cpc/", "name": "noaa-cpc"},
            {"id": "s3://example-bucket/observations/atmos/gridded/satellite/"
                   "noaa-cpc/cmorph/", "name": "cmorph"},
        ]}
    assert entries["s3://example-bucket/observations/"]["kind"] == "directory"
    # every ancestor is an entry of its own, except the bucket
    for entry in index["entries"]:
        for ancestor in entry["ancestors"][1:]:
            assert ancestor["id"] in entries
    assert index["complete"] is True
    assert "generatedAt" not in index


def test_only_listed_buckets(search_index):
    assert search_index.build(found(search_index), {"other": "Other"})["entries"] == []
    index = search_index.build(found(search_index),
                               {"example-bucket": "Example", "other": "Other"})
    assert index["complete"] is False


def test_https_uris(search_index):
    assert search_index.store_of(
        "https://s3.waterpark.dkrz.de/icdc/healpix/CERES/PT1H/level_5.zarr") == (
        "icdc", ["healpix", "CERES", "PT1H", "level_5.zarr"])
    assert search_index.store_of("s3://bucket/no/store/here") is None


def test_cli_is_deterministic_and_parses(search_index, normalise, crawl, tmp_path):
    normalise.normalise(crawl, tmp_path / "intake")
    buckets = tmp_path / "buckets.toml"
    buckets.write_text('[[bucket]]\nname = "example-bucket"\ntitle = "Example"\n'
                       '[[bucket]]\nname = "later"\ntitle = "Later"\nlocked = "soon"\n')
    outs = []
    for name in ("a.json", "b.json"):
        out = tmp_path / name
        assert search_index.main([str(tmp_path / "intake" / "obs.yaml"),
                                  "--buckets", str(buckets), "--out", str(out)]) == 0
        outs.append(out.read_bytes())
    assert outs[0] == outs[1]
    index = json.loads(outs[0])
    assert index["schemaVersion"] == 1 and index["complete"] is True
    assert len(index["entries"]) == 4 + 14   # stores and the folders above them
