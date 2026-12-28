import waterpark from "@freva-org/waterpark";
import { defineConfig } from "astro/config";

import config from "./waterpark.config.mjs";

export default defineConfig({
  // Where the site will be. The workflow for GitHub Pages sets both; for your
  // own server, write them here: site: "https://hub.example.org", base: "/".
  site: process.env.SITE_URL || "http://localhost:4321",
  base: process.env.SITE_BASE || "/",
  integrations: [waterpark(config)],
});
