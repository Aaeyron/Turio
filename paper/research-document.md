# YourFriendlyTurio: An AI-powered academic and teaching preparation workspace for future educators

**Document Type:** Solo Capstone Research Document and Startup Concept Paper  
**Proponent / Founder:** [Your Full Name]  
**Degree Program:** [Your Degree Program, e.g., Bachelor of Science in Information Technology]  
**Institution:** [Your University or College]  
**Date:** December 2026  
**Repository:** https://github.com/Aaeyron/Turio  

---

## Document Classification

This paper documents **YourFriendlyTurio**, a web software project built by a solo proponent for both academic capstone submission and early startup validation. The current build runs as a progressive web app in mobile and desktop browsers. Native Android and Apple apps and server side video rendering are planned for a later phase.

---

## Abstract

Education students in the Philippines prepare lesson plans, presentation slides, instructional activities, and teaching demonstration scripts for every major subject. These tasks take hours and often require switching between separate apps. Students who rely mostly on smartphones, especially in provincial areas without steady laptop access or strong internet, face extra barriers during editing and file formatting. **YourFriendlyTurio** addresses this gap with a single workspace designed for phones first. It offers local offline storage, structured lesson plan templates, editable PowerPoint style slides, demo script tools, and browser based exports to DOCX, PPTX, and PDF. It also introduces a selective video studio where future teachers pick specific written examples to turn into captioned visual explanations. The current web prototype uses Next.js 15, IndexedDB, client side exporters, and a pluggable Google Gemini endpoint with an offline template fallback. This paper presents the problem background, specific objectives, target users, alignment with the United Nations Sustainable Development Goals (SDGs), reviewed literature, development methodology, system design, and evaluation plan. Actual respondent survey ratings and software test counts will be inserted after pilot testing under ISO/IEC 25010.

**Keywords:** teaching preparation, lesson planning, Education students, mobile access, offline web app, generative AI, SDG 4

---

## 1. Introduction and Background of the Study

Future teachers spend a large share of their academic work preparing materials before they ever step into a classroom. In Philippine teacher education programs, students regularly create detailed lesson plans, slide decks, worksheets, visual aids, and scripts for practice demonstrations. Each requirement passes through several steps: choosing competencies, writing measurable objectives, sequencing classroom activities, preparing slides, and checking time pacing.

Recent evidence shows that heavy preparation load extends beyond college into the actual teaching workforce. A policy brief and research review by the Second Congressional Commission on Education (EDCOM II) with IDinsight examined teacher work hours. It reported that Filipino public school teachers work an average of 52 hours per week, with heavy administrative and preparation tasks (EDCOM II, 2025). International randomized trials also report that structured AI support can save lesson preparation time while keeping resource quality steady when teachers stay in control of editing (Roy et al., 2024; Poet et al., 2026).

At the same time, access to tools is uneven. Many Education students in provincial communities rely mainly on smartphones instead of laptops. Editing complex tables in word processors, arranging slide boxes on a small screen, and producing engaging visual explanations for elementary or high school learners are slow on a phone. When students must jump between a chatbot, a document editor, a slide maker, and a video editor, the workflow breaks into disconnected pieces.

**YourFriendlyTurio** was conceived as a calm, practical workspace that brings those preparation steps into one place. Rather than acting as a traditional learning management system (LMS) focused on grades and quizzes, it focuses directly on helping future educators prepare classroom lessons. AI acts as a supportive drafting assistant while the student keeps full control over every word, slide, script, and selected video example.

---

## 2. Statement of the Problem

### 2.1 General Problem

Education students who rely mostly on smartphones or weak internet face extra barriers in preparing academic requirements. They lack an integrated, affordable, and phone friendly platform for creating, editing, organizing, and exporting lesson plans, slide decks, and teaching demonstration resources.

### 2.2 Background Context

