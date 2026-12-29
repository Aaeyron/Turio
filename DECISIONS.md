# DECISIONS

Written and kept up to date by Aaron Intelligence. One entry for each decision that
shapes the project, newest at the bottom. Never delete an entry: when a decision changes,
mark the old one as replaced.

## Classification (from aaeyron-start)

| Question | Value | Why |
|---|---|---|
| Product | web (online-only, mobile-first) | Next.js App Router web app for phones and desktops (requires internet); Android/iOS planned later |
| AI level | L2 (structured prompt generation with server template fallback) | `/api/generate` calls Gemini when configured; falls back to server template engine |
| Data | personal (optional profile & drafts, student survey) | Online workspace with planned direct PostgreSQL backend (`db/schema.sql`) |
| Scale | demo / real users (pilot testing with Education students) | Startup prototype evaluated via ISO/IEC 25010 survey |
| Size of this request | feature (prompt-only UX + Canva PPT & animated video standard) | Remove manual editors; focus on smart prompt recognition, Canva-standard PPTs, read-only Lesson Guides, and optional animated demo video with SFX, BGM & voice pitch |

## Decision log

### D-001: Web-first Next.js + Tailwind v4 + Local-first IndexedDB + Pluggable Gemini
- **Date:** 2026-12-22
- **Chosen:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, IndexedDB (`idb`), client-side `docx`/`pptxgenjs`/`jspdf`, optional Supabase, pluggable Gemini API with offline fallback.
- **Simpler option rejected:** Static HTML mockups (would not demonstrate offline sync, exports, or live generation).
- **Why:** Runs immediately on smartphones and laptops, works offline, exports real DOCX/PPTX/PDF files, and keeps shared types (`src/lib/types.ts`) ready for future mobile apps.
- **Evidence:** All 16 routes build cleanly and serve HTTP 200.
- **Revisit when:** Native iOS/Android apps or real MP4 video rendering move to production.
- **Status:** partially replaced by D-006 (offline-first removed) and D-009 (Supabase replaced with direct PostgreSQL)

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
- **Chosen:** Teal + Gold with role-based dashboards (`Learner`/`Instructor`/`Admin`), quiz widget, and SCORM/xAPI/LTI panels.
- **Simpler option rejected:** Bare top-nav link list.
- **Why:** Applied LMS design principles.
- **Evidence:** User clarified YourFriendlyTurio is an **educational productivity workspace** rather than a traditional LMS, requesting Human-Centered + Minimalist + Learning-Centered + Productivity-Oriented design with soft nature-inspired colors (**forest green, sage green, warm cream**).
- **Revisit when:** N/A
- **Status:** replaced by D-005

### D-005: Forest Green, Sage Green & Warm Cream — Modern Educational Productivity Workspace
- **Date:** 2026-12-27
- **Chosen:** Soft nature-inspired palette — **Forest Green `#1E4D3B`** primary, **Sage Green `#5F8D77`** (soft container `#E7F0EA`) secondary, and **Warm Cream `#FAF7F2`** canvas with `#FFFFFF` focal surfaces (dark mode: `#111614` canvas, `#18201C` surface, `#6DC09E` primary, `#1D2C25` sage container). Single font **`Inter`** with `tabular-nums`. Human-centered, minimalist, clutter-free layout without traditional LMS role switchers, quiz widgets, or SCORM/LTI dashboard clutter. Keeps Ask Turio prompt bar, 4 core teaching studios (`Lesson plans`, `Slide decks`, `Demo scripts`, `Video studio` with captions & transcripts), simple readiness progress tracker, Library, Offline IndexedDB drafts, DOCX/PPTX/PDF exports, and WCAG 2.2 AA accessibility.
- **Simpler option rejected:** Traditional LMS dashboards with role tabs, quizzes, and enterprise standards trackers.
- **Why:** Matches the user's explicit product philosophy and keeps focus squarely on helping future educators create, organize, customize, and prepare teaching materials effortlessly.
- **Evidence:** WCAG 2.2 AA contrast (`#1E4D3B` on `#FFFFFF` = 9.7:1, `#1E4D3B` on `#FAF7F2` = 9.1:1, `#1D2A24` ink on `#FAF7F2` = 14.3:1).
- **Revisit when:** Moving to native Android/Apple apps or adding live MP4 video rendering.
- **Status:** active

### D-006: Online-Only Architecture (Removed Offline-First)
- **Date:** 2026-12-27
- **Chosen:** Fully online-only web app. Removed Service Worker (`public/sw.js`), `/offline` route (replaced by `/settings`), offline simulation toggle, `syncQueue`, and client-side offline AI fallback. Added an online-required alert banner in `AppShell`, blocked saves/generations when `!navigator.onLine`, and kept server-side template fallback inside `/api/generate` strictly for missing/unavailable Gemini API keys.
- **Simpler option rejected:** Retaining offline-first sync queues and conflict resolution adds unnecessary complexity before validating core online workflows.
- **Why:** Explicit product direction — YourFriendlyTurio will operate fully online only.
- **Evidence:** Typecheck, route updates, diagrams, README, and research document aligned with online-only behavior.
- **Revisit when:** If future institutional deployments request offline classroom editing.
- **Status:** active

