#!/usr/bin/env bash
# PreToolUse(Bash): run dev-preflight.sh before a command that starts astro dev, and block the command if the check fails
set -u

input=$(cat)
cmd=$(jq -r '.tool_input.command // ""' <<<"$input")
cwd=$(jq -r '.cwd // ""' <<<"$input")

# Check only commands that start the server; let stop / status / logs through
if ! grep -qE '(npx astro dev|npm run dev)([[:space:]"]|$)' <<<"$cmd" || grep -qE 'astro dev (stop|status|logs)' <<<"$cmd" \
  || grep -qE '^[[:space:]]*(grep|rg|sed|cat|echo|git) ' <<<"$cmd"; then
  exit 0
fi

# The target directory comes from tmux -c, else a leading cd, else the hook's cwd
dir=$(grep -oE -- 'split-window[^;&|]* -c "?[^" ]+' <<<"$cmd" | head -1 | sed -E 's/.* -c "?//')
[[ -z "$dir" ]] && dir=$(grep -oE '^cd "?[^" &;]+' <<<"$cmd" | head -1 | sed -E 's/^cd "?//')
[[ -z "$dir" ]] && dir=$cwd
# No shell has expanded the command text yet
case "$dir" in
  "~" | "~/"*) dir="$HOME${dir#\~}" ;;
  '$HOME'*) dir="$HOME${dir#\$HOME}" ;;
esac
[[ "$dir" != /* ]] && dir="$cwd/$dir"

opt=""
grep -q 'CF_REMOTE_BINDINGS=false' <<<"$cmd" && opt="--no-remote"

script="$(dirname "$0")/../scripts/dev-preflight.sh"
if ! msg=$(bash "$script" "$dir" $opt 2>&1); then
  echo "$msg" >&2
  exit 2
fi
exit 0
