# DECISIONS

Written and kept up to date by Aaron Intelligence. One entry for each decision that
shapes the project, newest at the bottom. Never delete an entry: when a decision changes,
mark the old one as replaced.

## Classification (from aaeyron-start)

| Question | Value | Why |
|---|---|---|
| Product | web (PWA, mobile-first) | Next.js App Router web app designed to install on phones today, with Android/iOS apps planned later |
| AI level | L2 (structured prompt generation with local fallback) | `/api/generate` calls Gemini when configured; falls back to deterministic educational templates offline |
| Data | personal (optional profile & local drafts, student survey) | Local-first IndexedDB storage; optional Supabase auth/sync later |
| Scale | demo / real users (pilot testing with Education students) | Startup prototype evaluated via ISO/IEC 25010 survey |
| Size of this request | feature (full UI/UX redesign) | Restyling all screens onto one Material 3 + Apple HIG + WCAG 2.2 AA token system |

## Decision log

### D-001: Web-first Next.js + Tailwind v4 + Local-first IndexedDB + Pluggable Gemini
- **Date:** 2026-12-22
- **Chosen:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, IndexedDB (`idb`), client-side `docx`/`pptxgenjs`/`jspdf`, optional Supabase, pluggable Gemini API with offline fallback.
- **Simpler option rejected:** Static HTML mockups (would not demonstrate offline sync, exports, or live generation).
- **Why:** Runs immediately on smartphones and laptops, works offline, exports real DOCX/PPTX/PDF files, and keeps shared types (`src/lib/types.ts`) ready for future mobile apps.
- **Evidence:** All 16 routes build cleanly and pass HTTP 200 smoke checks.
- **Revisit when:** Native iOS/Android apps or real MP4 video rendering move from Phase 2 preview to production.
- **Status:** active

### D-002: Unified Material 3 Expressive + Apple HIG Design System (Light + Dark)
- **Date:** 2026-12-26
- **Chosen:** Single CSS-first token system in `src/app/globals.css` (`@theme inline` + `@custom-variant dark`), derived from botanical sage seed `#2B7A69` with warm honey secondary `#D9911E` and soft berry/coral tertiary `#C85A4A`. Fonts: `Fredoka` (display/headings) + `Plus Jakarta Sans` (clean readable body/UI). Floating translucent Liquid-Glass-inspired navigation dock/rail (never stacked on content cards), tonal surface containers for depth, 48x48px mobile tap targets, and `prefers-reduced-motion` support.
- **Simpler option rejected:** Leaving scattered inline hex colors across 15+ files without dark mode or reusable UI primitives.
- **Why:** Keeps the cute, warm, friendly personality the user asked for while fixing consistency, night-time readability (dark mode), accessibility (WCAG 2.2 AA contrast & focus rings), and maintainability when iterating later.
- **Evidence:** Standards verified 2026-12-26 (`m3.material.io`, `developer.apple.com/design`, `w3.org/WAI`, `tailwindcss.com`).
- **Revisit when:** Moving to native Flutter/Expo themes (mirror the same token roles).
- **Status:** active

## Gate log

| Date | Task | Gate | Result |
|---|---|---|---|
| 2026-12-26 | Full UI/UX redesign | ui-ux-design (Design) | pass — see `docs/design-system.md` and D-002 |
| 2026-12-26 | Full UI/UX redesign | ui-ux-design (Review) | pass with note — 0 stray off-token hex colors (only folder swatches, SVG mascot, & slide themes); full light/dark mode + reduced-motion + accessible labels/focus rings verified; pending visual browser pass on physical phone |

## Scope-guard exceptions

None.

## Open questions

- Future AI video rendering provider & hosting budget (user + team to decide in Phase 2).
- Manual cloud auth & sync rollout with Supabase (user to configure env keys when ready).
