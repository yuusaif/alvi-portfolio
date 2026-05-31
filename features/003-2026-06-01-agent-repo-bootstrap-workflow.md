# Title

Agent Repo Bootstrap Workflow

# Date

2026-06-01

# Status

implemented

# Summary

- Added an automated repo-context bootstrap flow so each agent run can self-learn the project quickly.
- Added a generated context snapshot and file index for consistent startup references.
- Added npm scripts and documentation to make startup repeatable in one command.

# Implementation Notes

- `scripts/agent-bootstrap.sh`
  - New bootstrap script that generates:
    - `.agent-context/repo-context.md`
    - `.agent-context/file-index.txt`
  - Captures core repo references, npm scripts, latest plan/feature, and file map.
  - Uses `rg --files` when available with safe fallback to `find`.
- `package.json`
  - Added:
    - `agent:bootstrap`
    - `agent:context`
- `AGENTS.md`
  - Added startup protocol for every agent run.
- `README.md`
  - Added “Agent Bootstrap” section with command examples and generated artifacts.

# Validation

- `npm run agent:bootstrap`
- `npm run agent:context`
- Verified generated files exist and contain current repo references.
