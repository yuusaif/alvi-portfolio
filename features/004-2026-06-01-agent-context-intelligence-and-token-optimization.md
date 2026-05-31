# Title

Agent Context Intelligence and Token Optimization

# Date

2026-06-01

# Status

implemented

# Summary

- Upgraded agent bootstrap to self-learn from all markdown files with structured metadata extraction.
- Added a markdown knowledge index and searchable lookup command for task-targeted context loading.
- Improved startup ergonomics with a single `agent:init` command.

# Implementation Notes

- `scripts/agent-bootstrap.sh`
  - Extended output set to include:
    - `.agent-context/md-index.tsv`
    - `.agent-context/md-knowledge.md`
  - Parses all markdown files and extracts:
    - `title`
    - `date`
    - `status`
    - key headings
    - compact summary hints
  - Writes a repo snapshot that includes context-loading protocol and markdown knowledge references.
- `scripts/agent-lookup.sh`
  - Added keyword-based markdown retrieval to return relevant files and snippets.
  - Supports multi-keyword queries and case-insensitive matching.
- `package.json`
  - Added:
    - `agent:init` (single-command bootstrap + context read)
    - `agent:lookup`
- `AGENTS.md` and `README.md`
  - Updated workflow to use `agent:init` and targeted `agent:lookup`.

# Validation

- `npm run agent:init`
- `npm run agent:lookup -- "stitch portfolio hero"`
- `npm run lint`
- Verified generated files:
  - `.agent-context/repo-context.md`
  - `.agent-context/file-index.txt`
  - `.agent-context/md-index.tsv`
  - `.agent-context/md-knowledge.md`
