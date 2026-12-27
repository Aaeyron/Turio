# YourFriendlyTurio: An AI-powered academic and teaching preparation workspace for future educators

A Capstone Project Proposal  
Presented to the `[College / Department Name]`  
`[University or College Name]`  
`[City, Province]`  

by  

`[Your Full Name]`  

December 2026  

---

## TABLE OF CONTENTS

- **Front Matter:** List of Figures · List of Tables
- **I. INTRODUCTION**
  - Background of the Study
  - Statement of the Problem
  - Objectives of the Study
  - Significance of the Study
  - Scope and Delimitations
  - Related Literature and Studies
  - Conceptual Framework
- **II. METHODOLOGY**
  - Research Design
  - Respondents of the Study
  - Research Locale
  - System Development Life Cycle
  - Data Collection
  - System Pipeline and Photo Ingestion
  - Evaluation Instruments
  - Hardware and Software Specifications
  - Ethical Considerations
- **III. RESULTS AND DISCUSSION**
  - Development and Implementation of YourFriendlyTurio
  - Evaluation Results
- **IV. CONCLUSION AND RECOMMENDATION**
- **REFERENCE**
- **APPENDIX A:** Validations and Evaluation Instrument
- **APPENDIX B:** Curriculum Vitae

---

## LIST OF FIGURES

| Figure | Title | Page |
| --- | --- | --- |
| 1 | Conceptual Framework of YourFriendlyTurio (Input-Process-Output) | [Page] |
| 2 | Core Teaching Preparation Workflow (`public/diagrams/core-workflow.svg`) | [Page] |
| 3 | System Architecture of YourFriendlyTurio (`public/diagrams/system-architecture.svg`) | [Page] |
| 4 | Photo Upload to Cute Cartoon Video Pipeline (`public/diagrams/doc-to-video-architecture.svg`) | [Page] |

## LIST OF TABLES

| Table | Title | Page |
| --- | --- | --- |
| 1 | Alignment with the United Nations Sustainable Development Goals (SDGs) | [Page] |
| 2 | Summary of Related Literature and Studies | [Page] |
| 3 | Hardware Specifications | [Page] |
| 4 | Software Specifications | [Page] |
| 5 | Five Point Likert Scale Interpretation | [Page] |
| 6 | Implemented Modules of YourFriendlyTurio | [Page] |
| 7 | ISO/IEC 25010 Evaluation Results Template (Pending Pilot Data) | [Page] |

---

## I. INTRODUCTION

### Background of the Study

Education students in the Philippines regularly prepare teaching materials across their major subjects. These requirements include structured lesson plans, slide presentations, instructional activities, and scripts for practice demonstrations. Each requirement takes several stages: picking curriculum competencies, writing measurable objectives, arranging classroom activities, designing slides, and checking time pacing.

Heavy preparation load continues after graduation into public school teaching. A review by the Second Congressional Commission on Education (EDCOM II) with IDinsight examined teacher work hours in the Philippines. It reported that Filipino public school teachers work an average of 52 hours per week, with heavy administrative and preparation duties (EDCOM II, 2025). International randomized trials also report that structured AI support can save lesson preparation time while keeping resource quality steady when teachers stay in control of editing (Roy et al., 2024; Poet et al., 2026).

At the same time, many Education students lack access to personal laptops and paid productivity tools. Students from provincial communities often rely mainly on smartphones to finish academic requirements. Editing tables inside word processors, arranging slide boxes on a small screen, and producing engaging visual explanations for younger learners are slow on a phone. Existing AI chat apps and office suites stay separated, forcing students to switch between several tools for documents, slides, scripts, and visual clips.

To address this gap, this study developed **YourFriendlyTurio**, an online academic and teaching preparation workspace built for phones and desktop browsers. Rather than functioning as a traditional learning management system (LMS) focused on grades and quizzes, it centers on preparing classroom lessons. Users can type lesson details or upload clear photos of their notes, review extracted concepts, and generate editable lesson plans, PowerPoint style slide decks, teaching demo scripts, and cute cartoon video storyboards inside one workspace.

