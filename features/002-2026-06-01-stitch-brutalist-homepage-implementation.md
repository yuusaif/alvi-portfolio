# Title

Stitch Brutalist Homepage Implementation

# Date

2026-06-01

# Status

implemented

# Summary

- Replaced the default Next.js starter homepage with the Stitch-designed brutalist hero experience.
- Implemented the interactive gooey pixel trail background and preserved exact content/copy from the Stitch export.
- Added remote image configuration to support the Stitch portrait asset from `lh3.googleusercontent.com`.

# Implementation Notes

- `app/page.tsx`
  - Converted homepage into a client component to support mouse-interactive pixel trail logic.
  - Added the full hero structure: top identity/nav, centered heading, bottom contact block, and portrait.
  - Preserved exact copy and links from the Stitch export.
  - Implemented responsive behavior that keeps desktop fidelity while favoring readability on small screens.
- `app/page.module.css`
  - Added page-scoped styles for gooey pixel rendering, activation states, and nav underline hover treatment.
  - Kept effect styles local to prevent global side effects.
- `app/layout.tsx`
  - Updated metadata to portfolio-specific title and description.
  - Loaded additional fonts (`Space Grotesk`, `Playfair Display`, `Noto Serif`) for typographic fidelity.
- `next.config.ts`
  - Added `images.remotePatterns` for `https://lh3.googleusercontent.com`.

# Validation

- Static checks:
  - `npm run lint`
  - `npx tsc --noEmit`
  - `npm run build`
- Rendered checks:
  - Desktop and mobile layout verification for hierarchy, spacing, and no overflow.
  - Interaction checks for pixel activation/fade, clickable links, and portrait grayscale hover transition.
