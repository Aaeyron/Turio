"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Sparkles,
  Send,
  BookOpenCheck,
  Presentation,
  Mic,
  Clapperboard,
  Film,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Wand2,
} from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { SlideCanvas } from "@/components/SlideCanvas";
import { Badge, Button, Card, FieldLabel, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import {
  generateDemoScriptAI,
  generateLessonPlanAI,
  generatePresentationAI,
} from "@/lib/ai-client";
import {
  GRADE_LEVEL_SUGGESTIONS,
  LESSON_TEMPLATES,
  SLIDE_THEMES,
  SUBJECT_SUGGESTIONS,
} from "@/lib/templates";
import type {
  DemoScriptDoc,
  LanguageOption,
  LessonPlanDoc,
  PresentationDoc,
  SlideThemeId,
  TemplateId,
} from "@/lib/types";
import { cn, createId } from "@/lib/utils";

const STARTER_PROMPTS = [
  {
    label: "Photosynthesis (Grade 7 • 4As)",
    prompt:
      "Make a fun Grade 7 Science lesson about Photosynthesis using DepEd 4As, a slide deck, a 30-min demo script, and short example videos showing how plants eat.",
    subject: "Science",
    grade: "Grade 7",
    template: "4as" as TemplateId,
  },
  {
    label: "Similar fractions (Grade 4 • 5Es)",
    prompt:
      "Create a bilingual Grade 4 Math lesson on Adding Similar Fractions using bibingka and pizza examples, simple slides, and playful elementary short videos.",
    subject: "Mathematics",
    grade: "Grade 4",
    template: "5es" as TemplateId,
  },
  {
    label: "Figures of speech (Grade 10 • DLP)",
    prompt:
      "Build a Grade 10 English DLP lesson on Simile, Metaphor, and Personification with catchy high-school examples, slides, and short clip storyboards.",
    subject: "English",
    grade: "Grade 10",
    template: "dlp" as TemplateId,
  },
];

interface GeneratedBundle {
  prompt: string;
  plan?: LessonPlanDoc;
  deck?: PresentationDoc;
  demo?: DemoScriptDoc;
  includeDemoVideo: boolean;
  includeExampleVideos: boolean;
  videoAudience: "Elementary" | "High School";
}

function inferTopicFromPrompt(text: string): string {
  const cleaned = text.trim();
  const match = cleaned.match(/(?:about|on)\s+([^,.!?]+)/i);
  if (match && match[1]) {
    return match[1]
      .replace(/\s+using\s+.*/i, "")
      .replace(/\s+with\s+.*/i, "")
      .trim()
      .slice(0, 64);
  }
  return cleaned.split(/[,.!?]/)[0].trim().slice(0, 56) || "My lesson topic";
}

function StudioInner() {
  const searchParams = useSearchParams();
  const { saveDocument, settings, isEffectivelyOffline, folders } = useWorkspace();
  const { notify } = useToast();

  const [prompt, setPrompt] = useState("");
  const [subject, setSubject] = useState("Science");
  const [gradeLevel, setGradeLevel] = useState("Grade 7");
  const [templateId, setTemplateId] = useState<TemplateId>("4as");
  const [themeId, setThemeId] = useState<SlideThemeId>("matcha");
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [videoAudience, setVideoAudience] = useState<"Elementary" | "High School">(
    "High School"
  );

  const [wantPlan, setWantPlan] = useState(true);
  const [wantSlides, setWantSlides] = useState(true);
  const [wantDemoScript, setWantDemoScript] = useState(true);
  const [wantDemoVideo, setWantDemoVideo] = useState(true);
  const [wantExampleVideos, setWantExampleVideos] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [stepText, setStepText] = useState("");
  const [bundle, setBundle] = useState<GeneratedBundle | null>(null);
  const [activeTab, setActiveTab] = useState<"plan" | "slides" | "demo" | "videos">("plan");

  useEffect(() => {
    const q = searchParams.get("q");
    const vid = searchParams.get("videos");
    if (q) setPrompt(q);
    if (vid === "1") {
      setWantDemoVideo(true);
      setWantExampleVideos(true);
    }
  }, [searchParams]);

  const applyStarter = (s: (typeof STARTER_PROMPTS)[number]) => {
    setPrompt(s.prompt);
    setSubject(s.subject);
    setGradeLevel(s.grade);
    setTemplateId(s.template);
    setVideoAudience(["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"].includes(s.grade) ? "Elementary" : "High School");
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      notify("Tell Turio what topic you'd like to teach first.", "warning");
      return;
    }
    if (!wantPlan && !wantSlides && !wantDemoScript && !wantDemoVideo && !wantExampleVideos) {
      notify("Choose at least one output for Turio to prepare.", "warning");
      return;
    }

    const topic = inferTopicFromPrompt(prompt);
    const folderId = folders[0]?.id || "folder_default";
    const now = new Date().toISOString();
    const apiKeyOverride = settings.aiApiKeyOverride || undefined;

    setGenerating(true);
    try {
      let planDoc: LessonPlanDoc | undefined;
      let deckDoc: PresentationDoc | undefined;
      let demoDoc: DemoScriptDoc | undefined;

      if (wantPlan) {
        setStepText("Drafting lesson plan...");
        const res = await generateLessonPlanAI(
          {
            kind: "lesson_plan",
            templateId,
            topic,
            subject,
            gradeLevel,
            durationMinutes: 45,
            instructionalApproach: "Learner-Centered & Interactive",
            language,
            extraNotes: prompt,
            apiKeyOverride,
          },
          isEffectivelyOffline
        );
        planDoc = {
          id: createId("plan"),
          type: "lesson_plan",
          title: `${topic} (${templateId.toUpperCase()})`,
          description: `${subject} • ${gradeLevel} • Created from Ask Turio`,
          folderId,
          tags: [templateId.toUpperCase(), subject, "Turio Bundle"],
          favorite: false,
          status: "draft",
          source: res.source,
          createdAt: now,
          updatedAt: now,
          syncStatus: "pending",
          version: 1,
          content: res.data,
        };
        await saveDocument(planDoc, true);
      }

      if (wantSlides) {
        setStepText("Designing slide deck...");
        const res = await generatePresentationAI(
          {
            kind: "presentation",
            topic,
            subject,
            gradeLevel,
            slideCount: 7,
            themeId,
            language,
            objectives: planDoc?.content.objectives,
            sourcePlanTitle: planDoc?.title,
            apiKeyOverride,
          },
          isEffectivelyOffline
        );
        deckDoc = {
          id: createId("slides"),
          type: "presentation",
          title: `${topic} — Slide deck`,
          description: `7-slide ${themeId} deck linked from Ask Turio`,
          folderId,
          tags: [subject, gradeLevel, "Turio Bundle"],
          favorite: false,
          status: "draft",
          source: res.source,
          createdAt: now,
          updatedAt: now,
          syncStatus: "pending",
          version: 1,
          content: { ...res.data, linkedPlanId: planDoc?.id },
        };
        await saveDocument(deckDoc, true);
      }

      if (wantDemoScript) {
        setStepText("Timing demo script...");
        const res = await generateDemoScriptAI(
          {
            kind: "demo_script",
            topic,
            subject,
            gradeLevel,
            totalMinutes: 30,
            teachingStyle: "Warm, Story-Driven & Interactive",
            language,
            objectives: planDoc?.content.objectives,
            sectionTitles: planDoc?.content.sections.map((s) => s.title),
            slideTitles: deckDoc?.content.slides.map((s) => s.title),
            apiKeyOverride,
          },
          isEffectivelyOffline
        );
        demoDoc = {
          id: createId("demo"),
          type: "demo_script",
          title: `${topic} — 30m demo script`,
          description: "Timed script & checklist from Ask Turio",
          folderId,
          tags: ["Demo Prep", subject, "Turio Bundle"],
          favorite: false,
          status: "draft",
          source: res.source,
          createdAt: now,
          updatedAt: now,
          syncStatus: "pending",
          version: 1,
          content: {
            ...res.data,
            linkedPlanId: planDoc?.id,
            linkedPresentationId: deckDoc?.id,
          },
        };
        await saveDocument(demoDoc, true);
      }

      setBundle({
        prompt,
        plan: planDoc,
        deck: deckDoc,
        demo: demoDoc,
        includeDemoVideo: wantDemoVideo,
        includeExampleVideos: wantExampleVideos,
        videoAudience,
      });
      setActiveTab(planDoc ? "plan" : deckDoc ? "slides" : demoDoc ? "demo" : "videos");
      notify("Your teaching bundle is ready and saved offline.", "sparkle");
    } finally {
      setGenerating(false);
      setStepText("");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <section className="rounded-[28px] border border-outline-variant/80 bg-turio-hero p-5 sm:p-7 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <TurioMascot
            mood={generating ? "thinking" : bundle ? "cheering" : "waving"}
            size={80}
            animate
          />
          <div className="space-y-1.5 flex-1">
            <Badge tone="primary">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Prompt-first workspace</span>
            </Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
              Ask Turio — one prompt, full prep kit
            </h1>
            <p className="text-sm text-on-surface-variant leading-relaxed max-w-[65ch]">
              Send your topic details once to generate a linked lesson plan, slide deck,
              demo script, and optional video storyboard plan with no video editing required.
            </p>
          </div>
        </div>
      </section>

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleGenerate} className="space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-bold text-on-surface-variant">
              Try an example prompt
            </p>
            <div className="flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((s) => (
                <button
                  type="button"
                  key={s.label}
                  onClick={() => applyStarter(s)}
                  className="min-h-9 rounded-full border border-outline-variant bg-surface-container-low px-3.5 py-1.5 text-xs font-bold text-on-surface transition hover:bg-primary-container hover:text-on-primary-container hover:border-primary/30 cursor-pointer"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="studio-prompt">
              Lesson topic & details
            </FieldLabel>
            <textarea
              id="studio-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Hi Turio! I need to teach Grade 6 Science about the Solar System. Please prepare a 4As lesson plan, a slide deck, a 30-min demo script, and short engaging example videos..."
              className={cn(fieldBaseClass, "rounded-3xl p-4 sm:text-base resize-none")}
            />
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold text-on-surface-variant">
              Outputs to include
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {[
                {
                  label: "Lesson plan",
                  sub: `${templateId.toUpperCase()} editable`,
                  checked: wantPlan,
                  toggle: () => setWantPlan((v) => !v),
                  icon: BookOpenCheck,
                  activeCls: "bg-primary-container text-on-primary-container border-primary/35",
                },
                {
                  label: "PPT slides",
                  sub: "7 slides + PPTX",
                  checked: wantSlides,
                  toggle: () => setWantSlides((v) => !v),
                  icon: Presentation,
                  activeCls: "bg-tertiary-container text-on-tertiary-container border-tertiary/35",
                },
                {
                  label: "Demo script",
                  sub: "30m timed cues",
                  checked: wantDemoScript,
                  toggle: () => setWantDemoScript((v) => !v),
                  icon: Mic,
                  activeCls: "bg-coral-container text-on-coral-container border-coral/35",
                },
                {
                  label: "Demo video",
                  sub: "Full topic (UI)",
                  checked: wantDemoVideo,
                  toggle: () => setWantDemoVideo((v) => !v),
                  icon: Clapperboard,
                  activeCls: "bg-berry-container text-on-berry-container border-berry/35",
                },
                {
                  label: "Short clips",
                  sub: "Per example (UI)",
                  checked: wantExampleVideos,
                  toggle: () => setWantExampleVideos((v) => !v),
                  icon: Film,
                  activeCls: "bg-secondary-container text-on-secondary-container border-secondary/35",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    type="button"
                    key={item.label}
                    aria-pressed={item.checked}
                    onClick={item.toggle}
                    className={cn(
                      "flex min-h-14 items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition cursor-pointer",
                      item.checked
                        ? item.activeCls
                        : "border-outline-variant bg-surface-container-low text-on-surface-variant opacity-80 hover:opacity-100"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold leading-tight truncate">{item.label}</div>
                      <div className="text-[11px] opacity-80 truncate">{item.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <FieldLabel htmlFor="studio-subject">Subject</FieldLabel>
              <input
                id="studio-subject"
                list="studio-subjects"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={fieldBaseClass}
              />
              <datalist id="studio-subjects">
                {SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}
              </datalist>
            </div>
            <div>
              <FieldLabel htmlFor="studio-grade">Grade level</FieldLabel>
              <input
                id="studio-grade"
                list="studio-grades"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className={fieldBaseClass}
              />
              <datalist id="studio-grades">
                {GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}
              </datalist>
            </div>
            <div>
              <FieldLabel htmlFor="studio-template">Template</FieldLabel>
              <select
                id="studio-template"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value as TemplateId)}
                className={fieldBaseClass}
              >
                {LESSON_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.shortName} ({t.category === "DepEd" ? "DepEd" : "Gen"})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="studio-theme">Slide theme</FieldLabel>
              <select
                id="studio-theme"
                value={themeId}
                onChange={(e) => setThemeId(e.target.value as SlideThemeId)}
                className={fieldBaseClass}
              >
                {SLIDE_THEMES.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <FieldLabel htmlFor="studio-vibe">Video vibe</FieldLabel>
              <select
                id="studio-vibe"
                value={videoAudience}
                onChange={(e) => setVideoAudience(e.target.value as "Elementary" | "High School")}
                className={fieldBaseClass}
              >
                <option value="Elementary">Elementary</option>
                <option value="High School">High school</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5" role="group" aria-label="Language">
              {(["English", "Filipino", "Bilingual"] as LanguageOption[]).map((l) => (
                <button
                  type="button"
                  key={l}
                  aria-pressed={language === l}
                  onClick={() => setLanguage(l)}
                  className={cn(
                    "min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer",
                    language === l
                      ? "bg-secondary-container text-on-secondary-container"
                      : "bg-surface-container-low text-on-surface-variant hover:text-on-surface"
                  )}
                >
                  {l}
                </button>
              ))}
            </div>

            <Button type="submit" size="lg" disabled={generating}>
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{stepText || "Preparing bundle..."}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Build bundle</span>
                  <Wand2 className="w-4 h-4 opacity-90" />
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {bundle && (
        <Card className="animate-turio-slide-up p-5 sm:p-6 space-y-5 border-primary/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-on-surface">
                  Your bundle is ready
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Saved automatically in your offline library.
                </p>
              </div>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {bundle.plan && (
                <button
                  type="button"
                  onClick={() => setActiveTab("plan")}
                  className={cn(
                    "min-h-9 shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer",
                    activeTab === "plan" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant"
                  )}
                >
                  Lesson plan
                </button>
              )}
              {bundle.deck && (
                <button
                  type="button"
                  onClick={() => setActiveTab("slides")}
                  className={cn(
                    "min-h-9 shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer",
                    activeTab === "slides" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant"
                  )}
                >
                  Slide deck
                </button>
              )}
              {bundle.demo && (
                <button
                  type="button"
                  onClick={() => setActiveTab("demo")}
                  className={cn(
                    "min-h-9 shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer",
                    activeTab === "demo" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant"
                  )}
                >
                  Demo script
                </button>
              )}
              {(bundle.includeDemoVideo || bundle.includeExampleVideos) && (
                <button
                  type="button"
                  onClick={() => setActiveTab("videos")}
                  className={cn(
                    "min-h-9 shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer",
                    activeTab === "videos" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant"
                  )}
                >
                  Video plan
                </button>
              )}
            </div>
          </div>

          {activeTab === "plan" && bundle.plan && (
            <Card tone="low" className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-on-surface">
                    {bundle.plan.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {bundle.plan.content.objectives.length} objectives •{" "}
                    {bundle.plan.content.sections.length} sections •{" "}
                    {bundle.plan.content.durationMinutes} min
                  </p>
                </div>
                <Link href={`/plans/${bundle.plan.id}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-on-primary">
                  <span>Edit & export</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <ul className="space-y-1.5 text-sm text-on-surface max-w-[68ch]">
                {bundle.plan.content.objectives.map((o, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {activeTab === "slides" && bundle.deck && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display text-lg font-bold text-on-surface">
                  {bundle.deck.title} ({bundle.deck.content.slides.length} slides)
                </div>
                <Link href={`/slides/${bundle.deck.id}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-on-primary">
                  <span>Edit & export PPTX</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {bundle.deck.content.slides.slice(0, 3).map((sl, i) => (
                  <SlideCanvas
                    key={sl.id}
                    slide={sl}
                    themeId={bundle.deck!.content.themeId}
                    index={i}
                    total={bundle.deck!.content.slides.length}
                    subject={bundle.deck!.content.subject}
                    gradeLevel={bundle.deck!.content.gradeLevel}
                    deckTitle={bundle.deck!.title}
                    compact
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === "demo" && bundle.demo && (
            <Card tone="low" className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display text-lg font-bold text-on-surface">
                  {bundle.demo.title}
                </div>
                <Link href={`/demos/${bundle.demo.id}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-on-primary">
                  <span>Open script & timer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {bundle.demo.content.phases.slice(0, 3).map((p, i) => (
                  <div key={p.id} className="rounded-2xl bg-surface-container-lowest p-3.5 border border-outline-variant/60 text-xs">
                    <div className="font-bold text-on-surface">
                      {i + 1}. {p.phaseName} ({p.minutes}m)
                    </div>
                    <p className="text-on-surface-variant line-clamp-2 mt-1">{p.teacherScript}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === "videos" && (
            <Card tone="berry" className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <Badge tone="neutral">UI preview • {bundle.videoAudience} vibe</Badge>
                  <h3 className="font-display text-lg font-bold">
                    Demo video & short example clips ready to preview
                  </h3>
                </div>
                <Link href="/videos" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-on-primary">
                  <span>Open video studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <p className="text-xs leading-relaxed max-w-[65ch] opacity-90">
                Built so Education students never need video editing apps — choose an overall demo video and pick which lesson examples get a short engaging clip.
              </p>
            </Card>
          )}
        </Card>
      )}
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-surface-container-low" />}>
      <StudioInner />
    </Suspense>
  );
}