### Statement of the Problem

#### General Problem

Education students who rely mainly on smartphones face extra barriers in preparing academic work. They lack an integrated, affordable, and easy to use online workspace for lesson plans, slide decks, demo scripts, and visual teaching materials.

#### Specific Questions

1. What challenges do Education students encounter when creating, editing, organizing, and exporting lesson plans, slide presentations, and teaching demonstration materials using their available devices?
2. How can **YourFriendlyTurio** be designed as an online workspace accepting typed lesson details or uploaded note photos? It must produce editable lesson plans, slide decks, demo scripts, and cute cartoon storyboards with DOCX, PPTX, and PDF export.
3. What is the software quality of the developed platform when evaluated by selected Education students and reviewers in terms of functional suitability, performance efficiency, usability, reliability, compatibility, and overall user satisfaction?
4. Based on the evaluation findings, what technical and pedagogical improvements should be prioritized for later phases, including downloadable MP4 video rendering, PDF/DOCX uploads, and native mobile apps?

### Objectives of the Study

This study aims to design, develop, and evaluate **YourFriendlyTurio**, an online teaching preparation workspace. It helps Education students create, customize, organize, and export lesson plans, presentations, teaching demonstration materials, and cute cartoon video storyboards.

Specifically, this study aims to:

1. Develop an AI assisted lesson plan creation module for generating, customizing, and editing lesson plans. It supports structured templates (DepEd 4As, DLP, DLL, 5Es, UbD, and CHED OBE or SLM formats), objectives, subjects, grade levels, and approaches.
2. Develop an AI assisted presentation generation module that turns lesson topics, instructional content, and lesson plans into organized, editable PowerPoint style presentations with customizable layouts, themes, and speaker notes.
3. Provide teaching demonstration preparation tools that help students build timed scripts, organize discussions, prepare activities, and preview cute animated Turio cartoon demo videos and short example clips.
4. Integrate a centralized online academic workspace where users create, save, edit, manage, and organize lesson plans, slide decks, demo scripts, and cartoon video plans in one platform.
5. Implement a responsive interface built for phones first so students can access the platform smoothly on smartphones, tablets, laptops, and desktop computers.
6. Provide browser based exporting and downloading tools for completed materials in standard formats, namely DOCX, PPTX, and PDF.
7. Enable photo upload reading with human review so users can upload PNG, JPEG, or WebP photos of lesson notes, check extracted details with explicit privacy consent, and generate grounded teaching materials online.
8. Evaluate the developed platform in terms of functional suitability, performance efficiency, usability, reliability, compatibility, and overall user satisfaction based on feedback from selected Education students.

### Significance of the Study

This study developed an online teaching preparation workspace tailored for future educators. The findings and system are expected to benefit the following groups:

1. **Education Students (BSEd, BEEd, BECEd, and BSNEd).** Primary users across Philippine universities and colleges, with an initial focus on Bachelor of Secondary Education (BSEd) English majors. The platform saves formatting time and helps students who rely on smartphones prepare complete lesson kits in one place.
2. **Supervising Instructors and Cooperating Teachers.** Receive cleaner, standardized lesson plans, organized slide decks, and well timed scripts during practice teaching observations.
3. **Elementary and High School Learners.** Benefit indirectly from better paced lessons, clear slides, closed captions, transcripts, and engaging short cartoon explanations.
4. **Teacher Education Institutions.** Gain a practical, low cost preparation tool that complements existing curriculum templates and supports ethical, educator led AI use.
5. **Researchers and Future Developers.** May use this architecture, SDG alignment model, and ISO/IEC 25010 evaluation plan as a reference for building accessible educational web systems.

### Scope and Delimitations

The project develops **YourFriendlyTurio**, an online only web workspace locked in light mode. It uses a calm Forest Green, Sage Green, and Warm Cream design system (`Inter` font) with an animated sprout owl mascot named **Turio**.

The current functional scope covers the following:

