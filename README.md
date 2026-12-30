# Alvi Portfolio

Portfolio project built with Next.js App Router, TypeScript, and Tailwind CSS.

## Stack

- Next.js
- TypeScript
- ESLint
- Tailwind CSS

## Local Development

Use Node 22 (see `.nvmrc`) and install the locked dependencies for the current checkout:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For a production preview on the same port, stop the development server and run:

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

If port 3000 is occupied, run `PLAYWRIGHT_PORT=3130 npm run test:e2e` after building.

Run checks:

```bash
npm run verify
```

## Cloudflare deployment

The production build exports static files to `out/`. Wrangler serves those files locally and deploys them to Cloudflare Workers. Follow the [hosting and deployment guide](docs/free-hosting-and-deployment.md) for account setup and publishing instructions.

## Agent Bootstrap

For consistent navigation at the start of each agent run:

```bash
npm run agent:init
```

This generates:

- `.agent-context/repo-context.md`
- `.agent-context/file-index.txt`
- `.agent-context/md-index.tsv`
- `.agent-context/md-knowledge.md`

For literal, case-insensitive keyword search across source and documentation (requires `rg`):

```bash
npm run agent:lookup -- "constellation graph"
```

The snapshot is a disposable navigation aid, not a source of truth. Read [the current architecture](docs/architecture.md), relevant source, and tests; numbered plans and feature logs are historical. `AGENTS.md` contains the shared agent instructions. `CLAUDE.md` and `.github/copilot-instructions.md` point other supported tools to those instructions; verify your client loads them. Local skills under ignored `.agents/` are optional and are not installed by a fresh checkout.

If dependencies appear missing or invalid, run `npm ci` again with the Node version in `.nvmrc`. Install Chromium with the command above before running browser tests.

## CI

GitHub Actions workflow:

- `.github/workflows/ci.yml`

CI runs on pushes and pull requests to `main` and `master`:

- `npm ci`
- `npm run lint`
- `npm run typecheck`
- `npm run check:content`
- `npm run test:tooling`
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

The homepage presents nine equal categories as a force-directed constellation above the Dhaka promenade. The Index provides the same content as an accessible list.

Each category has a `connections.ts` file in `features/constellation/content/<category>/`. Add an item with a unique `id`, `title`, and `description`; `url` and `date` are optional. The count shown beside the category is calculated from the number of items in its file.

Add relationships between specific items in `features/constellation/content/connections.ts`. Reference each item as `category-id/item-id`, and provide a human-readable `label`. Category-to-item links are generated automatically. Relationships whose endpoints do not exist are not drawn; `npm run check:content` checks those references and content IDs. The portfolio includes selected public details from GitHub, LinkedIn, and the CV. The CV page is a print-friendly summary drawn from the category entries.

Hover over a category or focus it with the keyboard to preview its items. Select the category to center it and fan out its labeled items. Select any item to open its full details and connections. Escape closes the details first, then returns from the category to the overview. You can also select the centered category again or use All categories. Dragging a node moves its neighbors. The animation can be paused and respects the system reduced-motion preference.

The name wordmark uses American Captain by The Fontry, rendered as a PNG under the personal-use artwork license. Text headings use locally hosted Ubuntu Mono. Body text, links, and controls use Apéritif Serif when available and fall back to Ubuntu Mono. [American Captain licensing](https://www.thefontry.com/licensing/).

To enable Apéritif Serif for visitors, set `APERITIF_SERIF_URL` in the build environment to the HTTPS URL of the licensed Regular WOFF2 file. If the file is hosted on another origin, that host must allow requests from the portfolio origin. Build again after changing the URL. Keep the licensed font file out of the public repository. [Apéritif Serif web license](https://jenwagner.co/products/aperitif-serif-tonic).

## Promenade assets

The original skyline, lead characters, and walking frames live in `assets/promenade/`. After changing them or the sprite layout in `features/afterglow/scene/sprites.json`, run `npm run pack:promenade` and include the updated WebP files from `public/afterglow/scene/` with your change. Normal builds use the checked-in files directly.

The first sprite sheet contains the narrow-screen cast. Wider layouts load the second sheet when needed. Reduced motion uses one pose per actor until the visitor starts playback.