Education students are regularly required to prepare various teaching materials, including lesson plans, PowerPoint presentations, and teaching demonstration scripts. Preparing these requirements involves organizing lesson content, writing learning objectives, creating instructional activities, preparing visual materials, and structuring classroom demonstrations. Completing these steps can take significant time and effort, especially for students with limited access to laptops and productivity software.

Students who rely primarily on smartphones face added difficulty due to small screen space, complex editing menus, app limits, and frequent switching between platforms. These barriers affect students from provincial communities who cannot easily buy or borrow personal computers. Existing general purpose AI apps and office suites rarely connect structured educational templates, slides, demo scripts, and visual example preparation in one workflow. Therefore, there is a clear need for an accessible and affordable digital platform built for phones first that simplifies preparing, editing, saving, and exporting teaching materials.

### 2.3 Specific Research Questions

Specifically, this study aims to answer the following questions:

1. What challenges do Education students encounter when creating, editing, organizing, and exporting lesson plans, slide presentations, and teaching demonstration materials across their available devices?
2. How can **YourFriendlyTurio** be designed and developed as an integrated workspace with AI assisted lesson planning, slide deck generation, teaching demonstration tools, selective video example planning, local offline drafts, and standard file exports?
3. What is the level of software quality of the developed platform when evaluated by selected Education students and reviewers in terms of functional suitability, performance efficiency, usability, reliability, compatibility, and overall user satisfaction?
4. Based on evaluation findings, what technical and pedagogical improvements should be prioritized for later releases, including server side MP4 video rendering and native Android and Apple apps?

---

## 3. Objectives of the Study

### 3.1 General Objective

To design, develop, and evaluate **YourFriendlyTurio**, an accessible web workspace that helps Education students prepare, edit, organize, export, and manage lesson plans, presentations, and teaching demonstration materials, starting on mobile and desktop browsers.

### 3.2 Specific Objectives

Specifically, the project aims to:

1. Develop an AI assisted lesson plan creation module for generating, customizing, and editing lesson plans. It will support structured templates (DepEd 4As, DLP, DLL, 5Es, UbD, and CHED OBE or SLM formats), learning objectives, subject areas, grade levels, and teaching approaches.
2. Develop an AI assisted presentation generation module that turns lesson topics, instructional content, and lesson plans into organized, editable PowerPoint style presentations with customizable layouts, classroom themes, and speaker notes.
3. Provide teaching demonstration preparation tools that help students build teaching scripts, organize lesson discussions, prepare instructional activities, structure demonstrations, and plan optional short visual examples for specific lesson items they choose.
4. Integrate a centralized academic workspace that lets users create, save, edit, manage, and organize lesson plans, slide decks, demo scripts, and video storyboards in one platform.
5. Implement a responsive interface built for phones first so students can access and use the platform smoothly on smartphones, tablets, laptops, and desktop computers.
6. Provide client side document export and download tools that generate completed materials in commonly used file formats, namely DOCX, PPTX, and PDF, even when offline.
7. Implement offline document accessibility and synchronization features that store saved drafts locally in the browser, let students continue editing without internet access, and queue changes to sync when cloud storage is configured and connectivity returns.
8. Evaluate the developed platform in terms of functional suitability, performance efficiency, usability, reliability, compatibility, and overall user satisfaction based on feedback from selected Education students.

---

## 4. Target Users and Startup Market Focus

### 4.1 Primary Target Users

The primary target users are Education students enrolled in colleges and universities across the Philippines, starting with **Bachelor of Secondary Education (BSEd)** students with an initial focus on **English majors**. Starting with one clear beachhead group allows focused testing of real syllabus needs, reading and writing lesson templates, literature activities, and practice teaching requirements before scaling wider.

### 4.2 Secondary Target Users

The platform is built to serve other teacher education programs as well, including:

| Program | Key Teaching Preparation Needs |
| --- | --- |
| **Bachelor of Elementary Education (BEEd)** | Clear daily lesson logs, simple visual aids, concrete examples, and engaging activities for young learners. |
| **Bachelor of Early Childhood Education (BECEd)** | Play based routines, short visual story prompts, simple instructions, and captioned audio visual cues. |
| **Bachelor of Special Needs Education (BSNEd)** | Accessible materials with clean typography, captions, transcripts, and adaptable pacing for diverse learners. |
| **In service and newly hired teachers** | Faster drafting, reusable templates, slide export, and quick customization during heavy school weeks. |

