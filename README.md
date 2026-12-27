<a id="top"></a>

# YourFriendlyTurio

**An AI-powered, mobile-first academic and teaching preparation workspace designed for student teachers, future educators, and professional teachers.**

> *Living Document* — This README reflects the finalized core scope of **YourFriendlyTurio** and will continue to be updated as plans and features evolve.

**Quick Links:** [Overview](#overview--refined-scope) · [Architecture](#system-architecture) · [Workflows](#detailed-workflows) · [Design](#design-philosophy) · [Evidence](#supporting-studies--evidence) · [SDGs](#supporting-un-sustainable-development-goals-sdgs) · [Tech Stack](#current-tech-stack) · [Setup](#getting-started-local-development) · [Structure](#repository-structure)

---

## Table of Contents

- [Overview & Refined Scope](#overview--refined-scope)
- [Core Workflow](#core-workflow)
  - [User Control Over AI](#user-control-over-ai)
- [System Architecture](#system-architecture)
  - [Architecture Layers at a Glance](#architecture-layers-at-a-glance)
- [Detailed Workflows](#detailed-workflows)
  - [1. Lesson Plan Generation Workflow](#1-lesson-plan-generation-workflow)
  - [2. PowerPoint (PPT) Presentation Generator Workflow](#2-powerpoint-ppt-presentation-generator-workflow)
  - [3. Product / Teaching Demo Video & Selective Example Video Workflow](#3-product--teaching-demo-video--selective-example-video-workflow)
- [Design Philosophy](#design-philosophy)
- [Supporting Studies & Evidence](#supporting-studies--evidence)
  - [Balanced Considerations from the Research](#balanced-considerations-from-the-research)
- [Supporting UN Sustainable Development Goals (SDGs)](#supporting-un-sustainable-development-goals-sdgs)
- [Platform Strategy](#platform-strategy)
- [Current Tech Stack](#current-tech-stack)
- [Getting Started (Local Development)](#getting-started-local-development)
  - [Optional: Enable Live Google Gemini AI](#optional-enable-live-google-gemini-ai)
  - [Planned: Direct PostgreSQL Backend](#planned-direct-postgresql-backend)
- [Repository Structure](#repository-structure)
- [Notes](#notes)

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

![YourFriendlyTurio Core Teaching Preparation Workflow](./public/diagrams/core-workflow.svg)

### User Control Over AI
AI serves as a **supportive assistant** that sparks creativity and saves time while keeping educators in full control—every lesson plan, slide, script, and selected video example can be edited, customized, and personalized before use in class.

[↑ Back to top](#top)

---

## System Architecture

YourFriendlyTurio uses an **online-only, web-first modular architecture** designed so future Android and Apple mobile apps can reuse the same domain models, API layer, and cloud schema.

![YourFriendlyTurio System Architecture](./public/diagrams/system-architecture.svg)

### Architecture Layers at a Glance

| Layer | Responsibility |
| --- | --- |
| **Presentation (Web UI)** | Mobile-first responsive pages, Light/Dark mode, WCAG 2.2 AA accessibility, online connection guard banner, and installable web manifest. |
| **Workspace Store & Planned DB** | Frontend phase stores lesson plans, slide decks, demo scripts, folders, and settings locally in the browser; planned backend uses **direct PostgreSQL** (`db/schema.sql`) behind Next.js API routes. |
| **API & AI Orchestration** | `/api/generate` and `/api/ingest` send structured JSON prompts to **Google Gemini** and fall back to the server template engine (`src/lib/ai/ai-fallback.ts`) when no API key is configured. |
| **Document Export Engine** | Generates formatted **DOCX** (`docx`), **PPTX** (`pptxgenjs`), and **PDF** (`jspdf` + `jspdf-autotable`) directly in the browser. |
| **Backend Persistence (Planned)** | Standard **PostgreSQL 15+** (`db/schema.sql`, see [`docs/architecture/backend-postgresql.md`](./docs/architecture/backend-postgresql.md)) accessed strictly server-side for accounts and multi-device sync across web and future mobile apps. |
| **Video Generation Pipeline** *(planned rendering backend)* | Currently delivers an interactive **Storyboard & Scene Preview Studio** (`/videos`) with captions and transcripts; future backend connects TTS narration, visual scene rendering, and MP4 export. |

[↑ Back to top](#top)

---

## Detailed Workflows

### 1. Lesson Plan Generation Workflow

![Lesson Plan Generation Workflow](./public/diagrams/workflow-lesson-plan.svg)

1. Educators provide lesson details through **Ask Turio** (`/studio`) or the guided builder (`/plans/new`), including template, grade level, subject, duration, language (English, Filipino, or Bilingual), and optional competencies or Bloom's objectives.
2. The AI layer returns structured JSON containing objectives, materials, timed sections, teacher notes, assessment notes, assignments, and (for DLL) a 5-day weekly matrix.
3. Users can edit every line, adjust section minutes against the visual pacing bar, refine individual sections, save online to their workspace, and export to **DOCX** or **PDF**—or pass the plan directly into Slides or Demo Prep.

---

### 2. PowerPoint (PPT) Presentation Generator Workflow

![PowerPoint Presentation Generator Workflow](./public/diagrams/workflow-presentation.svg)

1. Users either convert an existing lesson plan in one click (**Slides**) or generate a fresh deck from a topic in `/slides`.
2. Each slide receives a classroom-ready layout (`Title`, `Objectives`, `Bullets`, `Two Column`, `Activity`, `Quiz`, `Summary`), concise text, and student-teacher **speaker notes**.
3. Educators can switch classroom themes, reorder/duplicate/delete slides, rehearse in **Present Mode**, and download an editable **PowerPoint `.PPTX`** (including speaker notes) or **`.PDF`** backup anytime online.

---

### 3. Product / Teaching Demo Video & Selective Example Video Workflow

This is the **flagship differentiating feature** of YourFriendlyTurio—helping educators (especially those without laptops or video editing experience) turn classroom ideas into engaging, child-friendly visual explanations while staying **100% in control**.

![Product Demo Video and Selective Example Video Workflow](./public/diagrams/workflow-video.svg)

1. **Full user choice (no forced auto-generation):** Instead of generating videos for every paragraph, the educator chooses:
   - An **overall topic / demo video** summarizing the lesson flow, and/or
   - **Short example videos** for *only the specific written examples, exercises, or real-life scenarios* they select from their lesson plan.
2. **Age-appropriate & accessible:** Videos are tuned for **Elementary** or **High School** engagement, support **9:16 (phone)** or **16:9 (classroom screen)** formats, and include **closed captions (`CC`) and synced transcripts** for diverse learners and noisy or low-bandwidth classrooms.
3. **Zero editing required:** Right now, `/videos` lets educators configure styles, select specific clips, preview animated scenes, and inspect narration scripts/transcripts. When the rendering backend is connected, queued storyboards will assemble voiced, captioned **MP4** videos ready for class playback or sharing.

[↑ Back to top](#top)

---

## Design Philosophy

YourFriendlyTurio combines **Human-Centered Design**, **Minimalist Design**, **Learning-Centered Design**, and **Productivity-Oriented Design**:

- Calm, approachable, nature-inspired palette (**Forest Green**, **Sage Green**, and **Warm Cream**) with consistent typography (`Inter`) and Light/Dark mode support.
- Clean, mobile-first, responsive layout accessible on smartphones, tablets, laptops, and desktops.
- Built with **WCAG 2.2 AA** accessibility in mind (clear contrast, keyboard focus rings, screen-reader labels, captions, and transcripts for video previews).
- Lightweight, online-only web workspace and browser-side document exports built to run smoothly on smartphones.

---

## Supporting Studies & Evidence

The concept behind **YourFriendlyTurio** is grounded in empirical education research, randomized trials, and global policy reports.

> *Verification note:* Reference metadata below was checked via **OpenAlex**, **CrossRef**, and official web sources. Full-text PDF claim verification and **`scite.ai`** Smart Citations checks have **not yet been completed** (open-access PDFs were unavailable for automated download). For formal thesis or capstone submissions, read the original sources directly and verify all citations against your institution's standards.

| Study / Report | Key Finding | How It Supports YourFriendlyTurio |
| --- | --- | --- |
| **Roy, P., Poet, H., Staunton, R., Aston, K., & Thomas, D. (2024, December).** *ChatGPT in Lesson Preparation: A Teacher Choices Trial. Evaluation Report.* National Foundation for Educational Research (NFER) / Education Endowment Foundation (EEF). ERIC `ED680921`. [EEF Project](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/choices-in-edtech-using-generative-ai-chatgpt-for-ks3-science-lesson-) | In a randomized trial of 259 secondary science teachers across 68 UK schools, teachers using ChatGPT with guidance spent **56.2 min/week** on targeted lesson prep vs. **81.5 min/week** for the control group (**~31% / 25 min/week saved**), with **no drop in resource quality** in blind review. | Validates that structured AI assistance meaningfully reduces lesson-prep time while preserving quality—provided educators remain editors in control of the final output. |
| **Poet, H., Roy, P., Aston, K., Jackson, D., Thomas, D., Staunton, R., & Liht, J. (2026, October).** *Lesson Planning Using AI Lesson Assistant, Aila – A Teacher Choices Trial Evaluation Report.* National Foundation for Educational Research (NFER) / Education Endowment Foundation (EEF). [EEF Project](https://educationendowmentfoundation.org.uk/education-evidence/projects-and-evaluation/projects/lesson-planning-using-ai-lesson-assistant-aila) | In a randomized trial of Key Stage 2 primary school teachers evaluating Oak National Academy's AI lesson-planning assistant (`Aila`; trial conducted autumn 2025), prep time dropped from **3.3 to 2.5 hours/week** (**~49 min/week / 24% saved**) without compromising resource quality. | Directly supports building a **purpose-built teaching prep workspace** tailored for educators rather than forcing teachers to piece together general-purpose chatbots. |
| **Walton Family Foundation & Gallup (2025, June).** *Teaching for Tomorrow: Unlocking Six Weeks a Year With AI.* [Gallup Research](https://www.gallup.com/analytics/659819/k-12-teacher-research.aspx) | K–12 public school teachers using AI weekly estimated saving an average of **5.9 hours per week**, with lesson planning and adapting classroom materials cited among the top time savers. | Reinforces real-world educator demand for AI workflows centered on lesson creation, customization, and presentation prep. |
| **Guo, P. J., Kim, J., & Rubin, R. (2014).** *How Video Production Affects Student Engagement: An Empirical Study of MOOC Videos.* Proceedings of ACM Learning@Scale (pp. 41–50). [doi:10.1145/2556325.2566239](https://doi.org/10.1145/2556325.2566239) | Large-scale empirical analysis found **shorter videos** sustain substantially higher student engagement than long lectures, favoring concise, segmented visual explanations. | Directly backs YourFriendlyTurio's **selective short example videos**—letting teachers turn individual examples or scenarios into bite-sized clips instead of long, passive videos. |
| **Mayer, R. E. (2020).** *Multimedia Learning* (3rd ed.). Cambridge University Press. [doi:10.1017/9781316941355](https://doi.org/10.1017/9781316941355) | Combining concise narration with relevant visual cues—while avoiding extraneous clutter (*Coherence*, *Modality*, *Segmenting*, and *Personalization* principles)—consistently improves learner understanding and transfer. | Guides our **Video Studio** design: warm conversational narration, focused visuals, captions/transcripts, and short concept-specific segments built for Elementary and High School learners. |
| **UNESCO (2023).** *Global Education Monitoring Report 2023: Technology in Education – A Tool on Whose Terms?* UNESCO. [doi:10.54676/UZQV8501](https://doi.org/10.54676/UZQV8501) | Warns against replacing teachers with technology and stresses that EdTech must **complement human instruction**, address device/equity gaps, and empower teachers with practical, pedagogically grounded preparation tools. | Anchors Turio's **human-centered philosophy**: AI assists preparation while educators stay in full control of classroom delivery, with mobile-first browser access for students without laptops. |

### Balanced Considerations from the Research
- **Keep educators in the loop:** Studies on pre-service teachers highlight that unreviewed AI outputs can miss localized learner context or misconceptions. YourFriendlyTurio addresses this by making **every plan, slide, script, and video example fully editable** rather than locked automation.
- **Address the smartphone & editing reality:** Regional studies on Filipino pre-service teachers document that many rely primarily on smartphones with limited access to laptops and editing software—reinforcing our **mobile-first, browser-based, zero-video-editing** approach. *(Note: the workspace requires an active internet connection.)*

[↑ Back to top](#top)

---

## Supporting UN Sustainable Development Goals (SDGs)

YourFriendlyTurio aligns with specific targets in the **United Nations 2030 Agenda for Sustainable Development**, backed by official UN targets and published education research.

| SDG & Official Target | How YourFriendlyTurio Aligns | Supporting Research / Official Source |
| --- | --- | --- |
| **SDG 4 — Quality Education** (`4.1`, `4.4`, `4.c`) | Strengthens pre-service teacher preparation with structured lesson templates, practical ICT workflows, editable slides, and classroom-ready visual scripts—supporting future qualified teachers and learner outcomes. | [UN SDG 4](https://sdgs.un.org/goals/goal4) · Roy et al. (2024) · Poet et al. (2026) · [Miao & Holmes / UNESCO (2023)](https://doi.org/10.54675/EWZM9535) |
| **SDG 9 — Industry, Innovation & Infrastructure** (`9.c`) | Lightweight, mobile-first online web app reduces device and software overhead while generating standard downloadable DOCX, PPTX, and PDF files directly in the browser. | [UN SDG 9](https://sdgs.un.org/goals/goal9) · [UNESCO (2023)](https://doi.org/10.54676/UZQV8501) |
| **SDG 10 — Reduced Inequalities** (`10.2`, `10.3`) | Lowers device barriers for provincial and lower-income Education students who rely primarily on smartphones rather than laptops, paired with WCAG 2.2 AA accessibility (captions, transcripts, high contrast). | [UN SDG 10](https://sdgs.un.org/goals/goal10) · [UNESCO (2023)](https://doi.org/10.54676/UZQV8501) |
| **SDG 8 — Decent Work & Economic Growth** (`8.2`) | Reduces repetitive formatting and drafting time so future and practicing educators can focus on learner guidance and classroom delivery rather than unpaid after-hours prep work. | [UN SDG 8](https://sdgs.un.org/goals/goal8) · [Walton Family Foundation & Gallup (2025)](https://www.gallup.com/analytics/659819/k-12-teacher-research.aspx) · [EDCOM II (2025)](https://edcom2.gov.ph) |
| **SDG 5 — Gender Equality** *(secondary)* | Because basic education teaching in the Philippines is predominantly female, cutting repetitive after-hours preparation burden supports healthier work-life balance and educator retention. | [UN SDG 5](https://sdgs.un.org/goals/goal5) · [EDCOM II (2025)](https://edcom2.gov.ph) |

> Full capstone & startup research paper (Word / Google Docs compatible): [`docs/research/YourFriendlyTurio - An AI-powered academic and teaching preparation workspace for future educators.docx`](./docs/research/YourFriendlyTurio%20-%20An%20AI-powered%20academic%20and%20teaching%20preparation%20workspace%20for%20future%20educators.docx) · Markdown source: [`docs/research/research-document.md`](./docs/research/research-document.md)

[↑ Back to top](#top)

---

## Platform Strategy

1. **Web-First, Online-Only (Current Focus):** Responsive Next.js web application requiring an internet connection so students can use it immediately from phone and laptop browsers.
2. **Future Mobile Expansion (Android & Apple):** Shared TypeScript data models (`src/lib/core/types.ts`), Next.js API routes, and standard PostgreSQL schema (`db/schema.sql`) ready for future Google Play and Apple App Store apps.

---

## Current Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4 (CSS-first theme tokens, Light & Dark mode), `Inter` font, `lucide-react` icons
- **AI Layer:** Pluggable `/api/generate` endpoint supporting **Google Gemini** (`gemini-2.5-flash` by default) with a server-side template engine fallback when no API key is configured
- **Workspace Storage & Planned DB:** Browser workspace storage for the frontend preview; **direct PostgreSQL 15+** (`db/schema.sql`) planned behind Next.js API routes (no client-side DB SDK)
- **Document Exports (Browser-Side):** `docx`, `pptxgenjs`, `jspdf` + `jspdf-autotable`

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
*(You can also enter a temporary key inside **Settings** for quick demos. Without a key, the server template engine is used.)*

### Planned: Direct PostgreSQL Backend
1. Provision a PostgreSQL 15+ database and run [`db/schema.sql`](./db/schema.sql).
2. Add server-only `DATABASE_URL` and `SESSION_SECRET` variables to `.env.local` (never prefixed with `NEXT_PUBLIC_`).
3. See [`docs/architecture/backend-postgresql.md`](./docs/architecture/backend-postgresql.md) for the planned API route map and security rules.

---

## Repository Structure

```text
src/
  app/                 # Next.js routes (Home, Ask Turio, Plans, Slides, Demos, Videos, Library, Survey, Settings, API)
  components/
    layout/            # AppShell navigation & layout frame
    mascot/            # Animated Turio character & brush-sketch logo mark
    providers/         # Light-mode & toast providers
    workspace/         # Create modal, export menu, slide canvas
    ui.tsx             # Shared UI primitives & page header
  context/             # Online workspace state & connection guard
  lib/
    ai/                # AI API client & server template fallback
    core/              # Shared types, templates, exporters, utilities
    storage/           # Browser persistence, seed & cartoon video store
public/
  diagrams/            # Architecture & workflow SVG diagrams
  mascot/              # Turio hero & pose sheet artwork
  icon.svg             # App favicon mark
docs/
  architecture/        # System & PostgreSQL backend architecture specs
  design/              # Design system documentation
  research/            # Capstone/startup paper (.docx & .md) & writing terms
db/                    # Standard PostgreSQL 15+ schema (db/schema.sql)
```

---

## Notes
- This workspace includes sample starter materials (Grade 7 Science *Photosynthesis* kit and Bilingual Grade 4 Math *Similar Fractions* plan) so testers can explore immediately.
- We will keep updating this README whenever the scope, architecture, or modules evolve.

[↑ Back to top](#top)
