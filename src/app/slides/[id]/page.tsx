"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Loader2,
  MessageSquareText,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import { ExportMenu } from "@/components/workspace/ExportMenu";
import { SlideCanvas } from "@/components/workspace/SlideCanvas";
import { Badge, Button, SurfacePanel } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/providers/ToastProvider";
import { generateCartoonVideoAI } from "@/lib/ai/ai-client";
import { analyzePrompt, assignSceneTransitions } from "@/lib/core/prompt-analyzer";
import { saveCartoonVideo } from "@/lib/storage/cartoon-store";
import { SLIDE_THEMES } from "@/lib/core/templates";
import type { PresentationDoc, SlideThemeId } from "@/lib/core/types";
import { cn } from "@/lib/core/utils";

/**
 * Prompt-only, Canva-Standard PPT Showcase Viewer.
 * No manual slide editing inputs — review every slide in Canva classroom quality,
 * preview themes, present full-screen, export .PPTX/.PDF, or launch the Bonus Demo Video.
 */
export default function SlideShowcasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { ready, getDocumentById, settings } = useWorkspace();
  const { notify } = useToast();

  const existing = getDocumentById(id);
  const [activeIdx, setActiveIdx] = useState(0);
  const [previewTheme, setPreviewTheme] = useState<SlideThemeId | null>(null);
  const [presenting, setPresenting] = useState(false);
  const [makingVideo, setMakingVideo] = useState(false);

  const deck = existing && existing.type === "presentation" ? (existing as PresentationDoc) : null;
  const slides = deck?.content.slides ?? [];
  const safeIdx = Math.min(activeIdx, Math.max(0, slides.length - 1));

  // Keyboard navigation in presentation mode
  useEffect(() => {
    if (!presenting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setActiveIdx((i) => Math.min(slides.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "Escape") {
        setPresenting(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presenting, slides.length]);

  if (!ready) return <div className="py-12 text-sm text-ink-muted">Loading Canva PPT deck...</div>;
  if (!deck) {
    return (
      <div className="py-16 text-center space-y-2">
        <h2 className="text-lg font-semibold text-ink">PPT deck not found</h2>
        <Link href="/slides" className="text-sm font-medium text-primary hover:underline">
          Back to Canva PPT decks
        </Link>
      </div>
    );
  }

  const activeThemeId: SlideThemeId = previewTheme ?? deck.content.themeId;
  const current = slides[safeIdx];
  const exportDoc: PresentationDoc =
    previewTheme && previewTheme !== deck.content.themeId
      ? { ...deck, content: { ...deck.content, themeId: previewTheme } }
      : deck;

  const handleMakeDemoVideo = async () => {
    setMakingVideo(true);
    try {
      const cleanTopic = deck.title.replace(/deck|canva ppt|—\s*slides/gi, "").trim();
      const analysis = analyzePrompt(`${cleanTopic} ${deck.content.subject} ${deck.content.gradeLevel}`);
      const slideOutline = slides
        .map((s, idx) => `Slide ${idx + 1} (${s.title}): ${s.bullets.slice(0, 3).join("; ")}`)
        .join("\n");
      const res = await generateCartoonVideoAI({
        kind: "cartoon_video",
        topic: cleanTopic,
        subject: deck.content.subject,
        gradeLevel: deck.content.gradeLevel,
        audience: analysis.audience,
        language: deck.content.language,
        videoKind: "overall_demo",
        sourceContext: `PPT Slide Outline:\n${slideOutline}`,
        apiKeyOverride: settings.aiApiKeyOverride || undefined,
      });
      const enriched = {
        ...res.data,
        themeId: activeThemeId,
        voicePitch: analysis.voicePitch,
        voiceRate: analysis.voiceRate,
        voiceLabel: analysis.voiceLabel,
        scenes: assignSceneTransitions(res.data.scenes),
      };
      saveCartoonVideo(enriched);
      notify("Bonus demo topic presentation video is ready!");
      router.push(`/videos?id=${encodeURIComponent(enriched.id)}`);
    } finally {
      setMakingVideo(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Link
            href="/slides"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-card px-3 text-xs font-medium text-ink-muted hover:text-ink transition shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Decks</span>
          </Link>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-[-0.02em] text-ink truncate">
              {deck.title}
            </h1>
            <p className="text-xs text-ink-muted">
              {deck.content.subject} · {deck.content.gradeLevel} · {slides.length} Canva-standard slides
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setPresenting(true)}>
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Present</span>
          </Button>
          <Button variant="primary" size="sm" onClick={handleMakeDemoVideo} disabled={makingVideo}>
            {makingVideo ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Clapperboard className="w-3.5 h-3.5" />
            )}
            <span>With Demo Video</span>
          </Button>
          <ExportMenu doc={exportDoc} />
        </div>
      </div>

      {/* Canva Theme Preview Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-medium text-ink-muted mr-1 shrink-0">
          Canva classroom theme:
        </span>
        {SLIDE_THEMES.map((t) => (
          <button
            type="button"
            key={t.id}
            aria-pressed={activeThemeId === t.id}
            onClick={() => setPreviewTheme(t.id)}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition",
              activeThemeId === t.id
                ? "border-primary bg-primary-soft text-primary"
                : "border-border bg-surface-card text-ink-muted hover:text-ink"
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.primary }} />
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      {/* Main Presentation Stage + Filmstrip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Slide Filmstrip */}
        <div className="lg:col-span-3 space-y-2 order-2 lg:order-1">
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-semibold text-ink-muted">
              Slide deck ({slides.length})
            </span>
            <Badge tone="primary">Ready-made</Badge>
          </div>
          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-[560px] pb-2">
            {slides.map((sl, i) => (
              <button
                type="button"
                key={sl.id}
                onClick={() => setActiveIdx(i)}
                className={cn(
                  "min-w-[148px] lg:min-w-0 shrink-0 rounded-xl border p-1.5 text-left transition cursor-pointer",
                  i === safeIdx
                    ? "border-primary bg-primary-soft/50"
                    : "border-border bg-surface-card hover:bg-surface-muted"
                )}
              >
                <div className="text-[11px] font-semibold text-ink px-1 mb-1 truncate">
                  {i + 1}. {sl.title}
                </div>
                <SlideCanvas
                  slide={sl}
                  themeId={activeThemeId}
                  index={i}
                  total={slides.length}
                  subject={deck.content.subject}
                  gradeLevel={deck.content.gradeLevel}
                  deckTitle={deck.title}
                  compact
                />
              </button>
            ))}
          </div>
        </div>

        {/* Active Canva Slide Stage */}
        <div className="lg:col-span-9 space-y-4 order-1 lg:order-2">
          {current && (
            <>
              <SlideCanvas
                slide={current}
                themeId={activeThemeId}
                index={safeIdx}
                total={slides.length}
                subject={deck.content.subject}
                gradeLevel={deck.content.gradeLevel}
                deckTitle={deck.title}
              />

              {/* Slide Prev / Next Controls */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted tabular-nums">
                  Slide {safeIdx + 1} of {slides.length} · Layout: {current.layout.replace("_", " ")}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={safeIdx === 0}
                    onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={safeIdx === slides.length - 1}
                    onClick={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))}
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Teacher Speaking Cue Card (Read-Only) */}
              {current.speakerNotes && (
                <SurfacePanel className="p-4 flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <MessageSquareText className="w-4 h-4" />
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-ink">
                      Teacher speaking cue (included in .PPTX notes)
                    </p>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {current.speakerNotes}
                    </p>
                  </div>
                </SurfacePanel>
              )}

              {/* Prompt-Only Re-prompt Strip */}
              <div className="rounded-xl border border-primary/20 bg-primary-soft/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ink">
                  Want a different theme, grade level, or slide focus? Prompt Turio directly.
                </p>
                <Link
                  href={`/studio?q=${encodeURIComponent(`I need a Canva PPT for ${deck.content.gradeLevel} ${deck.content.subject}: ${deck.title.replace(/—.*$/, "").trim()}`)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Re-prompt Turio</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Full-Screen Classroom Present Mode */}
      {presenting && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Presentation mode"
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 sm:p-8"
        >
          <div className="w-full max-w-5xl flex items-center justify-between text-white mb-4">
            <span className="text-xs font-medium opacity-80">
              {deck.title} — {safeIdx + 1} / {slides.length} (Use ← / → keys)
            </span>
            <button
              type="button"
              onClick={() => setPresenting(false)}
              className="h-9 w-9 flex items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
              aria-label="Close presentation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="w-full max-w-5xl">
            <SlideCanvas
              slide={current}
              themeId={activeThemeId}
              index={safeIdx}
              total={slides.length}
              subject={deck.content.subject}
              gradeLevel={deck.content.gradeLevel}
              deckTitle={deck.title}
            />
          </div>
          {current.speakerNotes && (
            <p className="mt-4 max-w-3xl text-xs sm:text-sm text-white/80 text-center">
              {current.speakerNotes}
            </p>
          )}
          <div className="mt-5 flex items-center gap-3">
            <Button
              variant="secondary"
              disabled={safeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </Button>
            <Button
              disabled={safeIdx === slides.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))}
            >
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
