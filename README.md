# Waterpark

The website and the catalogues of [waterpark.dkrz.de](https://waterpark.dkrz.de),
the HEALPix data hub on S3 at DKRZ.

This page is about running the hub: how data, pages and notices get onto it.

| You want to | |
|---|---|
| **build a website like this for your own data** | use the template [waterpark-template](https://github.com/freva-org/waterpark-template), see [below](#a-site-for-your-own-data) |
| suggest or add a dataset | [waterpark-recipes](https://github.com/freva-org/waterpark-recipes) |
| change the website or the tools, or release a new version | [CONTRIBUTING.md](CONTRIBUTING.md) |

## A site for your own data

[**waterpark-template**](https://github.com/freva-org/waterpark-template) is a
complete small site: press **Use this template** there, change the title and the
address of your storage, and GitHub Pages or your own web server shows it. You
need S3 storage that websites may read. A STAC catalogue and Freva are optional.

The [guides](https://github.com/freva-org/waterpark-template/wiki) explain each
step, from the first page to web servers, catalogue and newsletter. Behind it are
two things that you can also use on their own:

- [`@freva-org/waterpark`](landingpage/packages/waterpark/README.md), the npm
  package that the site is built with
- [`actions/catalogue`](actions/catalogue/README.md), a GitHub action that crawls
  Zarr stores and writes a STAC catalogue

## How it fits together

```mermaid
flowchart LR
  S3[("s3.waterpark.dkrz.de")]
  Recipes["waterpark-recipes<br>names, texts, pictures"]
  Main["this repository, main"]
  Cat["branch catalogues"]
  Pages["branch gh-pages"]
  VM["the website<br>nginx on the VM"]
  Solr["Solr<br>Data Browser"]
  S3 -- "crawl, twice a day" --> Cat
  Recipes -- "crawl" --> Cat
  Main -- "docs, on every change" --> Pages
  Pages -- "is pulled by" --> VM
  Cat -- "is read by" --> VM
  Cat --> Solr
```

The branches `catalogues` and `gh-pages` are written by workflows. Do not edit
them: the next run overwrites it.

## Updating the data

### A new or changed dataset

Nothing to do in this repository. Once the store is in its bucket, the next crawl
finds it and puts it into the STAC Browser, the search of the dataset tree and
the Data Browser. The crawl runs at 5:23 and 17:23 UTC. To not wait for it:
**Actions > Crawl > Run workflow**.

Title, description and picture come from the recipe in
[waterpark-recipes](https://github.com/freva-org/waterpark-recipes), also with
the next crawl. For a product without a recipe they are in
[`catalogue/products.toml`](catalogue/products.toml).

How the crawl works, and what to do if a store is missing:
[`catalogue/README.md`](catalogue/README.md).

### A new bucket

1. Add it to [`landingpage/buckets.toml`](landingpage/buckets.toml), with a title
   and one line about it. A bucket that is not in there does not show up on the
   website. That hides it, but does not protect it.
2. Where a store really is, and what is hidden from the tree, is decided by nginx
   on s3.waterpark.dkrz.de: role `s3_table` in
   [dkrz-deployments](https://github.com/freva-org/dkrz-deployments).

### A bucket that should not be crawled

Add its name to [`catalogue/excluded-buckets.txt`](catalogue/excluded-buckets.txt).
The crawl covers all others, also those that are not in `buckets.toml`.

## Updating the website

A change under `landingpage/` that is merged to `main` is built, checked and
published by the workflow `docs`. To publish again without a change:
**Actions > docs > Run workflow**.

How to write pages and try them out first: [CONTRIBUTING.md](CONTRIBUTING.md).

## Announcements

The bar at the top of the website comes from a file on the VM,
`/var/lib/waterpark/announcements.json`. Edit it, and the next visitor sees the
change after a minute at most. There is nothing to build or to restart.

```json
{
  "announcements": [
    {
      "id": "2027-01-maintenance",
      "level": "warning",
      "text": "The storage is offline on 12 January from 8:00 to 12:00.",
      "expires": "2027-01-12T12:00:00+01:00"
    }
  ]
}
```

- `expires` is required, so that no notice stays forever. What is always true
  belongs on a page.
- `level` is `info`, `warning` or `outage`.
- Use a new `id` for a new text: people who closed the notice do not see the same
  `id` again.
- A missing comma hides all notices. Check with
  `python3 -m json.tool /var/lib/waterpark/announcements.json`.

[All fields](https://github.com/freva-org/waterpark-template/wiki/Announcements).
The nginx part is in
[`nginx-announcements.conf`](landingpage/web-server-conf/nginx-announcements.conf).

## Newsletter

[listmonk](https://listmonk.app) keeps the addresses and sends the emails. The
form on the website sends to `/api/newsletter/subscribe`, which nginx passes on to
listmonk. Our templates for its emails and pages are in
[`listmonk/`](listmonk/listmonk-static).

## Deployment

Production is Ansible plus Podman Quadlet, with nginx in front, in
[dkrz-deployments](https://github.com/freva-org/dkrz-deployments).

nginx serves the website from a shallow clone of `gh-pages`. That branch is always
a single commit, so the clone stays small.

## Workflows

All of them can also be started by hand in the Actions tab.

| Workflow | Runs on | What it does |
|---|---|---|
| `Crawl` | twice a day; a dry run on pull requests that change it | crawls all buckets but the excluded ones and writes the intake and STAC catalogues and the search index of the tree to the branch `catalogues` |
| `docs` | changes under `landingpage/` | builds and checks the website; from `main`, publishes it to `gh-pages` |
| `previews` | changes to its script, by hand | draws the pictures of the buckets, and of products without a recipe, from the data on S3 |
| `examples` | weekly; pull requests that change them get a check | runs the examples against S3 and opens a pull request with new figures |
| `sync-shared` | daily | updates the pages shared with grid-doctor in a pull request |
| `smoke` | changes under `landingpage/` or `.dev/` | starts the development stack |
| `Package` | changes to the npm package or `template/` | packs the package and builds the template with it |
| `Catalogue action`, `Catalogue tools` | changes to them | tests |
| `Publish npm package` | a tag `waterpark-npm-v*` | [releases the npm package](CONTRIBUTING.md#npm-package) |

`Crawl` uses the secrets `WATERPARK_S3_KEY` and `WATERPARK_S3_SECRET`, only to
list the buckets. The data itself is read without a login.

## If something is wrong

| | |
|---|---|
| A dataset is missing | open the last run of `Crawl`: its page lists the stores that need a look, and why. More in [`catalogue/README.md`](catalogue/README.md#when-something-breaks) |
| `Crawl` failed | nothing is lost, the catalogues stay as they were |
| `docs` failed | the old website stays online. Mostly it is a link that leads nowhere; the log names it |
| A notice does not appear | the file is not valid JSON, or `expires` is missing or over |

## License

The code is under the [BSD 3-Clause License](LICENSE). The datasets have
licences of their own, named in the catalogue.