- **Typed Details and Photo Upload Reading (`POST /api/ingest`):** Users type lesson details or upload up to five PNG, JPEG, or WebP photos (resized to 1600 pixels max) with unchecked consent. Extracted text opens in an editable review card before generation.
- **Ask Turio Bundle Generator (`/studio`):** Creates a linked lesson plan, slide deck, demo script, overall cartoon demo video, and short example clip from one set of verified inputs.
- **Lesson Plan Builder (`/plans`):** Supports DepEd (4As, DLP, DLL, 5Es, UbD) and CHED/general (OBE, SLM) templates, English/Filipino/Bilingual options, section pacing bars, materials lists, teacher notes, and DOCX/PDF export.
- **Slide Deck Studio (`/slides`):** Generates editable slides with themes, speaker notes, Present Mode, reorder controls, and PPTX/PDF export.
- **Teaching Demo Studio (`/demos`):** Builds timed teaching scripts, board cues, checklists, and a rehearsal timer.
- **Cute Cartoon Video Studio (`/videos`):** Plays animated blinking Turio scenes with cozy vector classroom backdrops, chalkboard text, props, closed captions (`CC`), clickable transcripts, 16:9 or 9:16 views, and optional browser voiceover preview.
- **Centralized Library and Settings (`/library`, `/settings`):** Search, filter, duplicate, star, organize folders, configure optional Gemini API keys, and view backend PostgreSQL database status.
- **Feedback Survey (`/evaluate`):** Built in ISO/IEC 25010 evaluation form with CSV export for pilot testing.

To maintain feasibility, the current build is intentionally limited by the following delimitations:

- **Online Only Operation:** The system requires an active internet connection. Offline mode, service worker caching, and offline sync queues were removed to keep the system simple and reliable.
- **Photo Uploads Only (No PDF/DOCX or Live Camera Yet):** File uploads are limited to PNG, JPEG, and WebP images. PDF/DOCX document parsing and live camera capture are deferred to later releases.
- **No Automated MP4 Video Download Backend Yet:** Video Studio plays live animated cartoon scenes in the browser. Server side text to speech and downloadable MP4 rendering via Remotion are planned for Phase 2.
- **No Native Mobile Store Apps Yet:** Phase 1 runs in mobile and desktop web browsers. Native Android and Apple apps are planned after web validation.
- **No Traditional LMS Functions:** Grades, attendance, enrollment, SCORM/LTI courses, and online quiz grading are excluded.
- **Pending Verification Items:** Automated `scite.ai` Smart Citations checks and full text PDF claim verification remain pending before final defense submission.

### Related Literature and Studies

#### AI Assistance in Lesson Preparation and Teacher Workload

Reducing unnecessary preparation time while protecting lesson quality is a central goal in education technology research. A randomized controlled trial studied 259 secondary science teachers across 68 UK schools. Teachers using ChatGPT with guidance spent 56.2 minutes per week on targeted lesson prep, versus 81.5 minutes for the control group (Roy et al., 2024). Blind review found no drop in resource quality. In the Philippines, EDCOM II and IDinsight reported that public school teachers work an average of 52 hours per week with heavy administrative and preparation loads (EDCOM II, 2025). Similarly, a national survey of K-12 public school teachers found that weekly AI users estimated saving 5.9 hours per week, led by lesson planning and adapting classroom materials (Walton Family Foundation & Gallup, 2025).

#### Purpose Built Workspaces Versus General Purpose AI Tools

General chat tools help with brainstorming, yet they still leave teachers manually pasting text into separate slide and document apps. A randomized trial conducted by NFER and EEF evaluated Oak National Academy's specialized AI lesson assistant (`Aila`; trial run autumn 2025). Primary teachers using the tailored tool reduced preparation time from 3.3 to 2.5 hours per week, saving roughly 49 minutes or 24 percent, without harming resource quality (Poet et al., 2026). This finding supports building an integrated, education specific workspace rather than relying on standalone chat prompts.

#### Short Form Educational Videos and Multimedia Learning

