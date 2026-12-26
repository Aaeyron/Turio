"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Presentation, Mic, Plus, Trash2, Sparkles, Loader2, Star } from "lucide-react";
import { ExportMenu } from "@/components/ExportMenu";
import { Badge, Button, FieldLabel, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { generateDemoScriptAI, generatePresentationAI, refineSectionAI } from "@/lib/ai-client";
import { getTemplateSpec } from "@/lib/templates";
import type { DemoScriptDoc, LessonPlanDoc, PresentationDoc } from "@/lib/types";
import { cn, createId } from "@/lib/utils";

export default function PlanEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { ready, getDocumentById, saveDocument, isEffectivelyOffline, settings } = useWorkspace();
  const { notify } = useToast();

  const existing = getDocumentById(id);
  const [draft, setDraft] = useState<LessonPlanDoc | null>(null);
  const [dirty, setDirty] = useState(false);
  const [refiningId, setRefiningId] = useState<string | null>(null);
  const [converting, setConverting] = useState<"slides" | "demo" | null>(null);

  useEffect(() => {
    if (existing && existing.type === "lesson_plan" && !draft) setDraft(structuredClone(existing));
  }, [existing, draft]);

  if (!ready) return <div className="py-12 text-sm text-ink-muted">Loading...</div>;
  if (!draft) {
    return (
      <div className="py-16 text-center space-y-2">
        <h2 className="text-lg font-semibold text-ink">Lesson plan not found</h2>
        <Link href="/plans" className="text-sm font-medium text-primary hover:underline">Back to lesson plans</Link>
      </div>
    );
  }

  const c = draft.content;
  const tpl = getTemplateSpec(c.templateId);
  const patchDraft = (fn: (prev: LessonPlanDoc) => LessonPlanDoc) => {
    setDraft((prev) => (prev ? fn(prev) : prev));
    setDirty(true);
  };

  const handleSave = async () => { await saveDocument(draft); setDirty(false); };

  const handleRefine = async (secId: string) => {
    const sec = c.sections.find((s) => s.id === secId);
    if (!sec) return;
    setRefiningId(secId);
    try {
      const res = await refineSectionAI(
        { kind: "refine_section", topic: draft.title, subject: c.subject, gradeLevel: c.gradeLevel, sectionTitle: sec.title, currentItems: sec.items, instruction: "Make this more fun and interactive", language: c.language, apiKeyOverride: settings.aiApiKeyOverride || undefined },
        isEffectivelyOffline
      );
      patchDraft((prev) => ({
        ...prev,
        content: { ...prev.content, sections: prev.content.sections.map((s) => (s.id === secId ? { ...s, items: res.data } : s)) },
      }));
      notify(`Updated "${sec.title}".`);
    } finally {
      setRefiningId(null);
    }
  };

  const handleToSlides = async () => {
    setConverting("slides");
    try {
      const res = await generatePresentationAI(
        { kind: "presentation", topic: draft.title.replace(/\s*\([^)]*\)\s*$/, ""), subject: c.subject, gradeLevel: c.gradeLevel, slideCount: 7, themeId: "matcha", language: c.language, objectives: c.objectives, outlineHints: c.sections.map((s) => s.title).join(", "), sourcePlanTitle: draft.title, apiKeyOverride: settings.aiApiKeyOverride || undefined },
        isEffectivelyOffline
      );
      const now = new Date().toISOString();
      const deck: PresentationDoc = {
        id: createId("slides"), type: "presentation", title: `${draft.title.replace(/\s*\([^)]*\)\s*$/, "")} — slides`,
        description: `7 slides linked from ${draft.title}`, folderId: draft.folderId, tags: [c.subject, c.gradeLevel],
        favorite: false, status: "draft", source: res.source, createdAt: now, updatedAt: now, syncStatus: "pending", version: 1,
        content: { ...res.data, linkedPlanId: draft.id },
      };
      await saveDocument(deck, true);
      notify("Slide deck created.");
      router.push(`/slides/${deck.id}`);
    } finally {
      setConverting(null);
    }
  };

  const handleToDemo = async () => {
    setConverting("demo");
    try {
      const res = await generateDemoScriptAI(
        { kind: "demo_script", topic: draft.title.replace(/\s*\([^)]*\)\s*$/, ""), subject: c.subject, gradeLevel: c.gradeLevel, totalMinutes: Math.min(45, c.durationMinutes || 30), teachingStyle: c.instructionalApproach, language: c.language, objectives: c.objectives, sectionTitles: c.sections.map((s) => s.title), apiKeyOverride: settings.aiApiKeyOverride || undefined },
        isEffectivelyOffline
      );
      const now = new Date().toISOString();
      const demo: DemoScriptDoc = {
        id: createId("demo"), type: "demo_script", title: `${draft.title.replace(/\s*\([^)]*\)\s*$/, "")} — demo script`,
        description: `Timed script linked from ${draft.title}`, folderId: draft.folderId, tags: ["Demo", c.subject],
        favorite: false, status: "draft", source: res.source, createdAt: now, updatedAt: now, syncStatus: "pending", version: 1,
        content: { ...res.data, linkedPlanId: draft.id },
      };
      await saveDocument(demo, true);
      notify("Demo script created.");
      router.push(`/demos/${demo.id}`);
    } finally {
      setConverting(null);
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      {/* Clean Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Link href="/plans" className="text-ink-muted hover:text-ink" aria-label="Back to plans">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <Badge tone="primary">{tpl.shortName}</Badge>
          <span className="text-xs text-ink-muted">{dirty ? "Unsaved changes" : "Saved"}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => patchDraft((p) => ({ ...p, favorite: !p.favorite }))} className="h-9 w-9 flex items-center justify-center rounded-lg border border-border hover:bg-surface-muted cursor-pointer" aria-label="Toggle star">
            <Star className={cn("w-4 h-4", draft.favorite ? "fill-accent text-accent" : "text-ink-muted")} />
          </button>
          <Button variant="secondary" size="sm" onClick={handleToSlides} disabled={Boolean(converting)}>
            {converting === "slides" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Presentation className="w-3.5 h-3.5" />}
            <span>Slides</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={handleToDemo} disabled={Boolean(converting)}>
            {converting === "demo" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
            <span>Demo</span>
          </Button>
          <Button variant={dirty ? "danger" : "secondary"} size="sm" onClick={handleSave}>
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </Button>
          <ExportMenu doc={draft} />
        </div>
      </div>

      {/* Document Title & Metadata */}
      <div className="space-y-5">
        <input
          aria-label="Lesson plan title"
          value={draft.title}
          onChange={(e) => patchDraft((p) => ({ ...p, title: e.target.value }))}
          className="w-full text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink bg-transparent focus:outline-none"
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Subject", val: c.subject, key: "subject" as const },
            { label: "Grade level", val: c.gradeLevel, key: "gradeLevel" as const },
            { label: "Quarter / term", val: c.quarterOrTerm, key: "quarterOrTerm" as const },
            { label: "Approach", val: c.instructionalApproach, key: "instructionalApproach" as const },
          ].map((f) => (
            <div key={f.key}>
              <FieldLabel>{f.label}</FieldLabel>
              <input
                aria-label={f.label}
                value={f.val}
                onChange={(e) => patchDraft((p) => ({ ...p, content: { ...p.content, [f.key]: e.target.value } }))}
                className={fieldBaseClass}
              />
            </div>
          ))}
        </div>

        <div>
          <FieldLabel htmlFor="p-comp">Learning competency</FieldLabel>
          <textarea id="p-comp" rows={2} value={c.learningCompetency} onChange={(e) => patchDraft((p) => ({ ...p, content: { ...p.content, learningCompetency: e.target.value } }))} className={fieldBaseClass} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink">Objectives</span>
            <button
              type="button"
              onClick={() => patchDraft((p) => ({ ...p, content: { ...p.content, objectives: [...p.content.objectives, ""] } }))}
              className="text-xs font-medium text-primary hover:underline cursor-pointer"
            >
              + Add objective
            </button>
          </div>
          {c.objectives.map((obj, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-xs font-medium text-ink-muted w-4">{idx + 1}.</span>
              <input
                aria-label={`Objective ${idx + 1}`}
                value={obj}
                onChange={(e) => patchDraft((p) => { const next = [...p.content.objectives]; next[idx] = e.target.value; return { ...p, content: { ...p.content, objectives: next } }; })}
                className={fieldBaseClass}
              />
              <button type="button" onClick={() => patchDraft((p) => ({ ...p, content: { ...p.content, objectives: p.content.objectives.filter((_, i) => i !== idx) } }))} className="p-2 text-ink-muted hover:text-accent cursor-pointer" aria-label="Remove objective">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Sections separated by clean hairlines */}
      <div className="divide-y divide-border border-t border-border">
        {c.sections.map((sec, sIdx) => (
          <section key={sec.id} className="py-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                aria-label="Section title"
                value={sec.title}
                onChange={(e) => patchDraft((p) => { const next = [...p.content.sections]; next[sIdx] = { ...next[sIdx], title: e.target.value }; return { ...p, content: { ...p.content, sections: next } }; })}
                className="text-base font-semibold text-ink bg-transparent focus:outline-none flex-1 min-w-[200px]"
              />
              <div className="flex items-center gap-2">
                <input
                  aria-label={`${sec.title} minutes`}
                  type="number" min={1} max={180} value={sec.durationMinutes ?? 5}
                  onChange={(e) => patchDraft((p) => { const next = [...p.content.sections]; next[sIdx] = { ...next[sIdx], durationMinutes: Number(e.target.value) || 1 }; return { ...p, content: { ...p.content, sections: next } }; })}
                  className="w-16 h-8 rounded-md border border-border bg-surface text-xs text-center text-ink"
                />
                <span className="text-xs text-ink-muted">min</span>
                <Button variant="ghost" size="sm" disabled={refiningId === sec.id} onClick={() => handleRefine(sec.id)}>
                  {refiningId === sec.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-primary" />}
                  <span>Refine</span>
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              {sec.items.map((item, iIdx) => (
                <div key={iIdx} className="flex items-start gap-2">
                  <textarea
                    aria-label={`${sec.title} step ${iIdx + 1}`}
                    rows={2}
                    value={item}
                    onChange={(e) => patchDraft((p) => { const next = [...p.content.sections]; const items = [...next[sIdx].items]; items[iIdx] = e.target.value; next[sIdx] = { ...next[sIdx], items }; return { ...p, content: { ...p.content, sections: next } }; })}
                    className={fieldBaseClass}
                  />
                  <button type="button" onClick={() => patchDraft((p) => { const next = [...p.content.sections]; next[sIdx] = { ...next[sIdx], items: next[sIdx].items.filter((_, k) => k !== iIdx) }; return { ...p, content: { ...p.content, sections: next } }; })} className="p-2 text-ink-muted hover:text-accent cursor-pointer" aria-label="Remove step">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => patchDraft((p) => { const next = [...p.content.sections]; next[sIdx] = { ...next[sIdx], items: [...next[sIdx].items, ""] }; return { ...p, content: { ...p.content, sections: next } }; })}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add step
              </button>
            </div>
          </section>
        ))}
      </div>

      {c.weeklyDays && c.weeklyDays.length > 0 && (
        <section className="space-y-3 pt-4 border-t border-border overflow-x-auto">
          <h3 className="text-base font-semibold text-ink">Weekly DLL matrix</h3>
          <table className="w-full min-w-[600px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border text-ink-muted">
                <th className="py-2 pr-3 font-medium">Day</th>
                <th className="py-2 pr-3 font-medium">Focus</th>
                <th className="py-2 pr-3 font-medium">Activity</th>
                <th className="py-2 font-medium">Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {c.weeklyDays.map((row, idx) => (
                <tr key={row.day}>
                  <td className="py-2 pr-3 font-medium text-ink">{row.day}</td>
                  {(["focus", "activity", "assessment"] as const).map((col) => (
                    <td key={col} className="py-1.5 pr-2">
                      <input
                        aria-label={`${row.day} ${col}`}
                        value={row[col]}
                        onChange={(e) => patchDraft((p) => { const w = [...(p.content.weeklyDays ?? [])]; w[idx] = { ...w[idx], [col]: e.target.value }; return { ...p, content: { ...p.content, weeklyDays: w } }; })}
                        className="w-full rounded-md border border-transparent hover:border-border focus:border-primary bg-surface-muted/50 px-2 py-1.5 text-ink focus:outline-none"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-6 border-t border-border">
        {[
          { label: "Assessment notes", key: "assessmentNotes" as const },
          { label: "Assignment", key: "assignment" as const },
          { label: "Reflection", key: "reflectionPrompt" as const },
        ].map((box) => (
          <div key={box.key}>
            <FieldLabel htmlFor={`box-${box.key}`}>{box.label}</FieldLabel>
            <textarea id={`box-${box.key}`} rows={3} value={c[box.key]} onChange={(e) => patchDraft((p) => ({ ...p, content: { ...p.content, [box.key]: e.target.value } }))} className={fieldBaseClass} />
          </div>
        ))}
      </div>
    </div>
  );
}
