# DECISIONS

Written and kept up to date by Aaron Intelligence. One entry for each decision that
shapes the project, newest at the bottom. Never delete an entry: when a decision changes,
mark the old one as replaced.

## Classification (from aaeyron-start)

| Question | Value | Why |
|---|---|---|
| Product | web (PWA, mobile-first) | Next.js App Router web app installable on phones today, with Android/iOS planned later |
| AI level | L2 (structured prompt generation with local fallback) | `/api/generate` calls Gemini when configured; falls back to offline templates |
| Data | personal (optional profile & local drafts, student survey) | Local-first IndexedDB storage; optional Supabase sync later |
| Scale | demo / real users (pilot testing with Education students) | Startup prototype evaluated via ISO/IEC 25010 survey |
| Size of this request | feature (full UI/UX redesign) | Complete simplification to a 2-color palette, single font (`Inter`), and open container-free layout |

## Decision log

### D-001: Web-first Next.js + Tailwind v4 + Local-first IndexedDB + Pluggable Gemini
- **Date:** 2026-12-22
- **Chosen:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, IndexedDB (`idb`), client-side `docx`/`pptxgenjs`/`jspdf`, optional Supabase, pluggable Gemini API with offline fallback.
- **Simpler option rejected:** Static HTML mockups (would not demonstrate offline sync, exports, or live generation).
- **Why:** Runs immediately on smartphones and laptops, works offline, exports real DOCX/PPTX/PDF files, and keeps shared types (`src/lib/types.ts`) ready for future mobile apps.
- **Evidence:** All 16 routes build cleanly and serve HTTP 200.
- **Revisit when:** Native iOS/Android apps or real MP4 video rendering move to production.
- **Status:** active

### D-002: Unified Material 3 Expressive + Apple HIG Design System (Sage + Cream)
- **Date:** 2026-12-26
- **Chosen:** Botanical sage `#2B7A69` + cream surfaces with Fredoka + Plus Jakarta Sans and multi-accent tonal containers.
- **Simpler option rejected:** Ad-hoc inline hex colors.
- **Why:** Initial attempt at a unified token system.
- **Evidence:** User reviewed live on `localhost:3000` and requested a genuinely different, simpler theme with a 2-color palette, consistent single font styling, and far fewer containers.
- **Revisit when:** N/A
- **Status:** replaced by D-003

### D-003: Calm Paper & Royal Cobalt — 2-Color Palette, Single Font (`Inter`), Open Layout
- **Date:** 2026-12-26
- **Chosen:** Strictly 2 brand colors (**Royal Cobalt `#2351F5`** primary + **Warm Amber `#D97706`** secondary accent, with dark-mode equivalents `#6E91FF` / `#FBBF24`) on clean monochrome paper surfaces (`#FFFFFF` / `#0F1115`). Single font family **`Inter`** across all headings, body, forms, and labels. Slim horizontal **top navigation bar** on desktop (`h-14`), clean flat bottom tab bar on mobile. Open vertical layouts separated by whitespace and `1px` hairline dividers instead of nested cards/containers.
- **Simpler option rejected:** Keeping the previous multi-accent sage/honey/lavender/coral/berry pill-heavy sidebar layout.
- **Why:** Directly fulfills the user's feedback: simple, easy to understand, consistent font styling, 2-color palette, no container clutter, and balanced detail.
- **Evidence:** Contrast exceeds WCAG 2.2 AA (primary cobalt on white = ~6.1:1, ink on white = ~17.9:1, dark ink on dark = ~16.8:1).
- **Revisit when:** User tests live and requests refinements.
- **Status:** active

## Gate log

| Date | Task | Gate | Result |
|---|---|---|---|
| 2026-12-26 | First token redesign (D-002) | ui-ux-design (Design + Review) | replaced by D-003 after user visual feedback |
| 2026-12-26 | Calm Paper & Cobalt redesign (D-003) | ui-ux-design (Design) | pass — 2-color tokens, single Inter font, open layout |
| 2026-12-26 | Calm Paper & Cobalt redesign (D-003) | ui-ux-design (Review) | pass — 2 brand colors (Cobalt + Amber), Inter only, zero container soup, top-nav + flat mobile tabs, accessible contrast & focus |

## Scope-guard exceptions

None.

## Open questions

- Future AI video rendering provider & hosting budget (Phase 2).
- Manual cloud auth & sync rollout with Supabase when ready.
