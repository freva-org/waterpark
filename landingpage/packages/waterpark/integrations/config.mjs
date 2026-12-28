/**
 * The options of a Waterpark site (waterpark.config.mjs), checked and with
 * their defaults filled in.
 *
 *   title          required
 *   description    one line, for search engines
 *   logo           a path, or { src, alt }
 *   favicon        address on the site, e.g. "/favicon.ico"
 *   support        email address, shown in the footer
 *
 *   s3             { endpoint, style }: https:// address of the object store;
 *                  style is "path" (default) or "virtual-host". Browsers read it
 *                  directly, so it must allow the site's origin (CORS).
 *   buckets        path of a buckets.toml, or the same as a list of
 *                  { name, title, label, href, locked }
 *   searchIndex    address of a search index for the dataset tree
 *   catalogue      { url, settings }: a static STAC catalogue (.../catalog.json)
 *                  or a STAC API. `settings` is an optional .js file of the
 *                  site with further options of the STAC Browser.
 *   databrowser    Freva's Data Browser: its options ({ apiBase, ... }), or
 *                  { settings } with a .js file of the site
 *
 *   announcements  { url }: the JSON file with the notices above the header, by
 *                  default /api/announcements on the server of the site
 *
 *   features       what to switch on or off, see FEATURES below
 *   python         { label, packages, addons, optionalAddons, connectOrigins,
 *                  indexUrl }: Python in the browser
 *   notebook       { title, start, seeds, icon }: the notebook. `seeds` are
 *                  folders with .ipynb files, `start` is the one that opens.
 *
 *   starlight      further options of Starlight: sidebar, customCss, social, ...
 *   markdown       further options of the Markdown processor: remarkPlugins, ...
 *   staticDirs     { address: folder } to serve besides public/
 *   links          { exclude }: addresses the link checker must not check
 *
 * Addresses starting with "/" are relative to the site; the `base` of the
 * Astro configuration is added to them.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { checkBuckets, parseBuckets } from "../scripts/buckets.mjs";

const FEATURES = {
  tree: true, // the dataset tree (needs `s3` and `buckets`)
  inspector: true, // "View metadata"
  globe: true, // "Visualise", on gridlook.pages.dev
  python: false, // runnable code blocks; needs `waterpark prepare`
  notebook: false, // JupyterLite; needs `python`
  newsletter: false, // needs listmonk behind /api/newsletter/
  announcements: false, // on if there is `announcements`; else needs a JSON file behind /api/announcements
  mermaid: true, // diagrams in Markdown
};

const PYTHON = {
  profile: "freva-client",
  label: "Python (xarray, Dask, Cartopy)",
  packages: ["xarray", "zarr", "fsspec", "numcodecs", "cftime", "numpy", "micropip", "freva_client", "py_oidc_auth_client"],
  addons: ["cartopy-natural-earth-110m", "dask"],
  optionalAddons: ["cartopy-natural-earth-110m"],
  connectOrigins: [],
  indexUrl: "https://cdn.jsdelivr.net/pyodide/v314.0.6/full/",
};

const OPTIONS = {
  title: "string", description: "string", logo: ["string", "object"], favicon: "string", support: "string",
  s3: "object", buckets: ["string", "array"], searchIndex: "string", catalogue: "object", databrowser: "object",
  announcements: "object",
  features: "object", python: "object", notebook: "object", starlight: "object", markdown: "object", staticDirs: "object", links: "object",
};
const NESTED = {
  s3: ["endpoint", "style"],
  catalogue: ["url", "settings"],
  announcements: ["url"],
  features: Object.keys(FEATURES),
  python: Object.keys(PYTHON),
  notebook: ["title", "start", "seeds", "icon"],
  links: ["exclude"],
};

const kind = (value) => (Array.isArray(value) ? "array" : value === null ? "null" : typeof value);
const address = (value) => typeof value === "string" && (/^https?:\/\/[^/]/.test(value) || /^\/(?!\/)/.test(value));

/** Check `user` and fill in the defaults. Throws with all mistakes in it, so that a typo stops the build. */
export function resolveConfig(user, root = process.cwd()) {
  const errors = [];
  const given = user ?? {};
  for (const [key, value] of Object.entries(given)) {
    if (!(key in OPTIONS)) errors.push(`unknown option "${key}"`);
    else if (value !== undefined && ![OPTIONS[key]].flat().includes(kind(value))) errors.push(`${key} must be: ${[OPTIONS[key]].flat().join(" or ")}`);
    else if (NESTED[key]) {
      for (const inner of Object.keys(value ?? {})) if (!NESTED[key].includes(inner)) errors.push(`unknown option "${key}.${inner}"`);
    }
  }
  if (!given.title) errors.push("title is missing");
  for (const [name, on] of Object.entries(given.features ?? {})) if (typeof on !== "boolean") errors.push(`features.${name} must be true or false`);
  if (given.s3 && !/^https?:\/\/[^/]/.test(given.s3.endpoint ?? "")) errors.push("s3.endpoint must be an https:// address");
  if (given.s3?.style && !["path", "virtual-host"].includes(given.s3.style)) errors.push('s3.style must be "path" or "virtual-host"');
  if (given.catalogue && !address(given.catalogue.url)) errors.push('catalogue.url must be an https:// address, or start with "/"');
  if (given.announcements && !address(given.announcements.url)) errors.push('announcements.url must be an https:// address, or start with "/"');
  if (given.searchIndex !== undefined && !address(given.searchIndex)) errors.push('searchIndex must be an https:// address, or start with "/"');
  if (given.databrowser && !given.databrowser.settings && !address(given.databrowser.apiBase)) errors.push("databrowser needs an apiBase, or settings");
  for (const [option, file] of [["catalogue.settings", given.catalogue?.settings], ["databrowser.settings", given.databrowser?.settings]]) {
    if (file !== undefined && !siteFile(file, root)) errors.push(`${option}: there is no ${file}`);
  }

  let buckets = [];
  if (Array.isArray(given.buckets)) {
    try {
      buckets = checkBuckets(given.buckets, "buckets");
    } catch (error) {
      errors.push(error.message);
    }
  } else if (typeof given.buckets === "string") {
    const file = resolve(root, given.buckets);
    if (!existsSync(file)) errors.push(`buckets: there is no ${given.buckets}`);
    else {
      try {
        buckets = parseBuckets(readFileSync(file, "utf8"), given.buckets);
      } catch (error) {
        errors.push(error.message);
      }
    }
  }
  if (buckets.length && !given.s3) errors.push("buckets need s3.endpoint");

  const features = { ...FEATURES, announcements: Boolean(given.announcements), ...given.features };
  if (!buckets.length) {
    if (given.features?.tree) errors.push("features.tree needs buckets");
    features.tree = false;
  }
  if (features.notebook && !features.python) errors.push("features.notebook needs features.python");
  if (features.notebook && !given.s3) errors.push("features.notebook needs s3.endpoint");
  if (errors.length) throw new Error(`waterpark.config.mjs:\n  ${errors.join("\n  ")}`);

  return {
    description: "",
    searchIndex: undefined,
    ...given,
    root,
    logo: typeof given.logo === "string" ? { src: given.logo, alt: given.title } : given.logo,
    s3: given.s3 && { endpoint: given.s3.endpoint.replace(/\/+$/, ""), style: given.s3.style ?? "path" },
    buckets,
    features,
    python: { ...PYTHON, ...given.python },
    notebook: { title: given.title, seeds: ["notebooks"], ...given.notebook },
    starlight: given.starlight ?? {},
    markdown: given.markdown ?? {},
    staticDirs: given.staticDirs ?? {},
    links: { exclude: given.links?.exclude ?? [] },
  };
}

/** A file the site serves: in the project itself (see staticDirs) or in public/. */
export function siteFile(path, root) {
  const clean = path.replace(/^\/+/, "");
  return [resolve(root, clean), resolve(root, "public", clean)].find((file) => existsSync(file));
}

/** The buckets, as the dataset tree and the notebook want them. */
export function treeRoots(buckets) {
  return buckets.map(({ name, title, label, href, locked }) => ({
    name: title,
    bucket: name,
    description: label,
    ...(href && { link: { href } }),
    ...(locked && { planned: locked }),
  }));
}
