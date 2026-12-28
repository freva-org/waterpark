"""Tests of the plugin and the command, with real Zarr stores on disk."""

from __future__ import annotations

import json
import os
import subprocess
from pathlib import Path

import numpy as np
import pandas as pd
import pystac
import pytest
import xarray as xr
from mdc_zarr_stac.catalogue import example_group, how_to_open
from mdc_zarr_stac.cli import main
from mdc_zarr_stac.config import ConfigError, load
from mdc_zarr_stac.stores import Store, bbox, names, split, time_range, union

HERE = Path(__file__).resolve().parent
PICTURE = "not looked at"


def dataset(cells: int, time: bool = True, **attrs: str) -> xr.Dataset:
    data = {"tas": (("time", "cell"), np.zeros((3, cells), "f4"), {"units": "K", "long_name": "temperature"})}
    out = xr.Dataset(data, {"time": pd.date_range("2020-01-01", periods=3)}, attrs)
    return out if time else out.isel(time=0, drop=True)


@pytest.fixture
def hub(tmp_path: Path) -> Path:
    """Two datasets: one described in the config, one only by its attributes."""
    for level, cells in ((0, 12), (1, 48)):
        dataset(cells).to_zarr(tmp_path / "data/a/one.zarr", group=f"day/mean/level_{level:02d}", mode="a")
    dataset(12, title="Second", institution="DKRZ", license="CC0-1.0").to_zarr(tmp_path / "data/b/two.zarr")
    config = tmp_path / "drs"
    config.mkdir()
    (config / "a.webp").write_text(PICTURE)
    (config / "dialect.toml").write_text((HERE.parent / "example/zarr.toml").read_text())
    (config / "datasets.toml").write_text(f"""
[first]
root_path = "{tmp_path}/data/a"
drs_format = "zarr"
[first.stac]
title = "First"
description = "The first one."
picture = "a.webp"
license = "CC-BY-4.0"
doi = "https://doi.org/10.1234/x"
providers = [{{ name = "DKRZ", url = "https://www.dkrz.de", roles = ["host"] }}]

[second]
root_path = "{tmp_path}/data/b"
drs_format = "zarr"
""")
    return tmp_path


def test_crawl_to_catalogue(hub: Path, capsys: pytest.CaptureFixture[str]) -> None:
    out = hub / "out"
    assert main([str(hub / "drs"), "--out", str(out), "--title", "My hub"]) == 0
    catalogue = pystac.Catalog.from_file(str(out / "catalog.json"))
    first, second = catalogue.get_children()
    assert (catalogue.title, first.title, second.title) == ("My hub", "First", "Second")
    assert first.license == "CC-BY-4.0"
    assert second.license == "CC0-1.0"
    assert second.providers[0].name == "DKRZ"
    assert (out / "first/card.webp").read_text() == PICTURE
    (item,) = first.get_items()
    assert set(item.assets) == {"zarr", "day/mean/level_00", "day/mean/level_01"}
    assert item.assets["day/mean/level_00"].roles == ["data", "overview"]
    assert item.properties["cube:variables"]["tas"]["unit"] == "K"
    assert item.properties["start_datetime"] == "2020-01-01T00:00:00Z"
    assert "[second.stac] has no description, picture" in capsys.readouterr().err


def test_same_crawl_same_files(hub: Path) -> None:
    def files() -> dict[str, bytes]:
        assert main([str(hub / "drs"), "--out", str(hub / "out")]) == 0
        return {str(p): p.read_bytes() for p in sorted((hub / "out").rglob("*")) if p.is_file()}

    assert files() == files()


def test_schema(hub: Path) -> None:
    assert main([str(hub / "drs"), "--out", str(hub / "out")]) == 0
    try:
        pystac.Catalog.from_file(str(hub / "out/catalog.json")).validate_all()
    except pystac.errors.STACLocalValidationError as error:
        pytest.skip(f"no schemas: {error}")
    except Exception as error:
        if "url" in str(error).lower() and not isinstance(error, pystac.errors.STACValidationError):
            pytest.skip(f"no network: {error}")
        raise


def test_failed_crawl_keeps_the_catalogue(hub: Path) -> None:
    out = hub / "out"
    assert main([str(hub / "drs"), "--out", str(out)]) == 0
    before = (out / "catalog.json").read_bytes()
    empty = hub / "empty.toml"
    (hub / "nothing").mkdir()
    empty.write_text(f'[none]\nroot_path = "{hub}/nothing"\ndrs_format = "zarr"\n')
    assert main([str(hub / "drs/dialect.toml"), str(empty), "--out", str(out)]) == 1
    assert (out / "catalog.json").read_bytes() == before


def test_other_folders_are_not_replaced(hub: Path) -> None:
    assert main([str(hub / "drs"), "--out", str(hub / "drs")]) == 1
    assert (hub / "drs/dialect.toml").is_file()


