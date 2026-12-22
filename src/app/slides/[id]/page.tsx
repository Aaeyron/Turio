"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Play,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Copy,
  X,
  ChevronLeft,
  ChevronRight,
  Mic,
  Loader2,
} from "lucide-react";
import { ExportMenu } from "@/components/ExportMenu";
import { SlideCanvas } from "@/components/SlideCanvas";
import { TurioMascot } from "@/components/TurioMascot";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { generateDemoScriptAI } from "@/lib/ai-client";
import { SLIDE_THEMES } from "@/lib/templates";
import type {
  DemoScriptDoc,
  PresentationDoc,
  SlideItem,
  SlideLayout,
} from "@/lib/types";
import { cn, createId } from "@/lib/utils";

const LAYOUTS: { id: SlideLayout; label: string }[] = [
  { id: "title", label: "Title" },
  { id: "objectives", label: "Objectives" },
  { id: "bullets", label: "Bullets" },
  { id: "two_column", label: "Two Column" },
  { id: "activity", label: "Activity" },
  { id: "quiz", label: "Quick Quiz" },
  { id: "summary", label: "Wrap-Up" },
];

export default function SlideEditorPage({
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
  const [draft, setDraft] = useState<PresentationDoc | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [makingDemo, setMakingDemo] = useState(false);

  useEffect(() => {
    if (existing && existing.type === "presentation" && !draft) {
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
        <h2 className="font-display text-xl font-bold">Presentation not found</h2>
        <Link href="/slides" className="text-sm font-bold text-[#6355C7] underline">
          Back to Slide Studio
        </Link>
      </div>
    );
  }

  const slides = draft.content.slides;
  const safeIdx = Math.min(activeIdx, Math.max(0, slides.length - 1));
  const current = slides[safeIdx];

  const patchDraft = (fn: (prev: PresentationDoc) => PresentationDoc) => {
    setDraft((prev) => (prev ? fn(prev) : prev));
    setDirty(true);
  };

  const patchSlide = (patch: Partial<SlideItem>) => {
    patchDraft((prev) => {
      const next = [...prev.content.slides];
      next[safeIdx] = { ...next[safeIdx], ...patch };
      return { ...prev, content: { ...prev.content, slides: next } };
    });
  };

  const addSlide = () => {
    const newSlide: SlideItem = {
      id: createId("sl"),
      layout: "bullets",
      title: "New Slide Title",
      subtitle: "Add a short friendly cue",
      bullets: ["Key point 1", "Key point 2", "Key point 3"],
      speakerNotes: "",
      durationSeconds: 120,
    };
    patchDraft((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        slides: [
          ...prev.content.slides.slice(0, safeIdx + 1),
          newSlide,
          ...prev.content.slides.slice(safeIdx + 1),
        ],
      },
    }));
    setActiveIdx(safeIdx + 1);
  };

  const duplicateSlide = () => {
    const copy: SlideItem = { ...structuredClone(current), id: createId("sl") };
    patchDraft((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        slides: [
          ...prev.content.slides.slice(0, safeIdx + 1),
          copy,
          ...prev.content.slides.slice(safeIdx + 1),
        ],
      },
    }));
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
    if (slides.length <= 1) {
      notify("Keep at least 1 slide in your deck!", "warning");
      return;
    }
    patchDraft((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        slides: prev.content.slides.filter((_, i) => i !== safeIdx),
      },
    }));
    setActiveIdx(Math.max(0, safeIdx - 1));
  };

  const handleSave = async () => {
    await saveDocument(draft);
    setDirty(false);
  };

  const handleMakeDemo = async () => {
    setMakingDemo(true);
    try {
      const res = await generateDemoScriptAI(
        {
          kind: "demo_script",
          topic: draft.title.replace(/Deck|—\s*Slides/gi, "").trim(),
          subject: draft.content.subject,
          gradeLevel: draft.content.gradeLevel,
          totalMinutes: 30,
          teachingStyle: "Interactive & Slide-Guided",
          language: draft.content.language,
          slideTitles: slides.map((s) => s.title),
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );
      const now = new Date().toISOString();
      const demo: DemoScriptDoc = {
        id: createId("demo"),
        type: "demo_script",
        title: `${draft.title} — Demo Script`,
        description: `30-min script synced with ${slides.length} slides`,
        folderId: draft.folderId,
        tags: ["Demo Prep", draft.content.subject],
        favorite: false,
        status: "draft",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: {
          ...res.data,
          linkedPresentationId: draft.id,
          linkedPlanId: draft.content.linkedPlanId,
        },
      };
      await saveDocument(demo, true);
      notify("Demo script synced to your slides! 🎤", "sparkle");
      router.push(`/demos/${demo.id}`);
    } finally {
      setMakingDemo(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/slides"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#EFE6DA] bg-white text-[#5C524A]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <input
            value={draft.title}
            onChange={(e) => patchDraft((p) => ({ ...p, title: e.target.value }))}
            className="font-display text-xl sm:text-2xl font-bold text-[#2A2522] bg-transparent border-b-2 border-transparent focus:border-[#7C6EE6] focus:outline-none min-w-0 flex-1"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPresenting(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#7C6EE6] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-pill hover:bg-[#6658D4] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Present</span>
          </button>
          <button
            type="button"
            onClick={handleMakeDemo}
            disabled={makingDemo}
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#FAD1C8] bg-[#FFECE8] px-3.5 py-2 text-xs font-extrabold text-[#B94C38] cursor-pointer"
          >
            {makingDemo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
            <span>Demo Script</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold shadow-pill cursor-pointer",
              dirty ? "bg-[#F4B942] text-[#2A2522]" : "bg-white border border-[#EFE6DA]"
            )}
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
          <ExportMenu doc={draft} />
        </div>
      </div>

      {/* Theme Switcher Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C7E73] shrink-0 mr-1">
          Theme:
        </span>
        {SLIDE_THEMES.map((t) => (
          <button
            type="button"
            key={t.id}
            onClick={() =>
              patchDraft((p) => ({
                ...p,
                content: { ...p.content, themeId: t.id },
              }))
            }
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer",
              draft.content.themeId === t.id
                ? "border-[#7C6EE6] bg-white shadow-xs"
                : "border-[#EFE6DA] bg-white/70"
            )}
          >
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.primary }} />
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      {/* Editor Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Slide Strip */}
        <div className="lg:col-span-3 space-y-2.5 order-2 lg:order-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Slides ({slides.length})
            </span>
            <button
              type="button"
              onClick={addSlide}
              className="inline-flex items-center gap-1 rounded-full bg-[#EFEFFD] px-2.5 py-1 text-[11px] font-extrabold text-[#5547B8] cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Slide
            </button>
          </div>
          <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-y-auto lg:max-h-[620px] pb-2 pr-1">
            {slides.map((sl, i) => (
              <button
                type="button"
                key={sl.id}
                onClick={() => setActiveIdx(i)}
                className={cn(
                  "min-w-[140px] lg:min-w-0 shrink-0 rounded-2xl border-2 p-1.5 text-left transition cursor-pointer",
                  i === safeIdx
                    ? "border-[#7C6EE6] bg-[#EFEFFD]/60 shadow-xs"
                    : "border-transparent bg-white hover:border-[#EFE6DA]"
                )}
              >
                <div className="text-[10px] font-extrabold text-[#7A6F66] px-1 mb-1">
                  Slide {i + 1} • {sl.layout.replace("_", " ")}
                </div>
                <SlideCanvas
                  slide={sl}
                  themeId={draft.content.themeId}
                  index={i}
                  total={slides.length}
                  subject={draft.content.subject}
                  gradeLevel={draft.content.gradeLevel}
                  deckTitle={draft.title}
                  compact
                />
              </button>
            ))}
          </div>
        </div>

        {/* Main Canvas + Form */}
        <div className="lg:col-span-9 space-y-4 order-1 lg:order-2">
          {current && (
            <>
              <SlideCanvas
                slide={current}
                themeId={draft.content.themeId}
                index={safeIdx}
                total={slides.length}
                subject={draft.content.subject}
                gradeLevel={draft.content.gradeLevel}
                deckTitle={draft.title}
              />

              {/* Slide Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveSlide(-1)}
                    disabled={safeIdx === 0}
                    className="rounded-xl border border-[#EFE6DA] bg-white p-2 disabled:opacity-40 cursor-pointer"
                    title="Move up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSlide(1)}
                    disabled={safeIdx === slides.length - 1}
                    className="rounded-xl border border-[#EFE6DA] bg-white p-2 disabled:opacity-40 cursor-pointer"
                    title="Move down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={duplicateSlide}
                    className="rounded-xl border border-[#EFE6DA] bg-white p-2 cursor-pointer"
                    title="Duplicate slide"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={deleteSlide}
                    className="rounded-xl border border-[#EFE6DA] bg-white p-2 text-[#B94C38] hover:bg-[#FFECE8] cursor-pointer"
                    title="Delete slide"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {LAYOUTS.map((l) => (
                    <button
                      type="button"
                      key={l.id}
                      onClick={() =>
                        patchSlide({
                          layout: l.id,
                          rightColumn:
                            l.id === "two_column" && !current.rightColumn
                              ? ["Right column point 1", "Right column point 2"]
                              : current.rightColumn,
                        })
                      }
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold border cursor-pointer",
                        current.layout === l.id
                          ? "bg-[#7C6EE6] text-white border-[#7C6EE6]"
                          : "bg-white text-[#5C524A] border-[#EFE6DA]"
                      )}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Slide Content Editor */}
              <div className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D625A]">
                      Slide Title
                    </label>
                    <input
                      value={current.title}
                      onChange={(e) => patchSlide({ title: e.target.value })}
                      className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2 text-sm font-bold focus:border-[#7C6EE6] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D625A]">
                      Subtitle / Prompt
                    </label>
                    <input
                      value={current.subtitle ?? ""}
                      onChange={(e) => patchSlide({ subtitle: e.target.value })}
                      className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2 text-sm font-semibold focus:border-[#7C6EE6] focus:outline-none"
                    />
                  </div>
                </div>

                <div className={cn("grid gap-4", current.layout === "two_column" ? "sm:grid-cols-2" : "grid-cols-1")}>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D625A]">
                      {current.layout === "two_column" ? "Left Column (1 per line)" : "Bullets / Content (1 per line)"}
                    </label>
                    <textarea
                      rows={4}
                      value={current.bullets.join("\n")}
                      onChange={(e) =>
                        patchSlide({ bullets: e.target.value.split("\n") })
                      }
                      className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] p-3 text-sm font-semibold focus:border-[#7C6EE6] focus:outline-none"
                    />
                  </div>

                  {current.layout === "two_column" && (
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D625A]">
                        Right Column (1 per line)
                      </label>
                      <textarea
                        rows={4}
                        value={(current.rightColumn ?? []).join("\n")}
                        onChange={(e) =>
                          patchSlide({ rightColumn: e.target.value.split("\n") })
                        }
                        className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] p-3 text-sm font-semibold focus:border-[#7C6EE6] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#2F7D6D]">
                    Speaker Notes (Saved into PPTX!)
                  </label>
                  <textarea
                    rows={2}
                    value={current.speakerNotes}
                    onChange={(e) => patchSlide({ speakerNotes: e.target.value })}
                    placeholder="Add a friendly speaking cue for your presentation..."
                    className="w-full rounded-xl border border-[#C7E5DC] bg-[#E7F4F0]/45 p-3 text-sm font-medium focus:border-[#2F7D6D] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Fullscreen Present Mode */}
      {presenting && current && (
        <div className="fixed inset-0 z-50 bg-[#1B1816]/95 flex flex-col items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-5xl flex items-center justify-between text-white mb-4">
            <span className="text-xs sm:text-sm font-bold opacity-85 truncate">
              {draft.title} • Slide {safeIdx + 1} of {slides.length}
            </span>
            <button
              type="button"
              onClick={() => setPresenting(false)}
              className="rounded-full bg-white/15 hover:bg-white/25 p-2 cursor-pointer"
              aria-label="Exit presentation mode"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="w-full max-w-5xl">
            <SlideCanvas
              slide={current}
              themeId={draft.content.themeId}
              index={safeIdx}
              total={slides.length}
              subject={draft.content.subject}
              gradeLevel={draft.content.gradeLevel}
              deckTitle={draft.title}
            />
          </div>
          {current.speakerNotes && (
            <div className="mt-4 w-full max-w-4xl rounded-2xl bg-white/10 px-4 py-2.5 text-xs sm:text-sm text-[#FFF6DF] font-medium text-center">
              Cue: {current.speakerNotes}
            </div>
          )}
          <div className="mt-5 flex items-center gap-4">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-[#2A2522] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <button
              type="button"
              disabled={safeIdx === slides.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-2xl bg-[#F4B942] px-5 py-2.5 text-sm font-bold text-[#2A2522] disabled:opacity-35 cursor-pointer"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
