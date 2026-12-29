"""
What does a finer model add?

BARRA2 is a reanalysis for Australia, and it exists twice: BARRA-R2 with a
grid spacing of about 12 km, and BARRA-C2 with about 4 km. On the hub they
are at HEALPix level 9 and level 10, and they cover different areas.

Comparing them therefore needs two steps that a global dataset does not:
finding the cells that both have, and bringing the finer one to the level of
the coarser one. The example uses the rain around Brisbane at the end of
February 2022, when large parts of the region were flooded.
"""

# %% [md]
# ## Two stores, two domains

# %%
import cartopy.crs as ccrs
import cartopy.feature as cfeature
import matplotlib.pyplot as plt
import numpy as np
import xarray as xr
from healpix_geo import nested

S3 = {"anon": True, "endpoint_url": "https://s3.waterpark.dkrz.de"}
BARRA = "s3://reanalysis/atmos/bom/barra2/barra-{}-v1-wp1.zarr"
R2_LEVEL, C2_LEVEL = 9, 10


def open_barra(name, level):
    return xr.open_zarr(
        BARRA.format(name),
        group=f"1hr/mean/level_{level:02d}",
        storage_options=S3,
        chunks=None,
    )


r2 = open_barra("r2", R2_LEVEL)
c2 = open_barra("c2", C2_LEVEL)

for name, store in (("R2", r2), ("C2", c2)):
    print(f"BARRA-{name}: {store.sizes['cell']:,} cells")

# %% [md]
# ## Find the cells both have
#
# Start at the coarser level. In nested ordering the parent of cell `n` is
# `n // 4`, so the level 9 cells that C2 can provide follow from its cell
# numbers alone. No coordinates are read for this.
#
# Both stores use the WGS 84 ellipsoid, see the
# [previous example](09_regional_flood.md).

# %%
BOX = (150.0, -30.5, 154.5, -25.0)  # lon_min, lat_min, lon_max, lat_max

