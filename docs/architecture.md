# Current architecture

This describes the current checkout. Check source code when changing behavior; plans and numbered feature logs describe historical work.

- Next.js App Router and React render the app. `app/layout.tsx` supplies metadata and global styles.
- `app/page.tsx` renders `features/constellation/components/constellation.tsx`. Static generation runs the spring simulation in `graph.ts` for both overview layouts. The client uses those positions for the initial render. CSS animates the reveal when motion is enabled. Selecting a category replaces the overview with a centered radial layout computed directly in `graph.ts`. Compact overviews and focused categories only run the simulation during drag and recoil.
- `use-graph.ts` updates button translations and SVG endpoints directly. React owns category selection, the item and Index dialog, labels, and accessibility attributes. `preview-labels.ts` positions hover and keyboard previews when the target or viewport changes. The graph and promenade suspend their frame loops while the dialog is open.
- `features/constellation/content/index.ts` collects the nine categories. Each category's `connections.ts` exports its items; `features/constellation/content/connections.ts` defines item-to-item relationships as `category-id/item-id` references. `npm run check:content` validates IDs, required text, and relationship endpoints.
- `app/cv/page.tsx` renders the CV from the portfolio content. `features/afterglow/` contains the promenade renderer and its shared animation and viewport hooks. The promenade composites the sky and texture on one canvas and animates a separate strip. Public artwork and fonts live in `public/afterglow/`. The README documents how to regenerate the scene from `assets/promenade/`.
- `next.config.ts` exports the site to `out/`. `wrangler.jsonc` configures Cloudflare Workers Static Assets, and `public/_headers` supplies the asset cache policy. Wrangler also serves the export for local production previews.
- `tests/e2e/portfolio.spec.ts` covers key interactions, keyboard focus, a small viewport, and the CV. `tests/e2e/static-hosting.spec.ts` checks direct CV access, missing pages, and asset headers. Playwright runs against Wrangler and expects a production build first.
- `.github/workflows/ci.yml` specifies the automated checks and Node version. `package-lock.json` pins the dependency tree.

## Context and source precedence

Current source and executed checks are evidence of present behavior. This document and the README explain intent and setup but may lag implementation. Plans and numbered feature logs are historical. Generated `.agent-context/` files are disposable navigation aids. If these disagree, investigate and report the discrepancy; don't assume an old plan is the current design.
