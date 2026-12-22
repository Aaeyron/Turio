# YourFriendlyTurio 🌱

**An AI-powered, cute, and mobile-first academic & teaching preparation workspace for future educators.**

Built web-first (installable PWA on phones, tablets, laptops, and desktops) with clean shared TypeScript models, API routes, and an optional Supabase schema ready for future Android & Apple mobile apps.

---

## How the 8 Specific Objectives Map to This MVP

1. **AI-Assisted Lesson Plan Creator** (`/plans`, `/plans/new`, `/plans/[id]`)
   - DepEd templates: **4As**, **DLP**, **DLL** (with editable 5-day weekly matrix), **5Es**, **UbD**
   - CHED / General templates: **OBE Syllabus Session**, **Modular / Self-Learning Guide (SLM)**
   - Supports **English, Filipino, & Bilingual**, Bloom's taxonomy objective helper chips, inline editing, and one-click AI section refinement.
2. **AI-Powered Presentation Generator** (`/slides`, `/slides/[id]`)
   - Generate from a topic or **directly linked from any Lesson Plan**.
   - 5 cozy classroom themes (*Matcha Notebook, Sunny Classroom, Lavender Clouds, Peach Blossom, Cozy Chalkboard*), 7 layouts, slide reordering/duplication, speaker notes, and fullscreen **Present Mode**.
3. **Teaching Demonstration Prep Studio** (`/demos`, `/demos/[id]`)
   - Timed run-of-show pacing bar, quoted teacher script cues, expected student responses, slide/board cues, classroom tips, checkable demo-day bag checklist, observer rubric focus, and a fullscreen **Rehearsal Teleprompter & Live Timer**.
4. **Centralized Academic Workspace** (`/library`)
   - Manage all lesson plans, presentations, and demo scripts in one place with custom emoji folders, tags, search, type filters, starring, duplicate, and delete.
   - Pre-seeded with a complete Grade 7 Science *Photosynthesis* kit (4As Plan + 7-Slide Deck + 30-Min Demo Script) and a Bilingual Grade 4 Math *Similar Fractions* 5Es Plan.
5. **Mobile-First & Responsive PWA**
   - Bottom tab bar on smartphones, friendly sidebar on tablets/desktops, installable on Android Chrome & iOS Safari via `manifest.ts` and `public/sw.js`.
6. **Offline-Ready Document Exports**
   - Real client-side **DOCX** (`docx`), **PPTX** (`pptxgenjs`), and **PDF** (`jspdf` + `jspdf-autotable`) downloads — works even with no internet!
7. **Offline Accessibility & Sync Queue** (`/offline`)
   - Full local-first persistence via **IndexedDB** (`idb`), per-document sync status, pending sync queue, automatic reconnect listener, **Simulated Offline Mode** toggle for live demos, and optional **Supabase** cloud sync (`supabase/schema.sql`).
8. **Student Evaluation Survey** (`/evaluate`)
   - Built-in ISO/IEC 25010 aligned feedback form (Functional Suitability, Performance Efficiency, Usability, Reliability, Compatibility, User Satisfaction) with live average cards and **CSV export**.

---

## Quick Start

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
(Or paste a temporary key inside **Sync & Settings** in the app for quick classroom demos.)
When no key is set or the user is offline, YourFriendlyTurio automatically uses its built-in **Smart Offline Template Engine**.

### Optional: Enable Multi-Device Supabase Sync
1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL Editor.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` (or inside **Sync & Settings**).

---

## Roadmap: Web-First → Android & Apple
- **Phase 1 (Done):** Responsive web workspace + installable PWA + offline IndexedDB + real DOCX/PPTX/PDF exports.
- **Phase 2:** Supabase Auth & cross-device real-time sync, teacher/adviser comment sharing.
- **Phase 3:** Native Android & iOS apps (React Native / Expo or Capacitor wrapper) reusing `src/lib/types.ts`, `/api/generate`, and Supabase backend.