### 4.3 Access Profile

The design explicitly prioritizes students who rely mainly on **smartphones**, share family computers, or study in provincial areas with unstable internet connections. Keeping file exports and local drafts inside the browser reduces both device cost and data usage.

---

## 5. Alignment with the United Nations Sustainable Development Goals (SDGs)

**YourFriendlyTurio** contributes directly to global education, equity, infrastructure access, and decent work priorities set in the United Nations 2030 Agenda for Sustainable Development. Each SDG link below cites official United Nations wording or published research rather than general claims.

| SDG and Official Target | Official Focus | How YourFriendlyTurio Contributes | Supporting Research / Official Source |
| --- | --- | --- | --- |
| **SDG 4: Quality Education** (Targets 4.1, 4.4, and 4.c) | Ensure inclusive, quality education. Grow youth ICT skills (4.4). Increase qualified teachers (4.c). Improve learning outcomes (4.1). | Supports future teachers during pre-service training. Provides structured lesson planning, practical digital workflows, slides, and visual scripts that improve teaching readiness. | UN SDG 4 Targets (United Nations, 2015); Roy et al. (2024); Poet et al. (2026); Miao & Holmes / UNESCO (2023). |
| **SDG 9: Industry, Innovation, and Infrastructure** (Target 9.c) | Significantly increase access to information and communications technology and strive for universal and affordable internet access. | Uses a lightweight progressive web app with local offline storage (IndexedDB) and browser side exports so students can work even under slow, costly, or interrupted internet connections. | UN SDG 9 Target 9.c (United Nations, 2015); UNESCO (2023) Global Education Monitoring Report on digital gaps and appropriate technology. |
| **SDG 10: Reduced Inequalities** (Targets 10.2 and 10.3) | Promote social and economic inclusion regardless of economic status (Target 10.2) and ensure equal opportunity while reducing inequalities of outcome (Target 10.3). | Lowers device barriers for provincial and lower income Education students who rely on smartphones instead of laptops, giving them access to structured templates, exports, and WCAG 2.2 AA accessibility features (captions, transcripts, high contrast). | UN SDG 10 Targets (United Nations, 2015); UNESCO (2023) Global Education Monitoring Report. |
| **SDG 8: Decent Work and Economic Growth** (Target 8.2) | Achieve higher productivity through technological upgrading and innovation. | Reduces repetitive formatting and drafting time so future and practicing teachers spend more energy on learner support and classroom interaction rather than late night manual formatting. | UN SDG 8 Target 8.2 (United Nations, 2015); Walton Family Foundation & Gallup (2025); EDCOM II (2025). |
| **SDG 5: Gender Equality** *(secondary alignment)* | Support fair working conditions and reduce unequal burdens affecting women. | Because the Philippine teaching workforce is largely female, reducing unpaid after hours preparation burden contributes to healthier work life balance and retention for women educators. | EDCOM II (2025) teacher workload findings; contextual policy alignment with UN SDG 5. |

### Note on SDG Evidence Scope

These SDG links describe how the project design aligns with official UN targets and published findings on teacher workload, digital equity, and structured AI assistance. Long term national impact on SDG indicators can only be claimed after wide adoption and longitudinal study.

---

## 6. Scope and Limitations

Keeping the paper honest requires separating what already runs in the prototype from what belongs to future startup phases.

### 6.1 Implemented in Current Web Prototype (Phase 1)

