"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, Loader2, Send } from "lucide-react";
import { SlideCanvas } from "@/components/SlideCanvas";
import { Badge, Button, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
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
    label: "Photosynthesis (Grade 7, 4As)",
    prompt: "Make a Grade 7 Science lesson on Photosynthesis using DepEd 4As, slides, a 30-min demo script, and short example videos.",
    subject: "Science",
    grade: "Grade 7",
    template: "4as" as TemplateId,
  },
  {
    label: "Similar fractions (Grade 4, 5Es)",
    prompt: "Create a bilingual Grade 4 Math lesson on Adding Similar Fractions with bibingka and pizza examples, slides, and short videos.",
    subject: "Mathematics",
    grade: "Grade 4",
    template: "5es" as TemplateId,
  },
  {
    label: "Figures of speech (Grade 10, DLP)",
    prompt: "Build a Grade 10 English DLP lesson on Simile, Metaphor, and Personification with high-school examples and short clip plans.",
    subject: "English",
    grade: "Grade 10",
    template: "dlp" as TemplateId,
  },
];

interface GeneratedBundle {
  plan?: LessonPlanDoc;
  deck?: PresentationDoc;
  demo?: DemoScriptDoc;
  includeVideos: boolean;
  videoAudience: "Elementary" | "High School";
}

function inferTopic(text: string): string {
  const match = text.trim().match(/(?:about|on)\s+([^,.!?]+)/i);
  if (match?.[1]) {
    return match[1].replace(/\s+(?:using|with)\s+.*/i, "").trim().slice(0, 64);
  }
  return text.trim().split(/[,.!?]/)[0].trim().slice(0, 56) || "My lesson topic";
}

