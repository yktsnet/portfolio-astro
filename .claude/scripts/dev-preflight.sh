#!/usr/bin/env bash
# Checks to run before starting astro dev. If astro dev should not start, print why to stderr and exit 1.
# Usage: dev-preflight.sh <directory to start in>
set -u

dir=${1:-.}
errors=()

if [[ ! -f "$dir/package.json" ]]; then
  echo "dev-preflight: $dir has no package.json" >&2
  exit 1
fi

# Vite does not serve files outside the directory it was started in. If node_modules is a symlink
# to the original checkout, @fontsource Fira Code cannot be read and text renders with different glyphs
if [[ -L "$dir/node_modules" ]]; then
  errors+=("node_modules is a symlink. Fonts under it are blocked by Vite. Run: rm $dir/node_modules && (cd $dir && npm ci)")
elif [[ ! -d "$dir/node_modules" ]]; then
  errors+=("node_modules is missing. Run: (cd $dir && npm ci)")
fi

if (( ${#errors[@]} > 0 )); then
  printf 'dev-preflight: %s\n' "${errors[@]}" >&2
  exit 1
fi
exit 0
