# Waterpark catalogue

Finds every store on `https://s3.waterpark.dkrz.de` and makes it searchable: in
the [Data Browser](https://waterpark.dkrz.de/databrowser/) (Solr), the
[STAC Browser](https://waterpark.dkrz.de/stac-browser/) and the dataset tree of
the site.

## Adding a dataset

Nothing to do here. Write the store into one of the buckets
([how](https://github.com/freva-org/waterpark-recipes)), and the next crawl
finds it. Stores are called `<product folder>/<name>-wpN.zarr`, with one Zarr
group per `<freq>/<method>/level_NN`.

Its name, summary and picture on the website come from its recipe
([`[display]`](https://github.com/freva-org/waterpark-recipes/blob/main/docs/recipe-format.md#display-optional)
and `card.webp`), with the next crawl after the recipe is merged. A product without
a recipe shows up with its plain name; `products.toml` can give it a title, a
description and facets that its stores lack.

## What is here

| path | what it is |
|---|---|
| `products.toml` | the same for products without a recipe, and facets their stores lack |
| `drs-dialect.toml` | which facet comes from where, the same for every store |
| `excluded-buckets.txt` | buckets the crawl leaves out, one name per line, `#` comments |
| `bin/waterpark-crawler-config` | finds the stores and writes the crawler config |
| `bin/waterpark-normalise` | crawler output to git-friendly files, for the `catalogues` branch |
| `bin/waterpark-stac` | the static STAC catalogue, from the normalised files |
| `bin/waterpark-search-index` | the dataset tree's search index, from the normalised files |
| `bin/waterpark-flavour` | the facet names of the `waterpark` search flavour (run by hand, needs a freva admin token) |
| `tests/` | unit tests of these tools (`catalogue-tools` workflow) |

## How it works

The `crawl` workflow (`.github/workflows/crawl.yml`) runs twice a day and on
demand. It covers every bucket except those in `excluded-buckets.txt`.

The secrets `WATERPARK_S3_KEY` and `WATERPARK_S3_SECRET` are used for one
thing only: listing the buckets, which the endpoint does not allow
anonymously. Only the step that writes the crawler config gets them (as
`AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`, region `eu-dkrz-0`), and it fails
if either value ends up in `crawler.toml`. The crawl itself reads
anonymously, through the endpoint's routing table, which maps the public
buckets to where the stores really are. The endpoint refuses recursive
listings above the stores, so the crawler walks the folders with
`delimiter=/` listings. On a pull request there are no secrets: the config
covers the buckets in `landingpage/buckets.toml`, read anonymously,
the crawl is a dry run and nothing is published.

```
crawl workflow, crawl job    bucket list --(waterpark-crawler-config)--> crawler.toml
crawl workflow, crawl job    metadata-crawler add (jsonlines)  -> YAML + *.json.gz
  (contents: read)           waterpark-normalise               -> intake/
                             waterpark-stac                    -> stac/
                             waterpark-search-index            -> search/
crawl workflow, publish job  git commit, only if changed       -> branch `catalogues`
  (contents: write)
freva-sandbox                waterpark-solr sync               -> Solr (nextgems, regiklim-dev)
readers                      STAC Browser on the site    <- stac/catalog.json on `catalogues`
                             Data Browser (freva)        <- Solr, one entry per group
                             intake                      <- intake/waterpark.yaml on `catalogues`
                             dataset tree search (site)  <- search/dataset-tree-search-index.json
```

| step | runs where | what |
|---|---|---|
| crawler config | crawl job, the only step with the secrets | `catalogue/bin/waterpark-crawler-config`: every listed bucket not excluded, `anon = true` on `https://s3.waterpark.dkrz.de`, version from `-(?P<version>wp\d+)\.zarr$`; a check that the config has no credential in any `storage_options` |
| crawl | crawl job | `metadata-crawler add` with the release of metadata-crawler in `CRAWLER_VERSION`; the repository variable `CRAWLER_REF` uses a branch, tag or commit instead, without a PR |
| normalise, STAC, search index | crawl job | `catalogue/bin/waterpark-normalise`, `catalogue/bin/waterpark-stac`, `catalogue/bin/waterpark-search-index --buckets landingpage/buckets.toml` |
| publish | publish job | commits to `catalogues` as github-actions[bot] (orphan branch the first time), nothing when unchanged; never on pull requests. Also copies the run's settings to `settings/` |
| index | `freva-sandbox`: every 5 minutes, and after every blue/green rotation | `waterpark-solr sync` compares `intake/` with what Solr holds and brings it up to date. Script, timer and role are in `waterpark-solr/` of freva-org/dkrz-deployments |
| browse | the site | `landingpage/assets/stac-browser.config.js` reads the static catalogue from `raw.githubusercontent.com` |

The `catalogues` branch holds:

```
README.md
settings/excluded-buckets.txt       copy of catalogue/excluded-buckets.txt on main
settings/crawler.toml               the crawler config the run generated
intake/waterpark.yaml               intake catalogue, sources next to it
intake/waterpark-latest.jsonl       one record per Zarr group, sorted by `file`
intake/waterpark-files.jsonl        every version
stac/catalog.json                       root -> the buckets
stac/<bucket>/catalog.json                   -> one collection per product
stac/<bucket>/<product>/collection.json      -> one item per <store>.zarr
stac/<bucket>/<product>/<item>/<item>.json      one asset per group, plus the whole tree
search/dataset-tree-search-index.json   one entry per store and per folder above it
```

`settings/` is overwritten from main on every run, so edit the exclude
list on main, never on the branch.

The tools give the same bytes for the same records, so a crawl that found
nothing new makes no commit, and a change shows up as a diff of the lines
that changed.

```
pip install pyyaml                     # all the tools need
catalogue/bin/waterpark-normalise out/*.yml --out catalogues/intake
catalogue/bin/waterpark-stac catalogues/intake/*.yaml --out catalogues/stac
python -m pip install -r catalogue/tests/requirements.txt
python -m pytest catalogue/tests      # what the catalogue-tools workflow runs
```

`waterpark-normalise` drops what changes on every run (the timestamp, the
dated description), rewrites each `urlpath` to
`{{ CATALOG_DIR }}/<name>-<source>.jsonl` and the `prefix` to `<name>`, both
relative to the YAML, and writes the records uncompressed with sorted keys.
It refuses a catalogue with a credential in any `storage_options`, before
writing anything. The crawler reads records only gzipped, as
`<prefix>-<index>.json.gz`, hence the `gzip -kn` before indexing.

`waterpark-stac` reads every source of the catalogues it is given, one
record per `uri`. It groups them as people look for data: bucket, product,
store. Bucket titles come from `landingpage/buckets.toml`; titles, descriptions
and pictures of the products from the recipes in freva-org/waterpark-recipes. A
recipe that cannot be read is reported and left out. Products without a recipe
have their texts in `products.toml`. Their pictures and those of the buckets are
in `landingpage/assets/previews` (drawn from the data by the `previews`
workflow). Every item says how to open it with xarray. Items are `<store>` without `.zarr`; for model runs
the experiment is added, because the same store name exists in several
experiments. A store without a time range is left out and reported as a
warning on the workflow run, the others are published; missing facets are
reported, too. If more than a fifth of the stores would be left out, the build
fails and the branch keeps the last good state. An older `-wpN` has
`deprecated: true` and `latest-version`/`successor-version` links, the newer
one a `predecessor-version` link. Asset hrefs are the `s3://` URLs, with the
`https://` URL as an alternate. Bounding boxes come from the crawler's
`bbox` facet (0..360 longitudes are turned into -180..180), times from
`time`, where fixed fields (years 1 to 9999) do not count. JSON files in the
output directory that the run did not write are removed.

`waterpark-search-index` writes the dataset-tree-search-index-v1 file the
site's dataset tree searches with: one entry per `.zarr` store and per
folder above it, for the open buckets of `landingpage/buckets.toml`, whose
titles name the roots. It replaces the separate nightly walk of the buckets
(`waterpark_sync`). Folders without a store the crawl found are not in it;
`complete` is true when every listed bucket has a store.

## When something breaks

| what you see | do |
|---|---|
| a store is missing in STAC, or lacks facets | the page of the last `crawl` run lists stores that need a look, and why |
| the `crawl` workflow failed | nothing is lost, the branch keeps the last good state; the log names the store or bucket |
| STAC is right, the Data Browser is not | `waterpark-solr status` on `freva-sandbox`, see [waterpark-solr](https://github.com/freva-org/dkrz-deployments/tree/main/waterpark-solr) |
