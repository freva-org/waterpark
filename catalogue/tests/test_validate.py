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
KEYED = ('endpoint_url = "https://s3.dkrz.cloud"\n'
         "key = \"{{ env('WATERPARK_S3_KEY') }}\"\n"
         "secret = \"{{ env('WATERPARK_S3_SECRET') }}\"")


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


def test_new_endpoint_with_keys_from_env(validate, tmp_path):
    assert check(validate, tmp_path, KEYED) == []


def test_new_endpoint_anonymous(validate, tmp_path):
    assert check(validate, tmp_path,
                 'endpoint_url = "https://s3.dkrz.cloud"\nanon = true') == []


@pytest.mark.parametrize("options", [
    # a literal key, in either field
    KEYED.replace("{{ env('WATERPARK_S3_KEY') }}", "AKIAEXAMPLEEXAMPLE"),
    KEYED.replace("{{ env('WATERPARK_S3_SECRET') }}", "c2VjcmV0"),
    # a default is a literal too
    KEYED.replace("env('WATERPARK_S3_KEY')", "env('WATERPARK_S3_KEY', 'x')"),
    # only half of the pair
    'endpoint_url = "https://s3.dkrz.cloud"\n'
    "key = \"{{ env('WATERPARK_S3_KEY') }}\"",
    # anonymous and keyed at once
    KEYED + "\nanon = true",
    # keys on the public endpoint
    PUBLIC + "\nkey = \"{{ env('WATERPARK_S3_KEY') }}\"\n"
             "secret = \"{{ env('WATERPARK_S3_SECRET') }}\"",
    # neither anonymous nor keyed
    'endpoint_url = "https://s3.dkrz.cloud"',
    # an endpoint we do not know
    'endpoint_url = "https://example.org"\nanon = true',
    # a literal credential under another name, nested
    KEYED + '\n[waterpark-example.storage_options.client_kwargs]\n'
            'aws_secret_access_key = "c2VjcmV0"',
])
def test_rejected(validate, tmp_path, options):
    assert check(validate, tmp_path, options)


def test_literal_key_is_named(validate, tmp_path):
    problems = check(validate, tmp_path, KEYED.replace(
        "{{ env('WATERPARK_S3_SECRET') }}", "c2VjcmV0"))
    assert len(problems) == 1
    assert "storage_options.secret" in problems[0]
    assert not any("c2VjcmV0" in p for p in problems)
