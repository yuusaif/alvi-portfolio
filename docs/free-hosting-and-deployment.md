# Free hosting and deployment guide

Research checked 20 December 2026. Provider plans, interfaces, and terms can change, so check the linked official pages before signing up. Prices below refer to the free plans and the current site. A free hosting plan is not a promise of permanent availability or unchanged pricing.

## Recommendation

Use **Cloudflare Workers Static Assets on the Free plan**, with a Next.js static export and a `workers.dev` address. It suits this portfolio's browser-based interactions and has free, unlimited static asset requests. Cloudflare currently recommends Workers for new static sites. If minimizing setup is more important than the size of the free traffic allowance, use **Vercel Hobby**, which has native Next.js support and can build the present project with its existing configuration. [Cloudflare static asset billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [Cloudflare best practices](https://developers.cloudflare.com/workers/best-practices/), [Vercel Next.js](https://vercel.com/docs/frameworks/full-stack/nextjs).

A provider subdomain keeps the address free. A custom domain such as `yourname.com` is optional and generally has a separate registration and renewal cost. Choose the free plan, avoid paid add-ons and trials, and verify the final checkout before accepting any plan or purchase.

## Your project and what it needs

The repository uses Next.js 16 App Router and React. The homepage generates initial graph positions at build time and runs interactions in the browser. The CV uses local content. Images and fonts are in `public/`. No database or server API is needed for the current pages. Static export is configured in `next.config.ts`, and `public/_headers` specifies cache headers for `/afterglow/*`. [Current architecture](architecture.md), [Next configuration](../next.config.ts).

The repository builds a static export into `out/` and uses Wrangler to serve it locally and deploy it. Run the checks below against your current checkout before publishing.

A static site still runs JavaScript in the visitor's browser. The constellation, dragging, animations, dialogs, keyboard navigation, and reduced-motion behavior can therefore work on a static host. They should be tested after conversion and deployment. Static export cannot use Next features that need a request-time server, including server actions, request-dependent route handlers, and Next's default image optimization. These constraints matter if the project grows. [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports).

## Comparison at a glance

| | Cloudflare Workers Static Assets | Cloudflare Pages | Vercel Hobby | GitHub Pages | Netlify Free |
|---|---|---|---|---|---|
| Best reason to choose | Generous static delivery and current Cloudflare recommendation | Simple static deployment and Pages previews | Lowest friction for existing Next.js | GitHub-centered static hosting | Convenient workflow and clear free spending cap |
| Current free delivery | Static asset requests free and unlimited | Static asset requests free and unlimited | 100 GB fast data transfer and 1 million CDN requests included per month | 100 GB/month soft bandwidth limit | 300 shared credits/month, used by traffic and production deployments |
| Builds | 3,000 minutes/month, one concurrent, 20-minute timeout | 500 builds/month, one concurrent, 20-minute timeout | 100 deployments/day and 45-minute build timeout | GitHub Actions builds, with applicable Actions allowances | Production deployment uses 15 credits |
| Current project setup | Static export and Worker assets configuration | Static export and Pages build settings | Import existing Next.js repo | Static export and Actions workflow; address paths need attention | Native Next integration or static export |
| Free address example | `project.account.workers.dev` | `project.pages.dev` | `project.vercel.app` | `username.github.io/repository/` | `project.netlify.app` |
| When allowance is exhausted | Builds or dynamic features face their own limits; static asset requests have no stated numeric cap | New builds subject to build limits; Functions have separate limits | Hobby projects or features may pause until usage resets | Soft limits, rate limiting or provider action may apply | All team web projects pause until credits reset or plan changes |
| Conditions | Free plan and provider terms apply | Free plan and provider terms apply | Personal, non-commercial use under Hobby terms | GitHub Free Pages requires a public repository; usage restrictions apply | Credit-based Free plan has a hard credit cap |

Sources for the table are in the platform sections below. Allowances are not all interchangeable. A request is one download or other HTTP request, bandwidth is the bytes sent, and a build is the operation that turns source code into deployable files. A visitor usually generates several requests, and browser caching changes how many bytes they download on later visits.

## Cloudflare Workers Static Assets

