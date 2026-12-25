from __future__ import annotations

import json

import pytest
import yaml


def snapshot(directory):
    return {p.name: p.read_bytes() for p in sorted(directory.iterdir())}


def test_writes_sorted_plain_jsonl(normalise, crawl, tmp_path):
    out = tmp_path / "out"
    written = normalise.normalise(crawl, out)
    assert [p.name for p in written] == ["obs-files.jsonl", "obs-latest.jsonl",
                                         "obs.yaml"]
    lines = (out / "obs-latest.jsonl").read_text().splitlines()
    assert len(lines) == 11
    records = [json.loads(line) for line in lines]
    assert [r["file"] for r in records] == sorted(r["file"] for r in records)
    for line, record in zip(lines, records):
        assert line == json.dumps(record, sort_keys=True, ensure_ascii=False,
                                  separators=(",", ":"))


def test_yaml_has_no_volatile_keys(normalise, crawl, tmp_path):
    out = tmp_path / "out"
    normalise.normalise(crawl, out)
    text = (out / "obs.yaml").read_text()
    doc = yaml.safe_load(text)
    assert "description" not in doc
    assert "timestamp" not in doc["metadata"]
    assert doc["metadata"]["prefix"] == "obs"
    assert str(tmp_path) not in text
    for source in ("latest", "files"):
        args = doc["sources"][source]["args"]
        assert args["urlpath"] == "{{ CATALOG_DIR }}/obs-%s.jsonl" % source
        assert args["compression"] is None


def test_idempotent(normalise, crawl, tmp_path):
    first, second, again = (tmp_path / n for n in ("a", "b", "c"))
    normalise.normalise(crawl, first)
    normalise.normalise(crawl, second)
    assert snapshot(first) == snapshot(second)
    # and on its own output, in place
    before = snapshot(first)
    normalise.normalise(first / "obs.yaml", first)
    assert snapshot(first) == before
    normalise.normalise(first / "obs.yaml", again)
    assert snapshot(again) == before


def test_moved_crawl_output_is_found_beside_the_yaml(normalise, crawl, tmp_path):
    moved = tmp_path / "moved"
    crawl.parent.rename(moved)
    normalise.normalise(moved / "obs.yml", tmp_path / "out")
    assert (tmp_path / "out" / "obs-files.jsonl").is_file()


@pytest.mark.parametrize("where", ["metadata", "latest"])
@pytest.mark.parametrize("key", ["key", "secret", "aws_secret_access_key",
                                 "token", "password"])
def test_refuses_credentials(normalise, crawl, tmp_path, key, where):
    doc = yaml.safe_load(crawl.read_text())
    target = (doc["metadata"] if where == "metadata"
              else doc["sources"]["latest"]["args"])
    target["storage_options"] = {"endpoint_url": "https://s3.dkrz.cloud",
                                 key: "not-a-real-value"}
    crawl.write_text(yaml.safe_dump(doc))
    out = tmp_path / "out"
    with pytest.raises(normalise.Refused, match=key):
        normalise.normalise(crawl, out)
    assert not out.exists()


def test_refuses_nested_credentials(normalise, crawl):
    doc = yaml.safe_load(crawl.read_text())
    doc["metadata"]["storage_options"] = {"client_kwargs": {"aws_access_key_id": "x"}}
    crawl.write_text(yaml.safe_dump(doc))
    with pytest.raises(normalise.Refused):
        normalise.normalise(crawl, crawl.parent / "out")


def test_cli(normalise, crawl, tmp_path, capsys):
    assert normalise.main([str(crawl), "--out", str(tmp_path / "o"),
                           "--name", "cmorph"]) == 0
    assert (tmp_path / "o" / "cmorph.yaml").is_file()


def test_intake_reads_the_result(normalise, crawl, tmp_path):
    intake = pytest.importorskip("intake")
    normalise.normalise(crawl, tmp_path / "out")
    catalogue = intake.open_catalog(str(tmp_path / "out" / "obs.yaml"))
    assert len(catalogue.latest.read()) == 11


def test_crawler_reads_the_result_gzipped(normalise, crawl, tmp_path):
    pytest.importorskip("metadata_crawler")
    import asyncio
    import gzip
    import shutil

    from metadata_crawler.api.metadata_stores import CatalogueReader

    out = tmp_path / "out"
    normalise.normalise(crawl, out)
    for index in ("latest", "files"):
        with (out / f"obs-{index}.jsonl").open("rb") as src, \
                gzip.open(out / f"obs-{index}.json.gz", "wb") as dst:
            shutil.copyfileobj(src, dst)
    reader = CatalogueReader(str(out / "obs.yaml"))
    assert reader.store.get_path("latest").endswith(str(out / "obs-latest.json.gz"))

    async def count():
        found = 0
        async for batch in reader.store.read("latest"):
            found += len(batch)
        return found

    assert asyncio.run(count()) == 11
