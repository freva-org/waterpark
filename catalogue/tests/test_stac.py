from __future__ import annotations

import json
from pathlib import Path

import pytest

FIXTURES = Path(__file__).resolve().parent / "fixtures"
REPO = Path(__file__).resolve().parents[2]
CMORPH = "observations/cmorph"
FOLDER = "observations/atmos/gridded/satellite/noaa-cpc/cmorph"
RUN = "regional/atmos/cordex/ceu-3"


def fixture_records():
    """The fixture as the crawl sees it now: the bucket is the kind of data."""
    text = (FIXTURES / "crawler-records.jsonl").read_text()
    records = [json.loads(line) for line in
               text.replace("example-bucket/", "").splitlines()]
    for record in records:
        record["product"] = [record["uri"].split(".zarr")[0].split("/")[-2]]
    return records


def run_records():
    """Two experiments of a regional run with the same store name, and fixed fields."""
    out = []
    for experiment in ("historical", "ssp370-gwl2k"):
        for group, time in (("day/mean", ["1981-01-01T00:00:00", "2010-12-31T00:00:00"]),
                            ("fx/point", ["0001-01-01T00:00:00", "9999-12-31T23:59:00"])):
            path = f"{RUN}/{experiment}/nukleus-x-miroc6-wp1.zarr/{group}/level_05"
            out.append({
                "uri": f"s3://{path}", "file": f"https://s3.waterpark.dkrz.de/{path}",
                "product": ["nukleus"], "institute": ["X"], "model": ["X-RCM"],
                "driving_model": ["MIROC-MIROC6"], "realm": ["atmos"],
                "experiment": [experiment.replace("gwl", "GWL")],
                "variable": ["tas", "lat_vertices"], "time": time,
                "bbox": [1.6, 18.3, 44.8, 56.3]})
    return out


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
        "observations/catalog.json",
        f"{CMORPH}/collection.json",
        f"{CMORPH}/cmorph-cdr-v1-0-wp1/cmorph-cdr-v1-0-wp1.json",
        f"{CMORPH}/cmorph-cdr-v1-0-wp2/cmorph-cdr-v1-0-wp2.json",
        "observations/gpm-imerg/collection.json",
        "observations/gpm-imerg/"
        "gpm-imerg-final-v07b-wp1/gpm-imerg-final-v07b-wp1.json",
        "observations/ceres/collection.json",
        "observations/ceres/ceres-syn1deg-ed4b-wp1/ceres-syn1deg-ed4b-wp1.json",
        "reanalysis/catalog.json",
        "reanalysis/icon-dream/collection.json",
        "reanalysis/icon-dream/"
        "icon-dream-global-v1-wp1/icon-dream-global-v1-wp1.json",
    ])


def test_buckets_have_the_titles_and_order_of_the_site(stac):
    buckets = [{"name": "reanalysis", "title": "Reanalysis", "label": "Models"},
               {"name": "global", "title": "Global", "label": "Nothing there yet"}]
    documents = stac.build(fixture_records(), "Waterpark", "test", buckets)
    children = [link["title"] for link in documents["catalog.json"]["links"]
                if link["rel"] == "child"]
    assert children == ["Reanalysis", "observations"]
    assert documents["reanalysis/catalog.json"]["description"] == "Models"


def test_a_run_is_one_item_per_experiment(stac):
    texts = {"products": {"nukleus": {"title": "NUKLEUS", "docs": "https://example.org"}},
             "labels": {"experiment": {"ssp370-gwl2k": "SSP3-7.0 at 2 K warming"},
                        "driving_model": {"miroc-miroc6": "MIROC6"}}}
    documents = stac.build(run_records(), "Waterpark", "test", None, texts)
    collection = documents["regional/nukleus/collection.json"]
    assert collection["id"] == "regional-nukleus"
    assert collection["title"] == "NUKLEUS"
    assert [link["title"] for link in collection["links"] if link["rel"] == "item"] == [
        "X-RCM driven by MIROC6, SSP3-7.0 at 2 K warming",
        "X-RCM driven by MIROC6, historical"]
    item = documents["regional/nukleus/nukleus-x-miroc6-historical-wp1/"
                     "nukleus-x-miroc6-historical-wp1.json"]
    # no link between two experiments as if they were versions of each other
    assert not [link for link in item["links"] if "version" in link["rel"]]
    # fixed fields have no time, and coordinates are not variables
    assert collection["extent"]["temporal"]["interval"] == [
        ["1981-01-01T00:00:00Z", "2010-12-31T00:00:00Z"]]
    assert item["properties"]["variables"] == ["tas"]
    assert "start_datetime" not in item["assets"]["fx-point-level-05"]


