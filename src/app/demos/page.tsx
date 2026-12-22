"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Mic, Loader2, Sparkles, X, Clock } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { generateDemoScriptAI } from "@/lib/ai-client";
import { GRADE_LEVEL_SUGGESTIONS, SUBJECT_SUGGESTIONS } from "@/lib/templates";
import type {
  DemoScriptDoc,
  LanguageOption,
  LessonPlanDoc,
  PresentationDoc,
} from "@/lib/types";
import { cn, createId, formatRelativeDate } from "@/lib/utils";

function DemosPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { documents, saveDocument, isEffectivelyOffline, settings, folders } =
    useWorkspace();
  const { notify } = useToast();

  const demos = documents.filter((d): d is DemoScriptDoc => d.type === "demo_script");
  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");
  const decks = documents.filter((d): d is PresentationDoc => d.type === "presentation");

  const [showForm, setShowForm] = useState(params.get("new") === "1");
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("Science");
  const [gradeLevel, setGradeLevel] = useState("Grade 7");
  const [totalMinutes, setTotalMinutes] = useState(30);
  const [teachingStyle, setTeachingStyle] = useState("Warm, Interactive & Student-Centered");
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [linkedPlanId, setLinkedPlanId] = useState("");
  const [linkedPresentationId, setLinkedPresentationId] = useState("");
  const [busy, setBusy] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      notify("Enter your teaching demo topic first!", "warning");
      return;
    }
    setBusy(true);
    try {
      const plan = plans.find((p) => p.id === linkedPlanId);
      const deck = decks.find((d) => d.id === linkedPresentationId);
      const res = await generateDemoScriptAI(
        {
          kind: "demo_script",
          topic: topic.trim(),
          subject,
          gradeLevel,
          totalMinutes,
          teachingStyle,
          language,
          objectives: plan?.content.objectives,
          sectionTitles: plan?.content.sections.map((s) => s.title),
          slideTitles: deck?.content.slides.map((s) => s.title),
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );

      const now = new Date().toISOString();
      const doc: DemoScriptDoc = {
        id: createId("demo"),
        type: "demo_script",
        title: `${totalMinutes}-Min ${topic.trim()} Demo`,
        description: `${subject} • ${gradeLevel} • ${res.data.phases.length} timed script phases`,
        folderId: folders[0]?.id || "folder_default",
        tags: ["Demo Prep", subject, `${totalMinutes}m`],
        favorite: false,
        status: "draft",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: {
          ...res.data,
          linkedPlanId: linkedPlanId || undefined,
          linkedPresentationId: linkedPresentationId || undefined,
        },
      };
      await saveDocument(doc, true);
      notify(res.message || "Demo script ready to rehearse!", "sparkle");
      router.push(`/demos/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A2522]">
            Teaching Demo Studio
          </h1>
          <p className="text-sm font-medium text-[#6D625A]">
            Timed teacher scripts, student response cues, checklists & live teleprompter timer.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F07F6B] px-5 py-3 text-sm font-bold text-white shadow-pill transition hover:bg-[#DC6B57] cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.6]" />
          <span>New Demo Script</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleGenerate}
          className="animate-turio-pop rounded-3xl border-2 border-[#FAD1C8] bg-white p-5 sm:p-6 shadow-cozy space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#B94C38]">
              <Sparkles className="w-4 h-4 text-[#F4B942]" /> Build Your Demo Script
            </span>
            <button type="button" onClick={() => setShowForm(false)} className="p-1 text-[#8C7E73] cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
                Demo Topic *
              </label>
              <input
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Parts of Speech, Photosynthesis, Local History"
                className="w-full rounded-2xl border-2 border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-bold focus:border-[#F07F6B] focus:outline-none"
              />
            </div>

            <select
              value={linkedPlanId}
              onChange={(e) => {
                setLinkedPlanId(e.target.value);
                const p = plans.find((x) => x.id === e.target.value);
                if (p) {
                  setTopic(p.title.replace(/\s*\([^)]*\)\s*$/, ""));
                  setSubject(p.content.subject);
                  setGradeLevel(p.content.gradeLevel);
                }
              }}
              className="rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2.5 text-xs sm:text-sm font-semibold"
            >
              <option value="">Link Lesson Plan (optional)</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>📘 {p.title}</option>
              ))}
            </select>

            <select
              value={linkedPresentationId}
              onChange={(e) => setLinkedPresentationId(e.target.value)}
              className="rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2.5 text-xs sm:text-sm font-semibold"
            >
              <option value="">Link Slide Deck (optional)</option>
              {decks.map((d) => (
                <option key={d.id} value={d.id}>🎨 {d.title}</option>
              ))}
            </select>

            <input
              list="demo-subjects"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold"
            />
            <datalist id="demo-subjects">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>

            <input
              list="demo-grades"
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              placeholder="Grade level"
              className="rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold"
            />
            <datalist id="demo-grades">{GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}</datalist>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
                Target Time Limit
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[15, 30, 45, 60].map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setTotalMinutes(m)}
                    className={cn(
                      "rounded-xl border py-2 text-xs font-extrabold cursor-pointer",
                      totalMinutes === m
                        ? "bg-[#F07F6B] text-white border-[#F07F6B]"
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
                {(["English", "Filipino", "Bilingual"] as LanguageOption[]).map((l) => (
                  <button
                    type="button"
                    key={l}
                    onClick={() => setLanguage(l)}
                    className={cn(
                      "rounded-xl border py-2 text-xs font-extrabold cursor-pointer",
                      language === l
                        ? "bg-[#FFECE8] text-[#B94C38] border-[#F07F6B]"
                        : "bg-[#FFFBF5] text-[#5C524A] border-[#EFE6DA]"
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <input
            value={teachingStyle}
            onChange={(e) => setTeachingStyle(e.target.value)}
            placeholder="Teaching style (e.g., Warm & Story-Driven, Energetic & Gamified)"
            className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold"
          />

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F07F6B] px-5 py-3.5 text-sm font-bold text-white shadow-pill hover:bg-[#DC6B57] disabled:opacity-60 cursor-pointer"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
            <span>{busy ? "Crafting script..." : "Generate Teaching Demo Script"}</span>
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {demos.map((demo) => {
          const doneCount = demo.content.materialsChecklist.filter((m) => m.checked).length;
          return (
            <Link
              key={demo.id}
              href={`/demos/${demo.id}`}
              className="group rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy transition hover:border-[#F07F6B]"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFECE8] text-[#D15B47]">
                  <Mic className="w-5 h-5" />
                </span>
                <span className="rounded-full bg-[#FFF6DF] px-3 py-1 text-xs font-extrabold text-[#7D5708]">
                  {demo.content.totalMinutes} min • {demo.content.phases.length} cues
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#2A2522] group-hover:text-[#D15B47]">
                {demo.title}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#6D625A] line-clamp-2">
                {demo.content.openingAffirmation}
              </p>
              <div className="mt-3 pt-2.5 border-t border-[#F6EFE6] flex items-center justify-between text-[11px] font-bold text-[#8C7E73]">
                <span>Checklist: {doneCount}/{demo.content.materialsChecklist.length} packed</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {formatRelativeDate(demo.updatedAt)}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function DemosPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-[#F3EBE0]" />}>
      <DemosPageInner />
    </Suspense>
  );
}
