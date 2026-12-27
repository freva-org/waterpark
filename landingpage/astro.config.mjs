// @ts-check
import { unified } from "@astrojs/markdown-remark";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import mermaid from "astro-mermaid";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import starlightLinksValidator from "starlight-links-validator";

import { resolveConfig } from "./integrations/config.mjs";
import { generatedContent } from "./integrations/content.mjs";
import { basePath, freva, remarkBase, remarkFreva } from "./integrations/freva.mjs";
import { nav } from "./src/nav.mjs";
import options from "./waterpark.config.mjs";

const config = resolveConfig(options);
// To serve the site from a subfolder, e.g. a GitHub project page: SITE_BASE=/waterpark
const base = process.env.SITE_BASE || "/";
const site = { config, base: basePath(base) };

export default defineConfig({
  site: "https://waterpark.dkrz.de",
  base,
  // Directory-style URLs, as on the MkDocs site, so existing links keep working.
  trailingSlash: "always",
  // Same port as before, which is where the dev proxy expects the site.
  server: { port: 8000 },
  markdown: {
    // $...$ and $$...$$ maths, as pymdownx.arithmatex rendered it, and the
    // runnable Python blocks (integrations/freva.mjs).
    processor: unified({ remarkPlugins: [remarkMath, [remarkBase, site], [remarkFreva, site]], rehypePlugins: [rehypeKatex] }),
  },
  integrations: [
    // Before Starlight, so the files are in dist/ when the links are checked.
    freva(config),
    generatedContent(),
    ...(config.features.mermaid ? [mermaid({ autoTheme: true })] : []),
    starlight({
      title: config.title,
      description: config.description,
      logo: config.logo,
      favicon: config.favicon,
      head: [{ tag: "link", attrs: { rel: "apple-touch-icon", href: `${site.base}/assets/apple-touch-icon.png` } }],
      sidebar: nav,
      customCss: [
        "@fontsource-variable/instrument-sans",
        "@fontsource-variable/jetbrains-mono",
        "katex/dist/katex.min.css",
        "./src/styles/theme.css",
        "./src/styles/freva.css",
        "./src/styles/providers.css",
      ],
      components: {
        Head: "./src/components/Head.astro",
        Header: "./src/components/Header.astro",
        Hero: "./src/components/Hero.astro",
        ThemeSelect: "./src/components/ThemeSelect.astro",
        Banner: "./src/components/Banner.astro",
        Footer: "./src/components/Footer.astro",
      },
      expressiveCode: {
        themes: ["github-light", "github-dark-dimmed"],
        styleOverrides: { borderRadius: "0.5rem" },
      },
      lastUpdated: false,
      credits: false,
      plugins: [
        starlightLinksValidator({
          // Built by prepare.mjs, or served next to the site.
          exclude: ["/notebook/**", "/app/**", ...config.links.exclude].map((path) => site.base + path),
        }),
      ],
    }),
  ],
});
