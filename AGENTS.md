# Agent Startup Guide

Use this startup flow at the beginning of every agent run so the repo context is loaded consistently and quickly.

## One-time Per Run

1. Initialize context (recommended single command):

```bash
npm run agent:init
```

Alternative (explicit two-step):

```bash
npm run agent:bootstrap
npm run agent:context
```

2. For task-targeted markdown context:

```bash
npm run agent:lookup -- "your task keywords"
```

## Why This Exists

- Keeps every run grounded in the same references.
- Reduces repeated manual repo discovery.
- Pulls latest plan/feature plus full markdown knowledge index automatically.
- Enables targeted snippet retrieval from markdown docs to reduce token usage.

## Source of Truth

- Script: `scripts/agent-bootstrap.sh`
- Query helper: `scripts/agent-lookup.sh`
- Snapshot output: `.agent-context/repo-context.md`
- File index output: `.agent-context/file-index.txt`
- Markdown index: `.agent-context/md-index.tsv`
- Markdown knowledge table: `.agent-context/md-knowledge.md`
