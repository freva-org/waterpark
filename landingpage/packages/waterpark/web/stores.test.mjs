// node --test web/
import assert from "node:assert/strict";
import { test } from "node:test";

import { globeTarget, isItemPath, itemPlace, metadataUrl, parseStore } from "./stores.js";

const HOST = "https://s3.example.org";
const STORE = `${HOST}/observations/atmos/rain-wp1.zarr`;

test("a group is taken apart", () => {
  assert.deepEqual(parseStore(`${STORE}/day/mean/level_06`, HOST), {
    store: STORE,
    group: "day/mean/level_06",
    url: `${STORE}/day/mean/level_06`,
    dataset: "s3://observations/atmos/rain-wp1.zarr/",
    name: "rain-wp1.zarr",
    level: 6,
  });
});

test("https and s3 addresses are the same place", () => {
  assert.deepEqual(parseStore("s3://observations/atmos/rain-wp1.zarr", HOST), parseStore(`${STORE}/`, `${HOST}/`));
});

test("other addresses are left alone", () => {
  for (const href of [undefined, "", "javascript:alert(1)", "https://elsewhere.org/a/b.zarr", `${HOST}/observations/file.nc`, `${HOST}.evil.org/a/b.zarr`]) {
    assert.equal(parseStore(href, HOST), null);
  }
});

const array = (...dimension_names) => ({ node_type: "array", dimension_names });
const group = { node_type: "group" };
const metadata = Object.fromEntries(["day/mean/level_06", "30min/mean/level_07", "30min/mean/level_08", "30min/mean/level_10"].flatMap((path) => [
  [path, group],
  [`${path}/cell`, array("cell")],
  [`${path}/crs`, array()],
  [`${path}/time`, array("time")],
  [`${path}/pr`, array("time", "cell")],
]));
const answer = async (url) => {
  assert.equal(url, `${STORE}/zarr.json`);
  return { ok: true, json: async () => ({ consolidated_metadata: { metadata } }) };
};
const target = (path, fetcher = answer) => globeTarget(parseStore(`${STORE}/${path}`, HOST), fetcher);

test("the globe gets the store and a variable of the group", async () => {
  assert.equal(await target("day/mean/level_06"), `${STORE}::varname=day%2Fmean%2Flevel_06%2Fpr`);
  assert.equal(await target(""), STORE);
});

test("a level too fine to load whole becomes level 8", async () => {
  assert.equal(await target("30min/mean/level_10"), `${STORE}::varname=30min%2Fmean%2Flevel_08%2Fpr`);
});

test("without metadata GridLook chooses", async () => {
  const offline = async () => { throw new TypeError("offline"); };
  for (const fetcher of [offline, async () => ({ ok: false }), async () => ({ ok: true, json: async () => ({}) })]) {
    assert.equal(await target("day/mean/level_06", fetcher), STORE);
  }
});

test("the metadata viewer gets the group only where it can read it", async () => {
  const place = parseStore(`${STORE}/day/mean/level_06`, HOST);
  const answers = (body) => async () => ({ ok: true, json: async () => body });
  assert.equal(await metadataUrl(place, answers({ consolidated_metadata: {} })), place.url);
  assert.equal(await metadataUrl(place, answers({})), STORE);
  assert.equal(await metadataUrl(place, async () => { throw new TypeError("offline"); }), STORE);
});

test("items of a static catalogue and of an API are recognised", () => {
  assert.ok(isItemPath("observations/cmorph/a/a.json"));
  assert.ok(isItemPath("collections/cmorph/items/a-wp1"));
  assert.ok(!isItemPath("collections/cmorph"));
  assert.ok(!isItemPath("collections/cmorph/items"));
});

test("an item without a zarr asset uses the first store on the endpoint", () => {
  const assets = { thumbnail: { href: "https://example.org/a.webp" }, data: { href: `${STORE}/day/mean` } };
  assert.equal(itemPlace({ assets }, HOST).store.store, STORE);
});

test("an item shows the group marked as overview", () => {
  const assets = { zarr: { href: "s3://observations/atmos/rain-wp1.zarr", roles: ["data"] } };
  assert.equal(itemPlace({ assets }, HOST).overview.url, STORE);
  assets.a = { href: "s3://observations/atmos/rain-wp1.zarr/day/mean/level_06", roles: ["data", "overview"] };
  assert.equal(itemPlace({ assets }, HOST).overview.group, "day/mean/level_06");
  assert.equal(itemPlace({ assets: {} }, HOST), null);
});
