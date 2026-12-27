// What an address of a store or of one of its groups says: pure functions,
// used by store-actions.js and tested in stores.test.mjs.

/** The finest HEALPix level GridLook gets when it has to load a level whole. */
export const WHOLE_LEVEL = 8;

/**
 * Take the address of a store, or of a group in it, apart.
 *
 *   https://host/bucket/a/b.zarr/day/mean/level_06, s3://bucket/a/b.zarr/...
 *
 * `dataset` is the id the dataset tree and the notebook know the store by.
 * Null for anything that is not a Zarr store on `endpoint`.
 */
export function parseStore(href, endpoint) {
  const host = String(endpoint).replace(/\/+$/, "");
  const text = String(href ?? "");
  const path = text.startsWith(`${host}/`) ? text.slice(host.length + 1) : text.startsWith("s3://") ? text.slice(5) : null;
  const match = path && /^([^/?#]+)\/([^?#]+?\.zarr)(?:\/([^?#]*))?$/.exec(path);
  if (!match) return null;
  const [, bucket, key] = match;
  const group = (match[3] ?? "").replace(/\/+$/, "");
  const store = `${host}/${bucket}/${key}`;
  const level = /(?:^|\/)level_(\d+)$/.exec(group);
  return {
    store,
    group,
    url: group ? `${store}/${group}` : store,
    dataset: `s3://${bucket}/${key}/`,
    name: key.split("/").pop(),
    ...(level && { level: Number(level[1]) }),
  };
}

/**
 * The address the metadata viewer can read: it needs consolidated metadata,
 * which a group does not always have. Then it is the whole store.
 */
export async function metadataUrl(place, fetcher = fetch) {
  if (!place.group) return place.store;
  try {
    const response = await fetcher(`${place.url}/zarr.json`);
    if (response.ok && (await response.json())?.consolidated_metadata) return place.url;
  } catch {
    // No answer, or not JSON: try the store.
  }
  return place.store;
}

/**
 * What to open in GridLook, as the part of its address after the "#".
 *
 * GridLook only opens addresses with consolidated metadata, and our stores
 * have it at the root. So this opens the store and names a variable of the
 * wanted group. GridLook loads some fine levels whole (those outside the
 * first pyramid it finds), which is too much from level 9 on: then the finest
 * level up to 8 is named instead.
 */
export async function globeTarget(place, fetcher = fetch) {
  if (!place.group) return place.store;
  try {
    const response = await fetcher(`${place.store}/zarr.json`);
    const variable = response.ok && variableToShow(place, (await response.json())?.consolidated_metadata?.metadata ?? {});
    if (variable) return `${place.store}::varname=${encodeURIComponent(variable)}`;
  } catch {
    // No answer, or not JSON: GridLook chooses.
  }
  return place.store;
}

/** The first variable on the grid in the group, or in a coarser level of it. */
function variableToShow(place, metadata) {
  const first = (group) =>
    Object.keys(metadata).find((path) => {
      const { node_type: type, dimension_names: dimensions } = metadata[path];
      const name = path.slice(group.length + 1);
      return path.startsWith(`${group}/`) && type === "array" && !name.includes("/") && dimensions?.includes("cell") && !dimensions.includes(name);
    });
  if (place.level === undefined || place.level <= WHOLE_LEVEL) return first(place.group);
  const above = place.group.replace(/level_\d+$/, "");
  const levels = Object.keys(metadata)
    .filter((path) => path.startsWith(above) && /^level_\d+$/.test(path.slice(above.length)))
    .map((path) => ({ path, level: Number(path.slice(above.length + 6)) }))
    .sort((a, b) => a.level - b.level);
  const coarser = levels.filter(({ level }) => level <= WHOLE_LEVEL).pop() ?? levels[0];
  return first(coarser?.path ?? place.group);
}

/** Whether an address inside the STAC Browser can be an item: a file of a static catalogue, or an item of an API. */
export const isItemPath = (path) => path.endsWith(".json") || /(^|\/)items\/[^/]+$/.test(path);

/**
 * The store of a STAC item: its asset "zarr", else the first one on the
 * endpoint. With the group to show of it: the one the catalogue marked with
 * the role "overview", else the whole store.
 */
export function itemPlace(item, endpoint) {
  const assets = Object.values(item?.assets ?? {});
  const store = [item?.assets?.zarr, ...assets].map((asset) => parseStore(asset?.href, endpoint)).find(Boolean);
  if (!store) return null;
  const overview = assets.find((asset) => asset?.roles?.includes("overview"));
  return { store, overview: parseStore(overview?.href, endpoint) ?? store };
}
