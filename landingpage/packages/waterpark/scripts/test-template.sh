#!/usr/bin/env bash
# Builds the template with the package as npm would publish it, in a folder
# outside of this repository: at the root, in a subfolder, and with the
# smallest possible configuration.
#
#   scripts/test-template.sh [folder to leave the builds in]
set -euo pipefail

package="$(cd "$(dirname "$0")/.." && pwd)"
template="$package/../../../template"
work="$(mktemp -d)"
out="${1:-$work/out}"
trap 'rm -rf "$work"' EXIT
mkdir -p "$out"
out="$(cd "$out" && pwd)"

(cd "$package" && npm pack --silent --pack-destination "$work" > /dev/null)
cp -r "$template" "$work/site"
cd "$work/site"
rm -rf node_modules dist package-lock.json
npm install --no-audit --no-fund --silent "$work"/freva-org-waterpark-*.tgz

expect() { # file, text
  grep -qF -- "$2" "$out/$1" || { echo "$1 does not contain: $2" >&2; exit 1; }
}

echo "== at the root"
npm run --silent build
cp -r dist "$out/root"
expect root/index.html 'href="/stac-browser/"'

echo "== in a subfolder"
SITE_URL=https://example.org SITE_BASE=/hub npm run --silent build
cp -r dist "$out/subfolder"
expect subfolder/index.html 'href="/hub/stac-browser/"'
if grep -rhoE '(href|src)="/[^"]*"' "$out/subfolder" --include='*.html' | grep -vE '="/hub(/|")'; then
  echo "these addresses lack the base" >&2
  exit 1
fi

echo "== only a title"
echo 'export default { title: "Plain" };' > waterpark.config.mjs
rm src/content/docs/stac-browser.mdx
printf -- '---\ntitle: Plain\n---\n\nHello.\n' > src/content/docs/index.mdx
npm run --silent build
cp -r dist "$out/plain"
expect plain/index.html Hello

# The package is for everybody: nothing in it may point to DKRZ's services.
if grep -rlE 'waterpark\.dkrz\.de|support\.dkrz\.de|freva\.dkrz\.de' "$out/plain" --include='*.html' --include='*.js' --include='*.css' | grep -v '/app/stac/'; then
  echo "these files mention services of DKRZ" >&2
  exit 1
fi
echo "ok"
