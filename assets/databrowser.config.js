/*
 * Freva Data Browser embed configuration.
 *
 * This is the single place to tune the embedded Data Browser.
 */
export default {
  // Backend
  apiBase: "https://freva.dkrz.de/api/freva-nextgen/databrowser",

  // Default metadata flavour.
  flavour: "waterpark",

  // Public, read-only demo
  authEnabled: false,
  enableHeavyOps: false,

  // Mirror the active query (flavour + facets + time + bbox) into the page URL
  // so a link reproduces the exact view, and read it back on load. Safe here
  syncUrl: true,

  // Scope: Waterpark-only "hosted filtered instance"
  baseFilters: { project: "waterpark" },

  // the scope value renders locked and survives "Clear all". Set true to let
  // a user take it off and see the wider archive.
  scopeRemovable: false,

  // Land on the metadata overview rather than the file list for the first time
  // user. Always a user's own choice wins on every later visit.
  defaultLayout: "overview",

  // How the overview is laid out before a visitor rearranges it. The names
  // are those of the waterpark flavour (catalogue/bin/waterpark-flavour):
  // collection = data_type (the bucket), resolution = grid_id (HEALPix level),
  // driving_model = the global model a regional run is driven by,
  // frequency = time_frequency, statistic = time_aggregation.
  overview: {
    order: [
      "collection",
      "product",
      "variable",
      "frequency",
      "statistic",
      "resolution",
      "experiment",
      "model",
      "realm",
      "driving_model",
      "__time",
      "__bbox",
    ],
    // Everything not listed here moves under "Show additional facets".
    mainFacets: [
      "collection",
      "product",
      "variable",
      "frequency",
      "statistic",
      "resolution",
      "experiment",
      "model",
      "realm",
      "driving_model",
      "__time",
      "__bbox",
    ],
  },

  // Descriptions shown when hovering a facet value. Keyed by the freva facet
  // name, so they hold whatever the flavour calls the facet.
  metadata: {
    data_type: {
      observations: "Satellite and station based observations",
      reanalysis: "Reanalyses: models constrained by observations",
      global: "Global simulations",
      regional: "Regional simulations (downscaling)",
    },
    product: {
      cmorph: "NOAA CPC CMORPH precipitation, 60S-60N, 30 min",
      "gpm-imerg": "NASA GPM IMERG precipitation, 30 min",
      ceres: "NASA CERES radiative fluxes, hourly",
      "icon-dream": "DWD ICON-DREAM global reanalysis",
      era5: "ECMWF ERA5 reanalysis",
      "era5-land": "ECMWF ERA5-Land reanalysis (land only)",
      nukleus: "NUKLEUS regional climate simulations for Central Europe (CEU-3, 3 km)",
    },
    driving_model: {
      "ec-earth-consortium-ec-earth3-veg": "Global model EC-Earth3-Veg (EC-Earth consortium)",
      "ecmwf-era5": "ERA5 reanalysis (evaluation runs)",
      "miroc-miroc6": "Global model MIROC6 (MIROC)",
      "mpi-m-mpi-esm1-2-hr": "Global model MPI-ESM1-2-HR (MPI-M)",
    },
    grid_id: {
      level_00: "HEALPix level 0, about 6500 km",
      level_01: "HEALPix level 1, about 3300 km",
      level_02: "HEALPix level 2, about 1600 km",
      level_03: "HEALPix level 3, about 800 km",
      level_04: "HEALPix level 4, about 400 km",
      level_05: "HEALPix level 5, about 200 km",
      level_06: "HEALPix level 6, about 100 km",
      level_07: "HEALPix level 7, about 50 km",
      level_08: "HEALPix level 8, about 25 km",
      level_09: "HEALPix level 9, about 13 km",
      level_10: "HEALPix level 10, about 6 km",
      level_11: "HEALPix level 11, about 3 km",
      level_12: "HEALPix level 12, about 1.6 km",
    },
  },

  // Brand
  brand: {
    title: "Data Browser",
    showMark: false,
    description: "",
  },


  // Theme: the site accent (src/styles/theme.css). The widget's OWN day/night
  // toggle is disabled; web/site.js keeps it in step with the site's.
  features: {
    themeToggle: false,
    footer: false,
  },
  theme: {
    both: {
      accent: "var(--sl-color-accent, #0e7c7b)",
      "accent-2": "var(--sl-color-accent-high, #0a4f50)",
    },
  },
};
