#!/usr/bin/env node
/**
 * Bundles what every Waterpark site shares into prebuilt/: the page script
 * and its styles, the Python worker, and the STAC Browser. Nothing in it
 * depends on a site; the options reach it at run time, through #wp-site.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "prebuilt");
const CACHE = join(ROOT, ".cache");
const require = createRequire(join(ROOT, "package.json"));
const esm = (specifier) => import.meta.resolve(specifier);

const STAC_RECIPE = {
  repository: "https://github.com/freva-org/freva-web-nextgen.git",
  commit: "ebce33f6b0a21fdd5197682eace21d3fa95b85d6",
  path: "packages/stac-browser",
};
const FREVA_SIZED = ["@freva-org/browser-python", "@freva-org/freva-client-terminal", "@freva-org/dataset-tree", "@freva-org/data-inspector"];

const log = (message) => process.stderr.write(`[prebuild] ${message}\n`);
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

// The Freva UI's rem lengths are rewritten onto --wp-rem (src/styles/freva.css), so the host decides what a rem is.
function remToWpRem(text) {
  return text
    .split(/(@(?:media|container|supports)[^{]*\{)/)
    .map((part, i) => (i % 2 ? part : part.replace(/(?<![\w.#-])(-?)(\d*\.?\d+)rem\b/g, "calc($1$2 * var(--wp-rem, 1rem))")))
    .join("");
}

async function prepareWeb() {
  const esbuild = await import(pathToFileURL(require.resolve("esbuild")).href);
  const sized = FREVA_SIZED.map((name) => realpathSync(packageRoot(name)) + sep);
  const outdir = join(OUT, "web");
  const common = {
    bundle: true,
    format: "esm",
    minify: true,
    target: ["es2022"],
    outdir,
    metafile: true,
    logLevel: "warning",
    entryNames: "[name].[hash]",
    chunkNames: "chunks/[name].[hash]",
    assetNames: "assets/[name].[hash]",
    plugins: [
      {
        name: "freva-rem",
        setup(build) {
          build.onLoad({ filter: /\.(css|js|mjs)$/ }, (args) => {
            if (!sized.some((root) => args.path.startsWith(root))) return undefined;
            const text = readFileSync(args.path, "utf8");
            return /\drem\b/.test(text) ? { contents: remToWpRem(text), loader: args.path.endsWith(".css") ? "css" : "js" } : undefined;
          });
        },
      },
    ],
  };
  const page = await esbuild.build({ ...common, splitting: true, entryPoints: { site: join(ROOT, "web/site.js"), ui: join(ROOT, "web/ui.css") } });
  const worker = await esbuild.build({ ...common, entryPoints: { "browser-python.worker": fileURLToPath(esm("@freva-org/browser-python/worker")) } });
  const outputs = Object.entries({ ...page.metafile.outputs, ...worker.metafile.outputs });
  const find = (suffix) => {
    const [file] = outputs.find(([, output]) => output.entryPoint?.endsWith(suffix));
    return `app/${relative(OUT, resolve(file)).split(sep).join("/")}`;
  };
  return { site: find("web/site.js"), ui: find("web/ui.css"), worker: find("browser-python.worker.js") };
}

async function prepareStac() {
  const checkout = join(CACHE, "stac-recipe", STAC_RECIPE.commit);
  const git = (...args) => run("git", ["-C", checkout, ...args]);
  if (!existsSync(join(checkout, STAC_RECIPE.path, "upstream.json"))) {
    rmSync(join(CACHE, "stac-recipe"), { recursive: true, force: true });
    mkdirSync(checkout, { recursive: true });
    git("init", "-q");
    git("remote", "add", "origin", process.env.WATERPARK_STAC_RECIPE_REPOSITORY || STAC_RECIPE.repository);
    git("sparse-checkout", "set", "--no-cone", `/${STAC_RECIPE.path}/`);
    git("fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", STAC_RECIPE.commit);
    git("checkout", "-q", "--detach", "FETCH_HEAD");
  }
  const recipe = join(checkout, STAC_RECIPE.path);
  const materials = join(CACHE, "stac-materials");
  run(process.execPath, [join(recipe, "scripts/prepare.mjs"), "--out", materials], {
    cwd: recipe,
    env: { ...process.env, FREVA_STAC_CHECKOUT_DIR: join(CACHE, "stac-upstream") },
  });
  const manifest = JSON.parse(readFileSync(join(materials, "materials.json"), "utf8"));
  const target = join(OUT, "stac");
  cpSync(materials, target, { recursive: true });
  rmSync(join(target, "materials.json"));
  const postcss = (await import(pathToFileURL(require.resolve("postcss")).href)).default;
  const prefixer = (await import(pathToFileURL(require.resolve("postcss-prefix-selector")).href)).default;
  const scope = "#stac-browser-mount";
  // Contain Bootstrap inside the mount so it cannot restyle the site.
  const transform = (prefix, selector, prefixed, _file, rule) => {
    const s = selector.trim();
    if (rule?.parent?.type === "atrule" && /keyframes$/i.test(rule.parent.name)) return selector;
    if (/(^|[\s>+~(,])#stac-browser(-mount)?(?![\w-])/.test(s)) return s;
    if (/^\[data-bs-theme/.test(s)) return prefix + s;
    if (/^(:root|html|body)(?![\w-])/.test(s)) return s.replace(/^(:root|html|body)/, prefix);
    if (/^\*(::before|::after)?$/.test(s)) return `${prefix} ${s}`;
    return prefixed;
  };
  for (const style of manifest.styles) {
    const file = join(target, style);
    writeFileSync(file, remToWpRem(postcss([prefixer({ prefix: scope, transform })]).process(readFileSync(file, "utf8"), { from: undefined }).css));
  }
  return { entry: `app/stac/${manifest.entry}`, styles: manifest.styles.map((style) => `app/stac/${style}`) };
}

async function main() {
  const inputs = ["package.json", "scripts/prebuild.mjs"].concat(readdirSync(join(ROOT, "web")).map((file) => `web/${file}`));
  const versions = [...FREVA_SIZED, "@freva-org/databrowser", "esbuild"].map((name) => JSON.parse(readFileSync(join(packageRoot(name), "package.json"), "utf8")).version);
  const key = sha256([...versions, ...inputs.map((path) => `${path}:${sha256(readFileSync(join(ROOT, path)))}`)].join("\n"));
  const file = join(OUT, "manifest.json");
  if (!process.argv.includes("--force") && existsSync(file) && JSON.parse(readFileSync(file, "utf8")).key === key) {
    log("up to date");
    return;
  }
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  log("web");
  const web = await prepareWeb();
  log("STAC Browser");
  const stac = await prepareStac();
  const { JUPYTER_LOGO, JUPYTER_LOGO_DARK } = await import(esm("@freva-org/browser-python/ui/notebook"));
  writeFileSync(file, `${JSON.stringify({ key, ...web, stac, jupyterLogo: { light: JUPYTER_LOGO, dark: JUPYTER_LOGO_DARK } }, null, 2)}\n`);
  log("ready");
}

main().catch((error) => {
  log(`error: ${error?.stack ?? error}`);
  process.exit(1);
});
