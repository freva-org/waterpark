declare module "virtual:waterpark/freva" {
  /** Built by integrations/freva.mjs from the options and prebuilt/manifest.json; null when not prebuilt. */
  const freva: {
    config: Record<string, unknown>;
    script: string;
    styles: string;
  } | null;
  export default freva;
  /** What the components need to know about the site. */
  export const site: {
    title: string;
    support?: string;
    /** Address of the notices, if it is not /api/announcements. */
    announcements?: string;
    buckets: { name: string; title: string; label: string; href?: string; locked?: string }[];
    features: Record<string, boolean>;
  };
}
