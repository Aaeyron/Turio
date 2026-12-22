# YourFriendlyTurio 🌱

**An AI-powered, mobile-first academic and teaching preparation workspace for future educators and teachers.**

> *Living Document* — This README reflects both our current **web-first MVP** and the evolving roadmap for **YourFriendlyTurio**. It will be updated as we build and refine each module.

---

## Vision & Problem We Are Solving

Education students—especially those relying primarily on smartphones or studying in provincial communities without easy access to laptops or editing software—spend significant time preparing fragmented teaching requirements across multiple apps:

- Lesson plans
- PowerPoint presentations (PPT/PPTX)
- Teaching demonstration scripts and videos
- Engaging visual and video examples for elementary and high school learners

**YourFriendlyTurio** brings this workflow into **one cute, friendly, affordable, and mobile-first workspace**. Instead of bouncing between document editors, slide apps, and video editors, future educators can simply **prompt Turio with their topic and lesson details** and generate coordinated, classroom-ready materials—even without video editing skills.

---

## Core Product Workflow (Target Experience)

```text
Prompt Turio (Topic, Subject, Grade Level, Template, Details)
        │
        ├──► Structured Lesson Plan (DepEd 4As, DLP, DLL, 5Es, UbD, OBE, SLM)
        ├──► Editable Presentation Deck (PPTX / PDF + Present Mode)
        ├──► Teaching Demo Prep (Timed Script + Checklist + Overall Demo Video)
        └──► Optional: AI Short Example Videos (per lesson example/concept —
             designed to be entertaining & engaging for Elementary & High School
             with zero video editing required)
```

### The Optional AI Short Video Advantage
Most students—especially from provincial communities—do not have laptops or experience with video editing tools to produce lively, age-appropriate clips. As a core planned upgrade, educators will be able to **choose** whether to generate:
1. An **overall topic / demo video** to guide their teaching demonstration or introduce the full lesson.
2. **Short AI-generated example videos** (one per example inside the lesson plan) tailored for **elementary and high school** attention spans—friendly narration, visual storytelling, captions, and pacing ready to show in class or on a phone.

---

## Feature Roadmap & Current Status

**Status Legend:** `✅ Live in MVP` • `🚧 Planned / Next` • `📱 Future Phase`

| Capability | Status | Details |
| --- | --- | --- |
| **Prompt-First Turio Bundle Flow** | 🚧 Planned / Next | Single conversational prompt to Turio that accepts topic details and generates a linked Lesson Plan, PPT deck, Demo Script, and optional video storyboard/assets together. |
| **AI-Assisted Lesson Plan Studio** | ✅ Live in MVP | Structured **DepEd** (`4As`, `DLP`, `DLL` 5-day matrix, `5Es`, `UbD`) and **CHED / General** (`OBE`, `Modular/SLM`) templates in English, Filipino, & Bilingual; Bloom's verb helper, inline editing, and section refinement (`/plans`). |
| **AI Presentation Deck Studio (PPT)** | ✅ Live in MVP | Generate decks from a topic or linked lesson plan; 5 classroom themes, 7 layouts, slide reordering, speaker notes, Present Mode, and real `.PPTX` / `.PDF` downloads (`/slides`). |
| **Teaching Demo Script & Rehearsal** | ✅ Live in MVP | Timed run-of-show pacing bar, teacher script cues, expected student responses, slide/board cues, materials checklist, rubric focus, and live **Rehearsal Teleprompter & Timer** (`/demos`). |
| **Overall Topic / Demo Video Generator** | 🚧 Planned / Next | Turn the full lesson topic & demo script into an AI-assembled demo video (narration, animated slides/visuals, captions, and exportable MP4) with no manual editing needed. |
| **Per-Example AI Short Video Generator** | 🚧 Planned / Next | Optional toggle per example in a lesson plan to generate short, entertaining, grade-appropriate clips specifically tuned for **elementary & high school** learners (storyboards → voiced/animated clips). |
| **Centralized Academic Workspace** | ✅ Live in MVP | Organize plans, decks, scripts, (and future videos) with custom emoji folders, tags, search, filters, starring, duplicate, and starter samples (`/library`). |
| **Mobile-First Responsive UI & PWA** | ✅ Live in MVP | Bottom navigation on smartphones, sidebar on tablets/desktops, installable on Android Chrome & iOS Safari via `manifest.ts` and `public/sw.js`. |
| **Offline-Ready File Exports** | ✅ Live in MVP | Client-side **DOCX**, **PPTX**, and **PDF** downloads that work without internet. |
| **Offline Drafts & Sync Queue** | ✅ Live in MVP | Local-first **IndexedDB** storage, sync queue, reconnect detection, Simulated Offline Mode toggle for demos, and optional **Supabase** schema (`/offline`, `supabase/schema.sql`). |
| **ISO/IEC 25010 Evaluation Survey** | ✅ Live in MVP | Collect Education student ratings (Functional Suitability, Performance Efficiency, Usability, Reliability, Compatibility, Satisfaction) with live averages and CSV export (`/evaluate`). |
| **Cloud Auth & Multi-Device Sync** | 🚧 Planned / Next | Connect Supabase Auth & Postgres sync across phone and laptop, plus cloud storage for generated video assets. |
| **Native Android & Apple Apps** | 📱 Future Phase | Dedicated mobile apps (Google Play & Apple App Store) reusing `src/lib/types.ts`, API routes, and Supabase backend. |

