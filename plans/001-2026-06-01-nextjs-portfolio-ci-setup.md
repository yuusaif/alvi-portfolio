# Plan 001 - Next.js Portfolio CI Setup

- Date: 2026-06-01
- Status: Implemented

## Summary

- Create the app directly in `/home/alvi/Documents/alvi-portfolio`.
- Use npm, TypeScript, ESLint, Tailwind, App Router, root-level `app/`, and `@/*`.
- Set `package.json.name` to `portfolio`.
- Fix GitHub Actions setup-node input to `node-version: '20'`.

## Implementation

1. Bootstrap a Next.js app with:
   - TypeScript: enabled
   - ESLint: enabled
   - Tailwind CSS: enabled
   - App Router: enabled
   - `src/` directory: disabled
   - Import alias: `@/*`
2. Initialize `shadcn/ui` with CSS variables and RSC support.
3. Ensure generated paths and aliases include:
   - `components/ui`
   - `lib/utils.ts`
   - `@/components`
   - `@/lib/utils`
4. Install dependencies:
   - `lucide-react`
   - `framer-motion`
   - `uuid`
   - `@types/uuid` (dev dependency)
5. Add CI workflow at `.github/workflows/ci.yml`:
   - `npm ci`
   - `npm run lint`
   - `npx tsc --noEmit`
   - `npm run build`

## Verification

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

