const here = (path) => new URL(path, import.meta.url).href;

// The static catalogue built from the crawls of the new stores
// (catalogue/bin/waterpark-stac), on the `catalogues` branch of this
// repository. raw.githubusercontent.com answers with
// Access-Control-Allow-Origin: *.
const STATIC_CATALOG = "https://raw.githubusercontent.com/freva-org/waterpark/catalogues/stac/catalog.json";

// The Freva STAC API with the datasets in catalogue/datasets/ (the older
// endpoint). Shown as one more child of the root, so both stay reachable.
// catalogue/bin/waterpark-validate reads visible_collections from here.
const FREVA_STAC_API = "https://freva.dkrz.de/api/freva-nextgen/stacapi/product/?visible_collections=cmip6,dyamond,eerie,icdc,icon-dream,nextgems,obs,palmod,reanalysis-healpix";

export default {
    catalogUrl: STATIC_CATALOG,

    // Header
    catalogTitle: "STAC Browser",
    catalogImage: here("logo-512.png"),

    // Footer
    footerLinks: [
      { label: "Freva", url: "https://www.freva.dkrz.de" },
      { label: "DKRZ", url: "https://www.dkrz.de" }
    ],

    allowedBasemapOrigins: ["https://tile.openstreetmap.org"],

    // Landing content (root catalog only)
    preprocessSTAC(stac, state) {
        // Canonicalize root-equivalent links to catalogUrl so "up" lands on "/" not /external/...
        const catalog = (() => { try { return new URL(state.catalogUrl); } catch { return null; } })();
        if (catalog && Array.isArray(stac.links)) {
          const stripSlash = p => p.replace(/\/+$/, "");
          const rootPath = stripSlash(catalog.pathname);
          for (const link of stac.links) {
            if (!link || typeof link.href !== "string") continue;
            let u;
            try { u = new URL(link.href, state.catalogUrl); } catch { continue; }
            if (u.host === catalog.host && stripSlash(u.pathname) === rootPath) {
              link.href = state.catalogUrl;
            }
          }
        }

        const base = u =>
          (u || "")
            .split("?")[0]
            .replace(/\/+$/, "");

        const root = base(state.catalogUrl);
        const self = base(typeof stac.getAbsoluteUrl === "function" ? stac.getAbsoluteUrl() : "");
        // only the landing/root catalog
        if (!root || self !== root) return stac;

        stac.title = "AI-/Analysis-Ready Cloud Optimized";
        stac.description = [
          `![what is waterpark](${here("stacapi_anim.gif")})`,
          "",
          "> Explore the HEALPix data hub with our STAC Browser."
        ].join("\n");
        stac.keywords = ["climate", "HEALPix", "Zarr", "FAIR", "Freva"];
        stac.license = "CC-BY-4.0";
        stac.providers = [
          { name: "Alfred Wegener Institute, Helmholtz Centre for Polar and Marine Research (AWI)", roles: ["producer"], url: "https://www.awi.de/en/" },
          { name: "Helmholtz-Zentrum Hereon", roles: ["producer"], url: "https://www.hereon.de/" },
          { name: "Universität Hamburg", roles: ["producer"], url: "https://www.uni-hamburg.de/en.html" },
          { name: "Max Planck Institute for Meteorology (MPI-M)", roles: ["producer"], url: "https://mpimet.mpg.de/en/homepage" },
          { name: "Deutsches Klimarechenzentrum (DKRZ)", roles: ["host"], url: "https://www.dkrz.de" }
        ];

        if (Array.isArray(stac.links)) {
          stac.links = stac.links.filter(l => ((l && l.rel) || "").toLowerCase() !== "service-desc");
          if (!stac.links.some(l => l && l.href === FREVA_STAC_API)) {
            stac.links.push({
              rel: "child",
              href: FREVA_STAC_API,
              type: "application/json",
              title: "More collections (Freva STAC API)"
            });
          }
        }
        return stac;
      },
  };
