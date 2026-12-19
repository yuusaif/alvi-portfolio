#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
temporary="$(mktemp -d)"
trap 'rm -rf "$temporary"' EXIT
git ls-files -z --cached --others --exclude-standard > "$temporary/files"
git branch --show-current > "$temporary/branch"
git rev-parse --short HEAD > "$temporary/commit"
git status --short > "$temporary/status"
node scripts/agent-bootstrap.mjs "$temporary"