function StudioInner() {
  const searchParams = useSearchParams();
  const { saveDocument, settings, folders } = useWorkspace();
  const { notify } = useToast();

  const [prompt, setPrompt] = useState("");
  const [subject, setSubject] = useState("Science");
  const [gradeLevel, setGradeLevel] = useState("Grade 7");
  const [templateId, setTemplateId] = useState<TemplateId>("4as");
  const [themeId, setThemeId] = useState<SlideThemeId>("matcha");
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [videoAudience, setVideoAudience] = useState<"Elementary" | "High School">("High School");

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
    if (q) setPrompt(q);
    if (searchParams.get("videos") === "1") {
      setWantDemoVideo(true);
      setWantExampleVideos(true);
    }
  }, [searchParams]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      notify("Enter your lesson topic details first.", "warning");
      return;
    }
    const topic = inferTopic(prompt);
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
        const res = await generateLessonPlanAI({
          kind: "lesson_plan", templateId, topic, subject, gradeLevel, durationMinutes: 45, instructionalApproach: "Learner-Centered & Interactive", language, extraNotes: prompt, apiKeyOverride,
        });
        planDoc = {
          id: createId("plan"), type: "lesson_plan", title: `${topic} (${templateId.toUpperCase()})`,
          description: `${subject} • ${gradeLevel}`, folderId, tags: [templateId.toUpperCase(), subject],
          favorite: false, status: "draft", source: res.source, createdAt: now, updatedAt: now, syncStatus: "pending", version: 1, content: res.data,
        };
        await saveDocument(planDoc, true);
      }

      if (wantSlides) {
        setStepText("Creating slide deck...");
        const res = await generatePresentationAI({
          kind: "presentation", topic, subject, gradeLevel, slideCount: 7, themeId, language, objectives: planDoc?.content.objectives, sourcePlanTitle: planDoc?.title, apiKeyOverride,
        });
        deckDoc = {
          id: createId("slides"), type: "presentation", title: `${topic} — slides`,
          description: `7-slide deck • ${gradeLevel}`, folderId, tags: [subject, gradeLevel],
          favorite: false, status: "draft", source: res.source, createdAt: now, updatedAt: now, syncStatus: "pending", version: 1, content: { ...res.data, linkedPlanId: planDoc?.id },
        };
        await saveDocument(deckDoc, true);
      }

      if (wantDemoScript) {
        setStepText("Timing demo script...");
        const res = await generateDemoScriptAI({
          kind: "demo_script", topic, subject, gradeLevel, totalMinutes: 30, teachingStyle: "Warm & Interactive", language, objectives: planDoc?.content.objectives, sectionTitles: planDoc?.content.sections.map((s) => s.title), slideTitles: deckDoc?.content.slides.map((s) => s.title), apiKeyOverride,
        });
        demoDoc = {
          id: createId("demo"), type: "demo_script", title: `${topic} — demo script`,
          description: "30-min timed script & checklist", folderId, tags: ["Demo", subject],
          favorite: false, status: "draft", source: res.source, createdAt: now, updatedAt: now, syncStatus: "pending", version: 1, content: { ...res.data, linkedPlanId: planDoc?.id, linkedPresentationId: deckDoc?.id },
        };
        await saveDocument(demoDoc, true);
      }

      setBundle({
        plan: planDoc, deck: deckDoc, demo: demoDoc,
        includeVideos: wantDemoVideo || wantExampleVideos,
        videoAudience,
      });
      setActiveTab(planDoc ? "plan" : deckDoc ? "slides" : demoDoc ? "demo" : "videos");
      notify("Bundle created and saved to your library.");
    } finally {
      setGenerating(false);
      setStepText("");
    }
  };

  return (
    <div className="max-w-3xl space-y-10">
      <PageHeader
        title="Ask Turio"
        subtitle="Send your topic details once to generate a linked lesson plan, slide deck, demo script, and optional video plan."
      />

      <form onSubmit={handleGenerate} className="space-y-7">
        <div className="space-y-3">
          <FieldLabel htmlFor="studio-prompt">Topic & instructions</FieldLabel>

          {/* White elevated AI chat composer box */}
          <div className="rounded-2xl border border-border bg-surface-card shadow-[0_1px_3px_rgba(29,42,36,0.05)] transition focus-within:border-primary/70 focus-within:ring-3 focus-within:ring-primary/10">
            <textarea
              id="studio-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Tell Turio your lesson topic, grade level, preferred tone, and any real-life examples you want included..."
              className="w-full resize-none rounded-t-2xl bg-transparent px-4 pt-4 pb-2 text-sm sm:text-[15px] text-ink placeholder:text-ink-muted/75 focus:outline-none leading-relaxed"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-3.5 py-2.5">
              <div className="flex items-center gap-3 text-xs text-ink-muted">
                <span className="tabular-nums">{prompt.length} chars</span>
                {prompt.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPrompt("")}
                    className="font-medium text-ink-muted hover:text-ink transition cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <Button type="submit" size="sm" disabled={generating}>
                {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{generating ? stepText || "Preparing..." : "Generate bundle"}</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="mr-0.5">Try:</span>
            {STARTER_PROMPTS.map((s) => (
              <button
                type="button"
                key={s.label}
                onClick={() => {
                  setPrompt(s.prompt);
                  setSubject(s.subject);
                  setGradeLevel(s.grade);
                  setTemplateId(s.template);
                  setVideoAudience(["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"].includes(s.grade) ? "Elementary" : "High School");
                }}
                className="rounded-full border border-border bg-surface-card px-3 py-1 font-medium text-ink-muted hover:border-primary/40 hover:text-primary transition cursor-pointer"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Outputs — Clean Inline Checklist Row */}
        <div className="space-y-3 pt-4 border-t border-border">
          <div className="text-xs font-medium text-ink">Outputs to prepare</div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Lesson plan", on: wantPlan, toggle: () => setWantPlan((v) => !v) },
              { label: "Slide deck (PPT)", on: wantSlides, toggle: () => setWantSlides((v) => !v) },
              { label: "Demo script", on: wantDemoScript, toggle: () => setWantDemoScript((v) => !v) },
              { label: "Overall demo video (UI)", on: wantDemoVideo, toggle: () => setWantDemoVideo((v) => !v) },
              { label: "Short example videos (UI)", on: wantExampleVideos, toggle: () => setWantExampleVideos((v) => !v) },
            ].map((item) => (
              <button
                type="button"
                key={item.label}
                aria-pressed={item.on}
                onClick={item.toggle}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition cursor-pointer",
                  item.on
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-surface-card text-ink-muted hover:text-ink"
                )}
              >
                {item.on && <Check className="w-3.5 h-3.5" />}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Simple Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-border">
          <div>
            <FieldLabel htmlFor="studio-subject">Subject</FieldLabel>
            <input id="studio-subject" list="st-sub" value={subject} onChange={(e) => setSubject(e.target.value)} className={cn(fieldBaseClass, "bg-surface-card")} />
            <datalist id="st-sub">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
          </div>
          <div>
            <FieldLabel htmlFor="studio-grade">Grade level</FieldLabel>
            <input id="studio-grade" list="st-grd" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} className={cn(fieldBaseClass, "bg-surface-card")} />
            <datalist id="st-grd">{GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}</datalist>
          </div>
          <div>
            <FieldLabel htmlFor="studio-template">Template</FieldLabel>
            <select id="studio-template" value={templateId} onChange={(e) => setTemplateId(e.target.value as TemplateId)} className={cn(fieldBaseClass, "bg-surface-card")}>
              {LESSON_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.shortName} — {t.category}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="studio-theme">Slide theme</FieldLabel>
            <select id="studio-theme" value={themeId} onChange={(e) => setThemeId(e.target.value as SlideThemeId)} className={cn(fieldBaseClass, "bg-surface-card")}>
              {SLIDE_THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="studio-lang">Language</FieldLabel>
            <select id="studio-lang" value={language} onChange={(e) => setLanguage(e.target.value as LanguageOption)} className={cn(fieldBaseClass, "bg-surface-card")}>
              <option>English</option>
              <option>Filipino</option>
              <option>Bilingual</option>
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="studio-audience">Video style</FieldLabel>
            <select id="studio-audience" value={videoAudience} onChange={(e) => setVideoAudience(e.target.value as "Elementary" | "High School")} className={cn(fieldBaseClass, "bg-surface-card")}>
              <option value="Elementary">Elementary</option>
              <option value="High School">High school</option>
            </select>
          </div>
        </div>
      </form>

      {/* Open Tabbed Bundle Result */}
      {bundle && (
        <section className="animate-fade-in space-y-5 pt-6 border-t border-border">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink">Generated bundle</h2>
            <div className="flex items-center gap-4 border-b border-border">
              {[
                bundle.plan && { id: "plan" as const, label: "Plan" },
                bundle.deck && { id: "slides" as const, label: "Slides" },
                bundle.demo && { id: "demo" as const, label: "Demo" },
                bundle.includeVideos && { id: "videos" as const, label: "Videos" },
              ]
                .filter(Boolean)
                .map((tab) => {
                  const t = tab as { id: "plan" | "slides" | "demo" | "videos"; label: string };
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setActiveTab(t.id)}
                      className={cn(
                        "pb-2 text-sm font-medium border-b-2 -mb-px transition cursor-pointer",
                        activeTab === t.id ? "border-primary text-primary" : "border-transparent text-ink-muted hover:text-ink"
                      )}
                    >
                      {t.label}
                    </button>
                  );
                })}
            </div>
          </div>

          {activeTab === "plan" && bundle.plan && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-ink">{bundle.plan.title}</h3>
                <Link href={`/plans/${bundle.plan.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  Edit & export <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <ul className="space-y-1.5 text-sm text-ink-muted list-disc pl-5">
                {bundle.plan.content.objectives.map((o, i) => <li key={i}>{o}</li>)}
              </ul>
            </div>
          )}

          {activeTab === "slides" && bundle.deck && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-ink">{bundle.deck.title}</h3>
                <Link href={`/slides/${bundle.deck.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  Edit & export PPTX <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {bundle.deck.content.slides.slice(0, 3).map((sl, i) => (
                  <SlideCanvas
                    key={sl.id} slide={sl} themeId={bundle.deck!.content.themeId}
                    index={i} total={bundle.deck!.content.slides.length}
                    subject={bundle.deck!.content.subject} gradeLevel={bundle.deck!.content.gradeLevel}
                    deckTitle={bundle.deck!.title} compact
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === "demo" && bundle.demo && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-ink">{bundle.demo.title}</h3>
                <Link href={`/demos/${bundle.demo.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  Open script & timer <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="divide-y divide-border border-y border-border">
                {bundle.demo.content.phases.slice(0, 3).map((p, i) => (
                  <div key={p.id} className="py-3 flex justify-between gap-4 text-sm">
                    <span className="font-medium text-ink">{i + 1}. {p.phaseName}</span>
                    <span className="text-ink-muted shrink-0">{p.minutes} min</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "videos" && (
            <div className="space-y-2">
              <Badge tone="accent">UI preview — {bundle.videoAudience} style</Badge>
              <p className="text-sm text-ink-muted max-w-[60ch]">
                Preview your overall demo video and optional per-example short clips in the Video Studio.
              </p>
              <Link href="/videos" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Open video studio <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-ink-muted">Loading...</div>}>
      <StudioInner />
    </Suspense>
  );
}
