// Reads buckets.toml, for scripts/prepare.mjs and src/components/DatasetList.astro.
import { parse } from "smol-toml";

const FIELDS = { name: true, title: true, label: true, href: false, locked: false }; // true: required

/** The [[bucket]] entries of buckets.toml. Throws with all mistakes in it, so that a typo stops the build. */
export function parseBuckets(text) {
  const { bucket: buckets, ...rest } = parse(text);
  const errors = Object.keys(rest).map((key) => `unknown entry "${key}", expected [[bucket]]`);
  if (!Array.isArray(buckets) || !buckets.length) errors.push("no [[bucket]] entry");
  const seen = new Set();
  for (const [i, bucket] of (Array.isArray(buckets) ? buckets : []).entries()) {
    const where = `bucket ${bucket.name ? `"${bucket.name}"` : i + 1}`;
    for (const [field, required] of Object.entries(FIELDS)) {
      const value = bucket[field];
      if (value === undefined ? required : typeof value !== "string" || !value.trim()) errors.push(`${where}: ${field} must be a text`);
    }
    for (const field of Object.keys(bucket)) if (!(field in FIELDS)) errors.push(`${where}: unknown field "${field}"`);
    if (typeof bucket.name === "string" && !/^[a-z0-9][a-z0-9.-]+$/.test(bucket.name)) errors.push(`${where}: not a bucket name`);
    if (typeof bucket.href === "string" && !bucket.href.startsWith("https://")) errors.push(`${where}: href must start with https://`);
    if (seen.has(bucket.name)) errors.push(`${where} is listed twice`);
    seen.add(bucket.name);
  }
  if (errors.length) throw new Error(`landingpage/buckets.toml:\n  ${errors.join("\n  ")}`);
  return buckets;
}
