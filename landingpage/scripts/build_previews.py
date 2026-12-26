"""Draw the pictures on the cards of the STAC Browser, from the data itself.

    python scripts/build_previews.py [--only NAME ...] [--out assets/previews]

One picture per bucket (``observations.webp``) and per product
(``observations-cmorph.webp``). ``catalogue/bin/waterpark-stac`` links the ones
it finds; a bucket or product without a picture has a plain card. To add one,
add a line to PICTURES and run the ``previews`` workflow.

Reads the public stores over HTTPS, only the cells in view.
"""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

import cartopy.crs as ccrs
import cartopy.feature as cfeature
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import xarray as xr
from healpix_geo import nested
from matplotlib.colors import LinearSegmentedColormap, Normalize, PowerNorm
from PIL import Image
from scipy.ndimage import gaussian_filter

HUB = "https://s3.waterpark.dkrz.de"
OBS = "observations/atmos/gridded/satellite"
SIZE = (800, 450)
SHARPER = 2  # drawn this much larger, then scaled down
NIGHT = "#0a1826"
SEA = "#10273b"
LAND = "#2b4357"
COAST = "#a9bccb"
BLOCK = 65536  # cells are read in blocks of a chunk

RAIN = LinearSegmentedColormap.from_list(
    "rain",
    [(0.0, "#1b6ca800"), (0.08, "#2b8cc4b0"), (0.3, "#35c4d7"),
     (0.55, "#f4e04d"), (0.8, "#f0702d"), (1.0, "#d81e5b")],
)
WIND = LinearSegmentedColormap.from_list(
    "wind", ["#0d2136", "#17496b", "#1f8a9e", "#7fd6b5", "#f7f3c4", "#ff9d5c"]
)
SUN = LinearSegmentedColormap.from_list(
    "sun", ["#0a1826", "#1d3a5c", "#5b6f8f", "#c9b48a", "#f8dc8c", "#fffbe6"]
)
# Little heat leaves the earth where clouds are high and cold: they are white.
CLOUD_TOPS = LinearSegmentedColormap.from_list(
    "cloud_tops", ["#ffffff", "#b9d3e6", "#4f86b3", "#1c4468", "#c4713a", "#ffd08a"]
)


@dataclass(frozen=True)
class Picture:
    """What to draw. *view*: (lon, lat) of the centre, and the height in km."""

    store: str
    group: str
    variables: tuple[str, ...]
    time: str
    view: tuple[float, float, float]
    cmap: object
    norm: Normalize
    globe: bool = False
    scale: float = 1.0
    offset: float = 0.0
    borders: bool = False


IMERG = f"{OBS}/nasa-gsfc/gpm-imerg/gpm-imerg-final-v07b-wp1.zarr"
CMORPH = f"{OBS}/noaa-cpc/cmorph/cmorph-cdr-v1-0-wp1.zarr"
CERES = f"{OBS}/nasa-larc/ceres/ceres-syn1deg-ed4b-wp1.zarr"
ERA5 = "reanalysis/atmos/ecmwf/era5/era5-wp0.zarr"
ERA5_LAND = "reanalysis/land/ecmwf/era5-land/era5-land-wp0.zarr"
ICON_DREAM = "reanalysis/atmos/dwd/icon-dream/icon-dream-global-v1-wp1.zarr"
NUKLEUS = "regional/atmos/cordex/ceu-3/evaluation/nukleus-gerics-era5-wp1.zarr"
PER_HOUR, PER_DAY = 3600.0, 86400.0  # kg m-2 s-1 to mm

