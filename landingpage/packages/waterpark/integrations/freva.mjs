/**
 * The Freva parts of the site, wired into Astro.
 *
 * scripts/prebuild.mjs bundles what every site shares (the page script, its
 * styles, the STAC Browser) into prebuilt/, and scripts/prepare.mjs builds
 * what depends on the site (Python add-ons, notebook) into .prepared/. Each
 * writes a manifest.json that is read here. Without them the site still
 * builds: code blocks stay plain, and the widget pages show their fallback
 * text.
 *
 *   freva()        the integration: serves extra directories under fixed
 *                  URLs in `astro dev` and copies them into dist/ on build,
 *                  and provides `virtual:waterpark/freva`, the configuration
 *                  Head.astro hands to web/site.js and what the other
 *                  components need to know about the site
 *   remarkFreva()  turns ```python try-in-python fences into the runnable
 *                  figures @freva-org/browser-python mounts on, registers
 *                  them for the page, and adds the "Open in Notebook"
 *                  controls to pages that have a notebook
 */
import { createHash } from "node:crypto";
import { cpSync, createReadStream, existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { codeToHtml } from "shiki";

import { siteFile, treeRoots } from "./config.mjs";

/** Where scripts/prebuild.mjs left its output. */
export const PREBUILT = resolve(process.env.WATERPARK_PREBUILT ?? fileURLToPath(new URL("../prebuilt", import.meta.url)));
/** Where scripts/prepare.mjs left its output. */
export const preparedDir = (root) => resolve(process.env.WATERPARK_PREPARED ?? join(root, ".prepared"));

const readManifest = (dir) => {
  const file = join(dir, "manifest.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
};

/** The two manifests: { web, python, notebook }, each null when it is not built or switched off. */
export function manifests(config) {
  const web = readManifest(PREBUILT);
  const prepared = web && config.features.python ? readManifest(preparedDir(config.root)) : null;
  return { web, python: prepared?.python ?? null, notebook: (config.features.notebook && prepared?.notebook) || null };
}

/** `base` of the Astro configuration without the slash at the end: "" or "/waterpark". */
export const basePath = (base) => (base ?? "").replace(/\/+$/, "");

/** A settings file with its digest, so that browsers fetch it again when it changed. */
function versioned(path, root) {
  const digest = createHash("sha256").update(readFileSync(siteFile(path, root))).digest("hex").slice(0, 12);
  return `${path.replace(/^\/+/, "")}?v=${digest}`;
}

/** What web/site.js reads from #wp-site, or null. */
function clientConfig(config, base) {
  const { web, python, notebook } = manifests(config);
  if (!web) return null;
  const { features, catalogue, databrowser } = config;
  const { settings: _, ...databrowserOptions } = databrowser ?? {};
  return {
    config: {
      base,
      app: { stac: web.stac, ...(notebook && { notebook }) },
      features: { inspector: features.inspector, globe: features.globe },
      ...(config.s3 && { tree: { ...config.s3, roots: treeRoots(config.buckets) } }),
      ...(config.searchIndex && { searchIndex: config.searchIndex }),
      ...(python && { playground: playground(config, web, python) }),
      ...(catalogue && { catalogue: { url: catalogue.url, title: config.title, ...(catalogue.settings && { settings: versioned(catalogue.settings, config.root) }) } }),
      ...(databrowser && { databrowser: { options: databrowserOptions, ...(databrowser.settings && { settings: versioned(databrowser.settings, config.root) }) } }),
    },
    script: `${base}/${web.site}`,
    styles: `${base}/${web.ui}`,
  };
}

/** The settings of @freva-org/browser-python. */
function playground(config, web, python) {
  const { profile, packages, addons, optionalAddons, connectOrigins, indexUrl } = config.python;
  const runtime = new URL(indexUrl).origin;
  return {
    profile,
    packages,
    autostart: "never",
    maxSessions: 2,
    maxLiveSessions: 2,
    addons,
    optionalAddons,
    connectOrigins: [...(config.s3 ? [config.s3.endpoint] : []), ...connectOrigins],
    persistCredentials: false,
    network: "https",
    runtimeIndexUrl: indexUrl,
    addonBaseUrl: python.addons,
    wheelhouseUrl: python.wheelhouse,
    workerUrl: web.worker,
    siteWheels: python.wheels,
    packagePolicy: { kind: "open", anyHttpsOrigin: true, packageIndex: true, origins: [runtime], sources: { runtime, addons: python.addons } },
    terminal: { osControls: "auto", alwaysOnTop: true, rememberAppearance: true },
    notebook: config.features.notebook,
    notebookSameOrigin: config.features.notebook,
  };
}

/** What the components need at build time. */
const publicConfig = ({ title, support, buckets, features, announcements }) => ({ title, support, buckets, features, announcements: announcements?.url });

// ---------------------------------------------------------------------------
// Static directories

const TYPES = {
  ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".html": "text/html", ".svg": "image/svg+xml", ".png": "image/png", ".gif": "image/gif", ".jpg": "image/jpeg",
  ".ico": "image/x-icon", ".wasm": "application/wasm", ".whl": "application/zip", ".zip": "application/zip",
  ".py": "text/x-python", ".txt": "text/plain", ".ipynb": "application/json", ".woff2": "font/woff2",
};

const VIRTUAL = "virtual:waterpark/freva";

/** @param {ReturnType<import("./config.mjs").resolveConfig>} config */
export function freva(config) {
  const { root } = config;
  // Address -> folder, for folders that are not Astro's public/. Later entries win on overlap.
  const dirs = {
    ...config.staticDirs,
    "app/web": join(PREBUILT, "web"),
    ...(config.catalogue && { "app/stac": join(PREBUILT, "stac") }),
    ...(config.features.python && { "app/python": join(preparedDir(root), "python") }),
    ...(config.features.notebook && { notebook: join(preparedDir(root), "notebook") }),
  };
  const entries = () =>
    Object.entries(dirs)
      .map(([prefix, dir]) => [prefix.replace(/^\/+|\/+$/g, ""), resolve(root, dir)])
      .filter(([, dir]) => existsSync(dir));
  let base = "";
  return {
    name: "waterpark:freva",
    hooks: {
      "astro:config:setup": ({ config: astro, updateConfig }) => {
        base = basePath(astro.base);
        updateConfig({
          vite: {
            plugins: [
              {
                name: "waterpark:freva-config",
                resolveId: (id) => (id === VIRTUAL ? `\0${VIRTUAL}` : undefined),
                load: (id) =>
                  id === `\0${VIRTUAL}`
                    ? `export default ${JSON.stringify(clientConfig(config, base))};\nexport const site = ${JSON.stringify(publicConfig(config))};`
                    : undefined,
              },
            ],
          },
        });
      },
      "astro:server:setup": ({ server }) => {
        server.middlewares.use((req, res, next) => {
          let path = decodeURIComponent((req.url ?? "/").split("?")[0]);
          if (base && path.startsWith(`${base}/`)) path = path.slice(base.length);
          path = path.replace(/^\/+/, "");
          for (const [prefix, dir] of entries().reverse()) {
            if (path !== prefix && !path.startsWith(`${prefix}/`)) continue;
            let file = resolve(dir, path.slice(prefix.length).replace(/^\/+/, ""));
            if (file !== dir && !file.startsWith(dir + sep)) continue;
            if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
            if (!existsSync(file) || !statSync(file).isFile()) continue;
            res.setHeader("Content-Type", TYPES[extname(file)] ?? "application/octet-stream");
            createReadStream(file).pipe(res);
            return;
          }
          next();
        });
      },
      "astro:build:done": ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        for (const [prefix, from] of entries()) {
          cpSync(from, join(out, prefix), { recursive: true });
          logger.info(`${relative(root, from) || from} -> /${prefix}/`);
        }
        checkBuild(out, base, entries().map(([prefix]) => prefix), logger);
      },
    },
  };
}

/**
 * What the link checker cannot see, because it only knows Starlight's pages:
 *
 *   - links into the copied directories (/notebook/, /app/, /assets/) that
 *     point at nothing, such as a sidebar link Starlight rewrote;
 *   - Markdown that reached the page as text instead of being rendered: a
 *     ```mermaid fence, a heading or an image. That is what happens to
 *     Markdown inside, or directly after, an HTML block such as a <div> or
 *     a caption <p> with no blank line between (Material's md_in_html is
 *     gone).
 *
 * Only for folders that are there: without .prepared/ there is no /notebook/ to check.
 */
function checkBuild(out, base, prefixes, logger) {
  const pages = (function walk(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".html") ? [join(dir, e.name)] : [],
    );
  })(out);
  const roots = prefixes.filter((prefix) => existsSync(join(out, prefix)));
  const problems = [];
  const missing = new Map(); // href -> pages linking to it
  for (const page of pages) {
    if (/^(app|notebook)\//.test(relative(out, page).split(sep).join("/"))) continue;
    const html = readFileSync(page, "utf8");
    const where = `/${relative(out, page).split(sep).join("/")}`;
    for (const [, address] of html.matchAll(/href="(\/[^"#?]*)/g)) {
      if (base && !address.startsWith(`${base}/`)) continue;
      const href = address.slice(base.length);
      if (!roots.some((root) => href.startsWith(`/${root}/`))) continue;
      const target = join(out, decodeURIComponent(href));
      const file = href.endsWith("/") ? join(target, "index.html") : target;
      if (!existsSync(file)) missing.set(href, [...(missing.get(href) ?? []), where]);
    }
    // Rendered text only: not code, where "## " and "![" are legitimate.
    const text = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "")
      .replace(/<(pre|code|script|style)\b[\s\S]*?<\/\1>/g, "")
      .replace(/<[^>]+>/g, "\n");
    const raw = [
      ...text.matchAll(/^[ \t]*(```mermaid|#{1,6} \S.*|!\[[^\]]*\]\([^)]*\))/gm),
    ].map(([, line]) => line.trim().slice(0, 60));
    for (const line of new Set(raw)) {
      problems.push(`${where} shows Markdown as text: "${line}". Put a blank line between it and the HTML before it.`);
    }
  }
  for (const [href, from] of missing) {
    const more = from.length > 1 ? ` and ${from.length - 1} more page(s)` : "";
    problems.unshift(`${href} does not exist (linked from ${from[0]}${more})`);
  }
  if (problems.length) {
    for (const problem of problems) logger.error(problem);
    throw new Error(`${problems.length} problem(s) in the built site, see above`);
  }
}

// ---------------------------------------------------------------------------
// Runnable code blocks and notebook controls

const escape = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Python highlighted with the same themes as the rest of the site's code. */
async function highlight(source) {
  const html = await codeToHtml(source, {
    lang: "python",
    themes: { light: "github-light", dark: "github-dark-dimmed" },
    defaultColor: false,
  });
  // The contract (@freva-org/browser-python/ui/code-figure.html): any markup
  // inside <code>, as long as its text is exactly the source.
  return html.slice(html.indexOf("<code>") + 6, html.lastIndexOf("</code>"));
}

function figure(example, title, code) {
  const head = title ? `<span class="portal-code-title">${escape(title)}</span>` : "";
  return (
    '<div class="portal-code-figure not-content" data-portal-code="python" data-portal-editable>' +
    `<div class="portal-code-head">${head}<span class="portal-code-lang${title ? " portal-code-lang-secondary" : ""}">Python</span>` +
    `<div class="portal-code-actions"><button type="button" class="portal-code-copy" data-portal-copy="${escape(example.source)}" ` +
    'aria-label="Copy code" hidden><span class="portal-code-copy-icon" aria-hidden="true"></span>' +
    '<span class="portal-code-copy-label">Copy</span></button><button type="button" class="portal-code-run" ' +
    `data-portal-run data-portal-example="${escape(example.id)}" data-portal-digest="${example.sha256}" ` +
    'aria-label="Try this code in Python" hidden><span class="portal-code-run-icon" aria-hidden="true"></span>' +
    '<span class="portal-code-run-label">Try in Python</span></button></div></div>' +
    '<pre class="portal-code-block" data-portal-language="python"><code class="portal-code" data-portal-language="python">' +
    `${code}</code></pre></div>`
  );
}

function notebookControl({ web, notebook }, base, seed, foot) {
  const href = escape(`${base}/${notebook.lab}?example=${encodeURIComponent(seed)}`);
  const images = ["light", "dark"]
    .map((v) => `<img class="portal-jupyter-logo" data-variant="${v}" src="${escape(web.jupyterLogo[v])}" alt="" width="14" height="16" />`)
    .join("");
  const control =
    `<a class="portal-document-notebook" href="${href}" data-portal-document-notebook${foot ? "-foot" : ""}>` +
    `<span class="portal-document-notebook-launch">${images}Open in</span>` +
    '<span class="portal-document-notebook-target">Notebook</span></a>';
  return `<div class="portal-document-notebook-${foot ? "foot" : "head"} not-content">${control}</div>`;
}

const RUNNABLE = /\btry-in-python\b/;

/** Remark plugin; see the module comment. */
export function remarkFreva({ config, base }) {
  const content = join(config.root, "src", "content", "docs");
  let built;
  return async (tree, file) => {
    const path = file.path ?? file.history?.[0];
    if (!path || !path.startsWith(content + sep)) return;
    const stem = relative(content, path).split(sep).join("/").replace(/\.mdx?$/, "");
    const m = (built ??= manifests(config));

    const fences = [];
    (function walk(node, parent) {
      if (node.type === "code" && node.lang === "python" && RUNNABLE.test(node.meta ?? "")) fences.push({ node, parent });
      for (const child of node.children ?? []) walk(child, node);
    })(tree);

    if (!m.python) {
      // Nothing to run them in: render as ordinary code.
      for (const { node } of fences) node.meta = node.meta.replace(RUNNABLE, "").trim() || null;
      return;
    }

    const pageTitle = file.data?.astro?.frontmatter?.title ?? stem;
    const examples = [];
    for (const { node, parent } of fences) {
      const source = node.value;
      const named = (node.meta ?? "").match(/title="([^"]*)"/);
      const example = {
        id: `${stem}#${examples.length + 1}`,
        title: named ? named[1] : `${pageTitle} · block ${examples.length + 1}`,
        source,
        sha256: createHash("sha256").update(source).digest("hex"),
      };
      examples.push(example);
      parent.children[parent.children.indexOf(node)] = {
        type: "html",
        value: figure(example, named?.[1], await highlight(source)),
      };
    }

    const seed = `${stem}.ipynb`;
    const hasNotebook = Boolean(m.notebook?.seeds.includes(seed));
    if (hasNotebook) {
      tree.children.unshift({ type: "html", value: notebookControl(m, base, seed, false) });
      tree.children.push({ type: "html", value: notebookControl(m, base, seed, true) });
    }
    if (examples.length) {
      const registered = examples.map(({ id, sha256, title }) => ({ id, sha256, title, ...(hasNotebook ? { notebook: seed } : {}) }));
      tree.children.push({
        type: "html",
        value: `<div class="portal-python-config" hidden data-portal-python-playground="${escape(JSON.stringify({ ...playground(config, m.web, m.python), examples: registered }))}"></div>`,
      });
    }
  };
}

// ---------------------------------------------------------------------------
// Links under a base path

/** `path` with the base in front, if it is an address on this site that lacks it. */
export const withBase = (path, base) =>
  base && /^\/(?!\/)/.test(path) && path !== base && !path.startsWith(`${base}/`) ? base + path : path;

/**
 * Remark plugin: pages write links and images as if the site were at the
 * root (`/databrowser/`), and this puts the `base` in front, in Markdown, in
 * HTML and in the `href` and `src` of components.
 */
export function remarkBase({ base }) {
  return (tree, file) => {
    if (!base) return;
    // For the link checker, which reads the hero from here; Hero.astro does the same when it renders.
    for (const action of file.data?.astro?.frontmatter?.hero?.actions ?? []) {
      if (typeof action?.link === "string") action.link = withBase(action.link, base);
    }
    (function walk(node) {
      if (["link", "image", "definition"].includes(node.type)) node.url = withBase(node.url, base);
      else if (node.type === "html") node.value = node.value.replace(/\b(href|src)=(["'])(\/[^"']*)\2/g, (_, name, quote, path) => `${name}=${quote}${withBase(path, base)}${quote}`);
      for (const attribute of Array.isArray(node.attributes) ? node.attributes : []) {
        if (attribute.type === "mdxJsxAttribute" && ["href", "src"].includes(attribute.name) && typeof attribute.value === "string") {
          attribute.value = withBase(attribute.value, base);
        }
      }
      for (const child of node.children ?? []) walk(child);
    })(tree);
  };
}