Visual explanations engage learners best when kept short and clear. Empirical analysis of MOOC videos showed that shorter, focused videos sustain much higher student engagement than long lectures (Guo, Kim, & Rubin, 2014). Likewise, the Cognitive Theory of Multimedia Learning shows that pairing concise narration with relevant visual cues and minimal clutter improves understanding and transfer (Mayer, 2020). Its Coherence, Modality, Segmenting, and Personalization principles directly shape Turio's 8 to 14 second cartoon scenes, clean chalkboard text, and optional closed captions.

#### Human Centered Educational Technology and Data Privacy

Global policy warns against replacing teachers with automation. UNESCO's Global Education Monitoring Report stresses that technology must support human instruction, address device equity gaps, and fit local contexts (UNESCO, 2023a). UNESCO guidance on generative AI further recommends educator agency, privacy protection, and careful review of AI outputs (Miao & Holmes, 2023). In the Philippines, the Data Privacy Act of 2012 (RA 10173) and National Privacy Commission (NPC) Advisory No. 2024-04 require transparency, consent, and clear safeguards whenever AI systems process personal data.

#### Alignment with the United Nations Sustainable Development Goals (SDGs)

Table 1 maps how **YourFriendlyTurio** aligns with official targets in the United Nations 2030 Agenda for Sustainable Development.

| SDG and Official Target | Official Focus | How YourFriendlyTurio Aligns | Supporting Source |
| --- | --- | --- | --- |
| **SDG 4: Quality Education** (4.1, 4.4, 4.c) | Inclusive quality education, ICT skills (4.4), and qualified teachers (4.c). | Supports future teachers with structured templates, practical digital workflows, slides, and engaging cartoon scripts. | United Nations (2015); Roy et al. (2024); Poet et al. (2026); Miao & Holmes (2023). |
| **SDG 9: Industry, Innovation, and Infrastructure** (9.c) | Increase access to information and communications technology. | Lightweight online web app reduces heavy software needs while exporting standard DOCX, PPTX, and PDF files in the browser. | United Nations (2015); UNESCO (2023a). |
| **SDG 10: Reduced Inequalities** (10.2, 10.3) | Promote inclusion and equal opportunity across economic status. | Lowers device barriers for provincial students using smartphones instead of laptops, with captions and transcripts included. | United Nations (2015); UNESCO (2023a). |
| **SDG 8: Decent Work and Economic Growth** (8.2) | Higher productivity through technological upgrading and innovation. | Cuts repetitive formatting time so educators focus on learners rather than unpaid late night preparation work. | United Nations (2015); Walton Family Foundation & Gallup (2025); EDCOM II (2025). |
| **SDG 5: Gender Equality** *(secondary)* | Support fair working conditions and reduce unequal burdens on women. | Because Philippine basic education teaching is largely female, reducing after hours prep load supports teacher retention. | United Nations (2015); EDCOM II (2025). |

#### Existing Related Systems and Research Gap

Table 2 summarizes the core studies grounding this project.

| Study / Report | Type | Key Finding | Relevance to Study |
| --- | --- | --- | --- |
| Roy et al. (2024) | RCT (NFER / EEF, ERIC `ED680921`) | 259 UK science teachers cut targeted prep from 81.5 to 56.2 min/week (~31% saved), steady quality. | Validates guided AI drafting with educator editing. |
| Poet et al. (2026) | RCT (NFER / EEF) | Oak `Aila` assistant cut primary prep from 3.3 to 2.5 hrs/week (~24% saved), steady quality. | Supports tailored teaching workspaces over generic chatbots. |
| Walton & Gallup (2025) | National Survey | Weekly AI users estimated saving 5.9 hours per week on planning and adapting materials. | Confirms teacher demand for integrated prep tools. |
| EDCOM II (2025) | PH Policy Report | Public school teachers work 52 hours per week on average with heavy non-teaching tasks. | Establishes local Philippine workload urgency. |
| Guo et al. (2014) | Empirical Study (`doi:10.1145/2556325.2566239`) | Shorter MOOC videos keep learners much more engaged than long lectures. | Backs short selective cartoon example clips. |
| Mayer (2020) | Book, 3rd ed. (`doi:10.1017/9781316941355`) | Narration paired with clean visuals and low clutter improves learning transfer. | Guides cartoon scene length, text, and captions. |
| UNESCO (2023a) | Global Report (`doi:10.54676/UZQV8501`) | Technology should assist teachers, not replace them, and fit device realities. | Grounds mobile web focus and human agency. |
| Miao & Holmes (2023) | AI Guidance (`doi:10.54675/EWZM9535`) | Calls for human control, data privacy, and pedagogical fit in AI tools. | Supports editable outputs and consent steps. |

