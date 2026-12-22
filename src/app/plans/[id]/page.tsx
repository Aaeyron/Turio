"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Presentation,
  Mic,
  Plus,
  Trash2,
  Sparkles,
  Loader2,
  Star,
  CheckCircle2,
} from "lucide-react";
import { ExportMenu } from "@/components/ExportMenu";
import { TurioMascot } from "@/components/TurioMascot";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import {
  generateDemoScriptAI,
  generatePresentationAI,
  refineSectionAI,
} from "@/lib/ai-client";
import { getTemplateSpec } from "@/lib/templates";
import type {
  DemoScriptDoc,
  LessonPlanDoc,
  PresentationDoc,
} from "@/lib/types";
import { cn, createId } from "@/lib/utils";

export default function PlanEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { ready, getDocumentById, saveDocument, isEffectivelyOffline, settings } =
    useWorkspace();
  const { notify } = useToast();

  const existing = getDocumentById(id);
  const [draft, setDraft] = useState<LessonPlanDoc | null>(null);
  const [dirty, setDirty] = useState(false);
  const [refiningId, setRefiningId] = useState<string | null>(null);
  const [converting, setConverting] = useState<"slides" | "demo" | null>(null);

  useEffect(() => {
    if (existing && existing.type === "lesson_plan" && !draft) {
      setDraft(structuredClone(existing));
    }
  }, [existing, draft]);

  if (!ready) {
    return <div className="h-96 animate-pulse rounded-3xl bg-[#F3EBE0]" />;
  }

  if (!draft) {
    return (
      <div className="rounded-3xl border border-[#EFE6DA] bg-white p-10 text-center space-y-3">
        <TurioMascot mood="thinking" size={76} className="mx-auto" />
        <h2 className="font-display text-xl font-bold">Lesson plan not found</h2>
        <Link href="/plans" className="inline-block text-sm font-bold text-[#2F7D6D] underline">
          Return to Lesson Plans
        </Link>
      </div>
    );
  }

  const c = draft.content;
  const tpl = getTemplateSpec(c.templateId);

  const patchDraft = (fn: (prev: LessonPlanDoc) => LessonPlanDoc) => {
    setDraft((prev) => (prev ? fn(prev) : prev));
    setDirty(true);
  };

  const handleSave = async () => {
    await saveDocument(draft);
    setDirty(false);
  };

  const handleRefine = async (secId: string, instruction: string) => {
    const sec = c.sections.find((s) => s.id === secId);
    if (!sec) return;
    setRefiningId(secId);
    try {
      const res = await refineSectionAI(
        {
          kind: "refine_section",
          topic: draft.title,
          subject: c.subject,
          gradeLevel: c.gradeLevel,
          sectionTitle: sec.title,
          currentItems: sec.items,
          instruction,
          language: c.language,
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );
      patchDraft((prev) => ({
        ...prev,
        content: {
          ...prev.content,
          sections: prev.content.sections.map((s) =>
            s.id === secId ? { ...s, items: res.data } : s
          ),
        },
      }));
      notify(`Updated "${sec.title}"! Don't forget to save ✨`, "sparkle");
    } finally {
      setRefiningId(null);
    }
  };

  const handleTurnIntoSlides = async () => {
    setConverting("slides");
    try {
      const res = await generatePresentationAI(
        {
          kind: "presentation",
          topic: draft.title.replace(/\s*\([^)]*\)\s*$/, ""),
          subject: c.subject,
          gradeLevel: c.gradeLevel,
          slideCount: 7,
          themeId: "matcha",
          language: c.language,
          objectives: c.objectives,
          outlineHints: c.sections.map((s) => s.title).join(", "),
          sourcePlanTitle: draft.title,
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );
      const now = new Date().toISOString();
      const deck: PresentationDoc = {
        id: createId("slides"),
        type: "presentation",
        title: `${draft.title.replace(/\s*\([^)]*\)\s*$/, "")} — Slides`,
        description: `7-slide deck linked from ${draft.title}`,
        folderId: draft.folderId,
        tags: [c.subject, c.gradeLevel, "From Plan"],
        favorite: false,
        status: "draft",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: { ...res.data, linkedPlanId: draft.id },
      };
      await saveDocument(deck, true);
      notify("Slide deck created from your lesson plan! 🎉", "sparkle");
      router.push(`/slides/${deck.id}`);
    } finally {
      setConverting(null);
    }
  };

  const handleBuildDemoScript = async () => {
    setConverting("demo");
    try {
      const res = await generateDemoScriptAI(
        {
          kind: "demo_script",
          topic: draft.title.replace(/\s*\([^)]*\)\s*$/, ""),
          subject: c.subject,
          gradeLevel: c.gradeLevel,
          totalMinutes: Math.min(45, c.durationMinutes || 30),
          teachingStyle: c.instructionalApproach,
          language: c.language,
          objectives: c.objectives,
          sectionTitles: c.sections.map((s) => s.title),
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );
      const now = new Date().toISOString();
      const demo: DemoScriptDoc = {
        id: createId("demo"),
        type: "demo_script",
        title: `${draft.title.replace(/\s*\([^)]*\)\s*$/, "")} — Demo Script`,
        description: `Timed teaching demo script linked from ${draft.title}`,
        folderId: draft.folderId,
        tags: ["Demo Prep", c.subject, c.gradeLevel],
        favorite: false,
        status: "draft",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: { ...res.data, linkedPlanId: draft.id },
      };
      await saveDocument(demo, true);
      notify("Demo script built from your lesson plan! 🎤", "sparkle");
      router.push(`/demos/${demo.id}`);
    } finally {
      setConverting(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/plans"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#EFE6DA] bg-white text-[#5C524A] hover:border-[#2F7D6D]"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#E7F4F0] px-2.5 py-0.5 text-[10px] font-extrabold text-[#246658]">
                {tpl.name}
              </span>
              <span className="rounded-full bg-[#FFF6DF] px-2.5 py-0.5 text-[10px] font-extrabold text-[#7D5708]">
                {draft.source === "gemini" ? "Gemini AI" : "Smart Offline Template"}
              </span>
              {dirty ? (
                <span className="text-[11px] font-bold text-[#C96A2E]">Unsaved changes</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2F7D6D]">
                  <CheckCircle2 className="w-3 h-3" /> Saved
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => patchDraft((p) => ({ ...p, favorite: !p.favorite }))}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#EFE6DA] bg-white cursor-pointer"
            title="Favorite"
          >
            <Star
              className={cn(
                "w-4 h-4",
                draft.favorite ? "fill-[#F4B942] text-[#F4B942]" : "text-[#9A8C81]"
              )}
            />
          </button>
          <button
            type="button"
            onClick={handleTurnIntoSlides}
            disabled={Boolean(converting)}
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#D6D2FA] bg-[#EFEFFD] px-3.5 py-2 text-xs font-extrabold text-[#5547B8] hover:brightness-97 cursor-pointer"
          >
            {converting === "slides" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Presentation className="w-3.5 h-3.5" />}
            <span>To Slides</span>
          </button>
          <button
            type="button"
            onClick={handleBuildDemoScript}
            disabled={Boolean(converting)}
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#FAD1C8] bg-[#FFECE8] px-3.5 py-2 text-xs font-extrabold text-[#B94C38] hover:brightness-97 cursor-pointer"
          >
            {converting === "demo" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
            <span>To Demo Script</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold transition shadow-pill cursor-pointer",
              dirty
                ? "bg-[#F4B942] text-[#2A2522] hover:bg-[#E8AC33]"
                : "bg-white border border-[#EFE6DA] text-[#2A2522] hover:bg-[#F7F0E6]"
            )}
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
          <ExportMenu doc={draft} />
        </div>
      </div>

      {/* Document Header Editor */}
      <div className="rounded-3xl border-2 border-[#EFE6DA] bg-white p-5 sm:p-6 shadow-cozy space-y-4">
        <input
          value={draft.title}
          onChange={(e) => patchDraft((p) => ({ ...p, title: e.target.value }))}
          className="w-full font-display text-2xl sm:text-3xl font-bold text-[#2A2522] bg-transparent border-b-2 border-transparent focus:border-[#2F7D6D] focus:outline-none pb-1"
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Subject", val: c.subject, key: "subject" as const },
            { label: "Grade Level", val: c.gradeLevel, key: "gradeLevel" as const },
            { label: "Quarter / Term", val: c.quarterOrTerm, key: "quarterOrTerm" as const },
            { label: "Approach", val: c.instructionalApproach, key: "instructionalApproach" as const },
          ].map((field) => (
            <div key={field.key} className="rounded-2xl bg-[#FFFBF5] border border-[#EFE6DA] p-3">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C7E73]">
                {field.label}
              </div>
              <input
                value={field.val}
                onChange={(e) =>
                  patchDraft((p) => ({
                    ...p,
                    content: { ...p.content, [field.key]: e.target.value },
                  }))
                }
                className="w-full bg-transparent text-xs sm:text-sm font-bold text-[#2A2522] focus:outline-none mt-0.5"
              />
            </div>
          ))}
        </div>

        {/* Competency & Objectives */}
        <div className="space-y-1.5">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[#2F7D6D]">
            Learning Competency
          </label>
          <textarea
            rows={2}
            value={c.learningCompetency}
            onChange={(e) =>
              patchDraft((p) => ({
                ...p,
                content: { ...p.content, learningCompetency: e.target.value },
              }))
            }
            className="w-full rounded-2xl border border-[#EFE6DA] bg-[#E7F4F0]/45 px-4 py-2.5 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#2F7D6D]">
              Learning Objectives
            </label>
            <button
              type="button"
              onClick={() =>
                patchDraft((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    objectives: [...p.content.objectives, "Add a measurable objective..."],
                  },
                }))
              }
              className="inline-flex items-center gap-1 rounded-full bg-[#E7F4F0] px-2.5 py-1 text-[11px] font-extrabold text-[#246658] cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Objective
            </button>
          </div>
          {c.objectives.map((obj, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="mt-2.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2F7D6D] text-[10px] font-bold text-white">
                {idx + 1}
              </span>
              <input
                value={obj}
                onChange={(e) =>
                  patchDraft((p) => {
                    const next = [...p.content.objectives];
                    next[idx] = e.target.value;
                    return { ...p, content: { ...p.content, objectives: next } };
                  })
                }
                className="flex-1 rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  patchDraft((p) => ({
                    ...p,
                    content: {
                      ...p.content,
                      objectives: p.content.objectives.filter((_, i) => i !== idx),
                    },
                  }))
                }
                className="p-2 text-[#9A8C81] hover:text-[#B94C38] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {c.sections.map((sec, sIdx) => (
          <div
            key={sec.id}
            className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex-1 min-w-0">
                <input
                  value={sec.title}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.sections];
                      next[sIdx] = { ...next[sIdx], title: e.target.value };
                      return { ...p, content: { ...p.content, sections: next } };
                    })
                  }
                  className="font-display text-lg font-bold text-[#2F7D6D] bg-transparent focus:outline-none w-full"
                />
                {sec.subtitle && (
                  <p className="text-xs font-medium text-[#8C7E73]">{sec.subtitle}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={sec.durationMinutes ?? 5}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.sections];
                      next[sIdx] = {
                        ...next[sIdx],
                        durationMinutes: Number(e.target.value) || 1,
                      };
                      return { ...p, content: { ...p.content, sections: next } };
                    })
                  }
                  className="w-16 rounded-xl border border-[#EFE6DA] bg-[#FFF6DF] px-2.5 py-1 text-xs font-extrabold text-[#7D5708] text-center"
                />
                <span className="text-[11px] font-bold text-[#8C7E73] mr-1">min</span>
                <button
                  type="button"
                  disabled={refiningId === sec.id}
                  onClick={() => handleRefine(sec.id, "Make this more fun and interactive with a quick game")}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#EFEFFD] px-2.5 py-1.5 text-[11px] font-extrabold text-[#5547B8] hover:brightness-96 cursor-pointer"
                >
                  {refiningId === sec.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>Make Fun</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {sec.items.map((item, iIdx) => (
                <div key={iIdx} className="flex items-start gap-2">
                  <span className="mt-2.5 h-2 w-2 rounded-full bg-[#F4B942] shrink-0" />
                  <textarea
                    rows={2}
                    value={item}
                    onChange={(e) =>
                      patchDraft((p) => {
                        const next = [...p.content.sections];
                        const items = [...next[sIdx].items];
                        items[iIdx] = e.target.value;
                        next[sIdx] = { ...next[sIdx], items };
                        return { ...p, content: { ...p.content, sections: next } };
                      })
                    }
                    className="flex-1 rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2 text-sm font-medium focus:border-[#2F7D6D] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      patchDraft((p) => {
                        const next = [...p.content.sections];
                        next[sIdx] = {
                          ...next[sIdx],
                          items: next[sIdx].items.filter((_, k) => k !== iIdx),
                        };
                        return { ...p, content: { ...p.content, sections: next } };
                      })
                    }
                    className="p-2 text-[#B5A99E] hover:text-[#B94C38] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  patchDraft((p) => {
                    const next = [...p.content.sections];
                    next[sIdx] = {
                      ...next[sIdx],
                      items: [...next[sIdx].items, "New teaching step..."],
                    };
                    return { ...p, content: { ...p.content, sections: next } };
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#2F7D6D] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add step
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Optional DLL Matrix */}
      {c.weeklyDays && c.weeklyDays.length > 0 && (
        <div className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy overflow-x-auto">
          <h3 className="font-display text-lg font-bold text-[#2F7D6D] mb-3">
            Weekly Daily Lesson Log (DLL) Matrix
          </h3>
          <table className="w-full min-w-[600px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#E7F4F0] text-[#1F5E50]">
                <th className="p-2.5 rounded-l-xl font-extrabold">Day</th>
                <th className="p-2.5 font-extrabold">Focus</th>
                <th className="p-2.5 font-extrabold">Activity</th>
                <th className="p-2.5 rounded-r-xl font-extrabold">Assessment</th>
              </tr>
            </thead>
            <tbody>
              {c.weeklyDays.map((row, idx) => (
                <tr key={row.day} className="border-b border-[#F2EADE]">
                  <td className="p-2 font-extrabold text-[#2A2522]">{row.day}</td>
                  {(["focus", "activity", "assessment"] as const).map((col) => (
                    <td key={col} className="p-1.5">
                      <input
                        value={row[col]}
                        onChange={(e) =>
                          patchDraft((p) => {
                            const w = [...(p.content.weeklyDays ?? [])];
                            w[idx] = { ...w[idx], [col]: e.target.value };
                            return { ...p, content: { ...p.content, weeklyDays: w } };
                          })
                        }
                        className="w-full rounded-lg border border-transparent hover:border-[#EFE6DA] focus:border-[#2F7D6D] bg-[#FFFBF5] px-2 py-1.5 font-medium focus:outline-none"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Assessment / Assignment / Reflection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Assessment Notes", key: "assessmentNotes" as const, bg: "bg-[#E7F4F0]/55" },
          { label: "Assignment / Agreement", key: "assignment" as const, bg: "bg-[#FFF6DF]" },
          { label: "Teacher Reflection", key: "reflectionPrompt" as const, bg: "bg-[#EFEFFD]/60" },
        ].map((box) => (
          <div key={box.key} className={cn("rounded-3xl border border-[#EFE6DA] p-4 space-y-2", box.bg)}>
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#5C524A]">
              {box.label}
            </label>
            <textarea
              rows={4}
              value={c[box.key]}
              onChange={(e) =>
                patchDraft((p) => ({
                  ...p,
                  content: { ...p.content, [box.key]: e.target.value },
                }))
              }
              className="w-full rounded-2xl border border-white/80 bg-white/90 p-3 text-xs sm:text-sm font-medium focus:border-[#2F7D6D] focus:outline-none"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
