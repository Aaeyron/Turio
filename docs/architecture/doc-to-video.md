# Architecture: Document Ingestion to Lesson Plan, PPT & Cute Cartoon Demo Video

**Status:** Phase 1 MVP Implemented (Upload Photos + Typed Details → Grounded Kit + Cute Cartoon Player)  
**Owner:** Solo Founder / Capstone Proponent  
**Applies To:** `YourFriendlyTurio` (Online-Only Web App — `D-006`, Light Mode + Turio Brand Character — `D-007`)

> **Finalized MVP Scope (`D-008`):** Currently ships **Upload Photos (PNG/JPEG/WebP, max 5, client-resized ≤ 1600px)** and **typed lesson details**. **PDF/DOCX upload**, **live phone camera capture (`capture="environment"`)**, and **Remotion MP4 download rendering** are intentionally deferred to later phases.

![Turio Document-to-Cartoon-Video Architecture](../../public/diagrams/doc-to-video-architecture.svg)

---

## 1. Design Gates (Aaron Intelligence)

### AI Level (`ai-ladder`)
- **AI level:** **L1 (multimodal structured JSON extraction + grounded generation)** — two clean, bounded server calls (`/api/ingest` → `/api/generate`).
- **Rejected:**
  - **L0 (rules/regex only):** Cannot read scanned PDFs, phone photos of textbook pages, handwritten board notes, or extract learning objectives/real-life examples semantically.
  - **L2 (RAG + `pgvector`):** Deferred — handouts, modules, and photos (≤ 15 pages) fit directly inside Gemini 2.5 Flash's native multimodal context window without a vector database.
  - **L4 (autonomous multi-agent loop):** Unnecessary — the steps are fixed and predictable (`upload → extract → user review → generate kit → cartoon video`).