Existing tools handle only parts of the workflow. Chatbots draft text without Philippine templates, office apps require desktop screens, and video editors demand skills most students lack. **YourFriendlyTurio** closes this gap by connecting photo reading, structured templates, slide decks, demo scripts, cartoon video previews, and standard exports in one online web app.

### Conceptual Framework

The study uses the **Input-Process-Output (IPO)** model (Figure 1):

- **Input:** Typed lesson topic details or uploaded lesson note photos (PNG/JPEG/WebP), selected curriculum template (DepEd/CHED), grade level, subject, language (English, Filipino, or Bilingual), target duration, and user privacy consent.
- **Process:** Client side photo compression, multimodal extraction (`POST /api/ingest`) returning an editable review brief, grounded structured JSON generation (`POST /api/generate`), educator editing, slide theme styling, cute cartoon storyboard playback, and browser based file export.
- **Output:** Editable lesson plans (DOCX/PDF), PowerPoint style slide decks (PPTX/PDF), timed teaching demo scripts, animated Turio cartoon video storyboards with captions and transcripts, and ISO/IEC 25010 evaluation ratings.

---

## II. METHODOLOGY

### Research Design

This study uses a **descriptive and developmental research design**. The developmental part covers the iterative design and coding of the working web application. The descriptive part covers collecting and summarizing software quality evaluations from selected Education students and reviewers.

### Respondents of the Study

Purposive sampling will recruit selected Education students (starting with BSEd English majors, plus BEEd, BECEd, or BSNEd). It will also include IT or faculty reviewers qualified to check usability and technical quality. Target respondent counts are `[N students, e.g., 30 to 50]` and `[N reviewers, e.g., 3 to 5]`, subject to adviser approval.

### Research Locale

Pilot testing and evaluation will be conducted at `[University / College Name, City, Province]` during `[Semester / Academic Year]`.

### System Development Life Cycle

Development follows an **iterative Agile prototyping** cycle tailored for a solo builder:

1. **Planning and Requirements:** Document problem statement, objectives, and architecture decisions in `DECISIONS.md`.
2. **Design:** Define shared TypeScript types, light mode Forest Green/Sage Green/Warm Cream tokens, Turio brand mascot SVG, and SVG architecture diagrams.
3. **Development:** Build core routes incrementally (`/`, `/studio`, `/plans`, `/slides`, `/demos`, `/videos`, `/library`, `/evaluate`, `/settings`) plus API routes (`/api/ingest`, `/api/generate`, `/api/health`).
4. **Testing and Refinement:** Verify TypeScript checks, production builds, export generation, and UI feedback iterations before pilot testing.
5. **Evaluation:** Conduct ISO/IEC 25010 pilot survey with target Education students and reviewers.

### Data Collection

Data collection follows three steps:

1. Obtain adviser approval and signed informed consent from participants.
2. Let respondents test core tasks online (uploading a note photo or typing a topic, editing a lesson plan, exporting PPTX/DOCX/PDF, and playing a cartoon video).
3. Collect responses through the built in feedback survey (`/evaluate`) and export aggregated results as CSV for analysis.

### System Pipeline and Photo Ingestion

The photo reading flow keeps the user in control at every step:

