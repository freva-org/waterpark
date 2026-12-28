#!/usr/bin/env bash
# Commits the catalogue in $OUT to $BRANCH, as stac/, if it changed.
# Everything else on the branch stays.
set -euo pipefail

if [ "$BRANCH" = "${DEFAULT_BRANCH:-}" ]; then
  echo "::error::'$BRANCH' is the default branch; the catalogue needs one of its own"
  exit 1
fi

remote="${REMOTE:-$GITHUB_SERVER_URL/$GITHUB_REPOSITORY}"
source="$(cd "$OUT" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cd "$work"

git init -q .
git remote add origin "$remote"
if [ -n "${TOKEN:-}" ]; then
  basic="$(printf 'x-access-token:%s' "$TOKEN" | base64 | tr -d '\n')"
  echo "::add-mask::$basic"
  git config http.extraheader "Authorization: Basic $basic"
fi

# 2: the branch does not exist. Anything else is a real error.
status=0
git ls-remote --exit-code --heads origin "refs/heads/$BRANCH" > /dev/null || status=$?
case "$status" in
  0) git fetch -q --depth 1 origin "refs/heads/$BRANCH" && git checkout -q -B "$BRANCH" FETCH_HEAD ;;
  2) git checkout -q --orphan "$BRANCH" ;;
  *) echo "::error::cannot read $remote" && exit 1 ;;
esac

rm -rf stac
cp -r "$source" stac
git add -A stac
if git diff --cached --quiet; then
  echo "no change since the last crawl"
else
  git -c user.name="github-actions[bot]" \
      -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
      commit -q -m "catalogue: crawl $(date -u +%Y-%m-%d)"
  git push -q origin "HEAD:refs/heads/$BRANCH"
  echo "committed to $BRANCH"
fi

echo "url=https://raw.githubusercontent.com/$GITHUB_REPOSITORY/$BRANCH/stac/catalog.json" >> "$GITHUB_OUTPUT"