def without_time(record, name):
    copy = json.loads(json.dumps(record).replace("ceres-syn1deg-ed4b", name))
    copy["time"] = None
    return copy


def test_a_broken_store_does_not_stop_the_others(stac, tmp_path, capsys):
    ceres = next(r for r in fixture_records() if "ceres" in r["uri"])
    records = fixture_records() + run_records() + [without_time(ceres, "broken-v1")]
    path = tmp_path / "records.jsonl"
    path.write_text("".join(json.dumps(r) + "\n" for r in records))
    assert stac.main(["--records", str(path), "--out", str(tmp_path / "out")]) == 0
    assert "broken-v1-wp1.zarr: no time range" in capsys.readouterr().err
    assert not list((tmp_path / "out").rglob("broken*"))
    assert (tmp_path / "out" / CMORPH / "collection.json").is_file()


def test_many_broken_stores_write_nothing(stac, tmp_path):
    ceres = next(r for r in fixture_records() if "ceres" in r["uri"])
    records = fixture_records() + [without_time(ceres, f"broken-v{n}") for n in range(3)]
    with pytest.raises(stac.Unusable, match="3 of 7 stores"):
        stac.build(records, "Waterpark", "test")


def test_missing_facets_are_reported(stac):
    records = fixture_records()
    for record in records:
        if "ceres" in record["uri"]:
            record["institute"] = None
    problems = []
    stac.build(records, "Waterpark", "test", problems=problems)
    assert problems == [
        "observations/atmos/gridded/satellite/nasa-larc/ceres/"
        "ceres-syn1deg-ed4b-wp1.zarr: no institute"]


def test_previews_are_linked_where_there_is_a_picture(stac, tmp_path):
    for name in ("observations", "observations-ceres", "unused"):
        (tmp_path / f"{name}.webp").touch()
    records = tmp_path / "records.jsonl"
    records.write_text("".join(json.dumps(r) + "\n" for r in fixture_records()))
    assert stac.main(["--records", str(records), "--out", str(tmp_path / "out"),
                      "--previews", str(tmp_path)]) == 0

    def previews(path):
        document = json.loads((tmp_path / "out" / path).read_text())
        return [link["href"] for link in document["links"] if link["rel"] == "preview"]

    base = "https://waterpark.dkrz.de/assets/previews"
    assert previews("observations/catalog.json") == [f"{base}/observations.webp"]
    assert previews("observations/ceres/collection.json") == [
        f"{base}/observations-ceres.webp"]
    assert previews("observations/cmorph/collection.json") == []


RECIPE = """
[recipe]
title = "Long title"
[source]
description = "Source v1"
[licence]
spdx = "CC0-1.0"
[display]
title = "CERES"
summary = "Radiation."
docs = "https://example.org"
[[store]]
kind = "observations"
product = "ceres"
name = "ceres-syn1deg-ed4b"
"""


def write_recipe(folder, name, text, card=b"picture"):
    (folder / name).mkdir(parents=True)
    (folder / name / "recipe.toml").write_text(text)
    if card:
        (folder / name / "card.webp").write_bytes(card)


def test_texts_and_pictures_come_from_the_recipes(stac, tmp_path, capsys):
    recipes, out = tmp_path / "recipes", tmp_path / "out"
    write_recipe(recipes, "ceres", RECIPE)
    write_recipe(recipes, "ceres-again", RECIPE.replace("Radiation", "Other"))
    write_recipe(recipes, "broken", "[display")
    write_recipe(recipes, "incomplete", "[display]\ntitle = 'x'")
    records = tmp_path / "records.jsonl"
    records.write_text("".join(json.dumps(r) + "\n" for r in fixture_records()))
    products = tmp_path / "products.toml"
    products.write_text("[products.ceres]\ntitle = 'Old'\n[products.cmorph]\ntitle = 'Kept'")
    run = ["--records", str(records), "--out", str(out), "--products", str(products)]
    assert stac.main([*run, "--recipes", str(recipes)]) == 0
    said = capsys.readouterr().err
    assert "recipe broken not used" in said and "recipe incomplete not used" in said
    assert "ceres-again: observations-ceres already has the texts of ceres" in said
    ceres = json.loads((out / "observations/ceres/collection.json").read_text())
    assert (ceres["title"], ceres["description"], ceres["license"]) == (
        "CERES", "Radiation.", "CC0-1.0")
    links = {link["rel"]: link["href"] for link in ceres["links"]}
    assert links["about"] == "https://example.org"
    assert links["preview"] == "./card.webp"
    assert (out / "observations/ceres/card.webp").read_bytes() == b"picture"
    assert json.loads((out / f"{CMORPH}/collection.json").read_text())["title"] == "Kept"
    # without the recipe the picture goes away again
    assert stac.main(run) == 0
    assert not list(out.rglob("card.webp"))