1. User uploads up to five photos (PNG, JPEG, or WebP) inside Ask Turio and checks the RA 10173 privacy consent box.
2. The browser resizes each photo to a maximum of 1600 pixels wide (JPEG quality 82 percent) for fast upload.
3. `POST /api/ingest` sends the images in memory to Gemini 2.5 Flash to extract a structured `SourceBrief` (title, summary, key concepts, selectable examples, and blur warnings), then discards the raw image buffers immediately.
4. The user edits any wording, chooses which examples become short cartoon videos, and runs `POST /api/generate` to build the grounded lesson plan, slide deck, demo script, and cartoon video storyboard.

### Evaluation Instruments

Aligned with Objective 8, the survey uses a **5 point Likert scale** covering six criteria adapted from ISO/IEC 25010: functional suitability, performance efficiency, usability, reliability, compatibility, and overall user satisfaction. Confirm with the adviser whether the school requires the 2011 or 2023 edition.

**Table 5. Five Point Likert Scale Interpretation**

| Scale | Range | Verbal Interpretation |
| --- | --- | --- |
| 5 | 4.21 to 5.00 | Strongly Agree / Excellent |
| 4 | 3.41 to 4.20 | Agree / Very Good |
| 3 | 2.61 to 3.40 | Neutral / Good |
| 2 | 1.81 to 2.60 | Disagree / Fair |
| 1 | 1.00 to 1.80 | Strongly Disagree / Poor |

Statistical treatment uses:
- **Percentage:** P = (f / N) × 100 for respondent profile data.
- **Weighted Mean:** x̄ = Σ(f · w) / N for each quality criterion.
- **Standard Deviation:** Reported next to each mean to measure answer spread.

### Hardware and Software Specifications

**Table 3. Hardware Specifications**

| Component | Development Setup | Minimum User Device |
| --- | --- | --- |
| Processor | Dual core or higher laptop CPU | Modern smartphone or laptop CPU |
| Memory (RAM) | 8 GB or higher | 3 GB or higher recommended |
| Display | 1366 × 768 or higher | 360 px mobile viewport or larger |
| Connectivity | Broadband / mobile data | Active internet connection (online only) |

**Table 4. Software Specifications**

| Layer | Software / Library | Purpose |
| --- | --- | --- |
| Frontend Framework | Next.js 15 (App Router, TypeScript) | Web pages, routing, and API endpoints |
| Styling and Icons | Tailwind CSS v4, `Inter`, `lucide-react` | Light mode UI tokens and responsive layout |
| AI Orchestration | Google Gemini (`gemini-2.5-flash`) + server fallback | Photo reading and grounded JSON generation |
| Document Exporters | `docx`, `pptxgenjs`, `jspdf`, `jspdf-autotable` | Browser side DOCX, PPTX, and PDF downloads |
| Planned Backend DB | Direct PostgreSQL (`db/schema.sql`) | Server-side multi device account storage (planned backend phase) |
| Mascot & Video | Custom SVG `TurioCharacter` + Web Speech API | Blinking cartoon character and voice preview |
| Version Control | Git and GitHub (`github.com/Aaeyron/Turio`) | Source history and collaboration |

### Ethical Considerations

The study follows the **Data Privacy Act of 2012 (RA 10173)** and **National Privacy Commission** issuances checked on December 27, 2026:

- **NPC Advisory No. 2024-04:** AI processing follows transparency, fairness, and user control principles.
- **NPC Circular No. 2023-04:** Consent is specific, informed, and represented by an unchecked box before photo upload.
- **NPC Circular No. 2026-01:** A Privacy Impact Assessment (PIA) should be completed before wide public launch.
- **NPC Circular No. 16-03:** Serious breaches involving sensitive personal data require reporting within 72 hours.
- Raw uploaded photos are processed in memory and discarded immediately after JSON extraction. Survey responses remain anonymous and aggregated.

---

## III. RESULTS AND DISCUSSION

### Development and Implementation of YourFriendlyTurio

All core Phase 1 modules are implemented and compile cleanly with zero TypeScript errors across 16+ routes (Table 6).

**Table 6. Implemented Modules of YourFriendlyTurio**

