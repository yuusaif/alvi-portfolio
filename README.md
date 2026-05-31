# Alvi Portfolio

Portfolio project built with Next.js App Router, TypeScript, Tailwind CSS, and `shadcn/ui`.

## Stack

- Next.js
- TypeScript
- ESLint
- Tailwind CSS
- shadcn/ui

## Local Development

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Run checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Agent Bootstrap

For fast, consistent context loading in each agent run:

```bash
npm run agent:init
```

This generates:

- `.agent-context/repo-context.md`
- `.agent-context/file-index.txt`
- `.agent-context/md-index.tsv`
- `.agent-context/md-knowledge.md`

For targeted markdown retrieval (token-efficient context by task):

```bash
npm run agent:lookup -- "stitch hero responsive behavior"
```

## CI

GitHub Actions workflow:

- `.github/workflows/ci.yml`

CI runs on pushes and pull requests to `main` and `master`:

- `npm ci`
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Project Logs

### Plans

- Folder: `plans/`
- File naming: `NNN-YYYY-MM-DD-short-plan-name.md`
- First plan: `plans/001-2026-06-01-nextjs-portfolio-ci-setup.md`

### Features

- Folder: `features/`
- File naming: `NNN-YYYY-MM-DD-short-feature-name.md`
- Feature log guide: `features/README.md`
- First feature: `features/001-2026-06-01-project-bootstrap-and-ci.md`
