from __future__ import annotations

from pathlib import Path

import pytest

CATALOGUE = Path(__file__).resolve().parents[1]
REPO = CATALOGUE.parent

DATASET = """
[waterpark-example]
fs_type = "s3"
root_path = "s3://example-bucket/observations/"
drs_format = "waterpark-example"
glob_pattern = "*.zarr"
[waterpark-example.storage_options]
{options}
[waterpark-example.defaults]
project = "waterpark"
product = "obs"
"""
PUBLIC = 'endpoint_url = "https://s3.waterpark.dkrz.de"\nanon = true'


def check(validate, tmp_path, options):
    path = tmp_path / "waterpark-example.toml"
    path.write_text(DATASET.format(options=options))
    return validate.validate(
        CATALOGUE / "schema.toml", [path],
        REPO / "landingpage/assets/stac-browser.config.js", minimum=1)


def test_the_repository_passes(validate, monkeypatch):
    monkeypatch.setenv("REPO_ROOT", str(REPO))
    assert validate.main() == 0


def test_public_endpoint(validate, tmp_path):
    assert check(validate, tmp_path, PUBLIC) == []


@pytest.mark.parametrize("options", [
    'endpoint_url = "https://s3.waterpark.dkrz.de"',
    'endpoint_url = "https://s3.dkrz.cloud"\nanon = true',
    'endpoint_url = "https://example.org"\nanon = true',
])
def test_rejected(validate, tmp_path, options):
    assert check(validate, tmp_path, options)
