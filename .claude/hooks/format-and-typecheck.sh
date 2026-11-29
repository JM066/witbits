#!/usr/bin/env bash
# Stop hook: format the files Claude changed and type-check them.
# A type error is sent back to Claude to fix (once; then it's shown to the user).
set -uo pipefail

input=$(cat)
cd "$CLAUDE_PROJECT_DIR" || exit 0

changed=$( { git diff --name-only HEAD; git ls-files --others --exclude-standard; } | sort -u )
[ -z "$changed" ] && exit 0

# Skip if nothing changed since the last clean run (e.g. a question-only turn).
stamp_file="$(git rev-parse --git-dir)/claude-stop-hook-stamp"
stamp=$( { git diff HEAD; git ls-files --others --exclude-standard -z | xargs -0 cat 2>/dev/null; } | shasum | cut -d' ' -f1 )
[ "$(cat "$stamp_file" 2>/dev/null)" = "$stamp" ] && exit 0

existing=()
while IFS= read -r f; do [ -f "$f" ] && existing+=("$f"); done <<< "$changed"
[ ${#existing[@]} -gt 0 ] && npx prettier --write --ignore-unknown --log-level warn "${existing[@]}" >&2

if ! errors=$(npm run --silent type-check 2>&1); then
  if [ "$(echo "$input" | jq -r '.stop_hook_active // false')" = "true" ]; then
    jq -n --arg e "$errors" '{systemMessage: ("Type-check still failing:\n" + $e)}'
  else
    jq -n --arg e "$errors" '{decision: "block", reason: ("Type-check failed. Fix these errors:\n" + $e)}'
  fi
  exit 0
fi

# Re-stamp after formatting so the formatted state counts as clean.
{ git diff HEAD; git ls-files --others --exclude-standard -z | xargs -0 cat 2>/dev/null; } | shasum | cut -d' ' -f1 > "$stamp_file"
