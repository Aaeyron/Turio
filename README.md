# YourFriendlyTurio

**An AI-powered, mobile-first academic and teaching preparation workspace designed for student teachers, future educators, and professional teachers.**

> *Living Document* — This README reflects the finalized core scope of **YourFriendlyTurio** and will continue to be updated as plans and features evolve.

---

## Overview & Refined Scope

**YourFriendlyTurio** goes beyond traditional LMS functionalities by focusing on the actual **preparation and delivery of classroom lessons**. Its primary purpose is to help educators prepare engaging, interactive, and well-structured classroom experiences by simplifying the creation of:

1. **Structured Lesson Plans** — Generated and customized based on chosen subjects, topics, learning objectives, grade levels, and instructional templates (DepEd and CHED/general frameworks).
2. **PowerPoint-Style Presentations** — Classroom-ready slides created directly from lesson plans, organizing key concepts, explanations, and learning activities cleanly with editable layouts and themes.
3. **Educational & Teaching Demo Videos** — Entire lessons or selected topics transformed into entertaining, easy-to-understand videos designed to capture learners' attention and improve engagement.
4. **AI-Powered Video Example Generation** — Teachers and student teachers stay in full control: instead of generating videos for everything automatically, users choose *which* written examples, exercises, scenarios, or explanations in their lesson materials to transform into short visual demonstrations showing real-life applications.

Ultimately, YourFriendlyTurio aims to become an all-in-one AI teaching preparation companion that connects lesson planning, presentation creation, and educational video generation into one seamless workflow—helping educators deliver more engaging, understandable, creative, and enjoyable learning experiences.

---

## Core Workflow

```text
Share Lesson Details (Topic, Subject, Grade Level, Objectives, Template)
        │
        ├──► Structured Lesson Plan (Editable • DepEd & CHED templates)
        ├──► Classroom-Ready Slide Deck (Editable PPTX / PDF + Present Mode)
        ├──► Teaching Demo Prep & Topic Video (Timed script + video preview)
        └──► Selective Video Examples (Choose specific examples, exercises,
             or scenarios to turn into short real-life educational clips)
```

### User Control Over AI
AI serves as a **supportive assistant** that sparks creativity and saves time while keeping educators in full control—every lesson plan, slide, script, and selected video example can be edited, customized, and personalized before use in class.

---

## System Architecture

YourFriendlyTurio uses a **web-first, offline-capable modular architecture** designed so future Android and Apple mobile apps can reuse the same domain models, API layer, and cloud schema.

```mermaid
flowchart TD
  U["Educator / Student Teacher (Phone, Tablet, Laptop)"] --> UI["Web-First PWA Interface (Next.js 15 + Tailwind v4)"]

  subgraph Client["Client Layer (Offline-Ready)"]
    UI --> State["Workspace State (WorkspaceContext)"]
    State --> IDB["Local Storage (IndexedDB via idb + Sync Queue)"]
    UI --> SW["Service Worker (public/sw.js)"]
    UI --> Exp["Client-Side Exporters (DOCX, PPTX, PDF)"]
  end

  subgraph Server["API & AI Layer"]
    UI --> API["Next.js Route Handlers (/api/generate, /api/health)"]
    API --> Gemini["Google Gemini API (gemini-2.5-flash)"]
    API -. "Offline / No Key Fallback" .-> Fallback["Smart Offline Template Engine"]
  end

  subgraph OptionalCloud["Optional Cloud & Future Media Services"]
    IDB -. "When configured" .-> Supa["Supabase (Auth, Postgres & Storage)"]
    API -. "Planned Video Pipeline" .-> Vid["AI Video Assembly (TTS + Visual Scenes + Captions -> MP4)"]
  end
```

### Architecture Layers at a Glance

