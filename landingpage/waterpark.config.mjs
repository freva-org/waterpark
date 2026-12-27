// Everything that makes this site the Waterpark at DKRZ, apart from its pages.
// The options are explained in packages/waterpark/README.md.
import { nav } from "./src/nav.mjs";

const FREVA = "https://freva.dkrz.de";
const CATALOGUES = "https://raw.githubusercontent.com/freva-org/waterpark/catalogues";

export default {
  title: "Waterpark",
  description: "The HEALPix data hub on S3",
  logo: { src: "./assets/logo.svg", alt: "Waterpark" },
  favicon: "/assets/favicon.ico",
  support: "waterpark@support.dkrz.de",

  s3: { endpoint: "https://s3.waterpark.dkrz.de" },
  buckets: "buckets.toml",
  // Written by the crawl workflow, like the catalogue.
  searchIndex: `${CATALOGUES}/search/dataset-tree-search-index.json`,
  catalogue: { url: `${CATALOGUES}/stac/catalog.json`, settings: "assets/stac-browser.config.js" },
  databrowser: { settings: "assets/databrowser.config.js" },

  features: { python: true, notebook: true, newsletter: true, announcements: true },
  python: {
    label: "Waterpark Python (xarray, Dask, Cartopy, freva-client)",
    connectOrigins: [FREVA],
  },
  notebook: {
    title: "Waterpark data",
    start: "era5_july_2021.ipynb",
    // The second one is written by scripts/build_examples.py --notebooks.
    seeds: ["notebooks", ".cache/notebooks"],
    icon: "assets/icons/tree.svg",
  },

  starlight: {
    sidebar: nav,
    head: [{ tag: "link", attrs: { rel: "apple-touch-icon", href: "/assets/apple-touch-icon.png" } }],
    customCss: ["./src/styles/providers.css"],
  },

  staticDirs: {
    assets: "assets",
    // Example scripts offered for download next to their figures.
    "assets/examples": ".cache/examples/assets/examples",
  },
  // Served next to the site by nginx.
  links: { exclude: ["/tech/**", "/api/**"] },
};
