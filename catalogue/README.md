# Waterpark catalogue

```
CI:      crawl s3.waterpark.dkrz.de -> catalogue files + SQL dump -> workflow artifact
server:  Pull artifact -> dumps/ Json -> Solr ×2
                                   |
                                    -> PostgreSQL
```
>[!NOTE]
> the ingest host in this case is `freva-sandbox.cloud.dkrz.de`
>


## How things works:

1. CI crawls the buckets described in `datasets/`, daily and on every merge,
and publishes one catalogue per dataset as a workflow artifact.
2. The ingest host pulls the newest bundle every hour and indexes it into
both Solr servers.

Since the whole crawling take around less than 5 mins, in this workflow
Each dataset is crawled twice in CI: **once** into the crawler's own store, which
is what Solr is indexed from, and **once** into PostgreSQL, which is then
`pg_dump`ed into the same artifact.


### Edge cases:
- a dataset whose new catalogue is missing, corrupt, or suddenly much smaller
  keeps the last one that passed, and stays searchable
- records that disappear from a bucket are taken back out of Solr: indexing
  only ever overwrites, so each delivery also removes, by unique key, whatever
  the generations a server may still hold have and the new one does not
- a server that ends up holding *more* than was delivered cannot be corrected
  by difference, since nothing says which documents are the extra ones; `check`
  notices the surplus and has the dataset deleted and indexed again
- when another project's rotation wipes our documents from the shared Solr,
  the twenty-minute `check` notices and re-indexes from `dumps/` - subject to
  its own repair budget, so a server that keeps losing them waits for a pull

#### What is what:

| path | what it is |
|---|---|
| `datasets/*.toml` | the drs_configs |
| `schema.toml` | shared index schema and the `uri`/`file` rules |
| `bin/waterpark-catalogue` | the service |
| `bin/waterpark-validate` | the config rules, run by CI only |
| `bin/waterpark-normalise` | crawler output to git-friendly files, for the `catalogues` branch |
| `bin/waterpark-stac` | the static STAC catalogue, from the normalised files |
| `bin/waterpark-search-index` | the dataset tree's search index, from the normalised files |
| `bin/waterpark-flavour` | the facet names of the `waterpark` search flavour (run by hand, needs a freva admin token) |
| `drs-dialect.toml` | which facet comes from where, the same for every store |
| `bin/waterpark-crawler-config` | finds the stores and writes the crawler config |
| `products.toml` | titles and descriptions of the products, and facets their stores lack |
| `excluded-buckets.txt` | buckets the `crawl` workflow leaves out |
| `tests/` | unit tests of the four tools above (`catalogue-tools` workflow) |
| `deploy/` | systemd units and the server config template |

Settings, credentials, state and the downloaded catalogues all live under
`/opt/waterpark`; the only things outside it are the unit files and the
`waterpark-catalogue` symlink.

## Adding a new dataset

Copy the nearest file in `datasets/` and edit it. A file may define one
dataset or several - put related ones together, as `waterpark-dyamond.toml`
does with its three models. It is the **table name** that names the dataset,
not the filename: it is what the Solr `dataset` field holds, what the manifest
is keyed on, and what the host delivers and deletes, so it must be unique
across every file and keep the `waterpark-` prefix. No inheritance between
datasets. Open a pull request: CI validates the configs and crawls every
dataset the changed files define, against the real object store.

`./catalogue/bin/waterpark-validate` checks the same rules locally:

- every dataset name matches `waterpark-*` and is defined only once
- `drs_format` equals the dataset name; each `drs_settings.dialect.<name>`
  names a dataset in the same file
- `fs_type`, `root_path`, `drs_format`, `glob_pattern` all present
- `root_path` is `s3://…` and `endpoint_url` is `https://s3.waterpark.dkrz.de`
- every `defaults` key is a known facet or declared in `schema.toml` - a typo is
  not an error, the field is silently dropped, so this is the only thing that
  will tell you
- `fs_type = "s3"`, `anon = true`, no `inherits_from`
- the `uri` and `file` rules stay in `schema.toml`: they decide what the unique
  key is, and the whole delivery model is built on it
- a file defining several datasets keeps its `special` rules inside
  `drs_settings.dialect.<dataset>` - one outside applies to all of them, and
  nothing in the file says so
- the `xspies` bucket must not be indexed
- `excluded-buckets.txt` holds valid bucket names, each once

`call` expressions are executed by the crawler in CI, so a config file here is
code and reviewed as such - it runs with the workflow's own permissions.

**The daily crawl fails since 23 December 2026** for every dataset, with
`Could not fulfill discovery threshold!` after finding 0 files. The object
store behind `https://s3.waterpark.dkrz.de` now serves the four buckets in
`landingpage/buckets.toml` (`observations`, `reanalysis`, `global`,
`regional`): the buckets the configs name (`icdc`, `nextgems`, `cmip6`, ...)
answer `NoSuchBucket`, and a listing above the stores is refused unless it
uses `delimiter=/`. Every `root_path` needs to move to the new layout; until
then the host keeps serving the last snapshot that passed.

