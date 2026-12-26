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
import { Badge, Button, Card, fieldBaseClass } from "@/components/ui";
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
    if (existing && existing.type === "lesson_plan" && !draft) {
      setDraft(structuredClone(existing));
    }
  }, [existing, draft]);

  if (!ready) return <div className="h-96 animate-pulse rounded-3xl bg-surface-container-low" />;

  if (!draft) {
    return (
      <Card className="p-10 text-center space-y-3">
        <TurioMascot mood="thinking" size={72} className="mx-auto" />
        <h2 className="font-display text-xl font-bold text-on-surface">Lesson plan not found</h2>
        <Link href="/plans" className="text-sm font-bold text-primary underline">Return to lesson plans</Link>
      </Card>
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
          sections: prev.content.sections.map((s) => (s.id === secId ? { ...s, items: res.data } : s)),
        },
      }));
      notify(`Updated "${sec.title}". Save when you're happy with it.`, "sparkle");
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
        title: `${draft.title.replace(/\s*\([^)]*\)\s*$/, "")} — slides`,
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
      notify("Slide deck created from your lesson plan.", "sparkle");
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
        title: `${draft.title.replace(/\s*\([^)]*\)\s*$/, "")} — demo script`,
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
      notify("Demo script built from your lesson plan.", "sparkle");
      router.push(`/demos/${demo.id}`);
    } finally {
      setConverting(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/plans"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low"
            aria-label="Back to lesson plans"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Badge tone="primary">{tpl.name}</Badge>
            <Badge tone="secondary">
              {draft.source === "gemini" ? "Gemini AI" : "Offline template"}
            </Badge>
            {dirty ? (
              <span className="text-xs font-bold text-secondary">Unsaved changes</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
                <CheckCircle2 className="w-3.5 h-3.5" /> Saved
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => patchDraft((p) => ({ ...p, favorite: !p.favorite }))}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest cursor-pointer"
            aria-label={draft.favorite ? "Unstar lesson plan" : "Star lesson plan"}
          >
            <Star className={cn("w-4 h-4", draft.favorite ? "fill-secondary text-secondary" : "text-on-surface-variant")} />
          </button>
          <Button variant="outline" size="sm" onClick={handleTurnIntoSlides} disabled={Boolean(converting)}>
            {converting === "slides" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Presentation className="w-3.5 h-3.5 text-tertiary" />}
            <span>To slides</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleBuildDemoScript} disabled={Boolean(converting)}>
            {converting === "demo" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5 text-coral" />}
            <span>To demo</span>
          </Button>
          <Button variant={dirty ? "tonal" : "outline"} size="sm" onClick={handleSave}>
            <Save className="w-4 h-4" />
            <span>Save</span>
          </Button>
          <ExportMenu doc={draft} />
        </div>
      </div>

      <Card className="p-5 sm:p-6 space-y-5">
        <label htmlFor="edit-plan-title" className="sr-only">Lesson plan title</label>
        <input
          id="edit-plan-title"
          value={draft.title}
          onChange={(e) => patchDraft((p) => ({ ...p, title: e.target.value }))}
          className="w-full font-display text-2xl sm:text-3xl font-bold text-on-surface bg-transparent border-b border-transparent focus:border-primary focus:outline-none pb-1"
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Subject", val: c.subject, key: "subject" as const },
            { label: "Grade level", val: c.gradeLevel, key: "gradeLevel" as const },
            { label: "Quarter / term", val: c.quarterOrTerm, key: "quarterOrTerm" as const },
            { label: "Approach", val: c.instructionalApproach, key: "instructionalApproach" as const },
          ].map((field) => (
            <div key={field.key} className="rounded-2xl bg-surface-container-low border border-outline-variant/60 p-3">
              <div className="text-[11px] font-bold text-on-surface-variant">{field.label}</div>
              <input
                aria-label={field.label}
                value={field.val}
                onChange={(e) =>
                  patchDraft((p) => ({ ...p, content: { ...p.content, [field.key]: e.target.value } }))
                }
                className="w-full bg-transparent text-xs sm:text-sm font-bold text-on-surface focus:outline-none mt-0.5"
              />
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-competency" className="text-xs font-bold text-primary">
            Learning competency
          </label>
          <textarea
            id="edit-competency"
            rows={2}
            value={c.learningCompetency}
            onChange={(e) => patchDraft((p) => ({ ...p, content: { ...p.content, learningCompetency: e.target.value } }))}
            className={fieldBaseClass}
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-primary">Learning objectives</span>
            <Button
              variant="tonal"
              size="sm"
              onClick={() =>
                patchDraft((p) => ({
                  ...p,
                  content: { ...p.content, objectives: [...p.content.objectives, "Add a measurable objective..."] },
                }))
              }
            >
              <Plus className="w-3.5 h-3.5" /> Add objective
            </Button>
          </div>
          {c.objectives.map((obj, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container text-xs font-bold">
                {idx + 1}
              </span>
              <input
                aria-label={`Objective ${idx + 1}`}
                value={obj}
                onChange={(e) =>
                  patchDraft((p) => {
                    const next = [...p.content.objectives];
                    next[idx] = e.target.value;
                    return { ...p, content: { ...p.content, objectives: next } };
                  })
                }
                className={fieldBaseClass}
              />
              <button
                type="button"
                onClick={() =>
                  patchDraft((p) => ({
                    ...p,
                    content: { ...p.content, objectives: p.content.objectives.filter((_, i) => i !== idx) },
                  }))
                }
                className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-danger-container hover:text-on-danger-container cursor-pointer"
                aria-label={`Delete objective ${idx + 1}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <div className="space-y-4">
        {c.sections.map((sec, sIdx) => (
          <Card key={sec.id} className="p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex-1 min-w-0">
                <input
                  aria-label="Section title"
                  value={sec.title}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.sections];
                      next[sIdx] = { ...next[sIdx], title: e.target.value };
                      return { ...p, content: { ...p.content, sections: next } };
                    })
                  }
                  className="font-display text-lg font-bold text-primary bg-transparent focus:outline-none w-full"
                />
                {sec.subtitle && <p className="text-xs text-on-surface-variant">{sec.subtitle}</p>}
              </div>
              <div className="flex items-center gap-2">
                <input
                  aria-label={`${sec.title} minutes`}
                  type="number"
                  min={1}
                  max={180}
                  value={sec.durationMinutes ?? 5}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.sections];
                      next[sIdx] = { ...next[sIdx], durationMinutes: Number(e.target.value) || 1 };
                      return { ...p, content: { ...p.content, sections: next } };
                    })
                  }
                  className="w-16 min-h-9 rounded-full border border-outline-variant bg-secondary-container text-on-secondary-container px-2.5 py-1 text-xs font-bold text-center"
                />
                <span className="text-xs font-semibold text-on-surface-variant">min</span>
                <Button
                  variant="tonal"
                  size="sm"
                  disabled={refiningId === sec.id}
                  onClick={() => handleRefine(sec.id, "Make this more fun and interactive with a quick game")}
                >
                  {refiningId === sec.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Make fun</span>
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
                    onChange={(e) =>
                      patchDraft((p) => {
                        const next = [...p.content.sections];
                        const items = [...next[sIdx].items];
                        items[iIdx] = e.target.value;
                        next[sIdx] = { ...next[sIdx], items };
                        return { ...p, content: { ...p.content, sections: next } };
                      })
                    }
                    className={fieldBaseClass}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      patchDraft((p) => {
                        const next = [...p.content.sections];
                        next[sIdx] = { ...next[sIdx], items: next[sIdx].items.filter((_, k) => k !== iIdx) };
                        return { ...p, content: { ...p.content, sections: next } };
                      })
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-danger-container hover:text-on-danger-container cursor-pointer"
                    aria-label="Remove step"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  patchDraft((p) => {
                    const next = [...p.content.sections];
                    next[sIdx] = { ...next[sIdx], items: [...next[sIdx].items, "New teaching step..."] };
                    return { ...p, content: { ...p.content, sections: next } };
                  })
                }
                className="inline-flex min-h-9 items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add step
              </button>
            </div>
          </Card>
        ))}
      </div>

      {c.weeklyDays && c.weeklyDays.length > 0 && (
        <Card className="p-5 overflow-x-auto">
          <h3 className="font-display text-lg font-bold text-primary mb-3">
            Weekly DLL matrix
          </h3>
          <table className="w-full min-w-[600px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-primary-container text-on-primary-container">
                <th className="p-2.5 rounded-l-xl font-bold">Day</th>
                <th className="p-2.5 font-bold">Focus</th>
                <th className="p-2.5 font-bold">Activity</th>
                <th className="p-2.5 rounded-r-xl font-bold">Assessment</th>
              </tr>
            </thead>
            <tbody>
              {c.weeklyDays.map((row, idx) => (
                <tr key={row.day} className="border-b border-outline-variant/60">
                  <td className="p-2 font-bold text-on-surface">{row.day}</td>
                  {(["focus", "activity", "assessment"] as const).map((col) => (
                    <td key={col} className="p-1.5">
                      <input
                        aria-label={`${row.day} ${col}`}
                        value={row[col]}
                        onChange={(e) =>
                          patchDraft((p) => {
                            const w = [...(p.content.weeklyDays ?? [])];
                            w[idx] = { ...w[idx], [col]: e.target.value };
                            return { ...p, content: { ...p.content, weeklyDays: w } };
                          })
                        }
                        className="w-full rounded-xl bg-surface-container-low px-2.5 py-2 text-on-surface font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Assessment notes", key: "assessmentNotes" as const, tone: "primary" as const },
          { label: "Assignment / agreement", key: "assignment" as const, tone: "secondary" as const },
          { label: "Teacher reflection", key: "reflectionPrompt" as const, tone: "tertiary" as const },
        ].map((box) => (
          <Card key={box.key} tone={box.tone} className="p-4 space-y-2">
            <label htmlFor={`plan-box-${box.key}`} className="text-xs font-bold">
              {box.label}
            </label>
            <textarea
              id={`plan-box-${box.key}`}
              rows={4}
              value={c[box.key]}
              onChange={(e) => patchDraft((p) => ({ ...p, content: { ...p.content, [box.key]: e.target.value } }))}
              className={cn(fieldBaseClass, "bg-surface-container-lowest")}
            />
          </Card>
        ))}
      </div>
    </div>
  );
}