PICTURES = {
    # typhoon Hagibis south of Japan
    "observations": Picture(
        IMERG, "30min/mean/level_09", ("pr",), "2019-10-10T06:00", (140, 15, 0),
        RAIN, PowerNorm(0.5, 0.1, 14), globe=True, scale=PER_HOUR),
    "observations-gpm-imerg": Picture(
        IMERG, "30min/mean/level_09", ("pr",), "2019-10-10T06:00", (139, 25, 2600),
        RAIN, PowerNorm(0.6, 0.2, 30), scale=PER_HOUR),
    # hurricane Dorian over the Bahamas
    "observations-cmorph": Picture(
        CMORPH, "30min/mean/level_10", ("pr",), "2019-09-02T06:00", (-73, 27, 2800),
        RAIN, PowerNorm(0.6, 0.2, 30), scale=PER_HOUR),
    "observations-ceres": Picture(
        CERES, "1hr/mean/level_07", ("rlut",), "2019-08-15T12:00", (20, 5, 0),
        CLOUD_TOPS, Normalize(130, 370), globe=True),
    # four tropical cyclones in the Atlantic at once
    "reanalysis": Picture(
        ERA5, "1hr/point/level_07", ("uas", "vas"), "2018-09-12T12:00", (-48, 25, 0),
        WIND, Normalize(0, 22), globe=True),
    # the heat dome over western Canada
    "reanalysis-era5": Picture(
        ERA5, "1hr/point/level_07", ("tas",), "2021-06-29T00:00", (-112, 47, 4600),
        "Spectral_r", Normalize(4, 44), offset=-273.15),
    # the European heat wave of July 2022
    "reanalysis-era5-land": Picture(
        ERA5_LAND, "1hr/point/level_09", ("tas",), "2022-07-19T14:00", (6, 47, 2300),
        "Spectral_r", Normalize(8, 42), offset=-273.15),
    # sunlight at the ground: clouds are dark
    "reanalysis-icon-dream": Picture(
        ICON_DREAM, "1hr/mean/level_09", ("rsds",), "2018-09-12T15:00", (-42, 30, 6500),
        SUN, Normalize(0, 950)),
    # the rain behind the floods of June 2013
    "regional": Picture(
        NUKLEUS, "day/mean/level_11", ("pr",), "2013-06-01T12:00", (11.0, 48.6, 520),
        RAIN, PowerNorm(0.75, 1, 90), scale=PER_DAY, borders=True),
    # a clear, very cold night: every valley shows
    "regional-nukleus": Picture(
        NUKLEUS, "1hr/point/level_11", ("tas",), "2012-02-06T06:00", (10.4, 47.7, 330),
        "Spectral_r", Normalize(-36, -6), offset=-273.15, borders=True),
}


def pixels(picture: Picture) -> tuple[ccrs.Projection, list[float], np.ndarray, np.ndarray]:
    """The projection, its extent, and lon and lat of every pixel (NaN: space)."""
    width, height = (n * SHARPER for n in SIZE)
    lon, lat, high = picture.view
    if picture.globe:
        projection = ccrs.Orthographic(lon, lat)
        half = 6378137.0 * 1.06
    else:
        projection = ccrs.LambertAzimuthalEqualArea(lon, lat)
        half = high * 1000 / 2
    wide = half * width / height
    x = np.linspace(-wide, wide, width)
    y = np.linspace(half, -half, height)
    points = ccrs.PlateCarree().transform_points(projection, *np.meshgrid(x, y))
    lons, lats = points[..., 0], points[..., 1]
    bad = ~(np.isfinite(lons) & np.isfinite(lats))
    lons[bad] = lats[bad] = np.nan
    return projection, [-wide, wide, -half, half], lons, lats


def read(ds: xr.Dataset, variable: str, when: int, positions: np.ndarray) -> np.ndarray:
    """The values at sorted unique *positions*, block by block."""
    out = np.empty(positions.size, "float32")
    blocks = positions // BLOCK
    for block in np.unique(blocks):
        here = blocks == block
        values = ds[variable].isel(time=when, cell=slice(block * BLOCK, (block + 1) * BLOCK))
        out[here] = values.values[positions[here] - block * BLOCK]
    return out


