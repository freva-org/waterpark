// @ts-check
import waterpark from "@freva-org/waterpark";
import { defineConfig } from "astro/config";

import { generatedContent } from "./integrations/content.mjs";
import config from "./waterpark.config.mjs";

export default defineConfig({
  site: "https://waterpark.dkrz.de",
  // To serve the site from a subfolder, e.g. a GitHub project page: SITE_BASE=/waterpark
  base: process.env.SITE_BASE || "/",
  // Directory-style URLs, as on the MkDocs site, so existing links keep working.
  trailingSlash: "always",
  // Same port as before, which is where the dev proxy expects the site.
  server: { port: 8000 },
  integrations: [waterpark(config), generatedContent()],
});