def test_a_recipe_without_display_uses_its_own_title(stac, tmp_path):
    text = RECIPE[:RECIPE.index("[display]")] + RECIPE[RECIPE.index("[[store]]"):]
    write_recipe(tmp_path, "ceres", text)
    write_recipe(tmp_path, "no-card", text.replace('"ceres"', '"other"'), card=None)
    products = stac.recipe_products(tmp_path, [])
    assert list(products) == ["observations-ceres"]
    assert products["observations-ceres"]["title"] == "Long title"
    assert products["observations-ceres"]["description"] == "Source v1"


@pytest.mark.parametrize(("store", "product"), [
    ({"kind": "regional", "project": "cordex", "name": "nukleus-gerics-era5"}, "nukleus"),
    ({"kind": "global", "project": "nextgems", "name": "icon-x"}, "nextgems"),
    ({"kind": "reanalysis", "product": "era5", "name": "era5-x"}, "era5")])
def test_product_of_a_recipe(stac, store, product):
    assert stac.product_of(store) == product


def test_items_say_how_to_open_them(stac):
    documents = stac.build(run_records(), "Waterpark", "test")
    text = documents["regional/nukleus/nukleus-x-miroc6-historical-wp1/"
                     "nukleus-x-miroc6-historical-wp1.json"]["properties"]["description"]
    url = f"https://s3.waterpark.dkrz.de/{RUN}/historical/nukleus-x-miroc6-wp1.zarr"
    assert f'store = "{url}"' in text
    assert 'xr.open_dataset(store, engine="zarr", group="day/mean/level_05")' in text
    assert "xr.open_datatree(store" in text
    assert "- `fx/point/level_NN`, NN from 05 to 05" in text
    assert text.startswith("One Zarr store with 2 groups, HEALPix levels 5 to 5, "
                           "for day/mean, fx/point.\n")


def test_the_example_is_a_small_group(stac):
    groups = ["1hr/point/level_06", "mon/max/level_06", "mon/mean/level_11",
              "mon/mean/level_05", "fx/point/level_06"]
    assert stac.example_group(groups) == "mon/mean/level_05"
    assert 'xr.open_dataset("https://x/y.zarr", engine="zarr")' in stac.how_to_open(
        "https://x/y.zarr", [""])


def test_products_file():
    import tomllib

    texts = tomllib.loads((REPO / "catalogue/products.toml").read_text())
    assert set(texts) == {"products", "labels"}
    for name, product in texts["products"].items():
        assert set(product) <= {"title", "description", "docs", "license", "facets"}, name
        assert product["title"] and product["description"], name
        assert product.get("docs", "https://").startswith("https://"), name
    for facet, labels in texts["labels"].items():
        assert all(key == key.lower() for key in labels), facet


def test_item(built):
    item = load(built / CMORPH / "cmorph-cdr-v1-0-wp1/cmorph-cdr-v1-0-wp1.json")
    assert item["stac_version"] == "1.1.0"
    assert item["collection"] == "observations-cmorph"
    root = f"s3://{FOLDER}/cmorph-cdr-v1-0-wp1.zarr"
    assets = item["assets"]
    assert list(assets)[0] == "zarr"
    assert assets["zarr"]["href"] == root
    assert assets["zarr"]["alternate"]["https"]["href"] == (
        f"https://s3.dkrz.cloud/{FOLDER}/cmorph-cdr-v1-0-wp1.zarr")
    groups = {k: v for k, v in assets.items() if k != "zarr"}
    assert sorted(a["title"] for a in groups.values()) == [
        "30min/mean/level_00", "30min/mean/level_01",
        "day/mean/level_00", "day/mean/level_01"]
    for asset in groups.values():
        assert asset["href"] == f"{root}/{asset['title']}"
        assert asset["type"] == "application/vnd+zarr"
        assert asset["roles"][0] == "data"
    # the one the site opens on the globe, and the instructions use
    assert [a["title"] for a in groups.values() if "overview" in a["roles"]] == ["day/mean/level_01"]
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
            if link["rel"] == "about":
                continue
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
    assert not (built / "observations/gpm-imerg").exists()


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