**A dataset with no data yet cannot be added.** The crawler raises `EmptyCrawl`
whenever it discovers zero files, whatever threshold you set, so a config must
wait until its bucket has something in it.


## The HEALPix stores (`<name>-wpN.zarr`)

The stores written since December 2026 (`<product folder>/<name>-wpN.zarr`,
one Zarr group per `<freq>/<method>/level_NN`) are crawled by the `crawl`
workflow (`.github/workflows/crawl.yml`), twice a day and on demand, not by
the `catalogue` workflow above. It covers every bucket of
`https://s3.waterpark.dkrz.de` except those in `catalogue/excluded-buckets.txt`
(one name per line, `#` comments; `waterpark-validate` checks it parses).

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
| crawl | crawl job | `metadata-crawler add` with metadata-crawler at `CRAWLER_REF` (default `main`; the repository variable `CRAWLER_REF` pins it without a PR) |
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

Both tools give the same bytes for the same records, so a crawl that found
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
store. Bucket titles come from `landingpage/buckets.toml`, product titles and
descriptions from `products.toml` (optional: a product that is not in it shows
up with its plain name). Items are `<store>` without `.zarr`; for model runs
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

```
waterpark-catalogue report                     # what is stale, and why
journalctl -u 'waterpark-catalogue@*' -n 200
```

`report` shows three separate things per dataset: when it was really crawled,
what we hold, and which servers have it. They fail separately, so they are
reported separately. Nothing needs restarting by hand - every state is retried
on the next hourly pull. It exits 1 when anything is unhealthy and 3 when the
service itself could not run, so a broken install is not read as a stale
dataset. The age thresholds are the schedule's, not a deadline: reporting is
six-hourly with systemd's randomised delay on top.

| what you see | meaning | do |
|---|---|---|
| `crawled 200h ago` | CI has not produced a fresh crawl since then, even if the snapshot keeps carrying it forward | fix the crawl - CI files an issue naming the dataset |
| `not on <server>` | accepted here, but that Solr would not take it, or would not show it afterwards | look at Solr; it retries hourly |
| `awaiting deletion` | removed from the repo, but a destination would not delete it | look at that Solr or the database; it retries hourly |
| `not on postgres` | the dump would not load, or holds fewer rows than the snapshot counted | `journalctl` has the psql error; it retries hourly |
| `N stale on <server>/<core>` | more documents than the snapshot has - records from before this service, or from a delivery that died before it could be acknowledged | nothing; `check` rebuilds the dataset on that server within twenty minutes |
| `absent from the snapshot` | this dataset was never published and has no local copy | look at the CI run |
| `carried (older configuration)` | its config changed but no crawl of the new one has succeeded | look at the CI run; the daily crawl retries it |
| `not initialised` | no snapshot has ever been accepted | check the token and the workflow |

A dataset is rejected if its new catalogue holds less than 80% of the records
the last accepted one did - the data moved and the config is now wrong.


## Deploying

### First time

Must already exist: `metadata-crawler` on the machine, the tools listed at the
top of this page, a `metadata-crawler` system user, and a way to read this
repository's Actions artifacts - a GitHub App with `Actions: Read-only` on this
repository alone (its app id and private key), or a token with the same
permission.

```
git clone https://github.com/freva-org/waterpark.git /srv/waterpark
cd /srv/waterpark                                  # anywhere but /opt/waterpark
sudo ./catalogue/deploy.sh

sudo vim /opt/waterpark/catalogue.conf              # SERVERS, EXECUTABLE
sudo install -m 0640 -o root -g metadata-crawler \
     waterpark-catalogue-ro.private-key.pem /opt/waterpark/catalogue-app.pem
sudo install -m 0600 /dev/null /opt/waterpark/catalogue.env
sudo vim /opt/waterpark/catalogue.env               # CATALOGUE_APP_ID, CATALOGUE_APP_KEY
                                                    # CATALOGUE_POSTGRES=... for the database

sudo systemctl start waterpark-catalogue@pull.service
journalctl -fu waterpark-catalogue@pull.service
waterpark-catalogue report                         # every dataset should say ok

sudo systemctl enable --now waterpark-catalogue-pull.timer \
                            waterpark-catalogue-check.timer \
                            waterpark-catalogue-report.timer
```

`report` runs on a schedule of its own as well as on failure: if publication
quietly stops, nothing fails - the datasets simply get older - so the age
thresholds need their own timer to be noticed.

### Updating

| what changed | what to do | when it lands |
|---|---|---|
| `datasets/`, `schema.toml` | merge to `main` | CI republishes, the host pulls within the hour |
| `bin/waterpark-catalogue` | `git pull` in `/srv/waterpark` | next run - the command is a symlink into it |
| `deploy/` | `git pull && sudo ./catalogue/deploy.sh` | immediately |

`deploy.sh` never overwrites `/opt/waterpark/catalogue.conf`; it prints a diff
against the repo version instead.

### Removing

```
sudo ./catalogue/deploy.sh --wipe
```

Lists what it deletes and asks for confirmation. Everything the service owns
is under `/opt/waterpark`, so that directory, the five unit files and one
symlink are the whole footprint. Solr and PostgreSQL are left alone.