- **Wrong-output cost:** **Medium** (a misread formula, blurred word, or fabricated fact could enter a student teacher's lesson plan). **Mitigation:** Users MUST review and can edit the extracted `SourceBrief` (showing source page/image tags and unreadable warnings) before clicking **Generate Kit**.
- **Eval plan (before shipping):** 20 real sample inputs (8 digital PDFs, 5 phone photos of printed handouts, 3 whiteboard/handwritten photos, 4 `.txt`/`.docx` files) checked for fact accuracy, missed examples, valid JSON rate (≥ 95%), and zero invented definitions.
- **Climb when:** Users routinely upload full textbooks (> 30 pages) across multi-lesson courses → add PostgreSQL `pgvector` chunking (L2).

### Scope Guard (`scope-guard`)
- **Scope verdict:** **APPROVE WITH CUTS**
- **Cut / Avoided:**
  - Separate Python OCR microservice (Tesseract / PaddleOCR) → replaced by **Gemini 2.5 Flash native PDF & image reading** in `/api/ingest`.
  - Separate vector database (Pinecone / Qdrant) → not needed below 30-page multi-doc libraries.
  - Diffusion AI video generators (Veo / Sora / Runway) for Phase 1 → replaced by **deterministic Turio SVG cartoon scenes + TTS + Remotion (Phase 2)** (see Section 5).
- **Moved to Later:**
  - `pgvector` multi-document course library (when users upload full textbooks).
  - Imagen/Nano Banana custom cartoon background art per scene (Phase 3 optional add-on).
  - Background job queue service (Inngest/Redis) until concurrent MP4 renders exceed simple serverless timeout.

### Privacy Check (`privacy-check` — RA 10173 & NPC Guidance)
- **Privacy:** **PASS WITH IMPLEMENTATION REQUIREMENTS**
- **Rules checked:** **2026-12-27** against `privacy.gov.ph`:
  - **NPC Advisory No. 2024-04** (AI systems processing personal data must follow DPA principles, transparency, and data subject rights; avoid overstating AI capabilities).
  - **NPC Circular No. 2026-01** (Privacy Impact Assessment required for AI technologies — complete a short PIA before public launch).
  - **NPC Circular No. 2023-04** (Consent must be freely given, specific, informed, and unticked by default).
  - **NPC Circular No. 16-03** (Mandatory 72-hour breach reporting to NPC & affected users for sensitive breaches).
- **Data map:**

| Data | Classification | Why Needed | Where Stored | Who Can See | Retention |
| --- | --- | --- | --- | --- | --- |
| Uploaded PDF / Image / DOCX / TXT | Personal or Sensitive (if handout contains student names/grades) | Extract topic content for lesson prep | In-memory during `/api/ingest` only (**not persisted by default**) | User & Gemini API processor (HTTPS) | Discarded immediately after JSON extraction |
| Extracted `SourceBrief` & generated kit | User academic content | Edit, export, and reuse lesson plans/slides/videos | PostgreSQL (`db/schema.sql`, scoped by `user_id` in server API routes) when backend phase is wired | Owning user only | Until user deletes item or account |
| Rendered MP4 video (Phase 2) | Derived educational asset | Playback & download | Private S3-compatible object storage (signed URL) | Owning user only | 30 days (or until deleted) |

- **Required UX safeguards before upload:**
  - Plain-word notice directly inside the uploader: *"Uploaded files are sent to Google Gemini to read text and build your teaching materials. Please do not upload student names, grades, IDs, or private school records."*
  - Unchecked consent box on first upload per session (or account preference).
  - Delete button removes both the kit and any stored MP4.

---

## 2. Supported Inputs & Validation (`/api/ingest`)

| File Type | MIME / Extensions | Parsing Path | Default MVP Limit |
| --- | --- | --- | --- |
| **PDF** (digital or scanned) | `application/pdf` (`.pdf`) | Sent inline (≤ 10 MB) as `inlineData` to Gemini 2.5 Flash | Max **10 MB**, **15 pages** |
| **Images / Phone Photos** | `image/png`, `image/jpeg`, `image/webp` | Compressed client-side (`max 1600px` wide, ~80% JPEG) → `inlineData` to Gemini 2.5 Flash (reads printed & neat handwritten text + diagrams) | Max **5 images**, **4 MB each** after resize |
| **Plain Text / Markdown** | `text/plain`, `text/markdown` (`.txt`, `.md`) | Read directly in browser (`file.text()`) — zero vision tokens | Max **40,000 chars** |
| **Word Documents** | `.docx` | Lightweight text extraction via `mammoth` on server or client before sending text to Gemini | Max **10 MB** |

*(Mobile UX bonus: `<input type="file" accept=".pdf,.txt,.md,.docx,image/*" multiple />` plus a quick **"Snap photo"** camera button on smartphones using `capture="environment"`.)*

---

## 3. Data Contracts (`src/lib/types.ts` Additions)

```ts
export interface SourceChunkRef {
  id: string;
  label: string;        // e.g., "Page 2", "Photo 1", "Section 3"
  excerpt: string;      // Short verbatim quote from the source
}

export interface SelectableExample {
  id: string;
  title: string;        // e.g., "Bibingka Similar Fractions"
  text: string;         // Verbatim or cleaned example from uploaded doc
  sourceLabel: string;  // e.g., "Page 4"
  selectedForVideo: boolean;
}

export interface SourceBrief {
  id: string;
  fileNames: string[];
  detectedTitle: string;
  detectedSubject: string;
  suggestedGradeLevel: string;
  language: LanguageOption;
  summary: string;
  keyConcepts: { heading: string; explanation: string; sourceLabel: string }[];
  selectableExamples: SelectableExample[];
  rawOutline: string;
  warnings: string[];   // e.g., "Photo 2 is blurry near the bottom"
  confidence: "high" | "medium" | "low";
  createdAt: string;
}

export type CartoonMood = "wave" | "explain" | "think" | "point" | "celebrate" | "curious";
export type CartoonBackdrop = "forest_classroom" | "warm_chalkboard" | "notebook_desk" | "sunny_meadow";

export interface CartoonScene {
  id: string;
  order: number;
  title: string;
  durationSeconds: number;          // Target 6–15s per scene (Mayer Segmenting)
  mood: CartoonMood;                // Drives Turio SVG expression, eyes & wing motion
  backdrop: CartoonBackdrop;        // Soft Forest/Sage/Cream cute 2D backdrop
  narration: string;                // Warm conversational voiceover script
  captionText: string;              // Synced CC subtitle text
  boardText?: string;               // Clean exact text / equation on board
  propIcon?: "book" | "pencil" | "bulb" | "leaf" | "star" | "chart" | "heart" | "question";
  soundCue?: "pop" | "chime" | "page_flip" | "sparkle" | "none";
}

export interface CartoonVideoPlan {
  id: string;
  linkedPlanId?: string;
  videoKind: "overall_demo" | "example_clip";
  sourceExampleId?: string;
  audience: "Elementary" | "High School";
  aspectRatio: "9:16" | "16:9";
  voiceStyle: "friendly_teacher" | "playful_storyteller";
  title: string;
  scenes: CartoonScene[];           // Overall: 5–8 scenes (~60–90s); Example: 3–4 scenes (~25–45s)
  totalSeconds: number;
  renderStatus: "storyboard" | "rendering" | "ready" | "error";
  mp4Url?: string;
}
```

---

## 4. API Design

### A. `POST /api/ingest` (New)
- **Request:** `multipart/form-data` with files + `apiKeyOverride?` + `language?` + `consentAccepted: "true"`.
- **Steps:**
  1. Reject if `consentAccepted !== "true"`, wrong MIME type, or file exceeds caps (400/413).
  2. Parse `.txt`/`.md` directly; extract `.docx` text with `mammoth`; encode `.pdf` and images as `inlineData`.
  3. One structured Gemini `gemini-2.5-flash` call (`responseMimeType: "application/json"`) extracting `SourceBrief` strictly grounded in the uploaded content — explicitly instructed to flag unreadable text in `warnings[]` and **never invent missing pages**.
  4. Validate output schema, drop raw file buffers immediately (zero retention), return `SourceBrief`.
  5. Rate-limit by IP/user (e.g., 10 ingests/hour in demo mode).

### B. `POST /api/generate` (Extend existing route)
- Add optional `sourceBrief?: SourceBrief` to `GenerateLessonPlanRequest`, `GeneratePresentationRequest`, `GenerateDemoRequest`, and a new `kind: "cartoon_video"`.
- Prompt rules when `sourceBrief` is attached:
  - Ground objectives, activities, slides, and narration **strictly in `sourceBrief.keyConcepts` and `sourceBrief.selectableExamples`**.
  - For `cartoon_video`: apply **Mayer's Cognitive Theory of Multimedia Learning** (short conversational lines, segmenting into 6–15s scenes, exact board labels, zero clutter) and **Guo et al. (2014)** short-clip engagement (25–45s example clips, 60–90s overall demo).

### C. `POST /api/video/render` (Phase 2 — Downloadable MP4)
- Accepts a validated `CartoonVideoPlan` (capped at ≤ 90s).
- Generates TTS narration MP3 per scene (e.g., Google Cloud TTS / Gemini TTS / ElevenLabs) and computes exact duration per scene.
- Renders deterministic **Remotion** React composition reusing `TurioCharacter` + cute classroom SVG backdrops + animated props + burned-in `CC` captions.
- Uploads MP4 to private S3-compatible object storage and returns a signed expiring download URL.

---

## 5. Why Remotion + Animated Turio SVG Beats Generative AI Video

| Criterion | Remotion + Turio SVG + TTS | Raw Diffusion Video (Veo / Sora / Runway) |
| --- | --- | --- |
| **Brand consistency** | **100%** — Turio's glasses, sprout, eyes & palette never morph | Low — character drifts between clips |
| **Text & math accuracy** | **100%** — crisp React typography for equations, Filipino terms, definitions | Poor — often garbles spelled words & formulas |
| **Cost per 45s video** | **~cents** (TTS + tiny render CPU) | **High** (dollars per minute) |
| **Cute cartoon appeal** | High — playful blinking, wing gestures, chalkboards, bouncing props, sound pops | Variable |
| **Speed & editing** | Change 1 caption or line → re-render in seconds | Must regenerate entire clip |
| **Code reuse** | Directly reuses `src/components/TurioCharacter.tsx` + Tailwind tokens | Zero reuse |

*(Phase 3 optional upgrade: generate 1 cute static 2D backdrop illustration per example via Imagen/Nano Banana and composite animated Turio cleanly in front!)*

---

## 6. UI / UX Flow in Ask Turio (`/studio`) & Video Studio (`/videos`)

1. **Attach button (`📎 Upload file` / `📷 Snap photo`)** right inside the white **Ask Turio** composer footer next to the char counter.
2. **File chips** appear smoothly inside the composer (showing filename, size, type badge, `×` remove).
3. **Inline privacy checkbox** (shown once files are attached, unchecked by default): *"I understand uploaded files are processed by AI to extract lesson text, and I removed private student info."*
4. **Step 1 — Read Source:** Clicking **Read & Prepare** calls `/api/ingest` and opens a clean, editable **Source Brief Preview** drawer/section:
   - Shows summary, extracted concepts (with `Page 1` / `Photo 2` tags), any readability warnings, and checkboxes to pick which **examples** become short cute cartoon videos.
5. **Step 2 — Generate Kit:** Clicking **Generate selected materials** creates:
   - Lesson Plan (`/plans/[id]`)
   - Slide Deck (`/slides/[id]`)
   - Demo Script (`/demos/[id]`)
   - **Cartoon Video Player** (`/videos`) with animated blinking Turio acting out each scene, warm classroom backdrop, playful speech/board text, synced `CC` captions, clickable transcript, **Play/Pause**, **9:16 Phone / 16:9 Classroom** toggle, and Phase 2 **Export MP4** button!

---

## 7. Phased Build Order (Solo-Founder Friendly)

1. **Milestone A — File Ingestion (`/api/ingest` + Studio UI):** Upload PDF/TXT/MD/DOCX/Images + consent box + editable `SourceBrief` preview + 20-doc evaluation run.
2. **Milestone B — Grounded Kit Generation:** Pass `sourceBrief` into `/api/generate` for Plans, Slides, Demos, and `cartoon_video` storyboard JSON.
3. **Milestone C — Live Cute Cartoon Player (`/videos`):** Expand `TurioCharacter` with mood variants (`explain`, `think`, `point`, `celebrate`, `curious`), cute 2D backdrops (`forest_classroom`, `warm_chalkboard`, `notebook_desk`, `sunny_meadow`), animated props, subtle SFX toggle, and browser TTS voiceover preview.
4. **Milestone D — Phase 2 MP4 Export:** Add server TTS audio + Remotion composition worker + private object storage signed download URLs.
