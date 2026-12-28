/** An address on this site with Astro's `base` in front; anything else as it is. */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  return base && /^\/(?!\/)/.test(path) && path !== base && !path.startsWith(`${base}/`) ? base + path : path;
}
