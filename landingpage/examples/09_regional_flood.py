"""
A flood at 3 km

A regional store covers one part of the world at a resolution that would be
far too large for the whole globe. The NUKLEUS simulations describe Central
Europe at HEALPix level 11, with cells about 3 km wide.

This example opens three of them for the days of heavy rain that led to the
floods of June 2013 on the Danube and the Elbe, and puts them next to ERA5.
On the way it shows the two things that differ from a global store: how
cells are numbered, and what shape the Earth has.
"""

# %% [md]
# ## The stores
#
# Three regional climate models simulated the same years, each driven by
# ERA5 at the edges of its domain. That makes it reasonable to compare a
# single event with ERA5, which is not the case for a simulation driven by a
# climate model.

# %%
import cartopy.crs as ccrs
import cartopy.feature as cfeature
import matplotlib.pyplot as plt
import numpy as np
import xarray as xr
from healpix_geo import nested

S3 = {"anon": True, "endpoint_url": "https://s3.waterpark.dkrz.de"}
NUKLEUS = "s3://regional/atmos/cordex/ceu-3/evaluation/nukleus-{}-era5-wp1.zarr"
MODELS = ["clmcom-btu", "clmcom-hereon", "gerics"]
LEVEL = 11

stores = {
    model: xr.open_zarr(
        NUKLEUS.format(model),
        group=f"day/mean/level_{LEVEL}",
        storage_options=S3,
        chunks=None,
    )
    for model in MODELS
}
ds = stores["gerics"]

print(f"cells in the store:       {ds.sizes['cell']:>10,}")
print(f"cells on the whole globe: {12 * 4**LEVEL:>10,}")

# %% [md]
# ## Position is not cell number
#
# The store holds only the cells around its domain. The first value in the
# array therefore belongs not to cell 0, but to whatever cell comes first in
# the region. The `cell` coordinate says which one.

# %%
print("position 0 holds cell", int(ds["cell"][0]))

# %% [md]
# !!! warning "Use `sel`, not `isel`"
#
#     On a global store the two are the same, and the
#     [region example](03_region_bbox.md) uses `isel(cell=...)`. On a regional
#     store `isel` takes positions, so passing it cell numbers raises an
#     error, or returns the wrong cells without one. `sel(cell=...)` looks the
#     numbers up in the coordinate and works on both.
#
# ## Sphere or ellipsoid
#
# HEALPix can be laid over a sphere or over the WGS 84 ellipsoid, which is
# slightly flattened like the real Earth. The regional stores use WGS 84,
# ERA5 on the hub uses the sphere, and `healpix_geo` assumes the sphere
# unless you say otherwise. How much does it matter?

# %%
munich = np.array([11.58]), np.array([48.14])

for ellipsoid in ("WGS84", "sphere"):
    cell = nested.lonlat_to_healpix(*munich, LEVEL, ellipsoid=ellipsoid)
    _, latitude = nested.healpix_to_lonlat(
        cell.astype("uint64"), LEVEL, ellipsoid="WGS84"
    )
    print(f"{ellipsoid:7s} cell {int(cell[0])}, really at {float(latitude[0]):.2f} N")

# %% [md]
# About 14 km, which is four to five cells here. It would be invisible in a
# global map at level 5, and puts the rain in the wrong valley at level 11.
#
# ## Select the region
#
# Ask HEALPix which cells cover the box, and keep those the store has.

# %%
BOX = (7.0, 46.0, 15.0, 51.5)  # lon_min, lat_min, lon_max, lat_max
DAYS = slice("2013-05-30", "2013-06-03")
MM_PER_DAY = 86400  # from kg m-2 s-1


def cells_in_box(level, ellipsoid):
    cells, _, _ = nested.zone_coverage(BOX, level, ellipsoid=ellipsoid)
    return np.sort(np.asarray(cells).astype("int64"))


def total(rate):
    """Precipitation sum of the period in mm; a cell without data stays NaN."""
    return (rate.mean("time") * rate.sizes["time"] * MM_PER_DAY).load()


wanted = np.intersect1d(cells_in_box(LEVEL, "WGS84"), ds["cell"].values)

runs = xr.concat(
    [total(stores[m]["pr"].sel(time=DAYS).sel(cell=wanted)) for m in MODELS],
    dim=xr.DataArray(MODELS, dims="model", name="model"),
    coords="minimal",
    compat="override",
)
print(f"{runs.sizes['model']} models x {runs.sizes['cell']} cells")

# %% [md]
# All three stores have the same cells, so they stack into one array with a
# `model` dimension. On their native grids this step alone would have needed
# a remapping.
#
# ERA5 comes from the global store. Its finest level is 7, with cells about
# 50 km wide.

