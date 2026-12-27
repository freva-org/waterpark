#!/usr/bin/env node
/** waterpark prepare [--force]: the Python parts and the notebook, for sites with `features.python`. */
const [command] = process.argv.slice(2);
if (command === "prepare") await import("../scripts/prepare.mjs");
else {
  console.error("usage: waterpark prepare [--force]");
  process.exit(2);
}