Cloudflare stores the exported files and delivers them from its network. A static-only Worker can serve the output without a Worker script. Cloudflare states that static asset requests are free and unlimited and asset storage has no additional cost. The Free plan permits 20,000 files per version and 25 MiB per file. Git-connected builds include 3,000 minutes per month, one concurrent build, and a 20-minute timeout. [Billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [platform limits](https://developers.cloudflare.com/workers/platform/limits/), [build limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/).

Cloudflare gives each Worker a `workers.dev` address suited to hobby projects. It supports Git-connected automatic builds and optional previews. A custom domain can be attached if you already own one. The free subdomain has a provider-controlled name. [Workers addresses](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/), [Git builds](https://developers.cloudflare.com/workers/ci-cd/builds/).

The unlimited statement applies to requests served as static assets. If you later add Worker code or route requests through a Worker first, those invocations use the Workers request and compute allowances. The free runtime allowance is currently 100,000 Worker requests per day, and exceeding it can produce errors. Static delivery is still subject to Cloudflare's terms and platform limits. [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [static billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).

This repository includes static export configuration, a Cloudflare Worker configuration, and static asset cache headers. This is the recommended choice for free static delivery with room for traffic growth.

## Cloudflare Pages

Pages is Cloudflare's established site deployment product. It supports a static Next.js export, Git integration, a free `pages.dev` address, and previews. Static requests are free and unlimited. Its Free plan includes 500 builds per month, one concurrent build, 20 minutes per build, and up to 20,000 files. Pages Functions use the separate Workers quota. [Static Next.js guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/), [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/).

Pages is a strong choice if you prefer its dashboard and documented static Next.js preset. Cloudflare recommends Workers for new projects and says new features and optimizations are focused there. [Cloudflare best practices](https://developers.cloudflare.com/workers/best-practices/).

## Vercel Hobby

Vercel is the company behind Next.js and provides native Next.js support. Importing the Git repository is the shortest path to trying the current project without first converting its configuration to a static export. It handles Next.js features such as server rendering if you add them later, subject to plan limits and feature support. It provides a `vercel.app` address, Git deployments, previews, and custom domain support. [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs), [Git deployments](https://vercel.com/docs/git).

Hobby is free for personal or non-commercial use. Its listed included allowances include 100 GB fast data transfer, 10 GB fast origin transfer, one million CDN requests, and one million function invocations. Limits are measured independently, and most features become usable again after the applicable usage window resets. Vercel says Hobby projects are paused when they exceed included free usage. Check whether the intended use of your portfolio fits its terms. [Hobby limits](https://vercel.com/docs/plans/hobby), [plans](https://vercel.com/docs/plans), [terms](https://vercel.com/legal/terms).

Vercel is the easiest option for learning deployment using the project as it stands. Its traffic limits are likely ample for a small portfolio, but requests and transfers are metered. Inspect the actual usage dashboard rather than estimating visitors from the bandwidth figure alone.

## GitHub Pages

GitHub Pages serves static files from a GitHub repository. GitHub Free supports Pages for public repositories. It has a 1 GB published-site limit and a 100 GB per month soft bandwidth limit. A custom GitHub Actions workflow can build and publish the static export. Standard GitHub-hosted Actions runners are free for public repositories, subject to GitHub terms and applicable service limits. [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage).

For a project repository, the default address includes the repository name, such as `username.github.io/alvi-portfolio/`. This codebase uses root-relative asset paths like `/afterglow/...`, so those paths and Next.js base-path behavior must be adjusted for that address. A user site at `username.github.io` has a root address but requires a repository named `username.github.io`. A custom domain is another possible root-address option. Test direct navigation to `/cv` and asset loading in the actual setup. Pages has no Next.js runtime, so export is required. [GitHub Pages sites](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [Next.js basePath](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath).

GitHub Pages is attractive if you want everything centered on GitHub and are comfortable with the public repository requirement. Its default project subpath makes this particular project more involved to configure.

## Netlify Free

Netlify can deploy Next.js through its framework integration, or host a static export. It includes Git deployments, preview deployments, a free `netlify.app` address, and custom domain support. Its Next.js integration supports major Next features, subject to the specific version and platform support. [Netlify Next.js](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/).

The current credit-based Free plan includes 300 credits each month. A production deployment consumes 15 credits, bandwidth 20 credits per GB, and web requests 2 credits per 10,000. These share the same credit pool. For example, 10 production deployments consume 150 credits, leaving 150 for traffic and any other metered usage. Once the pool is exhausted, all team web projects pause until the next cycle or a plan change. The Free plan has a hard limit and no automatic credit recharge. Legacy accounts can have different terms. [Credit pricing](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/), [free plan details](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/).

This is a good option when its workflow appeals to you and your deployment frequency and traffic fit the shared credit budget. Check the usage dashboard when publishing frequently.

## Deployment and DevOps concepts

A **repository** is your project's tracked source code. A **commit** records a snapshot locally. A **branch** is a line of work, and a **push** sends commits to GitHub. A pull request lets you inspect and test a branch before merging it into the production branch.

A **build** runs commands on your code to create deployable output. For this project, `npm ci` installs the locked dependencies and `npm run build` invokes Next.js. A static export produces an `out/` directory containing HTML, CSS, JavaScript, and assets. A **deployment** uploads those files to the hosting provider. A successful build can still have a broken deployment or a site bug, so the public site must also be checked.

**CI** means continuous integration. This repository already has a GitHub Actions workflow that runs lint, TypeScript, content checks, tooling tests, a production build, and Playwright browser tests on pushes and pull requests to `main` or `master`. **CD** is automated delivery or deployment after code changes. Connecting Cloudflare to GitHub adds a separate build and deployment pipeline. A Cloudflare deployment can start on a push independently of GitHub Actions, so passing CI does not automatically gate deployment unless you configure a gate or only merge after checks pass. [Current CI workflow](../.github/workflows/ci.yml).

**Production** is the public version visitors see. A **preview** is a separate deployment of a proposed change. A **rollback** restores an earlier working version if a new release has problems. Provider dashboards display build and deploy logs and usually retain earlier deployments for a limited period.

A **CDN** serves files from a distributed network. **Caching** keeps copies for faster repeat visits. The `public/_headers` file configures `/afterglow/` assets with a one-day max age and a stale-while-revalidate period. Next copies the file into the export. Because filenames like `dhaka.webp` can stay the same after an update, browsers may keep an older cached copy temporarily. [Cloudflare static headers](https://developers.cloudflare.com/workers/static-assets/headers/).

**DNS** maps a name to a service. **HTTPS** encrypts connections using a certificate. Provider subdomains avoid buying a domain and the host manages their HTTPS. For an owned domain, follow the host's domain setup instructions and use the DNS provider's records. DNS and certificate changes can take time to propagate.

**Environment variables** hold configuration for builds or server processes. A **secret** is sensitive configuration such as a private token. Never commit secrets to Git or expose them in client-side code. A static website ships browser code and assets publicly, and variables embedded into that output should be treated as public. This project does not currently need a backend secret for the portfolio.

## Recommended first deployment with Cloudflare Workers

These instructions use the configuration in this repository. They have not been verified against a live Cloudflare account. Dashboard labels and CLI versions may change. The steps use a Git-connected build and a static-only Worker.

### 1. Prepare the project

The static export, Cloudflare headers, and Wrangler configuration are included in the repository. Install Node 22 as specified in `.nvmrc`, then run:

```bash
npm ci
npm run verify
npx playwright install chromium
npm run test:e2e
```

The build writes to `out/`. Playwright starts Wrangler locally to serve the exported files. Run `npm run start` after building to preview the site at `http://localhost:8787`. The build uses Webpack because an earlier Turbopack build stalled locally. [Cloudflare HTML routing](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/).

### 2. Put the changes on GitHub

Review the changes with `git status` and `git diff`. Commit the export and deployment configuration, including the lockfile, and push your chosen branch to GitHub. Cloudflare can only build the version committed and pushed to the connected repository. Decide which branch will be production, typically `main`. Do not commit `.env` files, credentials, `.next/`, `node_modules/`, or generated `out/` output.

### 3. Create the Cloudflare deployment

1. Create or sign in to a Cloudflare account and select the Workers Free plan.
2. In **Workers & Pages**, choose **Create application** and connect GitHub. Grant access to the portfolio repository and select it.
3. Choose the production branch. Set the build command to `npm run build`. Set the deploy command to `npx wrangler deploy`. The repository's Wrangler configuration points to `out/`; ensure the dashboard Worker name matches its `name` field, `alvi-portfolio`.
4. Cloudflare detects dependency installation and respects version files such as `.nvmrc`. Confirm the build environment uses a Node version compatible with both Next.js and the chosen Wrangler version. Do not enable paid services.
5. Deploy and read the build log. Open the resulting `workers.dev` address. Configure branch previews if desired.

Cloudflare documents this Git connection flow and the separate build and deploy commands. [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/), [build configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [build image](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/).

### 4. Verify the public site

Open the homepage in a private browser window and on a phone-sized viewport. Check images, fonts, animation, dragging, dialogs, the index, keyboard navigation, and reduced-motion mode. Visit `/cv` directly, refresh it, and use the link back home. Open a nonexistent path and check for a 404. Check browser developer tools for failed requests and errors. Check that `/afterglow/` assets have the intended cache header using the browser Network panel. Confirm the public URL is HTTPS and the account is still on the free plan.

### 5. Update and recover

For an update, edit locally, run checks, commit, and push the production branch. Cloudflare builds and deploys that commit. Watch both GitHub Actions and Cloudflare build results, then check the public page. If a build fails, inspect the first meaningful error in its log, fix it, and push another commit. If a successful deployment has a visible bug, use the provider's deployment history to restore a working version and fix the source so the next push does not reintroduce the problem. [Cloudflare deployments](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/).

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| Build fails before compilation | Node and Wrangler versions, dependency installation, lockfile, and build logs |
| Build succeeds but deploy fails | Worker name, Git integration permissions, deploy command, Wrangler configuration, and whether `out/` exists |
| `/cv` fails on refresh | Static HTML output and host routing; test the direct URL and trailing slash |
| Images or fonts are missing | Network tab, filename case, root-relative paths, and deployed `public/` assets; GitHub Pages project paths need special handling |
| A changed image looks old | Cache headers, browser cache, and whether the expected commit was deployed |
| Homepage renders but controls fail | Browser console, JavaScript requests, and browser tests against the exported site |
| Site is paused | Provider usage dashboard, account plan, quota reset time, and status page |
| Latest commit is absent | Production branch selection, GitHub push, deployment history, and build failure logs |

## Keeping the site free

Use the provider's free subdomain and plan, keep account billing and optional services under review, and check the usage dashboard occasionally. Do not assume a budget alert is a hard spending cap on a paid plan. Free services can change their rules, suspend service for quota or policy reasons, or experience outages. Keep the repository and assets under your control so you can move hosts if necessary.

The recommendation is specific to the current site. A future contact form, database, authentication, analytics service, server-side rendering, or image service brings its own privacy, operational, compatibility, and potentially paid usage considerations. Check the limits before enabling such features.
