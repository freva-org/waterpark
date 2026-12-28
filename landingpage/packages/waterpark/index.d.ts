import type { StarlightUserConfig } from "@astrojs/starlight/types";
import type { AstroIntegration } from "astro";

export interface Bucket {
  /** As in s3://<name>/ */
  name: string;
  /** Shown in the dataset tree. */
  title: string;
  /** One line about what is in it. */
  label: string;
  /** https:// link to more information. */
  href?: string;
  /** Listed, but cannot be opened yet; the text says why. */
  locked?: string;
}

export interface WaterparkOptions {
  title: string;
  description?: string;
  logo?: string | { src: string; alt?: string };
  /** Address on the site, e.g. "/favicon.ico". */
  favicon?: string;
  /** Email address, shown in the footer. */
  support?: string;
  /** The object store. Browsers read it directly, so it must allow the site's origin (CORS). */
  s3?: { endpoint: string; style?: "path" | "virtual-host" };
  /** Path of a buckets.toml, or the buckets themselves. */
  buckets?: string | Bucket[];
  /** Address of a search index for the dataset tree. */
  searchIndex?: string;
  /** A static STAC catalogue (.../catalog.json) or a STAC API. `settings` is a .js file of the site with further options of the STAC Browser. */
  catalogue?: { url: string; settings?: string };
  /** Freva's Data Browser: its options, or a .js file of the site with them. */
  databrowser?: { settings?: string; apiBase?: string; [option: string]: unknown };
  /** The JSON file with the notices above the header. By default /api/announcements on the server of the site. */
  announcements?: { url: string };
  features?: {
    /** The dataset tree. On if there are buckets. */
    tree?: boolean;
    /** "View metadata". On by default. */
    inspector?: boolean;
    /** "Visualise", on gridlook.pages.dev. On by default. */
    globe?: boolean;
    /** Runnable Python in the pages. Needs `waterpark prepare`. */
    python?: boolean;
    /** JupyterLite. Needs `python`. */
    notebook?: boolean;
    /** Needs listmonk behind /api/newsletter/. */
    newsletter?: boolean;
    /** On if there is `announcements`. Else it needs a JSON file behind /api/announcements. */
    announcements?: boolean;
    /** Mermaid diagrams in Markdown. On by default. */
    mermaid?: boolean;
  };
  python?: { label?: string; profile?: string; packages?: string[]; addons?: string[]; optionalAddons?: string[]; connectOrigins?: string[]; indexUrl?: string };
  notebook?: { title?: string; start?: string; seeds?: string[]; icon?: string };
  /** Further options of Starlight. */
  starlight?: Partial<StarlightUserConfig>;
  /** Further options of Astro's `unified()` Markdown processor. */
  markdown?: { remarkPlugins?: unknown[]; rehypePlugins?: unknown[]; [option: string]: unknown };
  /** Address -> folder to serve besides public/. */
  staticDirs?: Record<string, string>;
  /** Addresses the link checker must not check. */
  links?: { exclude?: string[] };
}

export default function waterpark(options: WaterparkOptions): AstroIntegration;
