"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Play, Plus, Trash2, ArrowUp, ArrowDown, Copy, X, ChevronLeft, ChevronRight, Mic, Loader2 } from "lucide-react";
import { ExportMenu } from "@/components/ExportMenu";
import { SlideCanvas } from "@/components/SlideCanvas";
import { Button, FieldLabel, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { generateDemoScriptAI } from "@/lib/ai-client";
import { SLIDE_THEMES } from "@/lib/templates";
import type { DemoScriptDoc, PresentationDoc, SlideItem, SlideLayout } from "@/lib/types";
import { cn, createId } from "@/lib/utils";

const LAYOUTS: { id: SlideLayout; label: string }[] = [
  { id: "title", label: "Title" },
  { id: "objectives", label: "Objectives" },
  { id: "bullets", label: "Bullets" },
  { id: "two_column", label: "Two column" },
  { id: "activity", label: "Activity" },
  { id: "quiz", label: "Quiz" },
  { id: "summary", label: "Summary" },
];

export default function SlideEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { ready, getDocumentById, saveDocument, isEffectivelyOffline, settings } = useWorkspace();
  const { notify } = useToast();

  const existing = getDocumentById(id);
  const [draft, setDraft] = useState<PresentationDoc | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [makingDemo, setMakingDemo] = useState(false);

  useEffect(() => {
    if (existing && existing.type === "presentation" && !draft) setDraft(structuredClone(existing));
  }, [existing, draft]);

  if (!ready) return <div className="py-12 text-sm text-ink-muted">Loading...</div>;
  if (!draft) {
    return (
      <div className="py-16 text-center space-y-2">
        <h2 className="text-lg font-semibold text-ink">Presentation not found</h2>
        <Link href="/slides" className="text-sm font-medium text-primary hover:underline">Back to slide decks</Link>
      </div>
    );
  }

  const slides = draft.content.slides;
  const safeIdx = Math.min(activeIdx, Math.max(0, slides.length - 1));
  const current = slides[safeIdx];

  const patchDraft = (fn: (prev: PresentationDoc) => PresentationDoc) => { setDraft((p) => (p ? fn(p) : p)); setDirty(true); };
  const patchSlide = (patch: Partial<SlideItem>) => {
    patchDraft((prev) => {
      const next = [...prev.content.slides];
      next[safeIdx] = { ...next[safeIdx], ...patch };
      return { ...prev, content: { ...prev.content, slides: next } };
    });
  };

  const addSlide = () => {
    const newSlide: SlideItem = { id: createId("sl"), layout: "bullets", title: "New slide", subtitle: "", bullets: ["Key point 1", "Key point 2"], speakerNotes: "", durationSeconds: 120 };
    patchDraft((prev) => ({ ...prev, content: { ...prev.content, slides: [...prev.content.slides.slice(0, safeIdx + 1), newSlide, ...prev.content.slides.slice(safeIdx + 1)] } }));
    setActiveIdx(safeIdx + 1);
  };

  const duplicateSlide = () => {
    const copy: SlideItem = { ...structuredClone(current), id: createId("sl") };
    patchDraft((prev) => ({ ...prev, content: { ...prev.content, slides: [...prev.content.slides.slice(0, safeIdx + 1), copy, ...prev.content.slides.slice(safeIdx + 1)] } }));
    setActiveIdx(safeIdx + 1);
  };

  const moveSlide = (dir: -1 | 1) => {
    const target = safeIdx + dir;
    if (target < 0 || target >= slides.length) return;
    patchDraft((prev) => {
      const next = [...prev.content.slides];
      const [moved] = next.splice(safeIdx, 1);
      next.splice(target, 0, moved);
      return { ...prev, content: { ...prev.content, slides: next } };
    });
    setActiveIdx(target);
  };

  const deleteSlide = () => {
    if (slides.length <= 1) { notify("Keep at least 1 slide.", "warning"); return; }
    patchDraft((prev) => ({ ...prev, content: { ...prev.content, slides: prev.content.slides.filter((_, i) => i !== safeIdx) } }));
    setActiveIdx(Math.max(0, safeIdx - 1));
  };

  const handleMakeDemo = async () => {
    setMakingDemo(true);
    try {
      const res = await generateDemoScriptAI(
        { kind: "demo_script", topic: draft.title.replace(/deck|—\s*slides/gi, "").trim(), subject: draft.content.subject, gradeLevel: draft.content.gradeLevel, totalMinutes: 30, teachingStyle: "Interactive & Slide-Guided", language: draft.content.language, slideTitles: slides.map((s) => s.title), apiKeyOverride: settings.aiApiKeyOverride || undefined },
        isEffectivelyOffline
      );
      const now = new Date().toISOString();
      const demo: DemoScriptDoc = {
        id: createId("demo"), type: "demo_script", title: `${draft.title} — demo script`,
        description: `30-min script synced with ${slides.length} slides`, folderId: draft.folderId, tags: ["Demo", draft.content.subject],
        favorite: false, status: "draft", source: res.source, createdAt: now, updatedAt: now, syncStatus: "pending", version: 1,
        content: { ...res.data, linkedPresentationId: draft.id, linkedPlanId: draft.content.linkedPlanId },
      };
      await saveDocument(demo, true);
      notify("Demo script created.");
      router.push(`/demos/${demo.id}`);
    } finally {
      setMakingDemo(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Link href="/slides" className="text-ink-muted hover:text-ink" aria-label="Back to slides">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <input
            aria-label="Presentation title"
            value={draft.title}
            onChange={(e) => patchDraft((p) => ({ ...p, title: e.target.value }))}
            className="text-xl font-bold tracking-[-0.02em] text-ink bg-transparent focus:outline-none min-w-0 flex-1"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setPresenting(true)}>
            <Play className="w-3.5 h-3.5 fill-current" /> <span>Present</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={handleMakeDemo} disabled={makingDemo}>
            {makingDemo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
            <span>Demo</span>
          </Button>
          <Button variant={dirty ? "danger" : "secondary"} size="sm" onClick={async () => { await saveDocument(draft); setDirty(false); }}>
            <Save className="w-3.5 h-3.5" /> <span>Save</span>
          </Button>
          <ExportMenu doc={draft} />
        </div>
      </div>

      {/* Theme Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs text-ink-muted mr-1 shrink-0">Slide theme:</span>
        {SLIDE_THEMES.map((t) => (
          <button
            type="button" key={t.id} aria-pressed={draft.content.themeId === t.id}
            onClick={() => patchDraft((p) => ({ ...p, content: { ...p.content, themeId: t.id } }))}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium cursor-pointer",
              draft.content.themeId === t.id ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-muted hover:text-ink"
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.primary }} />
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3 space-y-2 order-2 lg:order-1">
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-medium text-ink-muted">Slides ({slides.length})</span>
            <button type="button" onClick={addSlide} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-[580px] pb-2">
            {slides.map((sl, i) => (
              <button
                type="button" key={sl.id} onClick={() => setActiveIdx(i)}
                className={cn(
                  "min-w-[140px] lg:min-w-0 shrink-0 rounded-lg border p-1.5 text-left transition cursor-pointer",
                  i === safeIdx ? "border-primary bg-primary-soft/50" : "border-border hover:bg-surface-muted"
                )}
              >
                <div className="text-[11px] font-medium text-ink-muted px-1 mb-1">{i + 1}. {sl.title}</div>
                <SlideCanvas slide={sl} themeId={draft.content.themeId} index={i} total={slides.length} subject={draft.content.subject} gradeLevel={draft.content.gradeLevel} deckTitle={draft.title} compact />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-9 space-y-6 order-1 lg:order-2">
          {current && (
            <>
              <SlideCanvas slide={current} themeId={draft.content.themeId} index={safeIdx} total={slides.length} subject={draft.content.subject} gradeLevel={draft.content.gradeLevel} deckTitle={draft.title} />

              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border">
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveSlide(-1)} disabled={safeIdx === 0} className="h-8 w-8 flex items-center justify-center rounded-md border border-border text-ink disabled:opacity-35 cursor-pointer" aria-label="Move up"><ArrowUp className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => moveSlide(1)} disabled={safeIdx === slides.length - 1} className="h-8 w-8 flex items-center justify-center rounded-md border border-border text-ink disabled:opacity-35 cursor-pointer" aria-label="Move down"><ArrowDown className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={duplicateSlide} className="h-8 w-8 flex items-center justify-center rounded-md border border-border text-ink cursor-pointer" aria-label="Duplicate"><Copy className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={deleteSlide} className="h-8 w-8 flex items-center justify-center rounded-md border border-border text-ink-muted hover:text-accent cursor-pointer" aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
                <select
                  aria-label="Slide layout"
                  value={current.layout}
                  onChange={(e) => {
                    const l = e.target.value as SlideLayout;
                    patchSlide({ layout: l, rightColumn: l === "two_column" && !current.rightColumn ? ["Right column point 1"] : current.rightColumn });
                  }}
                  className="h-9 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-ink"
                >
                  {LAYOUTS.map((l) => <option key={l.id} value={l.id}>Layout: {l.label}</option>)}
                </select>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="sl-t">Title</FieldLabel>
                    <input id="sl-t" value={current.title} onChange={(e) => patchSlide({ title: e.target.value })} className={fieldBaseClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="sl-s">Subtitle</FieldLabel>
                    <input id="sl-s" value={current.subtitle ?? ""} onChange={(e) => patchSlide({ subtitle: e.target.value })} className={fieldBaseClass} />
                  </div>
                </div>
                <div className={cn("grid gap-4", current.layout === "two_column" ? "sm:grid-cols-2" : "grid-cols-1")}>
                  <div>
                    <FieldLabel htmlFor="sl-b">{current.layout === "two_column" ? "Left column (1 per line)" : "Bullets (1 per line)"}</FieldLabel>
                    <textarea id="sl-b" rows={4} value={current.bullets.join("\n")} onChange={(e) => patchSlide({ bullets: e.target.value.split("\n") })} className={fieldBaseClass} />
                  </div>
                  {current.layout === "two_column" && (
                    <div>
                      <FieldLabel htmlFor="sl-r">Right column (1 per line)</FieldLabel>
                      <textarea id="sl-r" rows={4} value={(current.rightColumn ?? []).join("\n")} onChange={(e) => patchSlide({ rightColumn: e.target.value.split("\n") })} className={fieldBaseClass} />
                    </div>
                  )}
                </div>
                <div>
                  <FieldLabel htmlFor="sl-n">Speaker notes (saved into PPTX)</FieldLabel>
                  <textarea id="sl-n" rows={2} value={current.speakerNotes} onChange={(e) => patchSlide({ speakerNotes: e.target.value })} className={fieldBaseClass} />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {presenting && current && (
        <div role="dialog" aria-modal="true" aria-label="Presentation mode" className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-5xl flex items-center justify-between text-white mb-4">
            <span className="text-xs font-medium opacity-80">{draft.title} — {safeIdx + 1} / {slides.length}</span>
            <button type="button" onClick={() => setPresenting(false)} className="h-9 w-9 flex items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer" aria-label="Close"><X className="w-4 h-4" /></button>
          </div>
          <div className="w-full max-w-5xl">
            <SlideCanvas slide={current} themeId={draft.content.themeId} index={safeIdx} total={slides.length} subject={draft.content.subject} gradeLevel={draft.content.gradeLevel} deckTitle={draft.title} />
          </div>
          {current.speakerNotes && <p className="mt-4 max-w-3xl text-xs sm:text-sm text-white/80 text-center">{current.speakerNotes}</p>}
          <div className="mt-5 flex items-center gap-3">
            <Button variant="secondary" disabled={safeIdx === 0} onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}><ChevronLeft className="w-4 h-4" /> Prev</Button>
            <Button disabled={safeIdx === slides.length - 1} onClick={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))}>Next <ChevronRight className="w-4 h-4" /></Button>
          </div>
        </div>
      )}
    </div>
  );
}
