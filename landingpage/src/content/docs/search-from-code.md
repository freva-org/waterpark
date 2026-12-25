---
title: "Search from Python or the shell"
---

The [databrowser](/databrowser/) runs on the freva search API, which you can
also use from Python or the command line with
[freva-client](https://pypi.org/project/freva-client/):

```console
pip install freva-client
```

Pass `--flavour waterpark` (`flavour="waterpark"` in Python) so that the
facets have the same names as on the web page:

| facet | what it is | values, for example |
|---|---|---|
| `collection` | the kind of data | `observations`, `reanalysis`, `global`, `regional` |
| `product` | the dataset family | `cmorph`, `gpm-imerg`, `ceres`, `icon-dream`, `era5`, `era5-land`, `nukleus` |
| `variable` | CMIP variable name | `pr`, `tas`, `rsdt` |
| `frequency` | time step | `30min`, `1hr`, `day`, `mon` |
| `statistic` | over the time step | `mean`, `max`, `min`, `inst` |
| `resolution` | HEALPix level | `level_06` (~100 km) ... `level_10` (~6 km) |
| `experiment`, `model`, `realm`, `provider` | as in CMIP | `historical`, `ssp585`, `atmos` |

Add `project=waterpark` to search only Waterpark data and not the rest of the
freva archive.

## Command line

What is there, with the number of entries for each value:

```console
freva-client databrowser metadata-search --host freva.dkrz.de \
    --flavour waterpark project=waterpark collection=observations
```

The addresses of the matching data:

```console
freva-client databrowser data-search --host freva.dkrz.de \
    --flavour waterpark project=waterpark product=cmorph \
    variable=pr frequency=day resolution=level_06
```

## Python

```python
import xarray as xr
from freva_client import databrowser

db = databrowser(
    host="freva.dkrz.de",
    flavour="waterpark",
    project="waterpark",
    product="cmorph",
    variable="pr",
    frequency="day",
    resolution="level_06",
)
print(len(db), "entries")
url = list(db)[0]
ds = xr.open_zarr(url, chunks=None)
```

Each entry is one HEALPix level of one group (for example
`.../cmorph-cdr-v1-0-wp1.zarr/day/mean/level_06`) and opens with
`xr.open_zarr`, anonymously over https. To see all values of one facet, use
`databrowser.metadata_search(host="freva.dkrz.de", flavour="waterpark",
project="waterpark")`.
