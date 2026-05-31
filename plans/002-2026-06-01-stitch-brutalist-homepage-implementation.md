# Plan 002 - Stitch Brutalist Homepage Implementation

- Date: 2026-06-01
- Status: Implemented

## Summary

- Implement Stitch screen `33949b5b...` as the new `/` homepage in this Next.js App Router project.
- Preserve exact Stitch content and core visual treatment with full interactive gooey pixel trail behavior.
- Keep desktop fidelity while favoring readability on small screens.

## Key Changes

1. Replace homepage UI in `app/page.tsx` with:
   - Brutalist hero layout (top identity + nav, central headline, footer contacts + portrait).
   - Exact Stitch text and links.
   - Interactive pixel grid background with gooey SVG filter and responsive cell sizing (`24px` mobile, `32px` desktop).
2. Add page-scoped styling:
   - Brutalist borders, nav underline hover behavior, and pixel activation styles.
   - Pointer-event layering so background interaction and links both behave correctly.
3. Keep global integration minimal:
   - Retain existing Tailwind/shadcn setup.
   - Add only required font usage and color treatment needed for this page.
4. Configure remote portrait support:
   - Add `images.remotePatterns` for `lh3.googleusercontent.com` in `next.config.ts`.
5. Update metadata:
   - Set portfolio-specific title and description in `app/layout.tsx`.
6. Add feature log entry:
   - Save implementation details in `features/002-2026-06-01-stitch-brutalist-homepage-implementation.md`.

## Public Interfaces / Config Changes

- `next.config.ts`
  - Introduce `images.remotePatterns` allowlist entry for `https://lh3.googleusercontent.com`.
- No external API endpoints or shared TypeScript interfaces are changed.

## Verification

- Static checks:
  - `npm run lint`
  - `npx tsc --noEmit`
  - `npm run build`
- Rendered QA target:
  - Desktop + mobile hierarchy and spacing checks.
  - Pixel hover activation/fade behavior.
  - Link clickability and portrait hover treatment.
  - Console/runtime health and visual fidelity against Stitch export.

## Assumptions

- Replace `/` with Stitch hero.
- Keep exact Stitch content (no abstraction layer).
- Keep full pixel trail effect.
- Use remote portrait URL (with Next.js host allowlist).
- Prioritize readable mobile behavior over strict 16:9 lock at small sizes.