### D-007: Light Mode Only + Frameless Animated Blinking Turio Character
- **Date:** 2026-12-27
- **Chosen:** Removed dark mode (`ThemeToggle`, `.dark` tokens) so YourFriendlyTurio stays consistently in its warm Forest Green / Sage Green / Warm Cream light theme. Replaced the boxed floating corner widget with a frameless, transparent animated SVG mascot (`src/components/TurioCharacter.tsx` + `TurioHeaderCompanion`) placed consistently on the header row across Home (`/`) and every subcategory screen (`PageHeader`: `/studio`, `/plans`, `/plans/new`, `/slides`, `/demos`, `/videos`, `/library`, `/evaluate`, `/settings`) with smooth blinking eyes, gentle breathing float, swaying sprout, waving wing, arrival hop, click-to-hop, and a route-specific speech bubble — honoring `prefers-reduced-motion`. Also kept high-res brand art in `public/mascot/`.
- **Simpler option rejected:** Maintaining dual light/dark color modes alongside multiply-blended mascot illustrations.
- **Why:** Keeps brand warmth consistent and ensures mascot artwork blends seamlessly onto `#FAF7F2` and `#FFFFFF` surfaces without edge halos.
- **Evidence:** Typecheck and production build verification pending user review before commit.
- **Revisit when:** If future user testing strongly requests dark mode (would require transparent PNG/SVG mascot cutouts).
- **Status:** active

### D-008: Friendly Photo-Upload + Typed-Details Ingestion & Cute Cartoon Video Player
- **Date:** 2026-12-27
- **Chosen:** Friendly MVP scope — users **upload photos/images** (PNG/JPEG/WebP, max 5, client-resized ≤ 1600px, no camera capture yet) OR **type lesson plan details** directly in Ask Turio. `POST /api/ingest` uses Gemini 2.5 Flash multimodal vision (with honest server template notice if no API key is configured) to return an editable `SourceBrief` with explicit RA 10173 / NPC 2024-04 / 2023-04 unchecked consent and zero raw file retention. Verified `SourceBrief` grounds `POST /api/generate` for Lesson Plan, Slide Deck, Demo Script, and `CartoonVideoPlan`, played inside the upgraded `/videos` **live cute cartoon player** with animated blinking Turio moods, cozy classroom backdrops, props, CC captions, clickable transcript, and optional browser voiceover preview.
- **Deferred (Later):** PDF/DOCX file ingestion, live phone camera capture button, `pgvector` textbook RAG, and Phase 2 Remotion downloadable MP4 backend.
- **Simpler option rejected:** Building PDF/DOCX + camera capture + OCR server + diffusion AI video all at once.
- **Why:** Ships the friendliest, lowest-cost, web-first classroom flow quickly while keeping 100% Turio brand consistency and zero garbled text.
- **Evidence:** Implemented for live review on `http://localhost:3000`.
- **Revisit when:** Photo upload + cartoon player validation passes with pilot students.
- **Status:** active

### D-009: Replace Supabase with Direct PostgreSQL Backend
- **Date:** 2026-12-27
- **Chosen:** Removed Supabase (`@supabase/supabase-js`, `src/lib/storage/supabase.ts`, `supabase/schema.sql`, and browser-side DB keys). Added plain PostgreSQL 15+ schema at `db/schema.sql` and server-only architecture spec at `docs/architecture/backend-postgresql.md` (`DATABASE_URL`, `SESSION_SECRET`). Database driver (`pg`) and CRUD API routes are intentionally deferred until frontend validation completes.
- **Simpler option rejected:** Retaining unused Supabase client SDK and client-entered anon keys creates extra vendor lock-in and unnecessary settings clutter.
- **Why:** Explicit founder direction — keep all DB access strictly server-side behind Next.js API routes using standard PostgreSQL, ready for web and future mobile clients without BaaS lock-in.
- **Evidence:** Zero leftover `supabase` references across code and docs; `/api/health` now reports `databaseConfigured` from `DATABASE_URL`; `tsc --noEmit` and `npm run build` verified.
- **Revisit when:** Ready to install `pg` and wire auth/CRUD routes in the backend phase.
- **Status:** active