# %%
ERA5 = "s3://reanalysis/atmos/ecmwf/era5/era5-wp0.zarr"
ERA5_LEVEL = 7

era5 = xr.open_zarr(
    ERA5, group=f"day/mean/level_{ERA5_LEVEL:02d}", storage_options=S3, chunks=None
)
era5_rain = total(
    era5["pr"].sel(time=DAYS).sel(cell=cells_in_box(ERA5_LEVEL, "sphere"))
)

mean = runs.mean("model")
spread = runs.max("model") - runs.min("model")

print(f"{'':14s} mean over box   wettest cell")
print(f"{'ERA5':14s} {float(era5_rain.mean()):9.0f} mm {float(era5_rain.max()):11.0f} mm")
for model in MODELS:
    rain = runs.sel(model=model)
    print(f"{model:14s} {float(rain.mean()):9.0f} mm {float(rain.max()):11.0f} mm")

# %% [md]
# Compare the two columns separately. The means over the box describe the
# same area. The wettest cells do not: one ERA5 cell is as large as 256 cells
# of level 11, so its value is already an average over a small mountain range.
#
# ## The plot
#
# `reindex` finds the value for each pixel by cell number. Pixels whose cell
# is not in the selection become NaN, so no special case is needed for the
# edge of the domain.

# %%
lon = np.linspace(BOX[0], BOX[2], 900)
lat = np.linspace(BOX[3], BOX[1], 900)
mesh_lon, mesh_lat = np.meshgrid(lon, lat)


def rasterize(field, level, ellipsoid):
    cells = nested.lonlat_to_healpix(
        mesh_lon.ravel(), mesh_lat.ravel(), level, ellipsoid=ellipsoid
    )
    return field.reindex(cell=cells.astype("int64")).values.reshape(mesh_lat.shape)


vmax = float(np.nanpercentile(mean, 99.5))
panels = [
    ("ERA5, level 7", era5_rain, ERA5_LEVEL, "sphere", "YlGnBu", vmax),
    ("NUKLEUS, level 11, mean of 3 models", mean, LEVEL, "WGS84", "YlGnBu", vmax),
    ("NUKLEUS, largest minus smallest model", spread, LEVEL, "WGS84", "magma_r",
     float(np.nanpercentile(spread, 99.5))),
]

fig = plt.figure(figsize=(12, 9.4), layout="constrained")
for index, (title, field, level, ellipsoid, cmap, top) in enumerate(panels, start=1):
    ax = fig.add_subplot(2, 2, index, projection=ccrs.PlateCarree())
    ax.set_extent([BOX[0], BOX[2], BOX[1], BOX[3]], crs=ccrs.PlateCarree())
    ax.set_facecolor("0.85")
    mesh = ax.pcolormesh(lon, lat, rasterize(field, level, ellipsoid), cmap=cmap,
                         vmin=0, vmax=top, shading="auto",
                         transform=ccrs.PlateCarree())
    ax.add_feature(cfeature.BORDERS.with_scale("50m"), linewidth=0.7)
    ax.set_aspect(1 / np.cos(np.deg2rad(48.75)))
    ax.set_title(title, fontsize=10)
    fig.colorbar(mesh, ax=ax, shrink=0.8, pad=0.02, extend="max", label="mm")

ax = fig.add_subplot(2, 2, 4)
percent = np.linspace(0, 100, 201)
ax.plot(percent, np.nanpercentile(era5_rain, percent), color="black", lw=2,
        label="ERA5")
for model, colour in zip(MODELS, ("#1565c0", "#00897b", "#c62828")):
    ax.plot(percent, np.nanpercentile(runs.sel(model=model), percent),
            color=colour, lw=1.3, label=model)
ax.set_xlabel("percentage of the area with less rain")
ax.set_ylabel("precipitation [mm]")
ax.set_title("distribution over the box", fontsize=10)
ax.grid(alpha=0.3)
ax.legend(frameon=False)

fig.suptitle("Precipitation, 30 May to 3 June 2013", fontsize=12)
fig.savefig("09_regional_flood.png", dpi=110, bbox_inches="tight", facecolor="white")
plt.show()

# %% [figure]

# %% [md]
# ## Reading the figure
#
# The horizontal axis of the last panel is an area only because all cells
# are equally large. On a rotated or a lon/lat grid each cell would need a
# weight.
#
# More detail is not the same as more truth. The models get ERA5 only at the
# edges of the domain and are free to place the rain elsewhere inside it,
# which is what the third map shows. Rain gauges would have to decide which
# one was right.
#
# The [next example](10_regional_resolution.md) compares two regional stores
# that differ in level and in domain.