| Module / Route | Status | Implemented Features |
| --- | --- | --- |
| Home (`/`) | Implemented | Minimal welcome screen, frameless animated blinking Turio header, quick Ask Turio prompt, studio shortcuts, readiness progress tracker, and template links. |
| Ask Turio (`/studio`) | Implemented | White chat composer, photo upload (`PNG`/`JPEG`/`WebP`, drag & drop), RA 10173 consent check, `POST /api/ingest`, editable `SourceBrief` review card, and bundle generation. |
| Lesson Plans (`/plans`, `/plans/new`, `/plans/[id]`) | Implemented | DepEd (4As, DLP, DLL, 5Es, UbD) and CHED (OBE, SLM) templates, section pacing bars, materials list, teacher notes, and DOCX/PDF export. |
| Slide Decks (`/slides`, `/slides/[id]`) | Implemented | Editable slides with classroom themes, speaker notes, Present Mode, reorder/duplicate tools, and PPTX/PDF export. |
| Demo Scripts (`/demos`, `/demos/[id]`) | Implemented | Timed talking points, checklists, board cues, and live rehearsal timer. |
| Video Studio (`/videos`) | Implemented | Live cute Turio cartoon player with blinking mood expressions, four classroom backdrops, board cards, props, CC captions, clickable script, 16:9 / 9:16 toggle, and optional voice preview. |
| Library (`/library`) | Implemented | Search, folder organization, starring, duplication, and deletion of saved materials. |
| Feedback Survey (`/evaluate`) | Implemented | Built in ISO/IEC 25010 rating form with CSV export. |
| Settings (`/settings`) | Implemented | Profile, optional Gemini API key, and direct PostgreSQL backend status. |

### Evaluation Results

*(Note: No pilot survey responses have been invented. Replace bracketed placeholders below after actual testing with Education students and reviewers.)*

**Table 7. ISO/IEC 25010 Evaluation Results Template (Pending Pilot Data)**

| Quality Criterion | Weighted Mean | Standard Deviation | Interpretation |
| --- | --- | --- | --- |
| Functional suitability | [Mean] | [SD] | [Interpretation] |
| Performance efficiency | [Mean] | [SD] | [Interpretation] |
| Usability | [Mean] | [SD] | [Interpretation] |
| Reliability | [Mean] | [SD] | [Interpretation] |
| Compatibility | [Mean] | [SD] | [Interpretation] |
| Overall user satisfaction | [Mean] | [SD] | [Interpretation] |
| **Overall Composite** | **[Mean]** | **[SD]** | **[Interpretation]** |

---

## IV. CONCLUSION AND RECOMMENDATION

### Conclusion

*(Complete final wording after pilot evaluation results are collected.)*

**YourFriendlyTurio** demonstrates an integrated online workspace for Education students. It turns typed lesson details or uploaded note photos into structured lesson plans, slide decks, timed demo scripts, and cute cartoon video previews. By keeping every generated draft editable and enforcing privacy consent before reading photos, the system supports human centered teaching preparation while lowering software barriers for smartphone users.

### Recommendations

1. **Pilot Evaluation:** Conduct ISO/IEC 25010 testing with BSEd English majors and other Education programs, then analyze real ratings and timing savings.
2. **Downloadable MP4 Video Backend (Phase 2):** Pair the existing animated `TurioCharacter` React scenes with **Remotion** rendering and server text to speech audio so educators can download MP4 clips directly.
3. **Additional File Inputs:** Add PDF and DOCX text extraction and optional smartphone camera capture once photo upload validation is complete.
4. **Cloud Accounts and Privacy Review:** Complete a Privacy Impact Assessment per NPC Circular No. 2026-01, wire the direct PostgreSQL API routes and session authentication (`db/schema.sql`), and upgrade Next.js security patches before public launch.
5. **Native Mobile Expansion:** Reuse shared TypeScript models (`src/lib/core/types.ts`) and Next.js REST API endpoints backed by PostgreSQL for future Android and Apple mobile apps.

---

## REFERENCE

