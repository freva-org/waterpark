# Waterpark catalogues

Written by the `crawl` workflow on `main`; do not edit by hand.

- `intake/waterpark.yaml`: intake catalogue, one record per Zarr group
- `stac/catalog.json`: static STAC catalogue (read by the site's STAC Browser)
- `search/dataset-tree-search-index.json`: the dataset tree's search index
  (read by the site)
- `settings/`: copies of what the run used, overwritten on every run;
  `excluded-buckets.txt` from `catalogue/` on main, `crawler.toml` as
  generated. Do not edit them here: change `catalogue/excluded-buckets.txt`
  on main.
