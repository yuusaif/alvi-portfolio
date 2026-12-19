#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
if ! command -v rg >/dev/null 2>&1; then
  echo 'Error: agent:lookup requires ripgrep (rg).' >&2
  exit 2
fi
if [ "$#" -eq 0 ] || [ -z "${*// /}" ]; then
  echo 'Usage: npm run agent:lookup -- "<literal keywords>"' >&2
  exit 2
fi
# Each whitespace-separated term is a literal, case-insensitive OR match.
read -r -a terms <<< "$*"
args=()
for term in "${terms[@]}"; do args+=(-e "$term"); done
result="$(mktemp)"
trap 'rm -f "$result"' EXIT
status=0
rg -n -i -F --hidden --glob '!.git/**' --no-heading --glob '*.md' --glob '*.ts' --glob '*.tsx' --glob '*.js' --glob '*.mjs' --glob '*.css' --glob '*.json' --glob '*.yml' --glob '*.yaml' --glob '*.sh' "${args[@]}" . > "$result" || status=$?
if [ "$status" -gt 1 ]; then
  echo "Error: search failed (exit $status)." >&2
  exit "$status"
fi
if [ "$status" -eq 1 ]; then
  echo 'No matches found.'
  exit 0
fi
echo 'Literal keyword matches (first 80 lines; inspect surrounding source):'
sed -n '1,80p' "$result"