in_box, _, _ = nested.zone_coverage(BOX, R2_LEVEL, ellipsoid="WGS84")
parents = np.intersect1d(np.asarray(in_box).astype("int64"), r2["cell"].values)
parents = np.intersect1d(parents, c2["cell"].values // 4)

# The four children of every parent, in order.
children = (parents[:, None] * 4 + np.arange(4)).ravel()

print(f"{parents.size} cells at level {R2_LEVEL}, {children.size} at level {C2_LEVEL}")

# %% [md]
# ## Three days of rain
#
# The stores have hourly mean rates in kg m-2 s-1. The mean over the period
# times its length in seconds is the total in millimetres. Use the mean
# rather than `sum`, because `sum` turns a cell without data into a cell
# without rain.

# %%
HOURS = slice("2022-02-26", "2022-02-28")  # UTC


def total(rate):
    return (rate.mean("time") * rate.sizes["time"] * 3600).load()


rain_r2 = total(r2["pr"].sel(time=HOURS).sel(cell=parents))
rain_c2 = total(c2["pr"].sel(time=HOURS).sel(cell=children))

# %% [md]
# ## Bring C2 to level 9
#
# Four children in a row make one parent, so this is the average from the
# [pyramid example](07_pyramid_levels.md). The coordinates are dropped first
# and the cell numbers of the parents attached afterwards.

# %%
rain_c2_coarse = (
    rain_c2.drop_vars(list(rain_c2.coords))
    .coarsen(cell=4)
    .mean()
    .assign_coords(cell=parents)
)
difference = rain_c2_coarse - rain_r2

for name, rain in (
    (f"R2, level {R2_LEVEL}", rain_r2),
    (f"C2, level {C2_LEVEL}", rain_c2),
    (f"C2 averaged to {R2_LEVEL}", rain_c2_coarse),
):
    print(f"{name:17s} mean {float(rain.mean()):4.0f} mm, "
          f"wettest cell {float(rain.max()):5.0f} mm")

# %% [md]
# Averaging leaves the mean of C2 as it was, because the cells are equally
# large, and can only lower its maximum. So the maxima of two datasets are
# comparable only at the same level. What still differs between the last line
# and R2 comes from the models, not from the grid.
#
# ## The plot

# %%
lon = np.linspace(BOX[0], BOX[2], 800)
lat = np.linspace(BOX[3], BOX[1], 800)
mesh_lon, mesh_lat = np.meshgrid(lon, lat)


def rasterize(field, level):
    cells = nested.lonlat_to_healpix(
        mesh_lon.ravel(), mesh_lat.ravel(), level, ellipsoid="WGS84"
    )
    return field.reindex(cell=cells.astype("int64")).values.reshape(mesh_lat.shape)


vmax = float(np.nanpercentile(rain_c2, 99.5))
span = float(np.nanpercentile(np.abs(difference), 99.5))
rainy = dict(cmap="YlGnBu", vmin=0, vmax=vmax)
panels = [
    ("BARRA-R2, level 9", rain_r2, R2_LEVEL, rainy, "max"),
    ("BARRA-C2, level 10", rain_c2, C2_LEVEL, rainy, "max"),
    ("C2 averaged to level 9, minus R2", difference, R2_LEVEL,
     dict(cmap="BrBG", vmin=-span, vmax=span), "both"),
]

fig = plt.figure(figsize=(11, 10.4), layout="constrained")
for index, (title, field, level, colours, extend) in enumerate(panels, start=1):
    ax = fig.add_subplot(2, 2, index, projection=ccrs.PlateCarree())
    ax.set_extent([BOX[0], BOX[2], BOX[1], BOX[3]], crs=ccrs.PlateCarree())
    ax.set_facecolor("0.85")
    mesh = ax.pcolormesh(lon, lat, rasterize(field, level), shading="auto",
                         transform=ccrs.PlateCarree(), **colours)
    ax.add_feature(cfeature.COASTLINE.with_scale("50m"), linewidth=0.8)
    ax.plot(153.03, -27.47, "o", color="#c62828", ms=5, transform=ccrs.PlateCarree())
    ax.text(152.95, -27.47, "Brisbane", ha="right", va="center", fontsize=9,
            transform=ccrs.PlateCarree(),
            bbox=dict(facecolor="white", alpha=0.7, edgecolor="none", pad=1.5))
    ax.set_title(title, fontsize=10)
    fig.colorbar(mesh, ax=ax, shrink=0.8, pad=0.02, extend=extend, label="mm")

ax = fig.add_subplot(2, 2, 4)
percent = np.linspace(0, 100, 401)
for label, rain, style in (
    ("R2, level 9", rain_r2, dict(color="black", lw=2)),
    ("C2, level 10", rain_c2, dict(color="#1565c0", lw=1.5)),
    ("C2 averaged to level 9", rain_c2_coarse, dict(color="#1565c0", lw=1.5, ls="--")),
):
    ax.plot(percent, np.nanpercentile(rain, percent), label=label, **style)
ax.set_xlabel("percentage of the area with less rain")
ax.set_ylabel("precipitation [mm]")
ax.set_title("distribution over the box", fontsize=10)
ax.grid(alpha=0.3)
ax.legend(frameon=False)

fig.suptitle("Precipitation, 26 to 28 February 2022 (UTC)", fontsize=12)
fig.savefig("10_regional_resolution.png", dpi=110, bbox_inches="tight",
            facecolor="white")
plt.show()

# %% [figure]

# %% [md]
# ## What the grid can and cannot tell you
#
# In the last panel, the gap between the solid and the dashed blue line is
# what one HEALPix level adds. The gap between the dashed blue and the black
# line is what the finer model does differently.
#
# Level 10 cells are about 6 km wide, so the hub already averages a little
# over the 4 km grid of BARRA-C2. For single convective cells, the original
# model output remains the better source.
