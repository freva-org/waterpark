#!/usr/bin/env node
/**
 * Builds the parts that depend on the site into .prepared/: the Python
 * add-ons and wheels, and the notebook. Only for sites that switch on
 * `features.python`; needs Python 3 for the notebook.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveConfig, siteFile, treeRoots } from "../integrations/config.mjs";
import { preparedDir } from "../integrations/freva.mjs";
import { TREE_RECIPES } from "../web/recipes.js";

const ROOT = process.cwd();
const OUT = preparedDir(ROOT);
const CACHE = join(ROOT, ".cache");
const require = createRequire(join(ROOT, "package.json"));
const esm = (specifier) => import.meta.resolve(specifier);
const PYTHON_EXE = process.env.WATERPARK_PYTHON ?? "python3";

const log = (message) => process.stderr.write(`[prepare] ${message}\n`);
const sha256 = (data) => createHash("sha256").update(data).digest("hex");

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: "inherit", ...options });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed`);
  return result;
}

function packageRoot(name) {
  try {
    return dirname(require.resolve(`${name}/package.json`));
  } catch {
    let dir = dirname(fileURLToPath(esm(name)));
    while (!existsSync(join(dir, "package.json")) || JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).name !== name) {
      dir = dirname(dir);
    }
    return dir;
  }
}

function prepareAddons(python) {
  const cli = join(packageRoot("@freva-org/browser-python"), "bin", "freva-browser-python.mjs");
  run(process.execPath, [cli, "prepare-addons", "--out", join(OUT, "python/addons"), "--addons", python.addons.join(",")]);
  run(process.execPath, [cli, "prepare-freva-wheelhouse", "--out", join(OUT, "python/freva-wheels")]);
}

// Extra wheels for the browser: the site's .python-wheels/, listed in its wheels.json, if any.
function prepareWheels() {
  const dir = join(ROOT, ".python-wheels");
  const names = existsSync(join(dir, "wheels.json")) ? JSON.parse(readFileSync(join(dir, "wheels.json"), "utf8")) : [];
  mkdirSync(join(OUT, "python/wheels"), { recursive: true });
  return names.map((name) => {
    cpSync(join(dir, name), join(OUT, "python/wheels", name));
    return { url: `app/python/wheels/${name}`, sha256: sha256(readFileSync(join(dir, name))) };
  });
}

/** Every notebook below the seed folders, named by its path there. */
function readSeeds(folders) {
  const found = new Map();
  for (const folder of folders.map((name) => resolve(ROOT, name)).filter((path) => existsSync(path))) {
    for (const name of readdirSync(folder, { recursive: true })) {
      if (name.endsWith(".ipynb")) found.set(name.replaceAll("\\", "/"), readFileSync(join(folder, name), "utf8"));
    }
  }
  return [...found].sort(([a], [b]) => a.split("/").length - b.split("/").length || (a < b ? -1 : 1)).map(([name, text]) => ({ name, text }));
}

async function prepareNotebook(config, wheels, seeds) {
  const { python, notebook, s3, title } = config;
  const { buildPanelData, dataPanelSite } = await import(esm("@freva-org/jupyterlite-freva-data/site"));
  const { prepareNotebookSite } = await import(esm("@freva-org/jupyterlite-freva-kernel/prepare"));
  const icon = notebook.icon && readFileSync(resolve(ROOT, notebook.icon), "utf8");
  const favicon = config.favicon?.endsWith(".ico") && siteFile(config.favicon, ROOT);
  const panel = dataPanelSite({
    data: buildPanelData({ instanceId: "home", s3: { endpoint: s3.endpoint, origin: s3.endpoint, style: s3.style, roots: treeRoots(config.buckets) }, packages: python.packages, recipes: TREE_RECIPES }),
    siteName: title,
    title: notebook.title,
    ...(icon && { iconSvg: icon }),
    seedNotebooks: seeds,
    ...(notebook.start && { startNotebook: notebook.start }),
    defaultAction: "open-in-notebook",
    gridlook: config.features.globe,
  });
  const inventory = await prepareNotebookSite({
    out: join(OUT, "notebook"),
    settings: {
      runtimeIndexUrl: python.indexUrl,
      addonBaseUrl: "../../app/python/addons/",
      wheelhouseUrl: "../../app/python/freva-wheels/",
      siteWheels: wheels.map((w) => ({ ...w, url: `../../${w.url}` })),
      maxLiveInterpreters: 2,
      setups: [{ id: "default", label: python.label, profile: python.profile, addons: python.addons, optionalAddons: python.optionalAddons, runStarter: false }],
    },
    seeds,
    appName: `${title} Notebook`,
    ...(favicon && { favicon: { path: "favicon.ico", bytes: readFileSync(favicon), type: "image/x-icon" } }),
    pythonExecutable: PYTHON_EXE,
    cacheDir: join(CACHE, "jupyterlite"),
    lab: {
      extensions: [join(packageRoot("@freva-org/jupyterlite-freva-data"), "labextension")],
      overrides: panel.overrides,
      disabledExtensions: ["@jupyterlite/application-extension:logo"],
      files: panel.files,
    },
    log: (message) => log(`notebook: ${message}`),
  });
  return { lab: `notebook/${inventory.labEntry}`, seeds: seeds.map((s) => s.name) };
}

async function main() {
  const file = join(ROOT, "waterpark.config.mjs");
  if (!existsSync(file)) throw new Error(`no waterpark.config.mjs in ${ROOT}`);
  const config = resolveConfig((await import(pathToFileURL(file).href)).default, ROOT);
  if (!config.features.python) {
    log("features.python is off: nothing to prepare");
    return;
  }
  const seeds = config.features.notebook ? readSeeds(config.notebook.seeds) : [];
  if (config.notebook.start && config.features.notebook && !seeds.some(({ name }) => name === config.notebook.start)) {
    throw new Error(`notebook.start: there is no ${config.notebook.start} in ${config.notebook.seeds.join(", ")}`);
  }
  const files = [".python-wheels/wheels.json", "package-lock.json", config.notebook.icon, config.favicon && siteFile(config.favicon, ROOT)].filter(Boolean).map((path) => resolve(ROOT, path));
  const { python, notebook, features, s3, buckets, title } = config;
  const key = sha256(
    [
      JSON.stringify({ python, notebook, features, s3, buckets, title, seeds, TREE_RECIPES }),
      ...files.concat(fileURLToPath(import.meta.url)).map((path) => (existsSync(path) ? sha256(readFileSync(path)) : "-")),
    ].join("\n"),
  );
  const manifest = join(OUT, "manifest.json");
  if (!process.argv.includes("--force") && existsSync(manifest) && JSON.parse(readFileSync(manifest, "utf8")).key === key) {
    log("up to date");
    return;
  }
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  log("Python add-ons");
  prepareAddons(python);
  const wheels = prepareWheels();
  let built = null;
  if (features.notebook) {
    log("notebook");
    built = await prepareNotebook(config, wheels, seeds);
  }
  writeFileSync(manifest, `${JSON.stringify({ key, python: { addons: "app/python/addons/", wheelhouse: "app/python/freva-wheels/", wheels }, notebook: built }, null, 2)}\n`);
  log("ready");
}

main().catch((error) => {
  log(`error: ${error?.stack ?? error}`);
  process.exit(1);
});
