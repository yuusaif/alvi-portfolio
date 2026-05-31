#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT_DIR="$ROOT_DIR/.agent-context"
MD_INDEX="$OUTPUT_DIR/md-index.tsv"

cd "$ROOT_DIR"

if [ ! -f "$MD_INDEX" ]; then
  npm run -s agent:bootstrap >/dev/null
fi

query="${*:-}"

if [ -z "$query" ]; then
  echo "Usage: npm run agent:lookup -- \"<keywords>\""
  echo
  echo "Top markdown documents from index:"
  echo
  tail -n +2 "$MD_INDEX" | awk -F'\t' 'NR<=20 { printf("- %s | %s | %s | %s\n", $1, $2, $3, $4) }'
  exit 0
fi

echo "Query: $query"
echo
echo "Top file hits:"
echo

pattern="$(printf '%s\n' "$query" | tr ' ' '\n' | awk 'NF {print}' | paste -sd'|' -)"
[ -z "$pattern" ] && pattern="$query"

matches="$(
  rg -n --glob '*.md' -S -i --no-heading -e "$pattern" \
    . \
    -g '!node_modules/**' \
    -g '!.next/**' \
    -g '!.git/**' \
    -g '!.agent-context/**' \
    -g '!.agents/**' \
    || true
)"

if [ -z "$matches" ]; then
  echo "- No markdown matches found for query."
  exit 0
fi

printf '%s\n' "$matches" \
  | awk -F: '
      {
        file=$1;
        count[file]++;
      }
      END {
        for (f in count) {
          printf("%d\t%s\n", count[f], f);
        }
      }
    ' \
  | sort -rn \
  | head -n 12 \
  | awk -F'\t' '{ printf("- %s matches: %s\n", $1, $2) }'

echo
echo "Best context snippets:"
echo

printf '%s\n' "$matches" \
  | head -n 40
