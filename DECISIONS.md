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
- **Chosen:** Royal Cobalt `#2351F5` + Warm Amber `#B45309`, `Inter`, flat hairline top-nav layout.
- **Simpler option rejected:** Multi-color boxed layout.
- **Why:** Simplified containers and font styling.
- **Evidence:** User reviewed and shared LMS design goals: learner-centric usability, modular organization, WCAG accessibility (screen readers, captions, transcripts), active learning (quizzes, instant feedback, visual progress bars, thoughtful gamification), role-based dashboards (learner, instructor, admin), and SCORM/xAPI/LTI interoperability.
- **Revisit when:** N/A
- **Status:** replaced by D-004

### D-004: Purposeful LMS Design — Academic Teal + Warm Gold, Inter, Modular Progress & Role Dashboards
- **Date:** 2026-12-27
- **Chosen:** Strictly 2 brand colors (**Deep Academic Teal `#0F766E`** primary + **Warm Gold `#D97706`** milestone/progress accent, dark mode `#2DD4BF` / `#FBBF24`) on soft neutral canvas (`#F7F8FA` / `#0E1113`) with crisp `#FFFFFF` / `#161B1F` focal surfaces (max 1 container level, generous whitespace). Single font **`Inter`** with `tabular-nums`. Skip-to-content link, `role="progressbar"`, captions & transcripts in Video Studio, interactive pedagogy self-check quiz with instant feedback, role-based Dashboard tabs (`Learner`, `Instructor`, `Admin`), modular 4-step teaching-kit progress, and an interoperability panel (`xAPI`, `SCORM`, `LTI`) with real xAPI-shaped JSON export.
- **Simpler option rejected:** Flat bare link lists (too sterile) or multi-color boxed cards (too cluttered).
- **Why:** Aligns every visual and UX choice with real LMS principles while honoring the 2-color palette, single consistent font, and balanced clutter-free detail.
- **Evidence:** WCAG 2.2 AA contrast (`#0F766E` on white = 5.47:1; `#111827` on white = 17.9:1; `#14191D` dark text tokens verified).
- **Revisit when:** Connecting real multi-user backend auth/roles and live LMS SCORM/LTI integrations.
- **Status:** active

## Gate log

| Date | Task | Gate | Result |
|---|---|---|---|
| 2026-12-26 | First token redesign (D-002) | ui-ux-design (Design + Review) | replaced by D-003 |
| 2026-12-26 | Calm Paper & Cobalt redesign (D-003) | ui-ux-design (Design + Review) | replaced by D-004 per user LMS brief |
| 2026-12-27 | Purposeful LMS redesign (D-004) | ui-ux-design (Design) | pass — 2-color Teal+Gold, Inter, LMS modules, WCAG, role views |
| 2026-12-27 | Purposeful LMS redesign (D-004) | ui-ux-design (Review) | pass — skip link, progressbar ARIA, CC & transcripts, role tabs, xAPI export, 2 colors, Inter only |
| 2026-12-26 | Calm Paper & Cobalt redesign (D-003) | ui-ux-design (Review) | pass — 2 brand colors (Cobalt + Amber), Inter only, zero container soup, top-nav + flat mobile tabs, accessible contrast & focus |

## Scope-guard exceptions

None.

## Open questions

- Future AI video rendering provider & hosting budget (Phase 2).
- Manual cloud auth & sync rollout with Supabase when ready.