def field(picture: Picture, lons: np.ndarray, lats: np.ndarray) -> np.ndarray:
    """The data on the pixels; NaN where there is none."""
    level = int(picture.group.rsplit("_", 1)[1])
    ds = xr.open_dataset(f"{HUB}/{picture.store}", engine="zarr", group=picture.group,
                         chunks=None)
    times = ds["time"].values
    when = int(np.abs(times - np.datetime64(picture.time)).argmin())
    if abs(times[when] - np.datetime64(picture.time)) > np.timedelta64(1, "D"):
        raise ValueError(f"{picture.store}: nothing near {picture.time}")
    seen = np.isfinite(lons)
    cells = nested.lonlat_to_healpix(lons[seen], lats[seen], level).astype("int64")
    wanted, back = np.unique(cells, return_inverse=True)
    if ds.sizes["cell"] == 12 * 4**level:
        positions, there = wanted, np.ones(wanted.size, bool)
    else:  # regional stores hold only some cells and say which
        name = next(n for n in ("cell", "cell_ids") if n in ds.variables)
        have = ds[name].values.astype("int64")
        positions = np.searchsorted(have, wanted).clip(max=have.size - 1)
        there = have[positions] == wanted
    values = np.full(wanted.size, np.nan)
    parts = [read(ds, v, when, positions[there]) for v in picture.variables]
    values[there] = np.hypot(*parts) if len(parts) == 2 else parts[0]
    out = np.full(lons.shape, np.nan)
    out[seen] = (values * picture.scale + picture.offset)[back]
    valid = np.isfinite(out)
    print(f"  {np.datetime_as_string(times[when], 'm')}, {100 * valid.mean():.0f} % of the "
          f"pixels, 1/50/99 %: {np.nanpercentile(out, [1, 50, 99]).round(2)}", flush=True)
    return out


def smooth(picture: Picture, values: np.ndarray, extent: list[float]) -> np.ndarray:
    """Blur the edges of cells that are several pixels wide; keeps gaps as gaps."""
    level = int(picture.group.rsplit("_", 1)[1])
    cell = 6371000 * np.sqrt(4 * np.pi / (12 * 4**level))
    wide = cell / ((extent[3] - extent[2]) / values.shape[0])
    if wide < 3:
        return values
    valid = np.isfinite(values)
    weight = gaussian_filter(valid.astype(float), 0.5 * wide)
    total = gaussian_filter(np.where(valid, values, 0.0), 0.5 * wide)
    return np.where(valid, total / np.maximum(weight, 1e-6), np.nan)


def draw(picture: Picture, target: Path) -> None:
    """Draw one picture."""
    projection, extent, lons, lats = pixels(picture)
    values = smooth(picture, field(picture, lons, lats), extent)
    width, height = SIZE
    figure = plt.figure(figsize=(width / 100, height / 100), dpi=100 * SHARPER,
                        facecolor=NIGHT)
    ax = figure.add_axes((0, 0, 1, 1), projection=projection, facecolor=NIGHT)
    ax.set_xlim(extent[:2])
    ax.set_ylim(extent[2:])
    ax.spines["geo"].set_visible(False)
    detail = "110m" if picture.globe else "50m"
    ground = np.where(np.isfinite(lons), 1.0, np.nan)
    ax.imshow(ground, extent=extent, cmap=matplotlib.colors.ListedColormap([SEA]), zorder=0)
    ax.add_feature(cfeature.LAND.with_scale(detail), facecolor=LAND, zorder=1)
    ax.imshow(np.ma.masked_invalid(values), extent=extent, cmap=picture.cmap,
              norm=picture.norm, zorder=2, interpolation="nearest")
    ax.add_feature(cfeature.COASTLINE.with_scale(detail), edgecolor=COAST, linewidth=0.5,
                   zorder=3)
    if picture.borders:
        ax.add_feature(cfeature.BORDERS.with_scale("50m"), edgecolor=COAST, linewidth=0.6,
                       zorder=3)
    figure.canvas.draw()
    image = Image.fromarray(np.asarray(figure.canvas.buffer_rgba())).convert("RGB")
    plt.close(figure)
    image.resize(SIZE, Image.Resampling.LANCZOS).save(target, quality=82, method=6)


def main() -> int:
    """Draw all pictures, or those named with --only."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--only", nargs="*", default=[], metavar="NAME")
    parser.add_argument("--out", type=Path, default=Path("assets/previews"))
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    failed = []
    for name in args.only or PICTURES:
        print(name, flush=True)
        try:
            draw(PICTURES[name], args.out / f"{name}.webp")
        except Exception as error:  # one missing store must not stop the others
            print(f"::error::{name}: {type(error).__name__}: {error}", flush=True)
            failed.append(name)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
