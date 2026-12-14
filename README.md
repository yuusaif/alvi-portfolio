# Alvi Portfolio

Portfolio project built with Next.js App Router, TypeScript, Tailwind CSS, and `shadcn/ui`.

## Stack

- Next.js
- TypeScript
- ESLint
- Tailwind CSS
- shadcn/ui

## Local Development

While the redesign is under review, use its branch to preview Between Signals:

```bash
git fetch origin
git switch feat/dhaka-afterglow
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). A checkout of `main` shows the old homepage until the PR is merged. For a production preview on the same port, stop the development server and run:

```bash
npm run build
npm run start
```

With port 3000 free, run the browser suite against a production build:

```bash
npx playwright install chromium
npm run build
npm run test:e2e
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
- `npm run test:e2e`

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

## Between Signals

The homepage is a full-viewport canvas with an animated Dhaka promenade. The Index provides keyboard access to each section and connection.

| To change | Edit |
| --- | --- |
| Section copy, topic names, and contact links | `features/afterglow/content/portfolio.ts` |
| Connections shown to new visitors | `features/afterglow/content/connections.ts` |
| Network geometry, highlighting, and drag behavior | `features/afterglow/network/` |
| Pedestrian heights, positions, cadence, and depth | `features/afterglow/scene/street-layout.ts` |
| Scene layout and responsive drawer | `features/afterglow/components/` |
| Artwork and typefaces | `public/afterglow/` |

The 22 shipped connections are examples. Visitors can try multiple links between
the same pair of sections or remove all examples under **Index → Connections**.
Those edits stay in the current browser. To change the shared defaults, update
the connection data in source. Keep a distinct ID for each connection.

The four pedestrian atlases split the 23 rows into groups of six. Each row
contains 16 frames at 176 × 200 pixels. The sky painter uses the source
image’s 1536 × 1024 coordinates to keep the horizon, railing, and pavement
aligned. The page uses self-hosted fonts with their license files alongside.
