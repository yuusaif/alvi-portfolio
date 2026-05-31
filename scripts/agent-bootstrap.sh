#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT_DIR="$ROOT_DIR/.agent-context"
CONTEXT_MD="$OUTPUT_DIR/repo-context.md"
FILE_INDEX="$OUTPUT_DIR/file-index.txt"
MD_INDEX="$OUTPUT_DIR/md-index.tsv"
MD_KNOWLEDGE="$OUTPUT_DIR/md-knowledge.md"

mkdir -p "$OUTPUT_DIR"

cd "$ROOT_DIR"

if command -v rg >/dev/null 2>&1; then
  rg --files \
    -g '!node_modules/**' \
    -g '!.next/**' \
    -g '!.git/**' \
    -g '!.agent-context/**' \
    | sort >"$FILE_INDEX"
else
  find . -type f \
    -not -path './node_modules/*' \
    -not -path './.next/*' \
    -not -path './.git/*' \
    -not -path './.agent-context/*' \
    | sed 's|^\./||' \
    | sort >"$FILE_INDEX"
fi

markdown_files="$(grep -E '\.md$' "$FILE_INDEX" | sort || true)"

latest_plan="$(
  ls -1 plans/[0-9][0-9][0-9]-*.md 2>/dev/null | sort | tail -n 1 || true
)"
latest_feature="$(
  ls -1 features/[0-9][0-9][0-9]-*.md 2>/dev/null | sort | tail -n 1 || true
)"

printf 'path\ttitle\tdate\tstatus\theadings\tsummary\n' >"$MD_INDEX"

if [ -n "$markdown_files" ]; then
  while IFS= read -r relpath; do
    [ -z "$relpath" ] && continue
    abs="$ROOT_DIR/$relpath"
    [ -f "$abs" ] || continue

    awk -v path="$relpath" '
      function trim(s) {
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", s);
        return s;
      }
      function squash(s) {
        gsub(/[[:space:]]+/, " ", s);
        s = trim(s);
        return s;
      }
      BEGIN {
        title=""; date=""; status="";
        headings=""; heading_count=0;
        summary=""; summary_count=0;
        first_para=""; in_summary=0;
        want_date=0; want_status=0; want_title=0;
      }
      {
        line=$0;
        clean=squash(line);

        if (clean ~ /^#+[[:space:]]+/) {
          h=clean;
          sub(/^#+[[:space:]]+/, "", h);
          h=squash(h);

          if (title == "" && tolower(h) != "title") {
            title=h;
          }

          if (heading_count < 8) {
            if (headings == "") {
              headings=h;
            } else {
              headings=headings " | " h;
            }
            heading_count++;
          }

          in_summary=(tolower(h) ~ /summary/);
          want_title=(tolower(h) == "title");
          want_date=(tolower(h) == "date");
          want_status=(tolower(h) == "status");
          next;
        }

        if (want_title && clean != "") {
          title=clean;
          want_title=0;
        }
        if (want_date && clean != "") {
          date=clean;
          want_date=0;
        }
        if (want_status && clean != "") {
          status=clean;
          want_status=0;
        }

        if (date == "" && clean ~ /^-?[[:space:]]*Date:[[:space:]]*/) {
          date=clean;
          sub(/^-?[[:space:]]*Date:[[:space:]]*/, "", date);
          date=squash(date);
        }

        if (status == "" && clean ~ /^-?[[:space:]]*Status:[[:space:]]*/) {
          status=clean;
          sub(/^-?[[:space:]]*Status:[[:space:]]*/, "", status);
          status=squash(status);
        }

        if (in_summary && clean ~ /^-[[:space:]]+/ && summary_count < 2) {
          bullet=clean;
          sub(/^-[[:space:]]+/, "", bullet);
          bullet=squash(bullet);
          if (summary == "") {
            summary=bullet;
          } else {
            summary=summary " / " bullet;
          }
          summary_count++;
        }

        if (first_para == "" && clean != "" && clean !~ /^-[[:space:]]+/) {
          first_para=clean;
        }
      }
      END {
        if (title == "") title=path;
        if (summary == "") summary=first_para;
        if (date == "") date="-";
        if (status == "") status="-";
        if (headings == "") headings=title;
        if (summary == "") summary="-";

        gsub(/\t/, " ", title);
        gsub(/\t/, " ", date);
        gsub(/\t/, " ", status);
        gsub(/\t/, " ", headings);
        gsub(/\t/, " ", summary);

        print path "\t" title "\t" date "\t" status "\t" headings "\t" summary;
      }
    ' "$abs" >>"$MD_INDEX"
  done <<<"$markdown_files"
fi

{
  echo "# Markdown Knowledge Index"
  echo
  echo "- Generated (UTC): $(date -u '+%Y-%m-%d %H:%M:%S')"
  echo "- Source: all markdown files in repo"
  echo
  echo "| Path | Title | Date | Status | Headings | Summary |"
  echo "| --- | --- | --- | --- | --- | --- |"
  tail -n +2 "$MD_INDEX" | awk -F'\t' '{
    for (i = 1; i <= 6; i++) gsub(/\|/, "\\|", $i);
    printf("| `%s` | %s | %s | %s | %s | %s |\n", $1, $2, $3, $4, $5, $6);
  }'
} >"$MD_KNOWLEDGE"