| Area | What Is Currently Built |
| --- | --- |
| **Platform** | Next.js 15 progressive web app with app shell caching (`public/sw.js`). Includes Light and Dark mode, Forest Green, Sage Green, and Warm Cream styling (`Inter` font), and WCAG 2.2 AA contrast. |
| **Ask Turio (`/studio`)** | Prompt driven bundle generator that creates a lesson plan, slide deck, and demo script draft from one set of lesson inputs. |
| **Lesson Plans (`/plans`)** | Structured builder and editor supporting DepEd (4As, DLP, DLL, 5Es, UbD) and CHED/general (OBE, SLM) templates, bilingual options, editable sections, pacing bars, materials list, and teacher notes. |
| **Slide Decks (`/slides`)** | Generates editable slides directly from a lesson plan or topic, with classroom themes, speaker notes, Present Mode, and reorder or duplicate actions. |
| **Teaching Demos (`/demos`)** | Demo script builder with rehearsal teleprompter view and structured flow markers. |
| **Video Studio (`/videos`)** | Selective storyboard and scene preview studio with style settings, 9:16 or 16:9 aspect toggle, Elementary and High School tone options, closed captions (`CC`), and synced clickable transcript. |
| **Workspace Library (`/library`)** | Centralized dashboard to search, filter, open, duplicate, and organize saved plans, slides, and demo scripts. |
| **Offline and Sync (`/offline`)** | Local storage via IndexedDB (`idb`) with a pending sync queue and optional Supabase schema (`supabase/schema.sql`) ready for cloud sign in when keys are configured. |
| **Exporters** | Browser side offline generation of DOCX (`docx`), PPTX (`pptxgenjs`), and PDF (`jspdf` and `jspdf-autotable`) files. |
| **AI Layer** | `/api/generate` integrates Google Gemini (`gemini-2.5-flash` default) and automatically falls back to deterministic offline templates when offline or when no API key is present. |
| **Built in Survey (`/evaluate`)** | Local evaluation form aligned with software quality feedback items for pilot testing. |

### 6.2 Limitations and Planned Later Work (Phase 2)

1. **Automated MP4 Video Rendering:** The current Video Studio creates storyboards, scripts, captions, and interactive animated previews in the browser. Connecting a server side text to speech and video rendering backend for downloadable MP4 files is planned for Phase 2.
2. **Native Android and Apple Apps:** Phase 1 runs as an installable web app. Native mobile store builds reusing shared TypeScript models (`src/lib/types.ts`) and Supabase endpoints are planned after web validation.
3. **Live Cloud Sync Rollout:** The Supabase database schema and row level security policies exist in the repo, but multi device cloud sync and user accounts are optional until deployed with live project credentials.
4. **No Traditional LMS Functions:** The system does not manage student grades, class enrollment, attendance tracking, SCORM/LTI courses, or online quiz grading.
5. **External Citation Checking:** Automated `scite.ai` Smart Citations verification and full text PDF claim checks remain pending and should be completed before final thesis defense submission.

---

## 7. Significance of the Study

- **Education Students (Primary Beneficiaries):** Reduces time spent formatting documents and switching apps, especially for students working on smartphones or in low bandwidth areas.
- **Supervising Instructors and Cooperating Teachers:** Receives clearer, standardized lesson plans, organized slide decks, and rehearsed demo scripts during practice teaching observations.
- **Elementary and High School Learners (Indirect Beneficiaries):** Benefits from lessons with clearer pacing, structured slides, captioned visuals, and focused short examples instead of dense walls of text.
- **Teacher Education Institutions:** Offers a practical, low cost preparation companion that complements existing curriculum templates and supports ethical, educator led AI use.
- **Future Researchers and Developers:** Provides a documented local first web architecture, SDG alignment model, and evaluation plan for educational tools built for resource constrained settings.

---

## 8. Definition of Terms

