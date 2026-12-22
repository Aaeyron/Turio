"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles, Loader2, Wand2 } from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { generateLessonPlanAI } from "@/lib/ai-client";
import {
  BLOOMS_VERBS,
  GRADE_LEVEL_SUGGESTIONS,
  INSTRUCTIONAL_APPROACHES,
  LESSON_TEMPLATES,
  SUBJECT_SUGGESTIONS,
} from "@/lib/templates";
import type { LanguageOption, LessonPlanDoc, TemplateId } from "@/lib/types";
import { cn, createId } from "@/lib/utils";

function NewPlanFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { saveDocument, settings, isEffectivelyOffline, folders } = useWorkspace();
  const { notify } = useToast();

  const initialTpl = (params.get("template") as TemplateId) || settings.preferredTemplate || "4as";
  const [templateId, setTemplateId] = useState<TemplateId>(
    LESSON_TEMPLATES.some((t) => t.id === initialTpl) ? initialTpl : "4as"
  );
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("Science");
  const [gradeLevel, setGradeLevel] = useState("Grade 7");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [instructionalApproach, setInstructionalApproach] = useState(
    INSTRUCTIONAL_APPROACHES[0]
  );
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [quarterOrTerm, setQuarterOrTerm] = useState("Quarter 1 / Week 2");
  const [learningCompetency, setLearningCompetency] = useState("");
  const [customObjectives, setCustomObjectives] = useState("");
  const [extraNotes, setExtraNotes] = useState("");
  const [folderId, setFolderId] = useState(folders[0]?.id || "folder_default");
  const [busy, setBusy] = useState(false);

  const appendVerb = (verb: string) => {
    const starter = `${verb.charAt(0).toUpperCase() + verb.slice(1)} the key concepts of ${topic || "this lesson"}...`;
    setCustomObjectives((prev) => (prev.trim() ? `${prev.trim()}\n${starter}` : starter));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      notify("Give Turio a lesson topic first! 🌱", "warning");
      return;
    }

    setBusy(true);
    try {
      const res = await generateLessonPlanAI(
        {
          kind: "lesson_plan",
          templateId,
          topic: topic.trim(),
          subject,
          gradeLevel,
          durationMinutes,
          instructionalApproach,
          language,
          quarterOrTerm,
          learningCompetency,
          customObjectives,
          extraNotes,
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );

      const now = new Date().toISOString();
      const doc: LessonPlanDoc = {
        id: createId("plan"),
        type: "lesson_plan",
        title: `${topic.trim()} (${templateId.toUpperCase()})`,
        description: `${subject} • ${gradeLevel} • ${durationMinutes} min • ${language}`,
        folderId,
        tags: [templateId.toUpperCase(), subject, gradeLevel],
        favorite: false,
        status: "draft",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: res.data,
      };

      await saveDocument(doc, true);
      notify(res.message || "Lesson plan ready to edit!", "sparkle");
      router.push(`/plans/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <Link
        href="/plans"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6D625A] hover:text-[#2F7D6D]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Lesson Plans</span>
      </Link>

      <div className="flex items-center gap-4 rounded-3xl border-2 border-[#EFE6DA] bg-turio-dots p-5 shadow-cozy">
        <TurioMascot mood={busy ? "thinking" : "cheering"} size={64} animate={busy} />
        <div>
          <div className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#2F7D6D]">
            <Sparkles className="w-3.5 h-3.5 text-[#F4B942]" />
            <span>AI Lesson Plan Builder</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#2A2522]">
            Tell Turio about your lesson!
          </h1>
          <p className="text-xs font-medium text-[#6D625A]">
            {isEffectivelyOffline
              ? "Offline mode active — using Turio's Smart Template Engine right on your device."
              : "Uses Google Gemini when configured, or Turio's Smart Template Engine automatically."}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleGenerate}
        className="rounded-3xl border border-[#EFE6DA] bg-white p-5 sm:p-6 shadow-cozy space-y-5"
      >
        {/* Template Selector */}
        <div className="space-y-2">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
            1. Choose Structure Template
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LESSON_TEMPLATES.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setTemplateId(t.id)}
                className={cn(
                  "rounded-2xl border-2 p-3 text-left transition cursor-pointer",
                  templateId === t.id
                    ? "border-[#2F7D6D] bg-[#E7F4F0]"
                    : "border-[#EFE6DA] bg-[#FFFBF5] hover:border-[#C7E5DC]"
                )}
              >
                <div className="font-display text-sm font-bold text-[#2A2522]">
                  {t.shortName}
                </div>
                <div className="text-[10px] font-bold text-[#6D625A]">
                  {t.category === "DepEd" ? "DepEd" : "CHED/Gen"}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Topic */}
        <div className="space-y-1.5">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
            2. Lesson Topic *
          </label>
          <input
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Parts of a Plant Cell, Adding Fractions, Elements of a Short Story"
            className="w-full rounded-2xl border-2 border-[#EFE6DA] bg-[#FFFBF5] px-4 py-3 text-sm font-bold focus:border-[#2F7D6D] focus:outline-none"
          />
        </div>

        {/* Subject / Grade / Duration / Language */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Subject Area
            </label>
            <input
              list="subject-list"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
            />
            <datalist id="subject-list">
              {SUBJECT_SUGGESTIONS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Grade / Year Level
            </label>
            <input
              list="grade-list"
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
            />
            <datalist id="grade-list">
              {GRADE_LEVEL_SUGGESTIONS.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Duration (Minutes)
            </label>
            <div className="flex items-center gap-2">
              {[30, 45, 60, 90].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setDurationMinutes(m)}
                  className={cn(
                    "flex-1 rounded-xl border py-2 text-xs font-extrabold transition cursor-pointer",
                    durationMinutes === m
                      ? "bg-[#2F7D6D] text-white border-[#2F7D6D]"
                      : "bg-[#FFFBF5] text-[#5C524A] border-[#EFE6DA]"
                  )}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Language
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["English", "Filipino", "Bilingual"] as LanguageOption[]).map((lang) => (
                <button
                  type="button"
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={cn(
                    "rounded-xl border py-2 text-xs font-extrabold transition cursor-pointer",
                    language === lang
                      ? "bg-[#FFF6DF] text-[#7D5708] border-[#F4B942]"
                      : "bg-[#FFFBF5] text-[#5C524A] border-[#EFE6DA]"
                  )}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Approach & Quarter & Folder */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Instructional Approach
            </label>
            <select
              value={instructionalApproach}
              onChange={(e) => setInstructionalApproach(e.target.value)}
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
            >
              {INSTRUCTIONAL_APPROACHES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Save to Folder
            </label>
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2.5 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
            >
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.emoji} {f.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
            Learning Competency (Optional)
          </label>
          <input
            value={learningCompetency}
            onChange={(e) => setLearningCompetency(e.target.value)}
            placeholder="Paste MELC / syllabus competency, or leave blank for Turio to draft one"
            className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
          />
        </div>

        {/* Bloom's Verb Helper */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Custom Objectives (Optional)
            </label>
            <span className="text-[11px] font-bold text-[#2F7D6D]">Tap a Bloom&apos;s verb to add!</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {BLOOMS_VERBS.flatMap((group) =>
              group.verbs.slice(0, 2).map((verb) => (
                <button
                  type="button"
                  key={verb}
                  onClick={() => appendVerb(verb)}
                  className="rounded-full bg-[#EFEFFD] border border-[#D6D2FA] px-2.5 py-1 text-[11px] font-bold text-[#5547B8] hover:bg-[#E2DFFD] cursor-pointer"
                >
                  + {verb}
                </button>
              ))
            )}
          </div>
          <textarea
            rows={3}
            value={customObjectives}
            onChange={(e) => setCustomObjectives(e.target.value)}
            placeholder="One objective per line (leave blank to auto-generate 3 Bloom's objectives)"
            className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Quarter / Term
            </label>
            <input
              value={quarterOrTerm}
              onChange={(e) => setQuarterOrTerm(e.target.value)}
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Extra Notes (Low-tech, class size...)
            </label>
            <input
              value={extraNotes}
              onChange={(e) => setExtraNotes(e.target.value)}
              placeholder="e.g., No projector, 40 students, fun game"
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2F7D6D] px-6 py-4 text-base font-bold text-white shadow-pill transition hover:bg-[#236154] disabled:opacity-65 cursor-pointer"
        >
          {busy ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Turio is crafting your lesson plan...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5 text-[#F4B942]" />
              <span>Generate Editable Lesson Plan</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default function NewPlanPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-[#F3EBE0]" />}>
      <NewPlanFormInner />
    </Suspense>
  );
}
