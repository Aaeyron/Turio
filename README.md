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