EDCOM II. (2025). *Fixing the foundations: A matter of national survival* (Year Two Report) and *Understanding teacher workload as a systemic issue* (with IDinsight). Second Congressional Commission on Education, Philippines. https://edcom2.gov.ph

Guo, P. J., Kim, J., & Rubin, R. (2014). How video production affects student engagement: An empirical study of MOOC videos. In *Proceedings of the First ACM Conference on Learning@Scale Conference* (pp. 41–50). https://doi.org/10.1145/2556325.2566239

Mayer, R. E. (2020). *Multimedia Learning* (3rd ed.). Cambridge University Press. https://doi.org/10.1017/9781316941355

Miao, F., & Holmes, W. (2023). *Guidance for generative AI in education and research*. UNESCO. https://doi.org/10.54675/EWZM9535

National Privacy Commission. (2023). *NPC Circular No. 2023-04: Guidelines on consent*. https://privacy.gov.ph

National Privacy Commission. (2024). *NPC Advisory No. 2024-04: Guidelines on the application of the Data Privacy Act of 2012 to artificial intelligence systems*. https://privacy.gov.ph

National Privacy Commission. (2026). *NPC Circular No. 2026-01: Updated guidelines on the conduct of Privacy Impact Assessments*. https://privacy.gov.ph

Poet, H., Roy, P., Aston, K., Jackson, D., Thomas, D., Staunton, R., & Liht, J. (2026, October). *Lesson planning using AI lesson assistant, Aila – A Teacher Choices Trial evaluation report*. National Foundation for Educational Research / Education Endowment Foundation. https://educationendowmentfoundation.org.uk/education-evidence/projects-and-evaluation/projects/lesson-planning-using-ai-lesson-assistant-aila

Republic of the Philippines. (2012). *Republic Act No. 10173: Data Privacy Act of 2012*. Official Gazette of the Philippines.

Roy, P., Poet, H., Staunton, R., Aston, K., & Thomas, D. (2024, December). *ChatGPT in lesson preparation: A Teacher Choices Trial. Evaluation report* (ERIC ED680921). National Foundation for Educational Research / Education Endowment Foundation. https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/choices-in-edtech-using-generative-ai-chatgpt-for-ks3-science-lesson-

UNESCO. (2023a). *Global Education Monitoring Report 2023: Technology in education – A tool on whose terms?* UNESCO. https://doi.org/10.54676/UZQV8501

United Nations. (2015). *Transforming our world: The 2030 Agenda for Sustainable Development* (SDGs 4, 5, 8, 9, and 10). https://sdgs.un.org/goals

Walton Family Foundation & Gallup. (2025, June). *Teaching for tomorrow: Unlocking six weeks a year with AI*. https://www.gallup.com/analytics/659819/k-12-teacher-research.aspx

> *Honesty and Verification Note:* Reference metadata was checked via OpenAlex, CrossRef, and official publisher/UN/NPC pages. Automated `scite.ai` Smart Citations checking and full text PDF claim verification remain pending before final submission.

---

## APPENDIX A

### Validations and Evaluation Instrument

Attach signed adviser validation letters, respondent informed consent forms (RA 10173), and blank copies of the ISO/IEC 25010 evaluation questionnaire used inside `/evaluate`:

- [ ] Functional suitability (lesson plans, slides, demos, cartoon videos, photo reading, exports meet requirements)
- [ ] Performance efficiency (page load time and response speed)
- [ ] Usability (clarity, ease of navigation, phone comfort)
- [ ] Reliability (saves cleanly online without errors or data loss)
- [ ] Compatibility (works across Android, iOS, tablet, and desktop browsers)
- [ ] Overall user satisfaction (willingness to recommend to fellow Education students)

---

## APPENDIX B

### CURRICULUM VITAE

- **Full Name:** `[Your Full Name]`
- **Degree Program:** `[Your Degree Program]`
- **Institution:** `[Your University or College]`
- **Email:** `[Your Email]`
- **GitHub:** https://github.com/Aaeyron
- **Project Repository:** https://github.com/Aaeyron/Turio
