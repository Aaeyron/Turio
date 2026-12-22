"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Presentation, Loader2, Sparkles, X, Clock } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { SlideCanvas } from "@/components/SlideCanvas";
import { generatePresentationAI } from "@/lib/ai-client";
import { SLIDE_THEMES, GRADE_LEVEL_SUGGESTIONS, SUBJECT_SUGGESTIONS } from "@/lib/templates";
import type {
  LanguageOption,
  LessonPlanDoc,
  PresentationDoc,
  SlideThemeId,
} from "@/lib/types";
import { cn, createId, formatRelativeDate } from "@/lib/utils";

function SlidesPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { documents, saveDocument, isEffectivelyOffline, settings, folders } =
    useWorkspace();
  const { notify } = useToast();

  const decks = documents.filter((d): d is PresentationDoc => d.type === "presentation");
  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");

  const [showForm, setShowForm] = useState(params.get("new") === "1");
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("Science");
  const [gradeLevel, setGradeLevel] = useState("Grade 7");
  const [slideCount, setSlideCount] = useState(7);
  const [themeId, setThemeId] = useState<SlideThemeId>("matcha");
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [linkedPlanId, setLinkedPlanId] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const handleLinkPlan = (pid: string) => {
    setLinkedPlanId(pid);
    const p = plans.find((x) => x.id === pid);
    if (p) {
      setTopic(p.title.replace(/\s*\([^)]*\)\s*$/, ""));
      setSubject(p.content.subject);
      setGradeLevel(p.content.gradeLevel);
      setLanguage(p.content.language);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      notify("Please enter a slide deck topic first!", "warning");
      return;
    }
    setBusy(true);
    try {
      const linked = plans.find((p) => p.id === linkedPlanId);
      const res = await generatePresentationAI(
        {
          kind: "presentation",
          topic: topic.trim(),
          subject,
          gradeLevel,
          slideCount,
          themeId,
          language,
          objectives: linked?.content.objectives,
          outlineHints: linked?.content.sections.map((s) => s.title).join(", "),
          sourcePlanTitle: linked?.title,
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );

      const now = new Date().toISOString();
      const doc: PresentationDoc = {
        id: createId("slides"),
        type: "presentation",
        title: `${topic.trim()} Deck`,
        description: `${res.data.slides.length}-slide ${themeId} presentation for ${gradeLevel} ${subject}`,
        folderId: folders[0]?.id || "folder_default",
        tags: [subject, gradeLevel, "PPTX Ready"],
        favorite: false,
        status: "draft",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: {
          ...res.data,
          themeId,
          linkedPlanId: linkedPlanId || undefined,
        },
      };
      await saveDocument(doc, true);
      notify(res.message || "Presentation generated!", "sparkle");
      router.push(`/slides/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A2522]">
            Slide Deck Studio
          </h1>
          <p className="text-sm font-medium text-[#6D625A]">
            Transform topics or lesson plans into cute, editable PPTX presentations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7C6EE6] px-5 py-3 text-sm font-bold text-white shadow-pill transition hover:bg-[#6658D4] cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.6]" />
          <span>New Presentation</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleGenerate}
          className="animate-turio-pop rounded-3xl border-2 border-[#D6D2FA] bg-white p-5 sm:p-6 shadow-cozy space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#5547B8]">
              <Sparkles className="w-4 h-4 text-[#F4B942]" />
              <span>AI Presentation Generator</span>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1 text-[#8C7E73] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {plans.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
                Optional: Link an existing Lesson Plan
              </label>
              <select
                value={linkedPlanId}
                onChange={(e) => handleLinkPlan(e.target.value)}
                className="w-full rounded-2xl border border-[#D6D2FA] bg-[#EFEFFD]/50 px-4 py-2.5 text-sm font-semibold focus:outline-none"
              >
                <option value="">Start fresh from a topic...</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    📘 {p.title} ({p.content.gradeLevel})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
                Presentation Topic *
              </label>
              <input
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., The Water Cycle, Filipino Folk Tales, Fractions"
                className="w-full rounded-2xl border-2 border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-bold focus:border-[#7C6EE6] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
                Subject
              </label>
              <input
                list="slide-subjects"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold"
              />
              <datalist id="slide-subjects">
                {SUBJECT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
                Grade Level
              </label>
              <input
                list="slide-grades"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold"
              />
              <datalist id="slide-grades">
                {GRADE_LEVEL_SUGGESTIONS.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
                Slide Count ({slideCount})
              </label>
              <input
                type="range"
                min={5}
                max={12}
                value={slideCount}
                onChange={(e) => setSlideCount(Number(e.target.value))}
                className="w-full accent-[#7C6EE6]"
              />
              <div className="flex justify-between text-[10px] font-bold text-[#9A8C81]">
                <span>5 quick slides</span>
                <span>12 full deck</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
                Language
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["English", "Filipino", "Bilingual"] as LanguageOption[]).map((l) => (
                  <button
                    type="button"
                    key={l}
                    onClick={() => setLanguage(l)}
                    className={cn(
                      "rounded-xl border py-2 text-xs font-extrabold cursor-pointer",
                      language === l
                        ? "bg-[#EFEFFD] text-[#5547B8] border-[#7C6EE6]"
                        : "bg-[#FFFBF5] text-[#5C524A] border-[#EFE6DA]"
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cute Theme Picker */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Pick a Classroom Theme
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {SLIDE_THEMES.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setThemeId(t.id)}
                  className={cn(
                    "rounded-2xl border-2 p-2.5 text-left transition cursor-pointer",
                    themeId === t.id ? "border-[#7C6EE6] shadow-xs" : "border-[#EFE6DA]"
                  )}
                  style={{ backgroundColor: t.bg }}
                >
                  <div className="flex items-center gap-1 mb-1.5">
                    <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: t.primary }} />
                    <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: t.accent }} />
                  </div>
                  <div className="text-xs font-extrabold leading-tight" style={{ color: t.text }}>
                    {t.name}
                  </div>
                  <div className="text-[10px] font-semibold" style={{ color: t.muted }}>
                    {t.tagline}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#7C6EE6] px-5 py-3.5 text-sm font-bold text-white shadow-pill transition hover:bg-[#6658D4] disabled:opacity-60 cursor-pointer"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Presentation className="w-4 h-4" />}
            <span>{busy ? "Designing slides..." : "Generate Editable Slide Deck"}</span>
          </button>
        </form>
      )}

      {/* Decks Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {decks.map((deck) => (
          <Link
            key={deck.id}
            href={`/slides/${deck.id}`}
            className="group rounded-3xl border border-[#EFE6DA] bg-white p-3.5 shadow-cozy transition hover:border-[#7C6EE6] hover:-translate-y-0.5 space-y-3"
          >
            {deck.content.slides[0] && (
              <SlideCanvas
                slide={deck.content.slides[0]}
                themeId={deck.content.themeId}
                index={0}
                total={deck.content.slides.length}
                subject={deck.content.subject}
                gradeLevel={deck.content.gradeLevel}
                deckTitle={deck.title}
                compact
              />
            )}
            <div className="px-1">
              <h3 className="font-display text-base font-bold text-[#2A2522] group-hover:text-[#6355C7] line-clamp-1">
                {deck.title}
              </h3>
              <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-[#8C7E73]">
                <span>{deck.content.slides.length} slides • {deck.content.gradeLevel}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {formatRelativeDate(deck.updatedAt)}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function SlidesPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-[#F3EBE0]" />}>
      <SlidesPageInner />
    </Suspense>
  );
}
