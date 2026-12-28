/**
 * A Waterpark site: Starlight with the dataset tree, STAC Browser and Data
 * Browser for data on S3.
 *
 *   // astro.config.mjs
 *   import waterpark from "@freva-org/waterpark";
 *   import config from "./waterpark.config.mjs";
 *
 *   export default defineConfig({ integrations: [waterpark(config)] });
 *
 * integrations/config.mjs explains the options. Starlight comes with it:
 * do not add it to `integrations` a second time.
 */
import { unified } from "@astrojs/markdown-remark";
import starlight from "@astrojs/starlight";
import mermaid from "astro-mermaid";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import starlightLinksValidator from "starlight-links-validator";

import { resolveConfig } from "./integrations/config.mjs";
import { basePath, freva, remarkBase, remarkFreva, withBase } from "./integrations/freva.mjs";

export { resolveConfig };

const component = (name) => `@freva-org/waterpark/components/${name}.astro`;

/** The options, checked, as an Astro integration. */
export default function waterpark(options) {
  const config = resolveConfig(options);
  return {
    name: "@freva-org/waterpark",
    hooks: {
      "astro:config:setup": ({ config: astro, updateConfig }) => {
        if (astro.integrations.some(({ name }) => name === "@astrojs/starlight")) {
          throw new Error("@freva-org/waterpark brings Starlight with it: remove starlight() from `integrations`, and put its options into `starlight` of the Waterpark options.");
        }
        const site = { config, base: basePath(astro.base) };
        const { remarkPlugins = [], rehypePlugins = [], ...markdown } = config.markdown;
        const { customCss = [], components = {}, plugins = [], head = [], ...rest } = config.starlight;
        updateConfig({
          markdown: {
            // $...$ and $$...$$ maths, links under a base, and the runnable Python blocks.
            processor: unified({
              ...markdown,
              remarkPlugins: [remarkMath, [remarkBase, site], [remarkFreva, site], ...remarkPlugins],
              rehypePlugins: [rehypeKatex, ...rehypePlugins],
            }),
          },
          integrations: [
            // Before Starlight, so the files are in dist/ when the links are checked.
            freva(config),
            ...(config.features.mermaid ? [mermaid({ autoTheme: true })] : []),
            starlight({
              title: config.title,
              description: config.description,
              ...(config.logo && { logo: config.logo }),
              ...(config.favicon && { favicon: config.favicon }),
              expressiveCode: {
                themes: ["github-light", "github-dark-dimmed"],
                styleOverrides: { borderRadius: "0.5rem" },
              },
              lastUpdated: false,
              credits: false,
              ...rest,
              head: head.map((entry) => ({ ...entry, attrs: Object.fromEntries(Object.entries(entry.attrs ?? {}).map(([name, value]) => [name, ["href", "src"].includes(name) ? withBase(value, site.base) : value])) })),
              customCss: ["@freva-org/waterpark/styles/index.css", ...customCss],
              components: {
                ...Object.fromEntries(["Head", "Header", "Hero", "ThemeSelect", "Banner", "Footer"].map((name) => [name, component(name)])),
                ...components,
              },
              plugins: [
                starlightLinksValidator({
                  // Built by `waterpark prepare`, or served next to the site.
                  exclude: ["/notebook/**", "/app/**", ...config.links.exclude].map((path) => site.base + path),
                }),
                ...plugins,
              ],
            }),
          ],
        });
      },
    },
  };
}