---

## Alignment With Specific Objectives

1. **AI-Assisted Lesson Plan Creation** — Structured templates, objectives, subject areas, grade levels, and instructional approaches (`/plans`, `/plans/new`, `/plans/[id]`).
2. **AI-Powered Presentation Generation** — Transforms lesson topics and plans into organized, editable PowerPoint decks with customizable layouts and themes (`/slides`, `/slides/[id]`).
3. **Teaching Demonstration Preparation** — Scripts, discussion flow, instructional activities, checklists, teleprompter timer (`/demos`, `/demos/[id]`), *plus planned overall demo video & optional per-example short videos*.
4. **Centralized Academic Workspace** — Create, save, edit, manage, and organize all materials in one place (`/library`).
5. **Mobile-First & Responsive Interface** — Designed for smartphones first, scaling smoothly to tablets, laptops, and desktops (PWA installable today).
6. **Document Exporting & Downloading** — Export to **DOCX**, **PPTX**, and **PDF** directly in the browser (*plus planned MP4 video export*).
7. **Offline Accessibility & Synchronization** — Access and edit saved drafts offline via IndexedDB with a sync queue when back online (`/offline`).
8. **Evaluation & Feedback** — Built-in ISO/IEC 25010 student survey with CSV export (`/evaluate`).

---

## Platform Strategy: Web-First → Mobile & Apple

1. **Phase 1 — Web-First MVP (Current):** Responsive Next.js App Router app + installable PWA + offline IndexedDB + pluggable Gemini AI layer with Smart Offline Template fallback.
2. **Phase 2 — Prompt-First Turio + AI Video Studio:** Unified prompt workspace, overall topic demo video generation, optional short example videos for elementary/high school, and Supabase cloud sync.
3. **Phase 3 — Android & Apple Mobile Apps:** React Native / Expo (or Capacitor) apps powered by the same shared TypeScript domain types (`src/lib/types.ts`), API endpoints, and Supabase backend.

---

## Current Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling & UI:** Tailwind CSS v4, Lucide icons, custom SVG mascot (`TurioMascot`), `Fredoka` + `Nunito` fonts
- **AI Layer:** Pluggable `/api/generate` endpoint supporting **Google Gemini** (`gemini-2.5-flash` by default) + built-in Smart Offline Template fallback
- **Offline Storage & Sync:** IndexedDB (`idb`) + Service Worker (`public/sw.js`) + optional **Supabase** (`@supabase/supabase-js`, `supabase/schema.sql`)
- **Exporters (Client-Side, Offline-Ready):** `docx`, `pptxgenjs`, `jspdf` + `jspdf-autotable`
- **Planned Video Pipeline:** To be finalized (script/storyboard generation → TTS narration → animated visual scenes/captions → MP4 rendering)

---

## Getting Started (Local Development)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Optional: Enable Live Google Gemini AI
Copy `.env.example` to `.env.local` and set:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```
*(You can also paste a temporary key inside **Sync & Settings** in the app for quick classroom demos.)*
When no key is configured or the user is offline, YourFriendlyTurio uses its built-in **Smart Offline Template Engine**.

### Optional: Enable Supabase Cloud Sync
1. Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` (or inside **Sync & Settings**).

---

## Notes
- This MVP is pre-seeded with a Grade 7 Science *Photosynthesis* starter kit (4As Lesson Plan + 7-Slide Deck + 30-Min Demo Script) and a Bilingual Grade 4 Math *Similar Fractions* 5Es Plan so anyone testing can explore immediately.
- We will keep updating this README as the **Prompt-First Turio** flow and **AI Short Video / Demo Video** modules are designed and implemented.