latest_plan_meta="$(
  if [ -n "$latest_plan" ]; then
    awk -F'\t' -v p="$latest_plan" '$1==p {print $2 "\t" $3 "\t" $4 "\t" $6; exit}' "$MD_INDEX"
  fi
)"
latest_feature_meta="$(
  if [ -n "$latest_feature" ]; then
    awk -F'\t' -v p="$latest_feature" '$1==p {print $2 "\t" $3 "\t" $4 "\t" $6; exit}' "$MD_INDEX"
  fi
)"

{
  echo "# Repo Context Snapshot"
  echo
  echo "- Generated (UTC): $(date -u '+%Y-%m-%d %H:%M:%S')"
  echo "- Root: $ROOT_DIR"
  echo "- File index: \`.agent-context/file-index.txt\`"
  echo "- Markdown knowledge: \`.agent-context/md-knowledge.md\`"
  echo "- Markdown index (TSV): \`.agent-context/md-index.tsv\`"
  echo
  echo "## Core References"
  echo
  echo "- README: \`README.md\`"
  echo "- App entry: \`app/page.tsx\`"
  echo "- Layout: \`app/layout.tsx\`"
  echo "- Global styles: \`app/globals.css\`"
  echo "- Local page styles: \`app/page.module.css\`"
  echo "- Next config: \`next.config.ts\`"
  echo "- TypeScript config: \`tsconfig.json\`"
  echo "- Package scripts/deps: \`package.json\`"
  echo "- shadcn config: \`components.json\`"
  echo "- Plans folder: \`plans/\`"
  echo "- Features folder: \`features/\`"
  echo
  echo "## NPM Scripts"
  echo
  node -e 'const p=require("./package.json"); Object.entries(p.scripts||{}).forEach(([k,v])=>console.log(`- \`${k}\`: \`${v}\``));'
  echo
  echo "## Context Loading Protocol"
  echo
  echo "1. Run \`npm run agent:init\`"
  echo "2. Read \`.agent-context/md-knowledge.md\` for markdown self-learning"
  echo "3. Run \`npm run agent:lookup -- \"<task keywords>\"\` for targeted retrieval"
  echo
  echo "## Current Homepage Stack"
  echo
  echo "- Framework: Next.js App Router"
  echo "- Language: TypeScript + React"
  echo "- Styling: Tailwind CSS v4 + scoped CSS modules"
  echo "- UI utilities: shadcn/ui + tw-animate-css"
  echo
  if [ -n "$latest_plan" ]; then
    echo "## Latest Plan"
    echo
    echo "- Path: \`$latest_plan\`"
    if [ -n "$latest_plan_meta" ]; then
      plan_title="$(printf '%s' "$latest_plan_meta" | cut -f1)"
      plan_date="$(printf '%s' "$latest_plan_meta" | cut -f2)"
      plan_status="$(printf '%s' "$latest_plan_meta" | cut -f3)"
      plan_summary="$(printf '%s' "$latest_plan_meta" | cut -f4)"
      echo "- Title: $plan_title"
      echo "- Date: $plan_date"
      echo "- Status: $plan_status"
      echo "- Summary: $plan_summary"
    fi
    echo
  fi

  if [ -n "$latest_feature" ]; then
    echo "## Latest Feature"
    echo
    echo "- Path: \`$latest_feature\`"
    if [ -n "$latest_feature_meta" ]; then
      feature_title="$(printf '%s' "$latest_feature_meta" | cut -f1)"
      feature_date="$(printf '%s' "$latest_feature_meta" | cut -f2)"
      feature_status="$(printf '%s' "$latest_feature_meta" | cut -f3)"
      feature_summary="$(printf '%s' "$latest_feature_meta" | cut -f4)"
      echo "- Title: $feature_title"
      echo "- Date: $feature_date"
      echo "- Status: $feature_status"
      echo "- Summary: $feature_summary"
    fi
    echo
  fi

  echo "## Top-Level File Index (first 200)"
  echo
  sed -n '1,200p' "$FILE_INDEX" | sed 's/^/- /'
} >"$CONTEXT_MD"

printf 'Generated %s\n' "$CONTEXT_MD"
printf 'Generated %s\n' "$FILE_INDEX"
printf 'Generated %s\n' "$MD_INDEX"
printf 'Generated %s\n' "$MD_KNOWLEDGE"
