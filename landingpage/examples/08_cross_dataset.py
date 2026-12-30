"""
Comparing two datasets without regridding

This is the example the hub exists for.

Comparing a reanalysis against satellite observations normally starts with a
day of grid work: find the two grids, pick a common target, choose a
remapping scheme, generate weights, argue about conservative versus
bilinear, and discover afterwards that the difference field has a suspicious
pattern at the poles. The comparison itself is the easy part and it is never
where the time goes.

Both stores below are HEALPix, nested, at the same level. Cell `i` is the
same patch of the planet in both, by construction, because the grid is
defined by the index rather than agreed by convention. So the grid work is
not simplified here. It is absent.
"""

# %% [md]
# ## The two stores
#
# Precipitation from ECMWF's ERA5 reanalysis and from NASA's GPM IMERG, which
# merges satellite and rain gauge measurements. They come from different
# institutions through different pipelines, and both have a monthly group at
# HEALPix level 5.

# %%
import cartopy.crs as ccrs
import matplotlib.pyplot as plt
import numpy as np
import xarray as xr
from healpix_geo import nested

S3 = {"anon": True, "endpoint_url": "https://s3.waterpark.dkrz.de"}
ERA5 = "s3://reanalysis/atmos/ecmwf/era5/era5-wp0.zarr"
IMERG = (
    "s3://observations/atmos/gridded/satellite/nasa-gsfc/gpm-imerg/"
    "gpm-imerg-final-v07b-wp1.zarr"
)
LEVEL = 5
GROUP = f"mon/mean/level_{LEVEL:02d}"

era5 = xr.open_zarr(ERA5, group=GROUP, storage_options=S3, chunks=None)
imerg = xr.open_zarr(IMERG, group=GROUP, storage_options=S3, chunks=None)

for name, store in (("ERA5", era5), ("IMERG", imerg)):
    print(
        f"{name:5s} {store.sizes['cell']} cells, {store.sizes['time']} months, "
        f"pr in {store['pr'].attrs.get('units')}"
    )

assert era5.sizes["cell"] == imerg.sizes["cell"] == 12 * 4**LEVEL

# %% [md]
# ## Four things have to line up
#
# Variable, units, level and time. Only the level is a grid problem, and it
# is the one that turns out to be free.
#
# **Variable and units.** Both stores call precipitation `pr` and give it in
# kg m-2 s-1. Multiplied by the 86400 seconds of a day, that is millimetres
# per day.
#
# **Level.** Equal, so there is nothing to do. Had one been a level finer,
# `coarsen(cell=4).mean()` would have been the entire adjustment, as in the
# [previous example](07_pyramid_levels.md).
#
# **Time.** Both are monthly, but look at the time stamps:

# %%
YEAR = "2021"
SECONDS_PER_DAY = 86400

era5_months = era5["pr"].sel(time=YEAR)
imerg_months = imerg["pr"].sel(time=YEAR)

print("ERA5 ", era5_months["time"].values[0])
print("IMERG", imerg_months["time"].values[0])

# %% [md]
# !!! warning "Same month, different time stamp"
#
#     One dataset marks a month at midnight, the other at noon. xarray only
#     subtracts time steps whose stamps are equal, so `era5 - imerg` on the
#     monthly fields gives an empty result and no error. Average over time
#     first, as below, or give both the same time axis.
#
# Months have different lengths, so the annual mean weights them by their
# number of days.

# %%
def annual_mean(months):
    days = months["time"].dt.days_in_month
    return (months.weighted(days).mean("time") * SECONDS_PER_DAY).load()


era5_mean = annual_mean(era5_months)
imerg_mean = annual_mean(imerg_months)

# %% [md]
# ## The comparison
#
# And that is it. Two arrays of 12288 numbers each, describing the same
# 12288 patches of the Earth, so subtraction is defined. No weights file, no
# interpolation, and no target grid to agree on.
#
# In 2021 both datasets have a value in every cell. Satellite products often
# have gaps, though. A gap is NaN and stays NaN in the difference, so the
# code takes both means over the cells that both have. Otherwise they would
# describe different areas.

# %%
difference = era5_mean.values - imerg_mean.values
both = np.isfinite(difference)

print(f"cells with data in both: {both.sum()} of {both.size}")
print(f"ERA5 mean        {era5_mean.values[both].mean():.2f} mm/day")
print(f"IMERG mean       {imerg_mean.values[both].mean():.2f} mm/day")
print(f"mean difference  {difference[both].mean():+.2f} mm/day")
print(f"rms  difference  {np.sqrt((difference[both] ** 2).mean()):.2f} mm/day")

