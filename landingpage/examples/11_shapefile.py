"""
Cut out a country with a shapefile

Real regions are not boxes. Countries, river basins and forest districts come
as polygons, usually in a shapefile. Masking a HEALPix store with one takes
the same tools as any other grid: `geopandas` reads the file and `regionmask`
tests which cell centres lie inside.

The example cuts Argentina, together with the Islas Malvinas / Falkland
Islands, out of ERA5-Land.
"""

# %% [md]
# ## Read the shapefile
#
# The borders come from [Natural Earth](https://www.naturalearthdata.com/).
# Cartopy downloads the file and returns its path. To use your own region,
# set `path` to your `.shp` file and choose the rows you need.

# %%
import cartopy.crs as ccrs
import geopandas as gpd
import matplotlib.pyplot as plt
import numpy as np
import regionmask
import xarray as xr
from cartopy.io import shapereader
from healpix_geo import nested

path = shapereader.natural_earth("50m", "cultural", "admin_0_countries")
countries = gpd.read_file(path).to_crs("EPSG:4326")  # degrees, whatever the file has

selected = countries[countries["ADM0_A3"].isin(["ARG", "FLK"])]
region = gpd.GeoDataFrame(geometry=[selected.union_all()], crs=countries.crs)

print(selected[["ADM0_A3", "NAME_LONG"]].to_string(index=False))

# %% [md]
# Natural Earth lists the islands as an entry of their own, so selecting
# `ARG` alone would leave them out. Argentina and the United Kingdom both
# claim them. Every border dataset takes a decision in such cases: look at
# what yours contains, and say in your work which regions you used.
#
# ## From polygon to cells
#
# Testing all three million cells of level 9 against a detailed coastline
# would be wasteful. First take the cells that cover the bounding box, then
# test only those.

# %%
def cells_in_region(region, level):
    """HEALPix cells whose centre lies inside the region, and all in its box."""
    box, _, _ = nested.zone_coverage(tuple(region.total_bounds), level)
    box = np.sort(np.asarray(box).astype("int64"))
    lon, lat = nested.healpix_to_lonlat(box.astype("uint64"), level)
    lon = (np.asarray(lon) + 180) % 360 - 180  # -180 to 180, like the shapefile

    # Two coordinates along one dimension: regionmask sees a list of points.
    lon = xr.DataArray(lon, dims="cell")
    lat = xr.DataArray(np.asarray(lat), dims="cell")
    inside = regionmask.mask_geopandas(region, lon, lat).notnull().values
    return box[inside], box


LEVEL = 9
cells, box = cells_in_region(region, LEVEL)
cell_area = 510.07e6 / (12 * 4**LEVEL)  # km2, the same for every cell

print(f"{box.size} cells in the bounding box, {cells.size} in the region")
print(f"area: {cells.size * cell_area / 1e6:.2f} million km2")

# %% [md]
# The area is the number of cells times a constant, which makes a quick
# check of the mask: about 2.8 million km2 is right.
#
# !!! note "Small regions"
#
#     A cell counts if its centre is inside. For a country that is fine. A
#     region of only a few cells is better served by a finer level, or by
#     weights for the part of each cell that the polygon covers.
#
# ## One month, one map

# %%
S3 = {"anon": True, "endpoint_url": "https://s3.waterpark.dkrz.de"}
URL = "s3://reanalysis/land/ecmwf/era5-land/era5-land-wp0.zarr"


def open_level(level):
    return xr.open_zarr(
        URL, group=f"mon/mean/level_{level:02d}", storage_options=S3, chunks=None
    )


fine = open_level(LEVEL)["tas"]
january = fine.sel(time="2022-01").squeeze("time").isel(cell=cells).load() - 273.15

print(f"January 2022: {float(january.mean()):.1f} degC")

