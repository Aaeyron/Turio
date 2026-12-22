import type { SlideThemeSpec, TemplateId } from "./types";

export interface TemplateSpec {
  id: TemplateId;
  shortName: string;
  name: string;
  category: "DepEd" | "CHED / General";
  badgeColor: string;
  description: string;
  bestFor: string;
  sections: {
    title: string;
    subtitle: string;
    share: number;
  }[];
}

export const LESSON_TEMPLATES: TemplateSpec[] = [
  {
    id: "4as",
    shortName: "4As",
    name: "DepEd 4As Framework",
    category: "DepEd",
    badgeColor: "sage",
    description:
      "Student-centered cycle flowing from Activity, Analysis, Abstraction, to Application.",
    bestFor: "Demo teaching & inductive lessons",
    sections: [
      { title: "Preliminary Activities", subtitle: "Prayer, greeting, attendance, review & motivation", share: 0.12 },
      { title: "Activity", subtitle: "Hands-on engaging starter task", share: 0.2 },
      { title: "Analysis", subtitle: "Guided processing questions", share: 0.18 },
      { title: "Abstraction", subtitle: "Concept synthesis & generalization", share: 0.2 },
      { title: "Application", subtitle: "Transfer to real-life or group performance", share: 0.18 },
      { title: "Evaluation", subtitle: "Quick formative check for understanding", share: 0.12 },
    ],
  },
  {
    id: "dlp",
    shortName: "DLP",
    name: "Detailed Lesson Plan (DLP)",
    category: "DepEd",
    badgeColor: "honey",
    description:
      "Classic DepEd Order No. 42 format with step-by-step teacher & student procedures.",
    bestFor: "Practice teaching & formal observation",
    sections: [
      { title: "I. Content & Learning Resources", subtitle: "Topic, references, materials & values integration", share: 0.1 },
      { title: "II. Reviewing Previous Lesson / Presenting New Lesson", subtitle: "Elicit prior knowledge & establish purpose", share: 0.15 },
      { title: "III. Presenting Examples & Discussing New Concepts", subtitle: "Guided teacher modeling & questioning", share: 0.25 },
      { title: "IV. Developing Mastery (Formative Practice)", subtitle: "Interactive drills & collaborative exercise", share: 0.2 },
      { title: "V. Finding Practical Applications & Generalization", subtitle: "Real-world connection & key takeaway", share: 0.15 },
      { title: "VI. Evaluating Learning", subtitle: "Quiz, rubric task, or exit ticket", share: 0.15 },
    ],
  },
  {
    id: "dll",
    shortName: "DLL",
    name: "Daily Lesson Log (DLL)",
    category: "DepEd",
    badgeColor: "peach",
    description:
      "Compact 5-day weekly planning matrix aligned with DepEd weekly pacing guides.",
    bestFor: "Weekly Field Study & teaching schedules",
    sections: [
      { title: "Content Standards & Performance Standards", subtitle: "Weekly DepEd curriculum anchors", share: 0.15 },
      { title: "Weekly Procedures Summary", subtitle: "Coherent flow from Day 1 to Day 5", share: 0.55 },
      { title: "Differentiation & Remediation Notes", subtitle: "Support for struggling & advanced learners", share: 0.15 },
      { title: "Teacher Remarks & Reflection", subtitle: "Tracking mastery rate and adjustments", share: 0.15 },
    ],
  },
  {
    id: "5es",
    shortName: "5Es",
    name: "Inquiry-Based 5Es Model",
    category: "DepEd",
    badgeColor: "lavender",
    description:
      "Engage, Explore, Explain, Elaborate, and Evaluate for discovery learning.",
    bestFor: "Science, Math & inquiry classes",
    sections: [
      { title: "Engage", subtitle: "Hook curiosity & surface prior ideas", share: 0.15 },
      { title: "Explore", subtitle: "Investigate, test, or manipulate models", share: 0.25 },
      { title: "Explain", subtitle: "Learner articulation & concept clarification", share: 0.2 },
      { title: "Elaborate", subtitle: "Extend understanding to a new context", share: 0.22 },
      { title: "Evaluate", subtitle: "Assess conceptual mastery", share: 0.18 },
    ],
  },
  {
    id: "ubd",
    shortName: "UbD",
    name: "Understanding by Design (UbD)",
    category: "DepEd",
    badgeColor: "sage",
    description:
      "Backward design starting from Desired Results, Assessment Evidence, and Learning Plan.",
    bestFor: "Unit planning & curriculum courses",
    sections: [
      { title: "Stage 1: Desired Results", subtitle: "Essential questions & enduring understandings", share: 0.25 },
      { title: "Stage 2: Assessment Evidence", subtitle: "Performance task (GRASPS) & other evidence", share: 0.3 },
      { title: "Stage 3: Learning Plan (WHERETO)", subtitle: "Scaffolded learning sequence", share: 0.45 },
    ],
  },
  {
    id: "obe",
    shortName: "OBE",
    name: "OBE Syllabus Session Plan",
    category: "CHED / General",
    badgeColor: "lavender",
    description:
      "University-agnostic Outcome-Based Education session mapping ILOs to TLAs and ATs.",
    bestFor: "College, CHED, & general education",
    sections: [
      { title: "Intended Learning Outcomes (ILOs)", subtitle: "Measurable student outcomes mapped to program goals", share: 0.15 },
      { title: "Teaching-Learning Activities (TLAs)", subtitle: "Active lecture, seminar, or studio tasks", share: 0.45 },
      { title: "Assessment Tasks (ATs)", subtitle: "Authentic rubric-based outputs or checks", share: 0.25 },
      { title: "References & LMS Follow-up", subtitle: "Readings, media, and async discussion", share: 0.15 },
    ],
  },
  {
    id: "modular",
    shortName: "SLM",
    name: "Modular / Self-Learning Guide",
    category: "CHED / General",
    badgeColor: "honey",
    description:
      "Accessible low-bandwidth study guide designed for learners working independently.",
    bestFor: "Asynchronous, blended & provincial reach",
    sections: [
      { title: "What I Need to Know & Pre-Check", subtitle: "Friendly guide & baseline questions", share: 0.15 },
      { title: "What Is It (Mini-Lesson)", subtitle: "Bite-sized explanation with visual examples", share: 0.3 },
      { title: "Guided Practice", subtitle: "Step-by-step exercises with hints", share: 0.25 },
      { title: "Independent Task & Self-Check", subtitle: "Real-world output & reflection checklist", share: 0.3 },
    ],
  },
];