# %% [md]
# These are unweighted means over cells, and correct for the reason given in
# the [equal area example](02_global_mean.md).
#
# ## The plot

# %%
_, rings = np.unique(np.round(era5["latitude"].values, 8), return_inverse=True)
ring = xr.DataArray(rings, dims="cell", name="ring")
ring_lat = xr.DataArray(era5["latitude"].values, dims="cell").groupby(ring).first()


def zonal_mean(values):
    return xr.DataArray(np.where(both, values, np.nan), dims="cell").groupby(ring).mean()


def rasterize(values, nlon=1080, nlat=540):
    lon = np.linspace(-180, 180, nlon)
    lat = np.linspace(90, -90, nlat)
    mesh_lon, mesh_lat = np.meshgrid(lon, lat)
    cells = nested.lonlat_to_healpix(mesh_lon.ravel(), mesh_lat.ravel(), LEVEL)
    return np.asarray(values)[cells.astype("int64")].reshape(mesh_lat.shape), lon, lat


vmax = float(np.nanpercentile(imerg_mean.values, 99))
span = float(np.nanpercentile(np.abs(difference), 99))
panels = [
    (f"ERA5 {YEAR}", era5_mean.values, dict(cmap="YlGnBu", vmin=0, vmax=vmax)),
    (f"GPM IMERG {YEAR}", imerg_mean.values, dict(cmap="YlGnBu", vmin=0, vmax=vmax)),
    ("ERA5 minus IMERG", difference, dict(cmap="BrBG", vmin=-span, vmax=span)),
]

fig = plt.figure(figsize=(12, 6.6), layout="constrained")

for index, (title, values, colours) in enumerate(panels, start=1):
    raster, lon, lat = rasterize(values)
    ax = fig.add_subplot(2, 2, index, projection=ccrs.Robinson())
    ax.set_facecolor("0.85")
    ax.coastlines(linewidth=0.3, color="0.3")
    ax.set_global()
    mesh = ax.pcolormesh(
        lon, lat, raster, shading="auto", transform=ccrs.PlateCarree(), **colours
    )
    ax.set_title(title, fontsize=10)
    fig.colorbar(mesh, ax=ax, shrink=0.72, pad=0.02, label="mm/day", extend="max"
                 if index < 3 else "both")

ax_zonal = fig.add_subplot(2, 2, 4)
ax_zonal.plot(zonal_mean(era5_mean.values), ring_lat, color="#1565c0", lw=1.6,
              label="ERA5")
ax_zonal.plot(zonal_mean(imerg_mean.values), ring_lat, color="#c62828", lw=1.6,
              label="GPM IMERG")
ax_zonal.set_yticks(np.arange(-90, 91, 30))
ax_zonal.set_ylim(-90, 90)
ax_zonal.set_xlabel("precipitation [mm/day]")
ax_zonal.set_ylabel("latitude [deg]")
ax_zonal.set_title("zonal mean, cells with data in both", fontsize=10)
ax_zonal.grid(alpha=0.3)
ax_zonal.legend(frameon=False)

fig.suptitle(
    f"{YEAR} annual mean precipitation, ERA5 against GPM IMERG, level {LEVEL}, "
    "no regridding anywhere",
    fontsize=12,
)

fig.savefig("08_cross_dataset.png", dpi=110, bbox_inches="tight", facecolor="white")
plt.show()

# %% [figure]

# %% [md]
# ## What is left to be careful about
#
# The grid stopped being a problem, which means the remaining problems are
# the interesting ones, and they are all scientific:
#
# - **Neither dataset is the truth.** ERA5 precipitation comes from a weather
#   model held close to observations. IMERG is an estimate from satellites,
#   adjusted with rain gauges where there are any. A difference says that
#   they disagree, not which one is wrong.
# - **One year is short.** Widen `YEAR` to a slice of several years before
#   drawing any conclusion from the pattern.
# - **High latitudes are hard for IMERG.** Snowfall and ice-covered ground are
#   difficult to measure from space, so read the differences there with
#   particular care.
#
# Those are questions about climate, not about file formats, which is the
# point.
#
# !!! note "Sphere or ellipsoid"
#
#     HEALPix can be laid over a sphere or over the WGS 84 ellipsoid. ERA5
#     here uses the sphere, IMERG the ellipsoid, which moves the same cell by
#     up to 14 km. That is less than a tenth of a cell at level 5, so this
#     example ignores it. At fine levels it matters: see
#     [the 3 km example](09_regional_flood.md).