# %% [md]
# The mean needs no weights, because all cells are equally large.
#
# !!! warning "A mask saves memory, not always download"
#
#     In this store one chunk holds the whole globe for one month. However
#     small the region, level 9 costs 25 MB per month before compression.
#     `fine.encoding["chunks"]` shows the chunks of a variable. If they are
#     that large, use a fine level for a single map and a coarser one for a
#     time series.
#
# ## A year, at a coarser level
#
# The same function gives the cells for level 7, where a month is 16 times
# smaller. The bounding box is there to show what the shapefile changes: it
# also contains Chile, Uruguay, and parts of Paraguay, Bolivia and Brazil.

# %%
coarse = open_level(7)["tas"].sel(time="2022").load() - 273.15
coarse_cells, coarse_box = cells_in_region(region, 7)

in_region = coarse.isel(cell=coarse_cells).mean("cell")
in_box = coarse.isel(cell=coarse_box).mean("cell")

for month, a, b in zip(in_region["time"].dt.month.values, in_region.values, in_box.values):
    print(f"2022-{month:02d}  region {a:5.1f}  box {b:5.1f} degC")

# %% [md]
# ## The plot

# %%
WEST, SOUTH, EAST, NORTH = region.total_bounds
lon = np.linspace(WEST - 2, EAST + 2, 700)
lat = np.linspace(NORTH + 1, SOUTH - 1, 1100)
mesh_lon, mesh_lat = np.meshgrid(lon, lat)
pixels = nested.lonlat_to_healpix(mesh_lon.ravel(), mesh_lat.ravel(), LEVEL)

# Pixels whose cell is not in the selection become NaN.
raster = january.assign_coords(cell=cells).reindex(cell=pixels.astype("int64"))
raster = raster.values.reshape(mesh_lat.shape)

fig = plt.figure(figsize=(11, 7), layout="constrained")
grid = fig.add_gridspec(1, 2, width_ratios=[1, 1.25])

ax = fig.add_subplot(grid[0], projection=ccrs.PlateCarree())
ax.set_extent([lon[0], lon[-1], lat[-1], lat[0]], crs=ccrs.PlateCarree())
ax.add_geometries(countries.geometry, crs=ccrs.PlateCarree(), facecolor="0.93",
                  edgecolor="0.6", linewidth=0.5)
mesh = ax.pcolormesh(lon, lat, raster, cmap="RdYlBu_r", shading="auto",
                     transform=ccrs.PlateCarree(), zorder=2)
ax.add_geometries(region.geometry, crs=ccrs.PlateCarree(), facecolor="none",
                  edgecolor="black", linewidth=0.8, zorder=3)
ax.set_aspect(1 / np.cos(np.deg2rad(38)))
ax.set_title("January 2022, level 9", fontsize=10)
fig.colorbar(mesh, ax=ax, shrink=0.7, pad=0.02, label="2 m temperature [°C]")

ax = fig.add_subplot(grid[1])
months = in_region["time"].dt.month
ax.plot(months, in_region, "o-", color="#c62828", label="inside the shapefile")
ax.plot(months, in_box, "o--", color="0.5", label="bounding box")
ax.set_xticks(range(1, 13), list("JFMAMJJASOND"))
ax.set_ylabel("2 m temperature [°C]")
ax.set_title("monthly means 2022, level 7", fontsize=10)
ax.grid(alpha=0.3)
ax.legend(frameon=False)

fig.suptitle("ERA5-Land, Argentina with the Islas Malvinas / Falkland Islands",
             fontsize=12)
fig.savefig("11_shapefile.png", dpi=110, bbox_inches="tight", facecolor="white")
plt.show()

# %% [figure]

# %% [md]
# ## On other stores
#
# Two details depend on the store, and both are covered in
# [the 3 km example](09_regional_flood.md):
#
# - ERA5-Land is global, so `isel(cell=...)` works with cell numbers. On a
#   regional store use `sel(cell=...)`, with the cells the store has.
# - ERA5-Land uses the sphere. For a store on the WGS 84 ellipsoid, pass
#   `ellipsoid="WGS84"` to each `nested` function.
#
# For several regions at once, such as all provinces of a country, keep the
# rows of the shapefile separate and use `regionmask.mask_3D_geopandas`. It
# returns one mask per row.
