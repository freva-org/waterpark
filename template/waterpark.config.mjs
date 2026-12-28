// The options of the site. All of them:
// https://github.com/freva-org/waterpark/tree/main/landingpage/packages/waterpark#options

export default {
  title: "My data hub",
  description: "Climate data on S3, ready to open in Python",
  logo: "./src/assets/logo.svg",
  favicon: "/favicon.svg",
  // support: "help@example.org",

  // CHANGE ME: your object store. It must allow other websites to read it (CORS).
  s3: { endpoint: "https://s3.waterpark.dkrz.de" },
  buckets: "buckets.toml",

  // CHANGE ME: any static STAC catalogue or STAC API. Once your own crawl has run
  // (.github/workflows/catalogue.yml), this is
  // https://raw.githubusercontent.com/<you>/<repository>/catalogues/stac/catalog.json
  // No catalogue: remove this line, src/content/docs/stac-browser.mdx and the links to it.
  catalogue: { url: "https://raw.githubusercontent.com/freva-org/waterpark/catalogues/stac/catalog.json" },

  // Notices above the header, written by .github/workflows/announcement.yml:
  // announcements: { url: "https://raw.githubusercontent.com/<you>/<repository>/announcements/announcements.json" },

  // Only with a Freva server:
  // databrowser: { apiBase: "https://freva.example.org/api/freva-nextgen/databrowser" },

  starlight: {
    // The header menus are made from this too.
    sidebar: [
      { label: "Find data", items: ["stac-browser"] },
      { label: "About", items: ["about"] },
    ],
    customCss: ["./src/theme.css"],
  },
};
