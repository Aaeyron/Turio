"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Trash2,
  Plus,
  Loader2,
  X,
  BookOpen,
  Lightbulb,
  Leaf,
  Star,
  BarChart3,
  Heart,
  HelpCircle,
  Pencil,
} from "lucide-react";
import { Badge, Button, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
import { TurioCharacter } from "@/components/mascot/TurioCharacter";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/providers/ToastProvider";
import { generateCartoonVideoAI } from "@/lib/ai/ai-client";
import {
  deleteCartoonVideo,
  loadCartoonVideos,
  saveCartoonVideo,
} from "@/lib/storage/cartoon-store";
import type {
  CartoonBackdrop,
  CartoonProp,
  CartoonVideoPlan,
  LanguageOption,
  LessonPlanDoc,
  PresentationDoc,
} from "@/lib/core/types";
import { cn } from "@/lib/core/utils";

const BACKDROP_STYLES: Record<
  CartoonBackdrop,
  { bg: string; label: string; accentBar: string; hill1: string; hill2: string }
> = {
  sunny_meadow: {
    bg: "linear-gradient(180deg, #E8F3EC 0%, #FAF7F2 68%, #DCE8D9 100%)",
    label: "Sunny meadow",
    accentBar: "#5F8D77",
    hill1: "#CFE0CE",
    hill2: "#B9D1B9",
  },
  forest_classroom: {
    bg: "linear-gradient(180deg, #E7F0EA 0%, #F4EFE6 100%)",
    label: "Forest classroom",
    accentBar: "#1E4D3B",
    hill1: "#DDE8DF",
    hill2: "#C7DBCC",
  },
  warm_chalkboard: {
    bg: "linear-gradient(180deg, #FAF7F2 0%, #F1EBE0 100%)",
    label: "Chalkboard corner",
    accentBar: "#1E4D3B",
    hill1: "#E4DDD2",
    hill2: "#D8CFC0",
  },
  notebook_desk: {
    bg: "linear-gradient(180deg, #FFFFFF 0%, #FAF7F2 100%)",
    label: "Storybook desk",
    accentBar: "#C99A5B",
    hill1: "#F2ECE0",
    hill2: "#E7DFCF",
  },
};

const PROP_ICONS: Record<CartoonProp, React.ComponentType<{ className?: string }>> = {
  book: BookOpen,
  pencil: Pencil,
  bulb: Lightbulb,
  leaf: Leaf,
  star: Star,
  chart: BarChart3,
  heart: Heart,
  question: HelpCircle,
};

function VideosPageInner() {
  const searchParams = useSearchParams();
  const { settings, documents } = useWorkspace();
  const { notify } = useToast();

  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");
  const decks = documents.filter((d): d is PresentationDoc => d.type === "presentation");

  const [videos, setVideos] = useState<CartoonVideoPlan[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [showTranscript, setShowTranscript] = useState(true);
  const [aspect, setAspect] = useState<"16:9" | "9:16">("16:9");

  const [showCreator, setShowCreator] = useState(searchParams.get("new") === "1");
  const [linkedSourceId, setLinkedSourceId] = useState("");
  const [newTopic, setNewTopic] = useState("");
  const [newSubject, setNewSubject] = useState("Science");
  const [newGrade, setNewGrade] = useState("Grade 7");
  const [newAudience, setNewAudience] = useState<"Elementary" | "High School">("Elementary");
  const [newLang, setNewLang] = useState<LanguageOption>(settings.defaultLanguage);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const loaded = loadCartoonVideos();
    setVideos(loaded);
    const requestedId = searchParams.get("id");
    const target = (requestedId && loaded.find((v) => v.id === requestedId)) || loaded[0];
    if (target) {
      setActiveId(target.id);
      setAspect(target.aspectRatio);
    }
  }, [searchParams]);

  const activeVideo = videos.find((v) => v.id === activeId) ?? videos[0] ?? null;
  const activeScene = activeVideo?.scenes[sceneIdx] ?? activeVideo?.scenes[0] ?? null;

  // Speak narration using browser Web Speech API when enabled
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (playing && voiceOn && activeScene) {
      const utter = new SpeechSynthesisUtterance(activeScene.narration);
      utter.rate = 0.98;
      utter.pitch = 1.08;
      window.speechSynthesis.speak(utter);
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [playing, voiceOn, activeScene]);

  // Auto-advance cartoon scenes while playing
  useEffect(() => {
    if (!playing || !activeVideo || !activeScene) return;
    const ms = Math.max(3800, Math.min(7000, activeScene.durationSeconds * 450));
    const timer = window.setTimeout(() => {
      setSceneIdx((prev) => {
        if (prev + 1 >= activeVideo.scenes.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, ms);
    return () => window.clearTimeout(timer);
  }, [playing, activeVideo, activeScene]);

  const selectVideo = (v: CartoonVideoPlan) => {
    setPlaying(false);
    setActiveId(v.id);
    setSceneIdx(0);
    setAspect(v.aspectRatio);
  };

  const handlePickSource = (id: string) => {
    setLinkedSourceId(id);
    const plan = plans.find((p) => p.id === id);
    if (plan) {
      setNewTopic(plan.title.replace(/\s*\([^)]*\)\s*$/, ""));
      setNewSubject(plan.content.subject);
      setNewGrade(plan.content.gradeLevel);
      setNewAudience(/^Grade\s*[1-6]\b/i.test(plan.content.gradeLevel) ? "Elementary" : "High School");
      setNewLang(plan.content.language);
      return;
    }
    const deck = decks.find((d) => d.id === id);
    if (deck) {
      setNewTopic(deck.title.replace(/deck|—\s*slides/gi, "").trim());
      setNewSubject(deck.content.subject);
      setNewGrade(deck.content.gradeLevel);
      setNewAudience(/^Grade\s*[1-6]\b/i.test(deck.content.gradeLevel) ? "Elementary" : "High School");
      setNewLang(deck.content.language);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    setCreating(true);
    try {
      const linkedPlan = plans.find((p) => p.id === linkedSourceId);
      const linkedDeck = decks.find((d) => d.id === linkedSourceId);
      const sourceContext = linkedPlan
        ? `Learning Competency: ${linkedPlan.content.learningCompetency}\nObjectives:\n${linkedPlan.content.objectives.map((o) => `- ${o}`).join("\n")}`
        : linkedDeck
        ? `PPT Slide Outline:\n${linkedDeck.content.slides.map((s, idx) => `Slide ${idx + 1} (${s.title}): ${s.bullets.slice(0, 2).join("; ")}`).join("\n")}`
        : undefined;

      const res = await generateCartoonVideoAI({
        kind: "cartoon_video",
        topic: newTopic.trim(),
        subject: newSubject,
        gradeLevel: newGrade,
        audience: newAudience,
        language: newLang,
        videoKind: "overall_demo",
        sourceContext,
        apiKeyOverride: settings.aiApiKeyOverride || undefined,
      });
      const updated = saveCartoonVideo(res.data);
      setVideos(updated);
      selectVideo(res.data);
      setShowCreator(false);
      setNewTopic("");
      setLinkedSourceId("");
      notify("Full lesson demo video created and ready to play!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not create demo video.", "warning");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = (id: string) => {
    const updated = deleteCartoonVideo(id);
    setVideos(updated);
    if (activeId === id) {
      setActiveId(updated[0]?.id ?? "");
      setSceneIdx(0);
      setPlaying(false);
    }
    notify("Removed cartoon video.", "info");
  };

  const backdrop = activeScene ? BACKDROP_STYLES[activeScene.backdrop] ?? BACKDROP_STYLES.sunny_meadow : BACKDROP_STYLES.sunny_meadow;
  const PropIcon = activeScene?.propIcon ? PROP_ICONS[activeScene.propIcon] ?? Star : Star;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Full lesson demo video"
        subtitle="Step 3 of 3 — Watch a complete animated Turio walkthrough of your lesson with synced captions, script, and optional voiceover so learners understand the topic deeply."
        action={
          <Button onClick={() => setShowCreator((v) => !v)}>
            {showCreator ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showCreator ? "Close" : "New demo video"}</span>
          </Button>
        }
      />

      {showCreator && (
        <form
          onSubmit={handleCreate}
          className="animate-fade-in rounded-2xl border border-border bg-surface-card p-5 space-y-4 max-w-2xl"
        >
          <h2 className="text-base font-semibold text-ink">Create a full lesson demo video</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(plans.length > 0 || decks.length > 0) && (
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="cv-link" hint="Optional">Build from a saved Lesson Guide or PPT</FieldLabel>
                <select
                  id="cv-link"
                  value={linkedSourceId}
                  onChange={(e) => handlePickSource(e.target.value)}
                  className={fieldBaseClass}
                >
                  <option value="">Start from a topic directly</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      Lesson Guide: {p.title}
                    </option>
                  ))}
                  {decks.map((d) => (
                    <option key={d.id} value={d.id}>
                      PPT Deck: {d.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="cv-topic">Lesson topic</FieldLabel>
              <input
                id="cv-topic"
                required
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="e.g., Photosynthesis, Adding Similar Fractions, Figures of Speech"
                className={fieldBaseClass}
              />
            </div>
            <div>
              <FieldLabel htmlFor="cv-subject">Subject</FieldLabel>
              <input id="cv-subject" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} className={fieldBaseClass} />
            </div>
            <div>
              <FieldLabel htmlFor="cv-grade">Grade level</FieldLabel>
              <input id="cv-grade" value={newGrade} onChange={(e) => setNewGrade(e.target.value)} className={fieldBaseClass} />
            </div>
            <div>
              <FieldLabel htmlFor="cv-aud">Audience style</FieldLabel>
              <select id="cv-aud" value={newAudience} onChange={(e) => setNewAudience(e.target.value as "Elementary" | "High School")} className={fieldBaseClass}>
                <option value="Elementary">Elementary (playful)</option>
                <option value="High School">High school (friendly & crisp)</option>
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="cv-lang">Language</FieldLabel>
              <select id="cv-lang" value={newLang} onChange={(e) => setNewLang(e.target.value as LanguageOption)} className={fieldBaseClass}>
                <option>English</option>
                <option>Filipino</option>
                <option>Bilingual</option>
              </select>
            </div>
          </div>
          <Button type="submit" disabled={creating}>
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{creating ? "Scripting full demo..." : "Create full demo video"}</span>
          </Button>
        </form>
      )}

      {/* Main Live Cartoon Stage */}
      {activeVideo && activeScene && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-ink">{activeVideo.title}</h2>
                <Badge tone="primary">Full lesson demo</Badge>
                <Badge tone="accent">{activeVideo.audience}</Badge>
              </div>
              <p className="text-xs text-ink-muted tabular-nums">
                {activeVideo.scenes.length} scenes · {activeVideo.totalSeconds}s planned · Phase 2 adds MP4 download
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(["16:9", "9:16"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAspect(r)}
                  className={cn(
                    "h-8 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition",
                    aspect === r
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border bg-surface-card text-ink-muted hover:text-ink"
                  )}
                >
                  {r === "16:9" ? "16:9 Class" : "9:16 Phone"}
                </button>
              ))}
            </div>
          </div>

          <div
            className={cn(
              "mx-auto relative overflow-hidden rounded-2xl border border-border shadow-xs transition-all",
              aspect === "9:16" ? "max-w-xs aspect-[9/16]" : "w-full aspect-[16/9]"
            )}
            style={{ background: backdrop.bg }}
          >
            {/* Soft cute layered landscape hills */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 220"
              preserveAspectRatio="none"
              className="absolute inset-x-0 bottom-0 w-full h-[38%] pointer-events-none"
            >
              <path d="M0 110 Q220 40 440 100 T800 85 L800 220 L0 220 Z" fill={backdrop.hill1} opacity="0.75" />
              <path d="M0 140 Q180 95 390 138 T800 120 L800 220 L0 220 Z" fill={backdrop.hill2} opacity="0.85" />
            </svg>

            {/* Scene header chip */}
            <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <span className="rounded-full bg-surface-card/90 border border-border px-2.5 py-1 text-[11px] font-semibold text-primary">
                Scene {sceneIdx + 1}/{activeVideo.scenes.length} · {activeScene.title}
              </span>
              <span className="rounded-full bg-surface-card/90 border border-border px-2 py-1 text-[10px] font-medium text-ink-muted tabular-nums">
                {activeScene.durationSeconds}s
              </span>
            </div>

            {/* Scene actors: Cute Board Card + Animated Blinking Turio */}
            <div
              key={`${activeVideo.id}-${activeScene.id}`}
              className={cn(
                "relative z-10 h-full w-full flex items-center justify-center px-5 pt-12 pb-16",
                aspect === "9:16" ? "flex-col gap-3 text-center" : "flex-row gap-6 sm:gap-10"
              )}
            >
              {/* Animated Turio */}
              <div className="turio-hop-in shrink-0">
                <TurioCharacter
                  mood={activeScene.mood}
                  size={aspect === "9:16" ? 116 : 148}
                  className={aspect === "9:16" ? "w-28 h-28" : "w-24 h-24 sm:w-36 sm:h-36"}
                />
              </div>

              {/* Clean Cute Educational Chalkboard Card */}
              <div className="turio-bubble-pop max-w-sm rounded-2xl border-2 border-primary/20 bg-surface-card/95 p-4 sm:p-5 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-primary justify-center sm:justify-start">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft">
                    <PropIcon className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {activeScene.title}
                  </span>
                </div>
                {activeScene.boardText && (
                  <p className="text-lg sm:text-2xl font-bold text-ink leading-snug">
                    {activeScene.boardText}
                  </p>
                )}
                <p className="text-xs sm:text-sm text-ink-muted leading-snug">
                  {activeScene.captionText}
                </p>
              </div>
            </div>

            {/* Synced Closed Captions */}
            {captionsOn && (
              <div
                aria-live="polite"
                className="absolute inset-x-4 bottom-3 z-20 mx-auto max-w-lg rounded-lg bg-ink/85 px-3.5 py-2 text-center text-xs sm:text-[13px] font-medium text-white leading-snug"
              >
                {activeScene.narration}
              </div>
            )}
          </div>

          {/* Player Controls & Progress Scrubber */}
          <div className="rounded-xl border border-border bg-surface-card p-4 space-y-3">
            <div className="flex gap-1.5">
              {activeVideo.scenes.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSceneIdx(i)}
                  className={cn(
                    "h-2 flex-1 rounded-full transition cursor-pointer",
                    i === sceneIdx ? "bg-primary" : i < sceneIdx ? "bg-primary/40" : "bg-surface-muted"
                  )}
                  aria-label={`Jump to scene ${i + 1}: ${sc.title}`}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
                  disabled={sceneIdx === 0}
                  aria-label="Previous scene"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </Button>
                <Button size="sm" onClick={() => setPlaying((p) => !p)}>
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{playing ? "Pause" : "Play full demo"}</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSceneIdx((i) => (i + 1) % activeVideo.scenes.length)}
                  aria-label="Next scene"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={voiceOn}
                  onClick={() => setVoiceOn((v) => !v)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition",
                    voiceOn ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>Voice {voiceOn ? "On" : "Off"}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={captionsOn}
                  onClick={() => setCaptionsOn((v) => !v)}
                  className={cn(
                    "h-8 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition",
                    captionsOn ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  CC {captionsOn ? "On" : "Off"}
                </button>
                <button
                  type="button"
                  aria-pressed={showTranscript}
                  onClick={() => setShowTranscript((v) => !v)}
                  className={cn(
                    "h-8 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition",
                    showTranscript ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  {showTranscript ? "Hide script" : "Show script"}
                </button>
              </div>
            </div>

            {showTranscript && (
              <div className="pt-2 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {activeVideo.scenes.map((sc, i) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSceneIdx(i)}
                    className={cn(
                      "rounded-lg border p-2.5 text-left transition cursor-pointer",
                      i === sceneIdx
                        ? "border-primary/40 bg-primary-soft/60 text-ink"
                        : "border-transparent bg-surface text-ink-muted hover:bg-surface-muted"
                    )}
                  >
                    <strong className="text-primary">
                      {i + 1}. {sc.title} ({sc.durationSeconds}s)
                    </strong>
                    <p className="mt-0.5 leading-snug">{sc.narration}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Saved Cartoon Videos Library */}
      <section className="space-y-3 pt-2">
        <h2 className="text-base font-semibold text-ink">Your lesson demo videos ({videos.length})</h2>
        <div className="divide-y divide-border border-y border-border">
          {videos.map((v) => (
            <div key={v.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => selectVideo(v)}
                    className="text-sm font-semibold text-ink hover:text-primary transition cursor-pointer text-left"
                  >
                    {v.title}
                  </button>
                  <Badge tone={v.videoKind === "overall_demo" ? "primary" : "neutral"}>
                    {v.videoKind === "overall_demo" ? "Demo" : "Example clip"}
                  </Badge>
                  <Badge tone="accent">{v.audience}</Badge>
                </div>
                <p className="text-xs text-ink-muted tabular-nums">
                  {v.topic} · {v.scenes.length} scenes · {v.totalSeconds}s
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant={v.id === activeVideo?.id ? "primary" : "secondary"} size="sm" onClick={() => selectVideo(v)}>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{v.id === activeVideo?.id ? "Playing" : "Open"}</span>
                </Button>
                {videos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDelete(v.id)}
                    aria-label={`Delete ${v.title}`}
                    className="h-8 w-8 flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function VideosPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-ink-muted">Loading...</div>}>
      <VideosPageInner />
    </Suspense>
  );
}