export function getTemplateSpec(id: TemplateId): TemplateSpec {
  return LESSON_TEMPLATES.find((t) => t.id === id) ?? LESSON_TEMPLATES[0];
}

export const SUBJECT_SUGGESTIONS = [
  "Science",
  "Mathematics",
  "English",
  "Filipino",
  "Araling Panlipunan",
  "Values Education (EsP)",
  "TLE / ICT",
  "MAPEH",
  "Social Studies",
  "Educational Technology",
  "Professional Education",
  "Literature",
];

export const GRADE_LEVEL_SUGGESTIONS = [
  "Kindergarten",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11 (SHS)",
  "Grade 12 (SHS)",
  "College / University",
];

export const INSTRUCTIONAL_APPROACHES = [
  "Learner-Centered & Collaborative",
  "Constructivist / Inquiry-Based",
  "Differentiated Instruction",
  "Gamified & Interactive",
  "Contextualized / Community-Based",
  "Direct Instruction with Modeling",
  "Blended / Low-Tech Friendly",
  "Project-Based Learning",
];

export const BLOOMS_VERBS = [
  { level: "Remember", verbs: ["identify", "define", "list", "recall"] },
  { level: "Understand", verbs: ["explain", "describe", "summarize", "classify"] },
  { level: "Apply", verbs: ["demonstrate", "solve", "use", "illustrate"] },
  { level: "Analyze", verbs: ["compare", "differentiate", "examine", "organize"] },
  { level: "Evaluate", verbs: ["critique", "justify", "assess", "defend"] },
  { level: "Create", verbs: ["design", "compose", "construct", "develop"] },
];

export const SLIDE_THEMES: SlideThemeSpec[] = [
  {
    id: "matcha",
    name: "Matcha Notebook",
    tagline: "Calm cream & sage",
    bg: "#FFFBF5",
    surface: "#E7F4F0",
    primary: "#2F7D6D",
    accent: "#F4B942",
    text: "#2A2522",
    muted: "#5E5A54",
    pptxBg: "FFFBF5",
    pptxSurface: "E7F4F0",
    pptxPrimary: "2F7D6D",
    pptxAccent: "F4B942",
    pptxText: "2A2522",
    pptxMuted: "5E5A54",
  },
  {
    id: "sunny",
    name: "Sunny Classroom",
    tagline: "Warm butter & terracotta",
    bg: "#FFFDF2",
    surface: "#FFF0CC",
    primary: "#C96A2E",
    accent: "#F4B942",
    text: "#2C241E",
    muted: "#6B5D4D",
    pptxBg: "FFFDF2",
    pptxSurface: "FFF0CC",
    pptxPrimary: "C96A2E",
    pptxAccent: "F4B942",
    pptxText: "2C241E",
    pptxMuted: "6B5D4D",
  },
  {
    id: "lavender",
    name: "Lavender Clouds",
    tagline: "Soft lilac & periwinkle",
    bg: "#FAF9FF",
    surface: "#ECE9FE",
    primary: "#6355C7",
    accent: "#F07F6B",
    text: "#24213A",
    muted: "#5E5A78",
    pptxBg: "FAF9FF",
    pptxSurface: "ECE9FE",
    pptxPrimary: "6355C7",
    pptxAccent: "F07F6B",
    pptxText: "24213A",
    pptxMuted: "5E5A78",
  },
  {
    id: "peach",
    name: "Peach Blossom",
    tagline: "Gentle blush & berry",
    bg: "#FFF9F7",
    surface: "#FFEAE4",
    primary: "#D15B47",
    accent: "#2F7D6D",
    text: "#2D2120",
    muted: "#6E5552",
    pptxBg: "FFF9F7",
    pptxSurface: "FFEAE4",
    pptxPrimary: "D15B47",
    pptxAccent: "2F7D6D",
    pptxText: "2D2120",
    pptxMuted: "6E5552",
  },
  {
    id: "chalkboard",
    name: "Cozy Chalkboard",
    tagline: "Deep slate & chalk yellow",
    bg: "#1F3B36",
    surface: "#294D46",
    primary: "#F4C95D",
    accent: "#FF9F89",
    text: "#FBF8F1",
    muted: "#C8DAD4",
    pptxBg: "1F3B36",
    pptxSurface: "294D46",
    pptxPrimary: "F4C95D",
    pptxAccent: "FF9F89",
    pptxText: "FBF8F1",
    pptxMuted: "C8DAD4",
  },
];

export function getSlideTheme(id: string): SlideThemeSpec {
  return SLIDE_THEMES.find((t) => t.id === id) ?? SLIDE_THEMES[0];
}