- **Lesson Plan (Operational):** A structured instructional document created inside YourFriendlyTurio. It includes learning objectives, materials, timed sections, teacher notes, and assessment details using a selected template (4As, DLP, DLL, 5Es, UbD, OBE, or SLM).
- **Local First Storage (Operational):** A browser storage approach using IndexedDB that saves user materials directly on the device before any optional cloud synchronization.
- **Progressive Web App (PWA) (Conceptual/Operational):** A web application that uses a service worker and web manifest. Users can install it on a phone home screen and open cached pages offline (adapted for this project's `public/sw.js` setup).
- **Selective Video Example Generation (Operational):** A feature design where the educator picks specific written examples, exercises, or scenarios from a lesson plan. Turio turns only those items into short captioned visual demonstrations instead of converting the entire lesson automatically.
- **Teaching Demonstration (Operational):** A practice classroom session in which an Education student delivers a structured lesson using a lesson plan, slide deck, and script before peers or an evaluator.

---

## 9. Review of Related Literature and Studies

### 9.1 Summary of Verified Core Sources

Table 1 summarizes the empirical studies, randomized trials, and policy reports grounding **YourFriendlyTurio**.

| Source | Type | Key Verified Finding | Relevance to YourFriendlyTurio |
| --- | --- | --- | --- |
| **Roy et al. (2024, December)** | Randomized Controlled Trial (NFER / EEF, ERIC `ED680921`). | Studied 259 secondary science teachers in 68 UK schools. ChatGPT with guidance reduced targeted lesson prep time from 81.5 to 56.2 min/week (~31% saved), with no quality drop in blind review. | Supports structured AI drafting paired with educator editing and guidance. |
| **Poet et al. (2026, October)** | Randomized Controlled Trial (NFER / EEF). | Evaluated Oak National Academy's `Aila` assistant (trial run autumn 2025). Primary teachers cut prep time from 3.3 to 2.5 hours/week (~49 min/week, or 24% saved) with steady resource quality. | Directly supports building a specialized teaching prep workspace instead of generic chat tools. |
| **Walton Family Foundation & Gallup (2025, June)** | National Educator Survey. | K-12 public school teachers using AI weekly estimated saving 5.9 hours per week. Lesson planning and adapting materials ranked among top uses. | Confirms demand for AI workflows centered on lesson creation and customization. |
| **EDCOM II (2025)** | Philippine National Policy Report (with IDinsight) | Highlighted systemic workload burdens, reporting public school teachers work an average of 52 hours per week with heavy non-teaching and preparation tasks. | Anchors the local Philippine need for practical tools that protect educator time. |
| **Guo, Kim, & Rubin (2014)** | Empirical Conference Study (ACM L@S, `doi:10.1145/2556325.2566239`) | Large scale analysis of MOOC videos showed shorter videos sustain much higher learner engagement than long lectures. | Backs selective short example clips instead of forcing long, passive lecture videos. |
| **Mayer (2020)** | Academic Book, 3rd ed. (`doi:10.1017/9781316941355`) | The Cognitive Theory of Multimedia Learning shows concise narration paired with focused visual cues and low clutter (Coherence, Modality, Segmenting, and Personalization principles) improves understanding and transfer. | Guides Video Studio scripting, captions, transcript sync, and segment length. |
| **UNESCO (2023a)** | Global Policy Report (`doi:10.54676/UZQV8501`) | Warns technology must complement human instruction, address equity and device gaps, and avoid replacing teachers. | Anchors the human centered philosophy, smartphone focus, and offline access. |
| **Miao & Holmes / UNESCO (2023b)** | Global AI Guidance (`doi:10.54675/EWZM9535`) | Recommends human agency, privacy protection, and pedagogical appropriateness when applying generative AI in education. | Supports keeping every AI output editable and separating AI helpers from grading or student surveillance. |

### 9.2 Research Gap and Synthesis

The literature points to three clear findings. Structured AI helps teachers save preparation time without lowering quality when teachers stay in control. Short, segmented visual explanations sustain higher learner engagement. Finally, technology must match local device and bandwidth realities.

However, general AI chat tools and desktop office suites stay disconnected. They rarely combine Philippine lesson plan templates, editable slides, demo scripts, selective short video storyboards, offline drafts, and browser side DOCX/PPTX/PDF exports in one phone friendly workspace. **YourFriendlyTurio** addresses this practical integration gap.

### 9.3 Theoretical and Conceptual Framework

The platform draws on three complementary foundations:

1. **Cognitive Theory of Multimedia Learning (Mayer, 2020):** Guides clean slides, concise text, narration paired with visual scenes, and short focused clips.
2. **Human Centered Design and Educator Agency (UNESCO, 2023a; Miao & Holmes, 2023b):** Keeps the student teacher in full control of editing, pacing, and classroom choices.
3. **Input-Process-Output (IPO) Conceptual Model:**
   - **Input:** Lesson topic, grade level, subject, template (DepEd/CHED), language (English, Filipino, or Bilingual), target duration, and optional examples selected by the user.
   - **Process:** Structured prompt generation (Google Gemini or offline fallback), human editing and pacing adjustment, slide conversion, demo script structuring, storyboard planning, local IndexedDB saving, and browser side DOCX/PPTX/PDF export.
   - **Output:** Classroom ready lesson plans, editable PowerPoint style decks, rehearsed teaching demonstration scripts, captioned video storyboards (Phase 2: MP4 export), and organized offline accessible materials evaluated under ISO/IEC 25010.

---

## 10. Methodology and System Design

### 10.1 Research and Development Design

This study uses a **descriptive and developmental research design**. The developmental component covers building the working web prototype iteratively from defined user requirements. The descriptive component covers gathering feedback from selected Education students and reviewers through structured software quality evaluation items.

### 10.2 Solo Builder Development Process

Because this project is built by one founder and researcher, development follows short iterative cycles:

1. **Problem Framing and Scope Definition:** Document user pain points, define core workflows, and record key choices in `DECISIONS.md`.
2. **Architecture and Data Design:** Establish shared TypeScript domain types (`src/lib/types.ts`), local IndexedDB stores (`src/lib/db.ts`), optional Supabase SQL schema, and offline fallback templates.
3. **UI/UX Prototyping and Redesign Cycles:** Iterate on navigation, mobile layout, typography (`Inter`), Forest Green, Sage Green, and Warm Cream tokens (`D-005`), Light and Dark mode, and WCAG 2.2 AA contrast.
4. **Module Implementation and Integration:** Build Ask Turio, Plans, Slides, Demos, Video Studio, Library, Offline/Sync, Survey, and client side exporters.
5. **Verification and Pilot Preparation:** Confirm route builds, HTTP availability, document exports, and prepare the evaluation instrument for real student testing.

### 10.3 System Architecture and Tech Stack

| Layer | Technology Actually Used | Purpose |
| --- | --- | --- |
| **Frontend and PWA** | Next.js 15 (App Router, TypeScript), Tailwind CSS v4, `Inter`, `lucide-react`, `public/sw.js` | Mobile friendly responsive pages, Light/Dark mode, and offline app shell caching. |
| **Local Data Store** | IndexedDB via `idb` (`src/lib/db.ts`) | Saves drafts, slides, demos, folders, settings, and pending sync items on the device. |
| **AI Orchestration** | `/api/generate` with Google Gemini (`gemini-2.5-flash`) and `src/lib/ai-fallback.ts` | Returns structured JSON content; falls back cleanly to local templates when offline or unconfigured. |
| **Export Engine** | `docx`, `pptxgenjs`, `jspdf`, `jspdf-autotable` | Creates downloadable DOCX, PPTX, and PDF files directly in the browser without needing a server. |
| **Optional Cloud Sync** | Supabase (`@supabase/supabase-js`, `supabase/schema.sql`) | Ready for accounts and multi device sync once live credentials are set. |
| **Video Pipeline** | Current: interactive storyboard preview in `/videos`. Planned: TTS + MP4 backend | Lets users choose specific examples and inspect captions/transcripts before rendering backend rollout. |

### 10.4 Data Privacy and Ethical Considerations

Pilot evaluation and future cloud features follow the **Data Privacy Act of 2012 (RA 10173)** of the Philippines:

- Participation in pilot testing is voluntary with informed consent.
- Survey responses avoid collecting sensitive personal IDs and report only aggregated summary statistics.
- In Phase 1, user lesson materials stay locally in the user's browser IndexedDB unless optional cloud sync is deliberately configured.
- Users may clear local drafts and API keys anytime through the Sync and Settings page.

---

## 11. Testing and Evaluation Plan

### 11.1 Planned Respondents and Sampling

Purposive sampling will recruit selected Education students (starting with BSEd English majors, plus optional respondents from BEEd, BECEd, or BSNEd) and IT or pedagogy reviewers who can assess both classroom usefulness and software quality.

| Respondent Group | Target Count | Selection Basis |
| --- | --- | --- |
| Education students (BSEd English priority, plus other programs) | [Target N, e.g., 30 to 50] | Enrolled students preparing lesson plans, slides, and demo materials |
| IT / Software reviewers or faculty advisers | [Target N, e.g., 3 to 5] | Qualified to assess technical quality and usability |

*(Note: Final counts must reflect actual participants after adviser approval.)*

### 11.2 Evaluation Instrument (ISO/IEC 25010 Aligned)

Aligned with Objective 8, respondents will rate the platform on a 5 point Likert scale covering:

1. Functional suitability
2. Performance efficiency
3. Usability (interaction capability)
4. Reliability
5. Compatibility
6. Overall user satisfaction

*(Confirm with the adviser whether the institution requires ISO/IEC 25010:2011 or the updated ISO/IEC 25010:2023 edition.)*

| Scale | Range | Verbal Interpretation |
| --- | --- | --- |
| 5 | 4.21 to 5.00 | Strongly Agree / Excellent |
| 4 | 3.41 to 4.20 | Agree / Very Good |
| 3 | 2.61 to 3.40 | Neutral / Good |
| 2 | 1.81 to 2.60 | Disagree / Fair |
| 1 | 1.00 to 1.80 | Strongly Disagree / Poor |

### 11.3 Statistical Treatment

- **Percentage:** $P = (f / N) \times 100$ for respondent profiles (program, year level, primary device used).
- **Weighted Mean:** $\bar{x} = \sum (f \cdot w) / N$ for each ISO/IEC 25010 criterion.
- **Standard Deviation:** Reported beside each mean to show variation in respondent ratings.

### 11.4 Results Table Template (Pending Real Pilot Data)

| Quality Criterion | Weighted Mean | Standard Deviation | Interpretation |
| --- | --- | --- | --- |
| Functional suitability | [Mean from survey] | [SD] | [Interpretation] |
| Performance efficiency | [Mean from survey] | [SD] | [Interpretation] |
| Usability | [Mean from survey] | [SD] | [Interpretation] |
| Reliability | [Mean from survey] | [SD] | [Interpretation] |
| Compatibility | [Mean from survey] | [SD] | [Interpretation] |
| Overall user satisfaction | [Mean from survey] | [SD] | [Interpretation] |
| **Overall Composite** | **[Mean from survey]** | **[SD]** | **[Interpretation]** |

---

## 12. Startup Positioning and Roadmap (Professional Appendix)

Treating **YourFriendlyTurio** as a startup alongside a capstone ensures the product solves a real, repeatable problem with a clear path beyond graduation.

### 12.1 Lean Value Proposition Summary

| Element | Startup Plan |
| --- | --- |
| **Problem** | Fragmented workflow and high device barriers when Education students prepare lesson plans, slides, demos, and visual examples on smartphones. |
| **Solution** | One calm, mobile oriented workspace connecting structured templates, editable slide decks, demo scripts, selective video storyboards, offline drafts, and DOCX/PPTX/PDF export. |
| **Beachhead Market** | Philippine BSEd English majors preparing practice teaching demos, then expanding to BEEd, BECEd, BSNEd, and newly hired teachers. |
| **Differentiator** | Built specifically around classroom preparation templates, offline reliability, and user chosen short example videos (not a generic chatbot or bloated LMS). |
| **Key Pilot Metrics** | Time saved per lesson kit, export completion rate on phones, repeat weekly draft usage, and ISO/IEC 25010 / usability scores. |

### 12.2 Phased Roadmap

1. **Phase 1 (Current):** Web app and installable PWA, core modules, offline IndexedDB drafts, client side DOCX/PPTX/PDF export, interactive Video Studio preview, and pilot evaluation.
2. **Phase 2:** Live Supabase auth and cloud sync rollout, server side TTS narration and MP4 video rendering for selected examples, and upgraded Next.js security patch release before public launch.
3. **Phase 3:** Native Android and Apple mobile apps sharing domain types and backend APIs, institutional template packs, and pilot partnerships with teacher education colleges.

---

## 13. Data Still Needed Before Final Defense

- [ ] Proponent name, adviser name, university/college header, and required citation format (APA 7th, IEEE, etc.).
- [ ] Adviser confirmation on ISO/IEC 25010 edition (2011 vs. 2023) and minimum sample size.
- [ ] Signed permission letters and Data Privacy Act consent forms for pilot respondents.
- [ ] Real pilot survey responses, test case pass/fail logs, and device compatibility screenshots (phone and desktop).
- [ ] Full `scite.ai` Smart Citations check and full text PDF claim verification for key cited studies.
- [ ] Cost estimate and hosting budget table for Phase 2 AI API and MP4 rendering infrastructure.

---

## References

- EDCOM II. (2025). *Fixing the foundations: A matter of national survival* (Year Two Report) and *Understanding teacher workload as a systemic issue* (with IDinsight). Second Congressional Commission on Education, Philippines. https://edcom2.gov.ph
- Guo, P. J., Kim, J., & Rubin, R. (2014). How video production affects student engagement: An empirical study of MOOC videos. In *Proceedings of the First ACM Conference on Learning@Scale Conference* (pp. 41–50). https://doi.org/10.1145/2556325.2566239
- Mayer, R. E. (2020). *Multimedia Learning* (3rd ed.). Cambridge University Press. https://doi.org/10.1017/9781316941355
- Miao, F., & Holmes, W. (2023). *Guidance for generative AI in education and research*. UNESCO. https://doi.org/10.54675/EWZM9535
- Poet, H., Roy, P., Aston, K., Jackson, D., Thomas, D., Staunton, R., & Liht, J. (2026, October). *Lesson planning using AI lesson assistant, Aila – A Teacher Choices Trial evaluation report*. National Foundation for Educational Research / Education Endowment Foundation. https://educationendowmentfoundation.org.uk/education-evidence/projects-and-evaluation/projects/lesson-planning-using-ai-lesson-assistant-aila
- Republic of the Philippines. (2012). *Republic Act No. 10173: Data Privacy Act of 2012*. Official Gazette of the Philippines.
- Roy, P., Poet, H., Staunton, R., Aston, K., & Thomas, D. (2024, December). *ChatGPT in lesson preparation: A Teacher Choices Trial. Evaluation report* (ERIC ED680921). National Foundation for Educational Research / Education Endowment Foundation. https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/choices-in-edtech-using-generative-ai-chatgpt-for-ks3-science-lesson-
- UNESCO. (2023). *Global Education Monitoring Report 2023: Technology in education – A tool on whose terms?* UNESCO. https://doi.org/10.54676/UZQV8501
- United Nations. (2015). *Transforming our world: The 2030 Agenda for Sustainable Development* (SDGs 4, 5, 8, 9, and 10). https://sdgs.un.org/goals
- Walton Family Foundation & Gallup. (2025, June). *Teaching for tomorrow: Unlocking six weeks a year with AI*. https://www.gallup.com/analytics/659819/k-12-teacher-research.aspx

> *Honesty & Verification Note:* Reference metadata above was checked via OpenAlex, CrossRef, and official publisher/UN sources. Automated `scite.ai` Smart Citations verification and full text PDF claim checks have not yet been completed. Always verify original sources directly and follow your institution's policy on AI assistance in academic writing.
