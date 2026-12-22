export type DocumentType = "lesson_plan" | "presentation" | "demo_script";

export type TemplateId =
  | "4as"
  | "dlp"
  | "dll"
  | "5es"
  | "ubd"
  | "obe"
  | "modular";

export type LanguageOption = "English" | "Filipino" | "Bilingual";

export type SyncStatus = "synced" | "pending" | "local-only" | "error";

export type SlideLayout =
  | "title"
  | "objectives"
  | "bullets"
  | "two_column"
  | "activity"
  | "quiz"
  | "summary";

export type SlideThemeId =
  | "matcha"
  | "sunny"
  | "lavender"
  | "peach"
  | "chalkboard";

export type GenerationSource = "gemini" | "offline-template" | "manual";

export interface LessonPlanSection {
  id: string;
  title: string;
  subtitle?: string;
  durationMinutes?: number;
  items: string[];
  teacherNote?: string;
}

export interface LessonPlanContent {
  templateId: TemplateId;
  subject: string;
  gradeLevel: string;
  quarterOrTerm: string;
  durationMinutes: number;
  instructionalApproach: string;
  language: LanguageOption;
  learningCompetency: string;
  objectives: string[];
  materials: string[];
  sections: LessonPlanSection[];
  assessmentNotes: string;
  assignment: string;
  reflectionPrompt: string;
  // Optional DLL 5-day compact table
  weeklyDays?: {
    day: string;
    focus: string;
    activity: string;
    assessment: string;
  }[];
}

export interface SlideItem {
  id: string;
  layout: SlideLayout;
  title: string;
  subtitle?: string;
  bullets: string[];
  rightColumn?: string[];
  speakerNotes: string;
  visualHint?: string;
  durationSeconds?: number;
}

export interface PresentationContent {
  themeId: SlideThemeId;
  subject: string;
  gradeLevel: string;
  linkedPlanId?: string;
  slides: SlideItem[];
  language: LanguageOption;
}

export interface DemoPhase {
  id: string;
  phaseName: string;
  minutes: number;
  teacherScript: string;
  expectedStudentResponse: string;
  slideOrBoardCue: string;
  classroomTip: string;
}

export interface DemoMaterialCheck {
  id: string;
  label: string;
  checked: boolean;
}

export interface DemoScriptContent {
  subject: string;
  gradeLevel: string;
  totalMinutes: number;
  linkedPlanId?: string;
  linkedPresentationId?: string;
  teachingStyle: string;
  language: LanguageOption;
  openingAffirmation: string;
  phases: DemoPhase[];
  materialsChecklist: DemoMaterialCheck[];
  rubricFocus: string[];
  closingReflection: string;
}

export interface BaseDocument {
  id: string;
  type: DocumentType;
  title: string;
  description: string;
  folderId: string;
  tags: string[];
  favorite: boolean;
  status: "draft" | "ready" | "archived";
  source: GenerationSource;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
  lastSyncedAt?: string;
  version: number;
}

export interface LessonPlanDoc extends BaseDocument {
  type: "lesson_plan";
  content: LessonPlanContent;
}

export interface PresentationDoc extends BaseDocument {
  type: "presentation";
  content: PresentationContent;
}

export interface DemoScriptDoc extends BaseDocument {
  type: "demo_script";
  content: DemoScriptContent;
}

export type WorkspaceDocument =
  | LessonPlanDoc
  | PresentationDoc
  | DemoScriptDoc;

export interface WorkspaceFolder {
  id: string;
  name: string;
  color: string;
  emoji: string;
  createdAt: string;
}

export interface SyncQueueItem {
  id: string;
  docId: string;
  action: "upsert" | "delete";
  queuedAt: string;
  attempts: number;
  lastError?: string;
}

export interface WorkspaceSettings {
  id: "default";
  studentName: string;
  schoolOrProgram: string;
  defaultLanguage: LanguageOption;
  preferredTemplate: TemplateId;
  simulatedOffline: boolean;
  aiApiKeyOverride: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  autoSyncOnReconnect: boolean;
  streakDays: number;
  lastActiveDate: string;
}

export interface EvaluationResponse {
  id: string;
  createdAt: string;
  studentLevel: string;
  primaryDevice: string;
  ratings: {
    functionalSuitability: number;
    performanceEfficiency: number;
    usability: number;
    reliability: number;
    compatibility: number;
    userSatisfaction: number;
  };
  favoriteFeature: string;
  comments: string;
}

export interface SlideThemeSpec {
  id: SlideThemeId;
  name: string;
  tagline: string;
  bg: string;
  surface: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  pptxBg: string;
  pptxSurface: string;
  pptxPrimary: string;
  pptxAccent: string;
  pptxText: string;
  pptxMuted: string;
}

export interface GenerateLessonPlanRequest {
  kind: "lesson_plan";
  templateId: TemplateId;
  topic: string;
  subject: string;
  gradeLevel: string;
  durationMinutes: number;
  instructionalApproach: string;
  language: LanguageOption;
  learningCompetency?: string;
  customObjectives?: string;
  quarterOrTerm?: string;
  extraNotes?: string;
  apiKeyOverride?: string;
}

export interface GeneratePresentationRequest {
  kind: "presentation";
  topic: string;
  subject: string;
  gradeLevel: string;
  slideCount: number;
  themeId: SlideThemeId;
  language: LanguageOption;
  objectives?: string[];
  outlineHints?: string;
  sourcePlanTitle?: string;
  apiKeyOverride?: string;
}

export interface GenerateDemoRequest {
  kind: "demo_script";
  topic: string;
  subject: string;
  gradeLevel: string;
  totalMinutes: number;
  teachingStyle: string;
  language: LanguageOption;
  objectives?: string[];
  sectionTitles?: string[];
  slideTitles?: string[];
  apiKeyOverride?: string;
}

export interface RefineSectionRequest {
  kind: "refine_section";
  topic: string;
  subject: string;
  gradeLevel: string;
  sectionTitle: string;
  currentItems: string[];
  instruction: string;
  language: LanguageOption;
  apiKeyOverride?: string;
}

export type GenerateRequest =
  | GenerateLessonPlanRequest
  | GeneratePresentationRequest
  | GenerateDemoRequest
  | RefineSectionRequest;