### D-010: Focused 3-Step Core Scope (Lesson Planning Guide → PPT → Full Lesson Demo Video)
- **Date:** 2026-12-27
- **Chosen:** Focus the active product flow strictly on three connected steps for future educators: (1) **Lesson Planning Guide** (`/plans`, `/plans/new`, `/plans/[id]`) with educator guidance & tips, (2) **PPT Slide Deck** (`/slides`, `/slides/[id]`) with `.PPTX`/`.PDF` export, and (3) **Full Lesson Demo Video** (`/videos`) with animated Turio scenes, captions, transcript, and voiceover so learners deeply understand the lesson. Streamlined `AppShell`, Home (`/`), `CreateModal`, `Ask Turio` (`/studio`), and cross-studio handoffs (`Plan → PPT → Full Demo Video`) around these three pillars.
- **Deferred (Later):** Separate **Demo scripts** studio (`/demos`), **Feedback survey** (`/evaluate`) in primary navigation, and standalone **Short example clips** (examples are now folded into the Full Lesson Demo Video). Existing routes remain intact on disk so nothing is lost when re-enabled later.
- **Simpler option rejected:** Keeping 4 studios + survey + 5 Ask Turio checkboxes visible at once dilutes the core workflow during early validation.
- **Why:** Explicit founder direction to nail the core 3-step teaching prep loop before adding extra features.
- **Evidence:** `scope-guard` approved with cuts; typecheck, production build, and UI review verified.
- **Revisit when:** Future educators validate the 3-step Lesson Plan → PPT → Full Demo Video flow and request rehearsal scripts or survey tools.
- **Status:** active

### D-011: Prompt-Only Product Experience, Canva-Standard PPTs, & Animated Sound-Synced Demo Video
- **Date:** 2026-12-29
- **Chosen:** Transition YourFriendlyTurio to a **prompt-only** workflow (removing manual form/slide editing controls). Turio automatically recognizes **topic, subject, Philippine grade level (Elementary vs High School), Canva-inspired design theme, and voiceover pitch** directly from the user's prompt. Outputs are publication-ready and read-only (view, present, watch, export, or re-prompt): (1) Overall DepEd/CHED **Lesson Planning Guide**, (2) **Canva-inspired ready-made PPT** tailored for Filipino children/students, and (3) optional **"With demo topic presentation"** full video featuring **zoom-in, zoom-out, slide, and fade** animations synchronized with **Web Audio API transition SFX, soft background music (BGM), and prompt-pitched voiceover**.
- **Simpler option rejected:** Keeping manual input boxes on every lesson section and slide contradicts the prompt-only product direction and adds UI clutter.
- **Why:** Explicit founder direction — Turio should enforce a consistent Canva-grade design and animation standard automatically from prompts, with rich frontend examples ready for live review before any commit.
- **Evidence:** Pending user live review on `http://localhost:3000` before commit/push.
- **Revisit when:** User reviews live examples and decides whether to commit or adjust.
- **Status:** active

## Gate log

| Date | Task | Gate | Result |
|---|---|---|---|
| 2026-12-26 | First token redesign (D-002) | ui-ux-design (Design + Review) | replaced by D-003 |
| 2026-12-26 | Calm Paper & Cobalt redesign (D-003) | ui-ux-design (Design + Review) | replaced by D-004 |
| 2026-12-27 | Purposeful LMS redesign (D-004) | ui-ux-design (Design + Review) | replaced by D-005 per user direction |
| 2026-12-27 | Forest/Sage/Cream workspace (D-005) | ui-ux-design (Design) | pass — Forest + Sage + Warm Cream, Inter, minimal productivity workspace |
| 2026-12-27 | Forest/Sage/Cream workspace (D-005) | ui-ux-design (Review) | pass — removed LMS role tabs, quiz & SCORM clutter; soft nature-inspired palette, single Inter font, WCAG accessibility & Video captions/transcripts retained |
| 2026-12-26 | Calm Paper & Cobalt redesign (D-003) | ui-ux-design (Review) | pass — 2 brand colors (Cobalt + Amber), Inter only, zero container soup, top-nav + flat mobile tabs, accessible contrast & focus |
| 2026-12-27 | Online-only pivot (D-006) | scope-guard + output-auditor | pass — removed SW, `/offline`, syncQueue, and offline simulation; replaced with `/settings` & online guard banner |
| 2026-12-27 | Doc-to-cartoon-video arch (D-008) | ai-ladder | pass — L1 multimodal extraction + grounded JSON generation (no RAG/agents yet) |
| 2026-12-27 | Doc-to-cartoon-video arch (D-008) | scope-guard | pass with cuts — cut separate OCR server, vector DB & diffusion video; use Gemini + Remotion/SVG |
| 2026-12-27 | Doc-to-cartoon-video arch (D-008) | privacy-check | pass with requirements — NPC 2024-04 / 2026-01 / 2023-04 / 16-03 checked; zero raw retention + unchecked consent required |
| 2026-12-27 | 3-step core scope focus (D-010) | scope-guard | pass with cuts — focused UX on Lesson Planning Guide → PPT → Full Demo Video; moved Demo scripts, Feedback survey, and separate Example clips to Later |
| 2026-12-27 | 3-step core scope focus (D-010) | output-auditor | pass — `tsc --noEmit` and `next build` (17/17 routes) green; 1 → 2 → 3 flow verified across nav, Home, Ask Turio, Plans, Slides, and Videos |

## Scope-guard exceptions

None.

## Open questions

- Future AI video rendering provider & hosting budget (Phase 2).
- Wire direct PostgreSQL (`pg`) driver, `HttpOnly` session auth, and CRUD API routes (`db/schema.sql`) after frontend validation.
