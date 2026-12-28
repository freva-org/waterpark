# Waterpark catalogue

Crawls your Zarr stores and writes a static
[STAC](https://stacspec.org) catalogue of them, for the STAC Browser of a
[Waterpark site](../../landingpage/packages/waterpark/README.md) or any other
STAC client. It is one way to get a catalogue: the website takes the address of
any static STAC catalogue or STAC API.

[metadata-crawler](https://metadata-crawler.readthedocs.io) finds the stores.
What your metadata looks like, you tell it in a DRS config.

## As a GitHub action

```yaml
on:
  schedule:
    - cron: "23 5 * * *"
  workflow_dispatch:

permissions:
  contents: write # only for `branch`

jobs:
  catalogue:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: freva-org/waterpark/actions/catalogue@catalogue-v1
        with:
          title: My data hub
          config: |
            drs/*.toml
            https://example.org/shared/dialect.toml
          branch: catalogues
```

| Input | Default | |
|---|---|---|
| `config` | required | DRS configs, one per line: files, folders, globs or `https://` addresses |
| `title`, `description` | | of the catalogue |
| `out` | `catalogue` | folder to write to; it is replaced |
| `branch` | none | also commit it to this branch, as `stac/`, if it changed |
| `token` | the token of the job | for the commit |

`@catalogue-v1` gets fixes and new features, but nothing that breaks your
workflow. For a version that never changes, use a full one such as
`@catalogue-v1.0.0`.

The output `url` is the address of the catalogue on the branch, for
`catalogue.url` of the website. Without `branch`, nothing is committed: do with
the folder what you like. If the crawl fails or finds nothing, the last
catalogue stays as it is.

To use configs of another repository, check it out into a folder first
(`actions/checkout` with `repository` and `path`) and name that folder.

> **Only use configs you trust.** A DRS config can contain Python code
> (`type = "call"`), which the crawl runs.

## Anywhere else

```sh
pip install "mdc-zarr-stac @ git+https://github.com/freva-org/waterpark@catalogue-v1#subdirectory=actions/catalogue"
waterpark-catalogue drs/ --title "My data hub" --out catalogue
```

It is a plugin of metadata-crawler, so you can also do the two steps yourself:

```sh
mdc add crawl.yml -c drs/dialect.toml -c drs/datasets.toml
mdc zarr-stac index crawl.yml --drs-config drs/ --out catalogue
```

## Describe your datasets

One dataset section is one collection, and every `.zarr` folder below its
`root_path` one item. What the catalogue says about it
is in its `stac` table:

```toml
[era5]
root_path = "s3://reanalysis/era5"
drs_format = "zarr"
fs_type = "s3"

[era5.storage_options]
endpoint_url = "https://s3.example.org"
anon = true

[era5.stac]
title = "ERA5"
description = "The weather since 1940, rebuilt from observations and a model."
picture = "era5.webp"
license = "CC-BY-4.0"
```

| Field | |
|---|---|
| `title`, `description` | the name people know, and one or two sentences |
| `picture` | `.webp`, `.png` or `.jpg`; next to this file, or an address. 16:9 looks best, such as 800 x 450 |
| `license` | SPDX name, or `other` |
| `docs` | the page of the provider |
| `doi`, `citation` | how to cite it |
| `keywords` | a list |
| `providers` | `[{ name, url, roles, description }]`; roles: `producer`, `licensor`, `processor`, `host` |

`title`, `description`, `license`, `keywords` and `providers` are the fields of a STAC
collection. The others are shortcuts for what STAC has as links and extensions.

Everything is optional. For what is missing, the global attributes `title`,
`summary` (or `description`), `license`, `institution`, `doi` and `citation` of the stores are
used, if all stores of the dataset agree. The run lists what is still missing.
A `stac` table is not inherited with `inherits_from`.

To leave out other stores in the same folder, set `glob_pattern` in the section,
such as `"era5-*.zarr"`.

[`example/`](example) has a config to start from. Its dialect reads every facet
from the attributes of the stores; if yours are in the path, or are called
something else, [change it](https://metadata-crawler.readthedocs.io).

## What it needs from the stores

- The folder of a store ends in `.zarr`, with groups in it or without.
- A time range. STAC does not allow an item without one, so such a store is
  left out, and the run says so. You can set one in the `defaults` of the
  dataset.
- A `bbox`, if it is not global: in the `defaults`, or read by the dialect.
  Without one, the crawler assumes the whole globe.
- Consolidated metadata is not required, but makes the crawl much faster.

Titles, units and dimensions are read from the metadata of each store.
Credentials from `storage_options` never get into the catalogue.

## Development

```sh
pip install -e ".[tests]"
pytest
```

### Release

There is nothing to publish: GitHub takes the action from this repository, at
the tag that a workflow names. Once a change is on `main` and its CI has passed:

```sh
git switch main && git pull
git tag catalogue-v1.0.1         # new, never moved afterwards
git tag -f catalogue-v1          # what people use: moves to it
git push origin catalogue-v1.0.1
git push -f origin catalogue-v1
```

A change that breaks workflows or DRS configs of others, such as a renamed input
or field, starts `catalogue-v2` instead, and `catalogue-v1` stays where it is.
Then change the version in this file and in `template/`, too.