def test_store_without_time_is_left_out(hub: Path, capsys: pytest.CaptureFixture[str]) -> None:
    dataset(12, time=False).to_zarr(hub / "data/b/fixed.zarr")
    assert main([str(hub / "drs"), "--out", str(hub / "out")]) == 0
    assert "fixed.zarr: no time range, left out" in capsys.readouterr().err


def test_config_mistakes_are_all_named(tmp_path: Path) -> None:
    file = tmp_path / "x.toml"
    file.write_text('[a.stac]\ntitleX = "x"\ndocs = "no"\n[b.stac]\nproviders = [{ url = "x" }]\n')
    with pytest.raises(ConfigError) as error:
        load([str(file)])
    for text in ("'titleX'", "'docs'", "needs a 'name'"):
        assert text in str(error.value)
    with pytest.raises(ConfigError, match="no DRS config"):
        load([str(tmp_path / "*.nothing")])


def test_later_configs_win_and_pictures_stay_with_their_file(tmp_path: Path) -> None:
    (tmp_path / "sub").mkdir()
    (tmp_path / "sub/a.webp").write_text(PICTURE)
    (tmp_path / "sub/1.toml").write_text('[a.stac]\ntitle = "Old"\npicture = "a.webp"\n')
    (tmp_path / "2.toml").write_text('[a.stac]\ntitle = "New"\n')
    stac = load([str(tmp_path / "sub/1.toml"), str(tmp_path / "2.toml")])["a"].stac
    assert stac.get("title") == "New"
    assert stac.picture() == (".webp", PICTURE.encode())


def test_glob_pattern_also_applies_below_the_root(hub: Path) -> None:
    dataset(12).to_zarr(hub / "data/b/foreign.zarr")
    (hub / "drs/more.toml").write_text('[second]\nglob_pattern = "two*.zarr|three.zarr"\n')
    assert main([str(hub / "drs"), "--out", str(hub / "out")]) == 0
    second = pystac.Collection.from_file(str(hub / "out/second/collection.json"))
    assert [item.id for item in second.get_items()] == ["two"]


def test_addresses() -> None:
    assert split("https://s3.example.org/b/x.zarr/day/mean") == ("https://s3.example.org/b/x.zarr", "day/mean")
    assert split("s3://b/a/x.zarr/") == ("s3://b/a/x.zarr", "")
    assert split("s3://b/a/x.nc") is None
    stores = [Store("s3://b/hist/x.zarr"), Store("s3://b/ssp/x.zarr"), Store("s3://b/y.zarr")]
    assert sorted(names(stores).values()) == ["hist-x", "ssp-x", "y"]


def test_boxes_and_times() -> None:
    assert bbox([{"bbox": [0, 360, -90, 90]}]) == [-180.0, -90.0, 180.0, 90.0]
    assert bbox([{"bbox": [350, 370, 40, 50]}]) == [-10.0, 40.0, 10.0, 50.0]
    assert bbox([{"bbox": [170, 190, 0, 10]}]) == [170.0, 0.0, -170.0, 10.0]
    assert union([[170, 0, -170, 10], [0, 0, 10, 5]]) == [-180.0, 0, 180.0, 10]
    assert time_range([{"time": ["0001-01-01T00:00:00", "9999-12-31T00:00:00"]}]) is None


def test_snippet_never_shows_a_key() -> None:
    text = how_to_open("s3://b/x.zarr", [""], {"key": "SECRETKEY", "secret": "S", "endpoint_url": "https://s3.example.org"})
    assert "SECRETKEY" not in text
    assert '"endpoint_url": "https://s3.example.org"' in text
    assert example_group(["d/level_10", "d/level_2"]) == "d/level_2"


def test_publish(tmp_path: Path) -> None:
    def run(*command: str, **env: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(command, env={**os.environ, **env}, capture_output=True, text=True, check=False)

    remote, out, output = tmp_path / "remote.git", tmp_path / "out", tmp_path / "output"
    assert run("git", "init", "-q", "--bare", str(remote)).returncode == 0
    out.mkdir()
    env = {"OUT": str(out), "BRANCH": "catalogues", "DEFAULT_BRANCH": "main", "REMOTE": str(remote), "GITHUB_REPOSITORY": "a/b", "GITHUB_OUTPUT": str(output)}
    script = str(HERE.parent / "publish.sh")
    for text, said in (("1", "committed"), ("1", "no change"), ("2", "committed")):
        (out / "catalog.json").write_text(json.dumps(text))
        result = run("bash", script, **env)
        assert result.returncode == 0, result.stderr
        assert said in result.stdout
    assert run("git", "-C", str(remote), "rev-list", "--count", "catalogues").stdout.strip() == "2"
    assert "url=https://raw.githubusercontent.com/a/b/catalogues/stac/catalog.json" in output.read_text()
    assert run("bash", script, **{**env, "BRANCH": "main"}).returncode == 1
    assert run("bash", script, **{**env, "REMOTE": str(tmp_path / "gone")}).returncode == 1
