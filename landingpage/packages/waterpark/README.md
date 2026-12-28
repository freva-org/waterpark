# @freva-org/waterpark

A website for climate data on S3: an [Astro](https://astro.build) integration on
top of [Starlight](https://starlight.astro.build). It gives you a landing page,
a documentation theme, a live tree of your buckets, a STAC Browser and, if you
run [Freva](https://github.com/freva-org), its Data Browser. You write the pages in Markdown or
MDX. The result is a folder of static files that any web server can host.

It is what [waterpark.dkrz.de](https://waterpark.dkrz.de) is built with.

## Set it up

```sh
npm install astro @astrojs/starlight @freva-org/waterpark
```

```js
// astro.config.mjs
import waterpark from "@freva-org/waterpark";
import { defineConfig } from "astro/config";
import config from "./waterpark.config.mjs";

export default defineConfig({ integrations: [waterpark(config)] });
```

```js
// waterpark.config.mjs
export default {
  title: "My data hub",
  s3: { endpoint: "https://s3.example.org" },
  buckets: "buckets.toml",
  catalogue: { url: "https://example.org/stac/catalog.json" },
};
```

```js
// src/content.config.ts
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

export const collections = { docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }) };
```

Do not add `starlight()` yourself: it comes with this package.

## Pages

Pages are files in `src/content/docs/`. The landing page is `index.mdx`; its
title, text and buttons are the `hero` in its frontmatter, and `hero.image`
replaces the globe. In an `.mdx` page you can use:

```mdx
import { DatasetList, StacBrowser } from "@freva-org/waterpark/components";

<DatasetList />
```

| Component | What it shows |
|---|---|
| `DatasetList` | the buckets: a live tree, and a plain list without JavaScript |
| `StacBrowser` | the catalogue; use `template: splash` and give it a page of its own |
| `DataBrowser` | Freva's Data Browser; also a page of its own |
| `StorePath` | a store URL with its parts named: `parts={[{ text, name }]}` |
| `NewsletterSignup` | the sign-up form (needs listmonk) |
| `HealpixGlobe` | the globe of the landing page |

Text inside `<StacBrowser>` and `<DataBrowser>` shows until they have loaded.
Write links as if the site were at the root (`/stac-browser/`), also when it is
not: Astro's `base` is added for you.

## Options

| Option | |
|---|---|
| `title` | required |
| `description` | one line, for search engines |
| `logo` | a path, or `{ src, alt }` |
| `favicon` | address on the site, e.g. `/favicon.ico` |
| `support` | email address, shown in the footer |
| `s3` | `{ endpoint, style }`; `style` is `path` (default) or `virtual-host` |
| `buckets` | path of a `buckets.toml`, or a list of `{ name, title, label, href, locked }` |
| `searchIndex` | address of a search index for the tree |
| `catalogue` | `{ url, settings }`: a static `catalog.json` or a STAC API |
| `databrowser` | options of Freva's Data Browser, at least `{ apiBase }`; or `{ settings }` |
| `announcements` | `{ url }`, the JSON file with the notices above the header. Default: `/api/announcements` on the server of the site |
| `features` | see below |
| `python`, `notebook` | see [Python](#python-in-the-browser) |
| `starlight` | further options of Starlight: `sidebar`, `social`, `customCss`, `components`, ... |
| `markdown` | `remarkPlugins`, `rehypePlugins` |
| `staticDirs` | `{ address: folder }`, folders to serve besides `public/` |
| `links` | `{ exclude }`, addresses the link checker must not check |

`settings` is a `.js` file of your site with a default export, for options that
need code. A mistake in the options stops the build and is named in the error.

| Feature | Default | Needs |
|---|---|---|
| `tree` | on with buckets | `s3` and `buckets` |
| `inspector` | on | "View metadata" of a store |
| `globe` | on | "Visualise"; opens gridlook.pages.dev |
| `mermaid` | on | diagrams in Markdown |
| `python` | off | `waterpark prepare` |
| `notebook` | off | `python` |
| `newsletter` | off | listmonk behind `/api/newsletter/`, a page at `/newsletter/` |
| `announcements` | on with `announcements` | else a JSON file behind `/api/announcements` |

### Your storage must allow the website (CORS)

Browsers read the buckets, and an API or catalogue on another host, directly. If
the tree stays empty, this is the first thing to check. The object store has to
answer anonymous `GET` and `HEAD` requests, including `?list-type=2` listings,
with

```
Access-Control-Allow-Origin: *
```

### Colours

Set the variables of [`theme.css`](src/styles/theme.css) in a stylesheet of your
own and name it in `starlight.customCss`.

## Python in the browser

With `features.python`, a code block marked `python try-in-python` gets a "Try
in Python" button, and with `features.notebook` the site has a notebook at
`/notebook/lab/`. Both have to be built before the site. This needs Python 3 and:

```sh
npm install @freva-org/browser-python @freva-org/jupyterlite-freva-data @freva-org/jupyterlite-freva-kernel
npx waterpark prepare
```

## Development

The package is a workspace of `landingpage/`, and the DKRZ site is its first
user. `npm run prebuild-web -w @freva-org/waterpark` bundles the page script and
the STAC Browser into `prebuilt/`; `npm pack` and `npm publish` do it by
themselves.

`scripts/test-template.sh` packs it and builds [`template/`](../../../template)
with the result. CI does the same.

### Release

1. Set the new version in `packages/waterpark/package.json`,
   `landingpage/package.json` and `template/package.json`, and run `npm install`
   in `landingpage/`.
2. Write what changed in [`CHANGELOG.md`](CHANGELOG.md), under `## <version>`.
   It becomes the text of the GitHub release.
3. Once that is on `main`, push the tag:

   ```sh
   git tag waterpark-npm-v<version>
   git push origin waterpark-npm-v<version>
   ```

The workflow `publish-npm.yml` tests the package, publishes it and creates the
GitHub release. To only build and test, start it by hand (Actions > Publish npm
package > Run workflow).

#### Once, for the first version

npm only trusts a workflow for a package that exists, so somebody has to publish
the first version by hand:

```sh
cd landingpage
npm ci
npm login
npm publish -w @freva-org/waterpark
```

Then set up the workflow:

1. On GitHub: Settings > Environments > New environment `npm`. With "Required
   reviewers", somebody has to approve every release.
2. On npmjs.com, in the settings of the package: Trusted publisher > GitHub
   Actions, with `freva-org`, `waterpark`, `publish-npm.yml` and the environment
   `npm`.
3. Push the tag of the first version, too. The workflow sees that it is on npm
   already and only creates the GitHub release.
