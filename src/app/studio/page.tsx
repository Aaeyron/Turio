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
      "Make a fun Grade 7 Science lesson about Photosynthesis using DepEd 4As, a colorful slide deck, a 30-min demo script, and short example videos showing how plants eat!",
    subject: "Science",
    grade: "Grade 7",
    template: "4as" as TemplateId,
  },
  {
    label: "Similar Fractions (Grade 4 • 5Es)",
    prompt:
      "Create a bilingual Grade 4 Math lesson on Adding Similar Fractions using bibingka and pizza examples, simple slides, and playful elementary short videos.",
    subject: "Mathematics",
    grade: "Grade 4",
    template: "5es" as TemplateId,
  },
  {
    label: "Figures of Speech (Grade 10 • DLP)",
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
  return cleaned.split(/[,.!?]/)[0].trim().slice(0, 56) || "My Lesson Topic";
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

  // Output toggles
  const [wantPlan, setWantPlan] = useState(true);
  const [wantSlides, setWantSlides] = useState(true);
  const [wantDemoScript, setWantDemoScript] = useState(true);
  const [wantDemoVideo, setWantDemoVideo] = useState(true);
  const [wantExampleVideos, setWantExampleVideos] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [stepText, setStepText] = useState("");
  const [bundle, setBundle] = useState<GeneratedBundle | null>(null);
  const [activeTab, setActiveTab] = useState<"plan" | "slides" | "demo" | "videos">("plan");

  // Prefill from Home prompt bar query params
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
    setVideoAudience(
      s.grade.includes("1") || s.grade.includes("2") || s.grade.includes("3") || s.grade.includes("4") || s.grade.includes("5") || s.grade.includes("6")
        ? "Elementary"
        : "High School"
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      notify("Tell Turio what topic you'd like to teach first! 🌱", "warning");
      return;
    }
    if (!wantPlan && !wantSlides && !wantDemoScript && !wantDemoVideo && !wantExampleVideos) {
      notify("Pick at least one output for Turio to prepare!", "warning");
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
        setStepText("Drafting your structured lesson plan...");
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
        setStepText("Designing your editable PPT slide deck...");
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
          title: `${topic} — Slide Deck`,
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
        setStepText("Timing your teaching demo script...");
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
          title: `${topic} — 30m Demo Script`,
          description: `Timed script & checklist from Ask Turio`,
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
      setActiveTab(
        planDoc
          ? "plan"
          : deckDoc
            ? "slides"
            : demoDoc
              ? "demo"
              : "videos"
      );
      notify("Your teaching bundle is ready & saved! 🎉", "sparkle");
    } finally {
      setGenerating(false);
      setStepText("");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Banner */}
      <section className="rounded-[2rem] border-2 border-[#EFE6DA] bg-turio-hero p-5 sm:p-7 shadow-cozy">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <TurioMascot
            mood={generating ? "thinking" : bundle ? "cheering" : "waving"}
            size={84}
            animate
          />
          <div className="space-y-1.5 flex-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#EFE6DA] px-3 py-1 text-[11px] font-extrabold text-[#2F7D6D]">
              <Sparkles className="w-3.5 h-3.5 text-[#F4B942]" />
              <span>Prompt-First Workspace</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A2522]">
              Ask Turio — One Prompt, Everything Ready
            </h1>
            <p className="text-xs sm:text-sm font-medium text-[#6D625A] leading-relaxed">
              Send your lesson details once. Turio creates your editable{" "}
              <strong className="text-[#2F7D6D]">Lesson Plan</strong>,{" "}
              <strong className="text-[#6355C7]">PPT Slides</strong>,{" "}
              <strong className="text-[#D15B47]">Demo Script</strong>, plus optional{" "}
              <strong className="text-[#A63D6D]">Demo & Short Example Video</strong>{" "}
              storyboards — no video editing needed!
            </p>
          </div>
        </div>
      </section>

      {/* Prompt Composer Card */}
      <form
        onSubmit={handleGenerate}
        className="rounded-3xl border-2 border-[#EFE6DA] bg-white p-5 sm:p-6 shadow-cozy space-y-5"
      >
        {/* Starter Chips */}
        <div className="space-y-2">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C7E73]">
            Try a sample prompt
          </div>
          <div className="flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((s) => (
              <button
                type="button"
                key={s.label}
                onClick={() => applyStarter(s)}
                className="rounded-full border border-[#EFE6DA] bg-[#FFFBF5] px-3.5 py-1.5 text-xs font-bold text-[#5C524A] transition hover:border-[#2F7D6D] hover:bg-[#E7F4F0] hover:text-[#1F5E50] cursor-pointer"
              >
                ✨ {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Prompt Input */}
        <div className="relative">
          <textarea
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Hi Turio! I need to teach Grade 6 Science about the Solar System. Please prepare a 4As lesson plan, a cute slide deck, a 30-min demo script, and short fun example videos for my students..."
            className="w-full rounded-3xl border-2 border-[#EFE6DA] bg-[#FFFBF5] p-4 sm:p-5 text-sm sm:text-base font-semibold text-[#2A2522] placeholder:text-[#A89C92] focus:border-[#2F7D6D] focus:bg-white focus:outline-none transition resize-none"
          />
        </div>

        {/* Output Toggles */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C7E73]">
            Choose what Turio prepares for you
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {[
              {
                label: "Lesson Plan",
                sub: `${templateId.toUpperCase()} editable`,
                checked: wantPlan,
                toggle: () => setWantPlan((v) => !v),
                icon: BookOpenCheck,
                activeCls: "border-[#2F7D6D] bg-[#E7F4F0] text-[#1F5E50]",
              },
              {
                label: "PPT Slides",
                sub: "7 slides + PPTX",
                checked: wantSlides,
                toggle: () => setWantSlides((v) => !v),
                icon: Presentation,
                activeCls: "border-[#7C6EE6] bg-[#EFEFFD] text-[#4539A5]",
              },
              {
                label: "Demo Script",
                sub: "30m timed cues",
                checked: wantDemoScript,
                toggle: () => setWantDemoScript((v) => !v),
                icon: Mic,
                activeCls: "border-[#F07F6B] bg-[#FFECE8] text-[#A23E2B]",
              },
              {
                label: "Demo Video",
                sub: "Full topic • UI",
                checked: wantDemoVideo,
                toggle: () => setWantDemoVideo((v) => !v),
                icon: Clapperboard,
                activeCls: "border-[#DF6C9F] bg-[#FDF0F6] text-[#9A2F61]",
              },
              {
                label: "Short Clips",
                sub: "Per example • UI",
                checked: wantExampleVideos,
                toggle: () => setWantExampleVideos((v) => !v),
                icon: Film,
                activeCls: "border-[#F4B942] bg-[#FFF6DF] text-[#7D5708]",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  type="button"
                  key={item.label}
                  onClick={item.toggle}
                  className={cn(
                    "flex items-center gap-2.5 rounded-2xl border-2 px-3 py-3 text-left transition cursor-pointer",
                    item.checked
                      ? item.activeCls
                      : "border-[#EFE6DA] bg-white text-[#8C7E73] opacity-75 hover:opacity-100"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold leading-tight truncate">
                      {item.label}
                    </div>
                    <div className="text-[10px] font-bold opacity-80 truncate">
                      {item.sub}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0",
                      item.checked ? "border-current bg-current" : "border-[#D4C9BC]"
                    )}
                  >
                    {item.checked && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Settings Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase text-[#8C7E73]">
              Subject
            </label>
            <input
              list="studio-subjects"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2 text-xs font-bold"
            />
            <datalist id="studio-subjects">
              {SUBJECT_SUGGESTIONS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase text-[#8C7E73]">
              Grade Level
            </label>
            <input
              list="studio-grades"
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2 text-xs font-bold"
            />
            <datalist id="studio-grades">
              {GRADE_LEVEL_SUGGESTIONS.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase text-[#8C7E73]">
              Plan Format
            </label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value as TemplateId)}
              className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-2.5 py-2 text-xs font-bold"
            >
              {LESSON_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.shortName} ({t.category === "DepEd" ? "DepEd" : "Gen"})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase text-[#8C7E73]">
              Slide Theme
            </label>
            <select
              value={themeId}
              onChange={(e) => setThemeId(e.target.value as SlideThemeId)}
              className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-2.5 py-2 text-xs font-bold"
            >
              {SLIDE_THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1 col-span-2 sm:col-span-1">
            <label className="text-[10px] font-extrabold uppercase text-[#8C7E73]">
              Video Vibe
            </label>
            <select
              value={videoAudience}
              onChange={(e) =>
                setVideoAudience(e.target.value as "Elementary" | "High School")
              }
              className="w-full rounded-xl border border-[#EFE6DA] bg-[#FDF0F6] px-2.5 py-2 text-xs font-bold text-[#9A2F61]"
            >
              <option value="Elementary">Elementary (Playful)</option>
              <option value="High School">High School (Dynamic)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            {(["English", "Filipino", "Bilingual"] as LanguageOption[]).map((l) => (
              <button
                type="button"
                key={l}
                onClick={() => setLanguage(l)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11px] font-extrabold cursor-pointer",
                  language === l
                    ? "bg-[#FFF6DF] border-[#F4B942] text-[#7D5708]"
                    : "bg-white border-[#EFE6DA] text-[#6D625A]"
                )}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2F7D6D] px-6 py-3.5 text-sm font-bold text-white shadow-pill transition hover:bg-[#236154] active:translate-y-0.5 disabled:opacity-65 cursor-pointer"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{stepText || "Turio is preparing..."}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send to Turio & Build Bundle</span>
                <Wand2 className="w-4 h-4 text-[#F4B942]" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Generated Bundle Result Tabs */}
      {bundle && (
        <section className="animate-turio-slide-up rounded-3xl border-2 border-[#C7E5DC] bg-white p-5 sm:p-6 shadow-cozy space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#2F7D6D] shrink-0" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#2A2522]">
                  Your Turio Bundle Is Ready!
                </h2>
                <p className="text-xs font-medium text-[#6D625A]">
                  Saved automatically in your offline workspace library.
                </p>
              </div>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {bundle.plan && (
                <button
                  type="button"
                  onClick={() => setActiveTab("plan")}
                  className={cn(
                    "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold cursor-pointer",
                    activeTab === "plan" ? "bg-[#2F7D6D] text-white" : "bg-[#E7F4F0] text-[#246658]"
                  )}
                >
                  Lesson Plan
                </button>
              )}
              {bundle.deck && (
                <button
                  type="button"
                  onClick={() => setActiveTab("slides")}
                  className={cn(
                    "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold cursor-pointer",
                    activeTab === "slides" ? "bg-[#7C6EE6] text-white" : "bg-[#EFEFFD] text-[#4539A5]"
                  )}
                >
                  PPT Slides
                </button>
              )}
              {bundle.demo && (
                <button
                  type="button"
                  onClick={() => setActiveTab("demo")}
                  className={cn(
                    "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold cursor-pointer",
                    activeTab === "demo" ? "bg-[#F07F6B] text-white" : "bg-[#FFECE8] text-[#B94C38]"
                  )}
                >
                  Demo Script
                </button>
              )}
              {(bundle.includeDemoVideo || bundle.includeExampleVideos) && (
                <button
                  type="button"
                  onClick={() => setActiveTab("videos")}
                  className={cn(
                    "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold cursor-pointer",
                    activeTab === "videos" ? "bg-[#C74A83] text-white" : "bg-[#FDF0F6] text-[#9A2F61]"
                  )}
                >
                  Video Plan
                </button>
              )}
            </div>
          </div>

          {activeTab === "plan" && bundle.plan && (
            <div className="rounded-2xl bg-[#FFFBF5] border border-[#EFE6DA] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#2F7D6D]">
                    {bundle.plan.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#6D625A]">
                    {bundle.plan.content.objectives.length} objectives •{" "}
                    {bundle.plan.content.sections.length} structured sections •{" "}
                    {bundle.plan.content.durationMinutes} min
                  </p>
                </div>
                <Link
                  href={`/plans/${bundle.plan.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F7D6D] px-4 py-2 text-xs font-bold text-white"
                >
                  <span>Open Full Editor & Export</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm font-medium text-[#2A2522]">
                {bundle.plan.content.objectives.map((o, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#2F7D6D] font-extrabold">•</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === "slides" && bundle.deck && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display text-lg font-bold text-[#5547B8]">
                  {bundle.deck.title} ({bundle.deck.content.slides.length} slides)
                </div>
                <Link
                  href={`/slides/${bundle.deck.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C6EE6] px-4 py-2 text-xs font-bold text-white"
                >
                  <span>Edit, Present & Export PPTX</span>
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
            <div className="rounded-2xl bg-[#FFECE8]/55 border border-[#FAD1C8] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display text-lg font-bold text-[#B94C38]">
                  {bundle.demo.title}
                </div>
                <Link
                  href={`/demos/${bundle.demo.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F07F6B] px-4 py-2 text-xs font-bold text-white"
                >
                  <span>Open Script & Live Timer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {bundle.demo.content.phases.slice(0, 3).map((p, i) => (
                  <div key={p.id} className="rounded-xl bg-white p-3 text-xs">
                    <div className="font-extrabold text-[#B94C38]">
                      {i + 1}. {p.phaseName} ({p.minutes}m)
                    </div>
                    <p className="text-[#5C524A] line-clamp-2 mt-1">{p.teacherScript}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "videos" && (
            <div className="rounded-2xl bg-[#FDF0F6] border border-[#F5CBE0] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#9A2F61]">
                    Interactive UI Preview • {bundle.videoAudience} Style
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#2A2522] mt-1">
                    Demo Video + Optional Short Example Clips Ready to Preview
                  </h3>
                </div>
                <Link
                  href="/videos"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#C74A83] px-4 py-2 text-xs font-bold text-white"
                >
                  <span>Open Video Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <p className="text-xs font-medium text-[#6B3B52]">
                Designed so Education students don&apos;t need CapCut or Premiere — choose your overall topic demo video and pick which lesson examples get a short, engaging AI clip!
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-[#F3EBE0]" />}>
      <StudioInner />
    </Suspense>
  );
}