| Layer | Responsibility |
| --- | --- |
| **Presentation (UI / PWA)** | Mobile-first responsive pages, Light/Dark mode, WCAG 2.2 AA accessibility, offline app-shell caching (`public/sw.js`), and installable manifest. |
| **Local-First Data & Sync** | Stores all lesson plans, slide decks, demo scripts, folders, and settings in **IndexedDB** (`src/lib/db.ts`) with a pending sync queue for weak/no signal areas. |
| **API & AI Orchestration** | `/api/generate` sends structured JSON prompts to **Google Gemini** and gracefully falls back to `src/lib/ai-fallback.ts` when offline or when no API key is configured. |
| **Document Export Engine** | Generates formatted **DOCX** (`docx`), **PPTX** (`pptxgenjs`), and **PDF** (`jspdf` + `jspdf-autotable`) directly in the browser so exports work offline. |
| **Cloud Sync (Optional)** | Connects to **Supabase** (`supabase/schema.sql`) when credentials are provided, enabling accounts and multi-device sync across web and future mobile apps. |
| **Video Generation Pipeline** *(planned rendering backend)* | Currently delivers an interactive **Storyboard & Scene Preview Studio** (`/videos`) with captions and transcripts; future backend connects TTS narration, visual scene rendering, and MP4 export. |

---

## Detailed Workflows

### 1. Lesson Plan Generation Workflow

```mermaid
flowchart LR
  A["Enter Topic or Prompt (/studio or /plans/new)"] --> B["Pick Template (4As, DLP, DLL, 5Es, UbD, OBE, SLM)"]
  B --> C["Set Subject, Grade, Duration, Language & Objectives"]
  C --> D["/api/generate (Gemini or Offline Template)"]
  D --> E["Structured Lesson Plan (Objectives, Pacing, Procedures, Materials)"]
  E --> F["Edit, Refine & Personalize (/plans/[id])"]
  F --> G["Auto-Save to IndexedDB"]
  G --> H1["Export DOCX / PDF"]
  G --> H2["Send to Slide Deck"]
  G --> H3["Send to Demo & Video"]
```

1. Educators provide lesson details through **Ask Turio** (`/studio`) or the guided builder (`/plans/new`), including template, grade level, subject, duration, language (English, Filipino, or Bilingual), and optional competencies or Bloom's objectives.
2. The AI layer returns structured JSON containing objectives, materials, timed sections, teacher notes, assessment notes, assignments, and (for DLL) a 5-day weekly matrix.
3. Users can edit every line, adjust section minutes against the visual pacing bar, refine individual sections, save offline automatically, and export to **DOCX** or **PDF**—or pass the plan directly into Slides or Demo Prep.

---

### 2. PowerPoint (PPT) Presentation Generator Workflow

```mermaid
flowchart LR
  A["Start from Linked Lesson Plan OR New Topic"] --> B["Choose Slide Count (5-12), Language & Theme"]
  B --> C["Generate Structured Slides + Speaker Notes"]
  C --> D["Visual Editor (/slides/[id]): Layouts, Reorder & Edit"]
  D --> E["Save Offline to IndexedDB"]
  E --> F1["Fullscreen Present Mode"]
  E --> F2["Export Editable .PPTX (with Speaker Notes)"]
  E --> F3["Export Handout .PDF"]
```

1. Users either convert an existing lesson plan in one click (**Slides**) or generate a fresh deck from a topic in `/slides`.
2. Each slide receives a classroom-ready layout (`Title`, `Objectives`, `Bullets`, `Two Column`, `Activity`, `Quiz`, `Summary`), concise text, and student-teacher **speaker notes**.
3. Educators can switch classroom themes, reorder/duplicate/delete slides, rehearse in **Present Mode**, and download an editable **PowerPoint `.PPTX`** (including speaker notes) or **`.PDF`** backup—even offline.

---

### 3. Product / Teaching Demo Video & Selective Example Video Workflow

This is the **flagship differentiating feature** of YourFriendlyTurio—helping educators (especially those without laptops or video editing experience) turn classroom ideas into engaging, child-friendly visual explanations while staying **100% in control**.

