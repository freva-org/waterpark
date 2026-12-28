// The Python snippet offered for each store, in the dataset tree (site.js)
// and in the notebook (scripts/prepare.mjs).
//
// Our stores are Zarr trees, so the library's own snippet, open_dataset on
// the store, returns an empty dataset. create_default_indexes=False matters:
// without it, xarray downloads the coordinates of every group.
export const TREE_RECIPES = Object.freeze([
  Object.freeze({
    id: "http",
    label: "HTTP",
    template: `import xarray as xr

store = "{{STORE}}"

# List the groups in the store. This downloads metadata only.
tree = xr.open_datatree(store, engine="zarr", create_default_indexes=False)
groups = [node.path for node in tree.subtree if node.data_vars]
print("Groups:", *groups, sep="\\n  ")

# Open one group. Pick another one from the list if you like.
ds = xr.open_dataset(store, engine="zarr", group=groups[0])
print(ds)
`,
    parameter: "https-url",
    requires: Object.freeze(["xarray", "zarr", "fsspec"]),
  }),
]);
