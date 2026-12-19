# Current architecture

This describes the current checkout. Check source code when changing behavior; plans and numbered feature logs describe historical work.

- Next.js App Router and React render the app. `app/layout.tsx` supplies metadata and global styles.
- `app/page.tsx` renders `features/constellation/components/constellation.tsx`. Static generation runs the spring simulation in `graph.ts` for both overview layouts. The client uses those positions for the initial render and computes small expanded clusters on demand. The `use-graph.ts` hook updates button translations and SVG endpoints directly. React owns selection, labels, and accessibility attributes. Its CSS module lives alongside them.
- `features/constellation/content/index.ts` collects the nine categories. Each category's `connections.ts` exports its items; `features/constellation/content/connections.ts` defines item-to-item relationships as `category-id/item-id` references. `npm run check:content` validates IDs, required text, and relationship endpoints.
- `app/cv/page.tsx` renders the CV from the portfolio content. `features/afterglow/` contains the earlier Afterglow experience and reusable visual assets, including the promenade used by the constellation. The promenade composites the sky and texture on one canvas and animates a separate strip. Public artwork and fonts live in `public/afterglow/`. The README documents how to regenerate the scene from `assets/promenade/`.
- `tests/e2e/portfolio.spec.ts` covers key interactions, keyboard focus, a small viewport, and the CV. Playwright runs against a production server and expects a production build first.
- `.github/workflows/ci.yml` specifies the automated checks and Node version. `package-lock.json` pins the dependency tree.

## Context and source precedence

Current source and executed checks are evidence of present behavior. This document and the README explain intent and setup but may lag implementation. Plans and numbered feature logs are historical. Generated `.agent-context/` files are disposable navigation aids. If these disagree, investigate and report the discrepancy; don't assume an old plan is the current design.