```mermaid
flowchart TD
  A["Lesson Plan & Written Examples"] --> B{"Choose Video Scope"}
  B --> C["Option A: Overall Topic / Demo Video"]
  B --> D["Option B: Selected Specific Examples / Scenarios Only"]
  C --> E["Generate Script, Scenes, Captions & Transcript"]
  D --> E
  E --> F["Customize Audience (Elementary / High School), Style, Voice & Ratio (9:16 or 16:9)"]
  F --> G["Preview Storyboard with CC Captions & Clickable Transcript (/videos)"]
  G --> H["Queue / Render Final Video (Planned: TTS + Animated Scenes + Subtitles -> MP4)"]
```

1. **Full user choice (no forced auto-generation):** Instead of generating videos for every paragraph, the educator chooses:
   - An **overall topic / demo video** summarizing the lesson flow, and/or
   - **Short example videos** for *only the specific written examples, exercises, or real-life scenarios* they select from their lesson plan.
2. **Age-appropriate & accessible:** Videos are tuned for **Elementary** or **High School** engagement, support **9:16 (phone)** or **16:9 (classroom screen)** formats, and include **closed captions (`CC`) and synced transcripts** for diverse learners and noisy or low-bandwidth classrooms.
3. **Zero editing required:** Right now, `/videos` lets educators configure styles, select specific clips, preview animated scenes, and inspect narration scripts/transcripts. When the rendering backend is connected, queued storyboards will assemble voiced, captioned **MP4** videos ready for class playback or sharing.

---

## Design Philosophy

YourFriendlyTurio combines **Human-Centered Design**, **Minimalist Design**, **Learning-Centered Design**, and **Productivity-Oriented Design**:

- Calm, approachable, nature-inspired palette (**Forest Green**, **Sage Green**, and **Warm Cream**) with consistent typography (`Inter`) and Light/Dark mode support.
- Clean, mobile-first, responsive layout accessible on smartphones, tablets, laptops, and desktops.
- Built with **WCAG 2.2 AA** accessibility in mind (clear contrast, keyboard focus rings, screen-reader labels, captions, and transcripts for video previews).
- Offline-friendly drafts and client-side document exports for students working with limited bandwidth or relying on smartphones.

---

## Platform Strategy

1. **Web-First (Current Focus):** Responsive Next.js web application and installable Progressive Web App (PWA) so students can use it immediately from phone and laptop browsers.
2. **Future Mobile Expansion (Android & Apple):** Shared TypeScript data models (`src/lib/types.ts`), API routes, and optional Supabase schema (`supabase/schema.sql`) ready for future Google Play and Apple App Store apps.

---

## Current Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4 (CSS-first theme tokens, Light & Dark mode), `Inter` font, `lucide-react` icons
- **AI Layer:** Pluggable `/api/generate` endpoint supporting **Google Gemini** (`gemini-2.5-flash` by default) with a built-in offline template fallback
- **Offline Storage & Sync:** IndexedDB (`idb`) + Service Worker (`public/sw.js`) + optional **Supabase** (`@supabase/supabase-js`, `supabase/schema.sql`)
- **Document Exports (Client-Side, Offline-Ready):** `docx`, `pptxgenjs`, `jspdf` + `jspdf-autotable`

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
*(You can also enter a temporary key inside **Sync & settings** for quick demos. Without a key or internet connection, the built-in offline template engine is used.)*

### Optional: Enable Supabase Cloud Sync
1. Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` (or inside **Sync & settings**).

---

## Repository Structure

```text
src/
  app/          # Next.js routes (Home, Ask Turio, Plans, Slides, Demos, Videos, Library, Sync & settings, Survey, API)
  components/   # Shared shell, UI primitives, export menu, slide canvas, theme provider
  context/      # Local-first workspace state & sync queue
  lib/          # Shared types, templates, AI client & fallback, IndexedDB, Supabase, exporters, seed data
public/         # App icon & offline service worker
docs/           # Design system documentation
supabase/       # Optional Postgres schema & RLS policies
```

---

## Notes
- This workspace includes sample starter materials (Grade 7 Science *Photosynthesis* kit and Bilingual Grade 4 Math *Similar Fractions* plan) so testers can explore immediately.
- We will keep updating this README whenever the scope, architecture, or modules evolve.
