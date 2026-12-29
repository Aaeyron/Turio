"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Music,
  Sparkles,
  BookOpen,
  Lightbulb,
  Leaf,
  Star,
  BarChart3,
  Heart,
  HelpCircle,
  Pencil,
  Wand2,
} from "lucide-react";
import { Badge, Button, PageHeader } from "@/components/ui";
import { TurioCharacter } from "@/components/mascot/TurioCharacter";
import { loadCartoonVideos } from "@/lib/storage/cartoon-store";
import { videoAudioEngine } from "@/lib/audio/video-audio-engine";
import type {
  CartoonBackdrop,
  CartoonProp,
  CartoonVideoPlan,
  VideoTransition,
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

const TRANSITION_LABELS: Record<VideoTransition, string> = {
  zoom_in: "Zoom In",
  zoom_out: "Zoom Out",
  slide_left: "Smooth Slide",
  slide_up: "Slide Up",
  fade: "Soft Fade",
};

const TRANSITION_ORDER: VideoTransition[] = [
  "zoom_in",
  "slide_left",
  "zoom_out",
  "slide_up",
  "fade",
];

function VideosPageInner() {
  const searchParams = useSearchParams();

  const [videos, setVideos] = useState<CartoonVideoPlan[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [bgmOn, setBgmOn] = useState(true);
  const [showTranscript, setShowTranscript] = useState(true);
  const [aspect, setAspect] = useState<"16:9" | "9:16">("16:9");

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
  const activeTransition: VideoTransition =
    activeScene?.transition ?? TRANSITION_ORDER[sceneIdx % TRANSITION_ORDER.length];
  const voicePitch = activeVideo?.voicePitch ?? (activeVideo?.audience === "Elementary" ? 1.16 : 1.02);
  const voiceRate = activeVideo?.voiceRate ?? (activeVideo?.audience === "Elementary" ? 0.96 : 1.0);
  const voiceLabel =
    activeVideo?.voiceLabel ??
    (activeVideo?.audience === "Elementary"
      ? "Playful & Warm (Elementary)"
      : "Clear & Engaging (High School)");

  // Start / stop gentle classroom Background Music (BGM) while playing
  useEffect(() => {
    if (playing && bgmOn && activeVideo) {
      const mood = activeVideo.audience === "Elementary" ? "playful" : "calm";
      videoAudioEngine.startBgm(mood);
    } else {
      videoAudioEngine.stopBgm();
    }
    return () => {
      videoAudioEngine.stopBgm();
    };
  }, [playing, bgmOn, activeVideo]);

  // Play synchronized Transition SFX + prompt-pitched Voiceover on every scene
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (!playing || !activeScene) return;

    if (sfxOn) {
      videoAudioEngine.playTransitionSfx(activeTransition, activeScene.mood === "celebrate");
    }

    if (voiceOn && "speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(activeScene.narration);
      utter.pitch = voicePitch;
      utter.rate = voiceRate;
      window.speechSynthesis.speak(utter);
    }

    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [playing, voiceOn, sfxOn, activeScene, activeTransition, voicePitch, voiceRate]);

  // Auto-advance scenes smoothly while playing
  useEffect(() => {
    if (!playing || !activeVideo || !activeScene) return;
    const ms = Math.max(4600, Math.min(8200, activeScene.durationSeconds * 560));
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
    videoAudioEngine.stopBgm();
    setActiveId(v.id);
    setSceneIdx(0);
    setAspect(v.aspectRatio);
  };

  const jumpToScene = (idx: number) => {
    setSceneIdx(idx);
    if (sfxOn && activeVideo?.scenes[idx]) {
      const sc = activeVideo.scenes[idx];
      const tr = sc.transition ?? TRANSITION_ORDER[idx % TRANSITION_ORDER.length];
      videoAudioEngine.playTransitionSfx(tr, sc.mood === "celebrate");
    }
  };

  const backdrop = activeScene
    ? BACKDROP_STYLES[activeScene.backdrop] ?? BACKDROP_STYLES.sunny_meadow
    : BACKDROP_STYLES.sunny_meadow;
  const PropIcon = activeScene?.propIcon ? PROP_ICONS[activeScene.propIcon] ?? Star : Star;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Full demo topic presentation video"
        subtitle="Step 3 (Bonus) — Animated classroom presentation with zoom-in, zoom-out, smooth slide & fade transitions, synchronized sound effects, soft background music, and prompt-pitched voiceover."
        action={
          <Link
            href="/studio?videos=1"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>Prompt a new demo video</span>
          </Link>
        }
      />

      {/* Main Animated Demo Stage */}
      {activeVideo && activeScene && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-ink">{activeVideo.title}</h2>
                <Badge tone="primary">{activeVideo.audience}</Badge>
                <Badge tone="accent">
                  <Wand2 className="w-3 h-3" />
                  <span>{voiceLabel} ({voicePitch.toFixed(2)}x)</span>
                </Badge>
              </div>
              <p className="text-xs text-ink-muted tabular-nums">
                {activeVideo.scenes.length} animated scenes · {activeVideo.totalSeconds}s · Press Play to hear transition SFX, BGM & pitched voiceover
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
                  {r === "16:9" ? "16:9 Classroom" : "9:16 Phone"}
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
            {/* Animated layered hills */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 220"
              preserveAspectRatio="none"
              className="demo-hill-breathe absolute inset-x-0 bottom-0 w-full h-[38%] pointer-events-none"
            >
              <path
                d="M0 110 Q220 40 440 100 T800 85 L800 220 L0 220 Z"
                fill={backdrop.hill1}
                opacity="0.75"
              />
              <path
                d="M0 140 Q180 95 390 138 T800 120 L800 220 L0 220 Z"
                fill={backdrop.hill2}
                opacity="0.85"
              />
            </svg>

            {/* Scene header chip + live animation badge */}
            <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <span className="rounded-full bg-surface-card/90 border border-border px-2.5 py-1 text-[11px] font-semibold text-primary">
                Scene {sceneIdx + 1}/{activeVideo.scenes.length} · {activeScene.title}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-primary/90 px-2.5 py-1 text-[10px] font-semibold text-on-primary">
                  {TRANSITION_LABELS[activeTransition]}
                </span>
                <span className="rounded-full bg-surface-card/90 border border-border px-2 py-1 text-[10px] font-medium text-ink-muted tabular-nums">
                  {activeScene.durationSeconds}s
                </span>
              </div>
            </div>

            {/* Animated Scene Actors with per-scene Zoom / Slide / Fade Transition */}
            <div
              key={`${activeVideo.id}-${activeScene.id}-${sceneIdx}`}
              className={cn(
                `video-anim-${activeTransition}`,
                "relative z-10 h-full w-full flex items-center justify-center px-5 pt-12 pb-16",
                aspect === "9:16" ? "flex-col gap-3 text-center" : "flex-row gap-6 sm:gap-10"
              )}
            >
              {/* Animated Turio */}
              <div className={cn("shrink-0", playing ? "demo-turio-talk" : "turio-hop-in")}>
                <TurioCharacter
                  mood={activeScene.mood}
                  talking={playing}
                  size={aspect === "9:16" ? 116 : 152}
                  className={aspect === "9:16" ? "w-28 h-28" : "w-24 h-24 sm:w-36 sm:h-36"}
                />
              </div>

              {/* Canva-Styled Classroom Board Card */}
              <div className="max-w-sm rounded-2xl border-2 border-primary/25 bg-surface-card/95 p-4 sm:p-5 shadow-xs space-y-2">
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

          {/* Player Controls, Audio Mix & Timeline */}
          <div className="rounded-xl border border-border bg-surface-card p-4 space-y-3">
            <div className="flex gap-1.5">
              {activeVideo.scenes.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => jumpToScene(i)}
                  className={cn(
                    "h-2 flex-1 rounded-full transition cursor-pointer",
                    i === sceneIdx
                      ? "bg-primary"
                      : i < sceneIdx
                      ? "bg-primary/40"
                      : "bg-surface-muted"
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
                  onClick={() => jumpToScene(Math.max(0, sceneIdx - 1))}
                  disabled={sceneIdx === 0}
                  aria-label="Previous scene"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </Button>
                <Button size="sm" onClick={() => setPlaying((p) => !p)}>
                  {playing ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                  <span>{playing ? "Pause" : "Play with Sound"}</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => jumpToScene((sceneIdx + 1) % activeVideo.scenes.length)}
                  aria-label="Next scene"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </Button>
              </div>

              {/* Audio & Accessibility Toggles */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={voiceOn}
                  onClick={() => setVoiceOn((v) => !v)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition",
                    voiceOn
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>Voice {voiceOn ? "On" : "Off"}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={sfxOn}
                  onClick={() => setSfxOn((v) => !v)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition",
                    sfxOn
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>SFX {sfxOn ? "On" : "Off"}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={bgmOn}
                  onClick={() => setBgmOn((v) => !v)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition",
                    bgmOn
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  <Music className="w-3.5 h-3.5" />
                  <span>BGM {bgmOn ? "On" : "Off"}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={captionsOn}
                  onClick={() => setCaptionsOn((v) => !v)}
                  className={cn(
                    "h-8 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition",
                    captionsOn
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border text-ink-muted hover:text-ink"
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
                    showTranscript
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  {showTranscript ? "Hide script" : "Show script"}
                </button>
              </div>
            </div>

            {showTranscript && (
              <div className="pt-2 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {activeVideo.scenes.map((sc, i) => {
                  const tr = sc.transition ?? TRANSITION_ORDER[i % TRANSITION_ORDER.length];
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => jumpToScene(i)}
                      className={cn(
                        "rounded-lg border p-2.5 text-left transition cursor-pointer",
                        i === sceneIdx
                          ? "border-primary/40 bg-primary-soft/60 text-ink"
                          : "border-transparent bg-surface text-ink-muted hover:bg-surface-muted"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-primary">
                          {i + 1}. {sc.title} ({sc.durationSeconds}s)
                        </strong>
                        <span className="text-[10px] font-medium text-ink-muted">
                          {TRANSITION_LABELS[tr]}
                        </span>
                      </div>
                      <p className="mt-0.5 leading-snug">{sc.narration}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Ready-Made Demo Presentation Examples */}
      <section className="space-y-3 pt-2">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">
            Demo topic presentation examples ({videos.length})
          </h2>
          <span className="text-xs text-ink-muted">Click any example to preview animations & audio</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {videos.map((v) => {
            const selected = v.id === activeVideo?.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => selectVideo(v)}
                className={cn(
                  "text-left rounded-xl border p-4 transition cursor-pointer space-y-2",
                  selected
                    ? "border-primary bg-primary-soft/45"
                    : "border-border bg-surface-card hover:border-primary/40"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <Badge tone={selected ? "primary" : "neutral"}>{v.audience}</Badge>
                  <span className="text-[11px] font-medium text-ink-muted tabular-nums">
                    {v.scenes.length} scenes · {v.totalSeconds}s
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-ink leading-snug">{v.title}</h3>
                <p className="text-xs text-ink-muted">
                  {v.voiceLabel ?? `${v.audience} voice`}
                </p>
              </button>
            );
          })}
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
