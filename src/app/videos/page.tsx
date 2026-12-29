"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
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
  Sun,
  Droplets,
  Wind,
  PieChart,
  CheckCircle2,
  Scissors,
  Repeat,
  RotateCcw,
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
  sun: Sun,
  droplet: Droplets,
  wind: Wind,
  sparkles: Sparkles,
  pie: PieChart,
  check: CheckCircle2,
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

// Consistent Young Kid Turio Voice tuning
const YOUNG_KID_PITCH = 1.32;
const YOUNG_KID_RATE = 0.98;

/**
 * Picks a consistent bright, youthful English voice from the browser's speech voices
 * so Turio always sounds like the same cheerful young kid across every cut.
 */
function pickYoungKidVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredNames = [
    /google us english/i,
    /microsoft aria/i,
    /microsoft zira/i,
    /samantha/i,
    /jenny/i,
    /ana/i,
  ];
  for (const rx of preferredNames) {
    const match = voices.find((v) => rx.test(v.name) && v.lang.startsWith("en"));
    if (match) return match;
  }
  return voices.find((v) => v.lang.startsWith("en")) ?? voices[0] ?? null;
}

function VideosPageInner() {
  const searchParams = useSearchParams();

  const [videos, setVideos] = useState<CartoonVideoPlan[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [playbackMode, setPlaybackMode] = useState<"continuous" | "cuts">("continuous");
  const [captionsOn, setCaptionsOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [bgmOn, setBgmOn] = useState(true);
  const [showTranscript, setShowTranscript] = useState(true);
  const [aspect, setAspect] = useState<"16:9" | "9:16">("16:9");

  const popTimersRef = useRef<number[]>([]);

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
  const exampleItems = activeScene?.exampleItems ?? [];

  // Consistent signature classroom BGM while playing
  useEffect(() => {
    if (playing && bgmOn && activeVideo) {
      videoAudioEngine.startBgm("playful");
    } else {
      videoAudioEngine.stopBgm();
    }
    return () => {
      videoAudioEngine.stopBgm();
    };
  }, [playing, bgmOn, activeVideo]);

  // Synchronized Transition SFX + Staggered Example Icon Pop SFX + Consistent Young-Kid Turio Voice
  useEffect(() => {
    if (typeof window === "undefined") return;
    popTimersRef.current.forEach((id) => window.clearTimeout(id));
    popTimersRef.current = [];

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (!playing || !activeScene || !activeVideo) return;

    // 1. Play smooth scene-cut transition SFX
    if (sfxOn) {
      videoAudioEngine.playTransitionSfx(activeTransition, activeScene.mood === "celebrate");

      // 2. Schedule soft pop chimes synced to each animated example icon card
      const count = activeScene.exampleItems?.length ?? 0;
      for (let i = 0; i < count; i += 1) {
        const t = window.setTimeout(() => {
          videoAudioEngine.playItemPopSfx(i);
        }, 420 + i * 320);
        popTimersRef.current.push(t);
      }
    }

    const advanceOrPause = () => {
      if (playbackMode === "cuts") {
        // In Scene Cuts mode, pause cleanly after each cut finishes so teacher can discuss
        setPlaying(false);
        return;
      }
      // In Full Continuation mode, flow seamlessly into the next cut
      setSceneIdx((prev) => {
        if (prev + 1 >= activeVideo.scenes.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    };

    let fallbackTimer: number | null = null;

    if (voiceOn && "speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(activeScene.narration);
      const kidVoice = pickYoungKidVoice();
      if (kidVoice) utter.voice = kidVoice;
      utter.pitch = YOUNG_KID_PITCH;
      utter.rate = YOUNG_KID_RATE;
      utter.onend = () => {
        fallbackTimer = window.setTimeout(advanceOrPause, 650);
      };
      utter.onerror = () => {
        fallbackTimer = window.setTimeout(advanceOrPause, 4500);
      };
      window.speechSynthesis.speak(utter);
    } else {
      const ms = Math.max(4600, Math.min(7800, activeScene.durationSeconds * 540));
      fallbackTimer = window.setTimeout(advanceOrPause, ms);
    }

    return () => {
      popTimersRef.current.forEach((id) => window.clearTimeout(id));
      popTimersRef.current = [];
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [playing, voiceOn, sfxOn, activeScene, activeVideo, activeTransition, playbackMode]);

  const selectVideo = (v: CartoonVideoPlan) => {
    setPlaying(false);
    videoAudioEngine.stopBgm();
    setActiveId(v.id);
    setSceneIdx(0);
    setAspect(v.aspectRatio);
  };

  const jumpToCut = (idx: number, autoPlayCut = false) => {
    setSceneIdx(idx);
    if (autoPlayCut) {
      setPlaying(true);
      return;
    }
    if (sfxOn && activeVideo?.scenes[idx]) {
      const sc = activeVideo.scenes[idx];
      const tr = sc.transition ?? TRANSITION_ORDER[idx % TRANSITION_ORDER.length];
      videoAudioEngine.playTransitionSfx(tr, sc.mood === "celebrate");
    }
  };

  const handlePlayToggle = () => {
    if (!playing && activeVideo && sceneIdx === activeVideo.scenes.length - 1 && playbackMode === "continuous") {
      // Restart from Cut 1 if at the end in Full Continuation mode
      setSceneIdx(0);
    }
    setPlaying((p) => !p);
  };

  const backdrop = activeScene
    ? BACKDROP_STYLES[activeScene.backdrop] ?? BACKDROP_STYLES.sunny_meadow
    : BACKDROP_STYLES.sunny_meadow;
  const PropIcon = activeScene?.propIcon ? PROP_ICONS[activeScene.propIcon] ?? Star : Star;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Full demo topic presentation video"
        subtitle="Step 3 (Bonus) — Consistent young-kid Turio voice, smooth animations with full visual icon examples, synchronized SFX & BGM, and both Full Continuation and Scene Cuts playback."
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
                <Badge tone="primary">Young Kid Turio Voice</Badge>
                <Badge tone="accent">{activeVideo.audience}</Badge>
              </div>
              <p className="text-xs text-ink-muted tabular-nums">
                {activeVideo.scenes.length} scene cuts · {activeVideo.totalSeconds}s full demo · Consistent animation & sound design
              </p>
            </div>

            {/* Playback Mode Toggle (Full Continuation vs Scene Cuts) + Aspect */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex h-8 items-center rounded-lg border border-border bg-surface-card p-0.5"
                role="group"
                aria-label="Playback mode"
              >
                <button
                  type="button"
                  onClick={() => setPlaybackMode("continuous")}
                  aria-pressed={playbackMode === "continuous"}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer",
                    playbackMode === "continuous"
                      ? "bg-primary text-on-primary"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  <Repeat className="w-3 h-3" />
                  <span>Full Continuation</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlaybackMode("cuts")}
                  aria-pressed={playbackMode === "cuts"}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer",
                    playbackMode === "cuts"
                      ? "bg-primary text-on-primary"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  <Scissors className="w-3 h-3" />
                  <span>Scene Cuts</span>
                </button>
              </div>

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
                  {r === "16:9" ? "16:9" : "9:16"}
                </button>
              ))}
            </div>
          </div>

          {/* Video Canvas Frame */}
          <div
            className={cn(
              "mx-auto relative overflow-hidden rounded-2xl border border-border shadow-xs transition-all",
              aspect === "9:16" ? "max-w-xs aspect-[9/16]" : "w-full aspect-[16/9]"
            )}
            style={{ background: backdrop.bg }}
          >
            {/* Subtle cinematic cut flash on transition */}
            <div
              key={`wipe-${activeVideo.id}-${sceneIdx}`}
              className="video-cut-wipe pointer-events-none absolute inset-0 bg-white z-30"
            />

            {/* Animated layered hills */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 220"
              preserveAspectRatio="none"
              className="demo-hill-breathe absolute inset-x-0 bottom-0 w-full h-[36%] pointer-events-none"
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

            {/* Top Scene Cut & Transition HUD */}
            <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between gap-2 z-20">
              <span className="rounded-full bg-surface-card/92 border border-border px-2.5 py-1 text-[11px] font-semibold text-primary">
                Cut {sceneIdx + 1}/{activeVideo.scenes.length} · {activeScene.title}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-primary/90 px-2.5 py-1 text-[10px] font-semibold text-on-primary">
                  {TRANSITION_LABELS[activeTransition]}
                </span>
                <span className="rounded-full bg-surface-card/92 border border-border px-2 py-1 text-[10px] font-medium text-ink-muted tabular-nums">
                  {activeScene.durationSeconds}s
                </span>
              </div>
            </div>

            {/* Animated Scene Actors + Full Visual Example Icon Cards */}
            <div
              key={`${activeVideo.id}-${activeScene.id}-${sceneIdx}`}
              className={cn(
                `video-anim-${activeTransition}`,
                "relative z-10 h-full w-full flex items-center justify-center px-4 sm:px-7 pt-12 pb-16",
                aspect === "9:16" ? "flex-col gap-3 text-center" : "flex-row gap-5 sm:gap-8"
              )}
            >
              {/* Animated Young-Kid Turio Character */}
              <div className={cn("shrink-0", playing ? "demo-turio-talk" : "turio-hop-in")}>
                <TurioCharacter
                  mood={activeScene.mood}
                  talking={playing}
                  size={aspect === "9:16" ? 96 : 142}
                  className={aspect === "9:16" ? "w-24 h-24" : "w-24 h-24 sm:w-36 sm:h-36"}
                />
              </div>

              {/* Educational Board + Animated Visual Icon Examples */}
              <div className="flex-1 min-w-0 max-w-lg rounded-2xl border-2 border-primary/20 bg-surface-card/95 p-3.5 sm:p-5 shadow-xs space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-primary justify-center sm:justify-start">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary-soft shrink-0">
                      <PropIcon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider truncate">
                      {activeScene.title}
                    </span>
                  </div>
                  {activeScene.boardText && (
                    <p className="text-base sm:text-xl font-bold text-ink leading-snug">
                      {activeScene.boardText}
                    </p>
                  )}
                </div>

                {/* Staggered Animated Visual Example Cards with Icons */}
                {exampleItems.length > 0 ? (
                  <div
                    className={cn(
                      "grid gap-2",
                      aspect === "9:16"
                        ? "grid-cols-1"
                        : exampleItems.length === 3
                        ? "grid-cols-1 sm:grid-cols-3"
                        : "grid-cols-1 sm:grid-cols-2"
                    )}
                  >
                    {exampleItems.map((item, idx) => {
                      const ItemIcon = PROP_ICONS[item.icon] ?? Star;
                      return (
                        <div
                          key={`${activeScene.id}-ex-${idx}`}
                          style={{ animationDelay: `${260 + idx * 240}ms` }}
                          className="video-item-pop rounded-xl border border-primary/15 bg-primary-soft/55 p-2.5 text-left space-y-1"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary">
                              <ItemIcon className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-xs font-bold text-ink leading-tight truncate">
                              {item.label}
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-muted leading-snug">
                            {item.detail}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-ink-muted leading-snug">
                    {activeScene.captionText}
                  </p>
                )}
              </div>
            </div>

            {/* Synced Closed Captions */}
            {captionsOn && (
              <div
                aria-live="polite"
                className="absolute inset-x-4 bottom-3 z-20 mx-auto max-w-xl rounded-lg bg-ink/85 px-3.5 py-2 text-center text-xs sm:text-[13px] font-medium text-white leading-snug"
              >
                {activeScene.narration}
              </div>
            )}

            {/* Continuous Bottom Cut Progress Indicator */}
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/10 z-20 flex gap-0.5">
              {activeVideo.scenes.map((sc, i) => (
                <div key={sc.id} className="flex-1 h-full bg-white/30 overflow-hidden">
                  <div
                    className={cn(
                      "h-full bg-primary transition-all duration-300",
                      i < sceneIdx ? "w-full" : i === sceneIdx ? "w-full opacity-90" : "w-0"
                    )}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Player Controls, Cut Navigation & Audio Mix */}
          <div className="rounded-xl border border-border bg-surface-card p-4 space-y-3.5">
            {/* Clickable Scene Cuts Strip */}
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {activeVideo.scenes.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => jumpToCut(i, playbackMode === "cuts")}
                  className={cn(
                    "shrink-0 rounded-lg border px-2.5 py-1.5 text-left transition cursor-pointer",
                    i === sceneIdx
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border bg-surface text-ink-muted hover:border-primary/40 hover:text-ink"
                  )}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider">
                    Cut {i + 1}
                  </div>
                  <div className="text-xs font-medium truncate max-w-[120px]">
                    {sc.title}
                  </div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-border">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => jumpToCut(Math.max(0, sceneIdx - 1))}
                  disabled={sceneIdx === 0}
                  aria-label="Previous cut"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </Button>
                <Button size="sm" onClick={handlePlayToggle}>
                  {playing ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                  <span>
                    {playing
                      ? "Pause"
                      : playbackMode === "continuous"
                      ? "Play Full Demo"
                      : `Play Cut ${sceneIdx + 1}`}
                  </span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    jumpToCut(
                      (sceneIdx + 1) % activeVideo.scenes.length,
                      playbackMode === "cuts"
                    )
                  }
                  aria-label="Next cut"
                >
                  <span>Next Cut</span>
                  <SkipForward className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSceneIdx(0);
                    setPlaying(true);
                  }}
                  aria-label="Restart from Cut 1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart</span>
                </Button>
              </div>

              {/* Consistent Audio & Accessibility Toggles */}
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
                  {voiceOn ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span>Kid Voice {voiceOn ? "On" : "Off"}</span>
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
                      onClick={() => jumpToCut(i, playbackMode === "cuts")}
                      className={cn(
                        "rounded-lg border p-2.5 text-left transition cursor-pointer",
                        i === sceneIdx
                          ? "border-primary/40 bg-primary-soft/60 text-ink"
                          : "border-transparent bg-surface text-ink-muted hover:bg-surface-muted"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-primary">
                          Cut {i + 1}. {sc.title} ({sc.durationSeconds}s)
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

      {/* Ready-Made Full Demo Presentation Examples */}
      <section className="space-y-3 pt-2">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">
            Full lesson demo examples ({videos.length})
          </h2>
          <span className="text-xs text-ink-muted">
            All examples include icon cards, cuts, full continuation & young-kid Turio voice
          </span>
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
                    {v.scenes.length} cuts · {v.totalSeconds}s
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-ink leading-snug">{v.title}</h3>
                <p className="text-xs text-ink-muted">
                  Young Kid Turio Voice · Full visual examples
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
