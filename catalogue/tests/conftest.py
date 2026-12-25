"""Load the tools in catalogue/bin, which have no .py suffix, as modules."""

from __future__ import annotations

import importlib.machinery
import importlib.util
import sys
from pathlib import Path

import pytest

BIN = Path(__file__).resolve().parents[1] / "bin"
FIXTURES = Path(__file__).resolve().parent / "fixtures"


def load(name: str):
    loader = importlib.machinery.SourceFileLoader(name.replace("-", "_"),
                                                  str(BIN / name))
    spec = importlib.util.spec_from_loader(loader.name, loader)
    module = importlib.util.module_from_spec(spec)
    sys.modules[loader.name] = module
    loader.exec_module(module)
    return module


@pytest.fixture(scope="session")
def normalise():
    return load("waterpark-normalise")


@pytest.fixture(scope="session")
def stac():
    return load("waterpark-stac")


@pytest.fixture(scope="session")
def validate():
    return load("waterpark-validate")


@pytest.fixture
def crawl(tmp_path):
    """Crawler output as it lands: a YAML with absolute paths, gzipped records."""
    import gzip

    out = tmp_path / "crawl"
    out.mkdir()
    prefix = out / "obs"
    lines = (FIXTURES / "crawler-records.jsonl").read_text().splitlines(True)
    for index in ("latest", "files"):
        with gzip.open(f"{prefix}-{index}.json.gz", "wt") as stream:
            stream.writelines(lines)
    template = (FIXTURES / "crawler-catalogue.yml").read_text()
    catalogue = out / "obs.yml"
    catalogue.write_text(template.replace("__PREFIX__", str(prefix)))
    return catalogue


@pytest.fixture(scope="session")
def search_index():
    return load("waterpark-search-index")


@pytest.fixture(scope="session")
def crawler_config():
    return load("waterpark-crawler-config")
