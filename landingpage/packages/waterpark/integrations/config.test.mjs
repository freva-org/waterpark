import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { resolveConfig } from "./config.mjs";
import { remarkBase, withBase } from "./freva.mjs";

const root = mkdtempSync(join(tmpdir(), "wp-config-"));
const s3 = { endpoint: "https://s3.example.org/" };
const buckets = [{ name: "data", title: "Data", label: "All of it" }];

test("a title is enough, and what needs a server is off", () => {
  const { features } = resolveConfig({ title: "Hub" }, root);
  for (const name of ["tree", "python", "notebook", "newsletter", "announcements"]) assert.equal(features[name], false, name);
});

test("buckets switch the tree on", () => {
  const config = resolveConfig({ title: "Hub", s3, buckets }, root);
  assert.equal(config.features.tree, true);
  assert.deepEqual(config.s3, { endpoint: "https://s3.example.org", style: "path" });
  writeFileSync(join(root, "buckets.toml"), '[[bucket]]\nname = "data"\ntitle = "Data"\nlabel = "All"\n');
  assert.equal(resolveConfig({ title: "Hub", s3, buckets: "buckets.toml" }, root).buckets[0].name, "data");
});

test("an address of the announcements switches them on", () => {
  const announcements = { url: "https://example.org/announcements.json" };
  assert.equal(resolveConfig({ title: "Hub", announcements }, root).features.announcements, true);
  assert.equal(resolveConfig({ title: "Hub", announcements, features: { announcements: false } }, root).features.announcements, false);
  assert.equal(resolveConfig({ title: "Hub", features: { announcements: true } }, root).announcements, undefined);
  assert.throws(() => resolveConfig({ title: "Hub", announcements: { url: "a.json" } }, root), /announcements\.url/);
});

test("every mistake is reported at once", () => {
  const wrong = { titleX: "Hub", buckets, catalogue: { url: "catalog.json" }, features: { notebook: true, treeX: true } };
  assert.throws(() => resolveConfig(wrong, root), (error) => {
    for (const text of ['"titleX"', "title is missing", "buckets need s3", "catalogue.url", '"features.treeX"', "needs features.python"]) {
      assert.ok(error.message.includes(text), text);
    }
    return true;
  });
});

test("a missing file is reported", () => {
  assert.throws(() => resolveConfig({ title: "Hub", s3, buckets: "no.toml" }, root), /there is no no\.toml/);
  assert.throws(() => resolveConfig({ title: "Hub", catalogue: { url: "/c.json", settings: "no.js" } }, root), /there is no no\.js/);
});

test("links get the base once", () => {
  assert.equal(withBase("/a/", "/hub"), "/hub/a/");
  assert.equal(withBase("/hub/a/", "/hub"), "/hub/a/");
  assert.equal(withBase("//cdn.example.org/a", "/hub"), "//cdn.example.org/a");
  assert.equal(withBase("#top", "/hub"), "#top");
  const tree = { children: [
    { type: "link", url: "/a/", children: [{ type: "image", url: "/b.png" }] },
    { type: "html", value: '<a href="/c/">c</a>' },
    { type: "mdxJsxFlowElement", attributes: [{ type: "mdxJsxAttribute", name: "href", value: "/d/" }] },
    { type: "containerDirective", attributes: { title: "x" } },
  ] };
  remarkBase({ base: "/hub" })(tree, {});
  assert.equal(tree.children[0].url, "/hub/a/");
  assert.equal(tree.children[0].children[0].url, "/hub/b.png");
  assert.equal(tree.children[1].value, '<a href="/hub/c/">c</a>');
  assert.equal(tree.children[2].attributes[0].value, "/hub/d/");
});
