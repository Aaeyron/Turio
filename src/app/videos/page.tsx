"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clapperboard,
  Film,
  Play,
  Pause,
  X,
  Sparkles,
  CheckSquare,
  Square,
  Volume2,
  Smartphone,
  Monitor,
  SkipForward,
  Info,
} from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { Badge, Button, Card, FieldLabel, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import type { LessonPlanDoc } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SceneItem {
  id: string;
  label: string;
  durationSec: number;
  caption: string;
  narration: string;
  toneClass: string;
  emoji: string;
}

interface VideoCardSpec {
  id: string;
  kind: "overall" | "example";
  title: string;
  subtitle: string;
  audience: "Elementary" | "High School";
  totalSec: number;
  selected: boolean;
  scenes: SceneItem[];
}

const SAMPLE_VIDEOS: VideoCardSpec[] = [
  {
    id: "vid_overall",
    kind: "overall",
    title: "Overall topic demo video — Photosynthesis",
    subtitle: "Full 2-minute walkthrough covering the hook, leaf recipe, and exit ticket.",
    audience: "High School",
    totalSec: 120,
    selected: true,
    scenes: [
      {
        id: "sc_o1",
        label: "Hook & greeting",
        durationSec: 25,
        caption: "Wait… does a mango tree line up at the canteen for lunch?",
        narration: "\"Good day, Grade 7! Ever wondered how trees eat and grow tall without visiting a canteen? Let's peek inside a green leaf!\"",
        toneClass: "bg-primary-container text-on-primary-container",
        emoji: "🌳",
      },
      {
        id: "sc_o2",
        label: "Inputs going in",
        durationSec: 35,
        caption: "Sunlight + water + carbon dioxide enter the leaf kitchen.",
        narration: "\"Three simple ingredients power the leaf kitchen: bright sunlight, water from the roots, and carbon dioxide from the air.\"",
        toneClass: "bg-secondary-container text-on-secondary-container",
        emoji: "☀️",
      },
      {
        id: "sc_o3",
        label: "Outputs coming out",
        durationSec: 35,
        caption: "Glucose (plant food) + fresh oxygen we breathe.",
        narration: "\"Inside chlorophyll, plants turn those ingredients into sweet glucose energy and release oxygen—our fresh air!\"",
        toneClass: "bg-tertiary-container text-on-tertiary-container",
        emoji: "💨",
      },
      {
        id: "sc_o4",
        label: "Wrap-up chant",
        durationSec: 25,
        caption: "Sun, water, air go in — sugar and oxygen win!",
        narration: "\"Repeat with me! Sun, water, air go in—sugar and oxygen win! Awesome job, future scientists!\"",
        toneClass: "bg-coral-container text-on-coral-container",
        emoji: "🎉",
      },
    ],
  },
  {
    id: "vid_ex_1",
    kind: "example",
    title: "Example 1: The mango tree's secret kitchen",
    subtitle: "Playful story explaining chlorophyll like a friendly chef inside a leaf.",
    audience: "Elementary",
    totalSec: 40,
    selected: true,
    scenes: [
      {
        id: "sc_e1a",
        label: "Meet Chef Leaf",
        durationSec: 20,
        caption: "Hi! I'm Chef Leaf — I cook using sunlight!",
        narration: "\"Meet Chef Chlorophyll! No gas stove needed—just friendly sunshine pouring through the green kitchen window.\"",
        toneClass: "bg-primary-container text-on-primary-container",
        emoji: "👨‍🍳",
      },
      {
        id: "sc_e1b",
        label: "Yummy glucose",
        durationSec: 20,
        caption: "Out pops sweet plant energy + oxygen bubbles.",
        narration: "\"Poof! Chef Leaf whips up sweet glucose so the mango tree grows strong and shares crisp oxygen with us.\"",
        toneClass: "bg-secondary-container text-on-secondary-container",
        emoji: "🥭",
      },
    ],
  },
  {
    id: "vid_ex_2",
    kind: "example",
    title: "Example 2: Why indoor plants lean to windows",
    subtitle: "Relatable curiosity clip showing phototropism and sunlight chasing.",
    audience: "High School",
    totalSec: 35,
    selected: true,
    scenes: [
      {
        id: "sc_e2a",
        label: "Real-life clue",
        durationSec: 18,
        caption: "Notice your plant tilting toward the window? Here's why.",
        narration: "\"Your house plant isn't shy—it's leaning closer to capture every bit of sunlight it needs for photosynthesis.\"",
        toneClass: "bg-tertiary-container text-on-tertiary-container",
        emoji: "🪴",
      },
      {
        id: "sc_e2b",
        label: "Quick challenge",
        durationSec: 17,
        caption: "Rotate a potted plant 180° this week and observe.",
        narration: "\"Turn the pot around today and watch what happens in three days. Science is happening right on your windowsill!\"",
        toneClass: "bg-primary-container text-on-primary-container",
        emoji: "🔎",
      },
    ],
  },
  {
    id: "vid_ex_3",
    kind: "example",
    title: "Example 3: Rice & banana farms in our barangay",
    subtitle: "Local example connecting plants to everyday food and clean air.",
    audience: "Elementary",
    totalSec: 45,
    selected: false,
    scenes: [
      {
        id: "sc_e3a",
        label: "Local harvest",
        durationSec: 22,
        caption: "From golden sunshine to warm rice on our table.",
        narration: "\"Every spoonful of rice starts with sunshine, rain, and tiny green leaves working quietly in our local farms.\"",
        toneClass: "bg-secondary-container text-on-secondary-container",
        emoji: "🌾",
      },
      {
        id: "sc_e3b",
        label: "Thank a tree",
        durationSec: 23,
        caption: "One tree gives shade, food, and clean air every day.",
        narration: "\"Next time you walk home under a banana or mango tree, give it a tiny thank-you!\"",
        toneClass: "bg-coral-container text-on-coral-container",
        emoji: "💚",
      },
    ],
  },
];

export default function VideosPage() {
  const { documents } = useWorkspace();
  const { notify } = useToast();
  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");

  const [videos, setVideos] = useState<VideoCardSpec[]>(SAMPLE_VIDEOS);
  const [selectedPlanId, setSelectedPlanId] = useState(plans[0]?.id ?? "");
  const [visualStyle, setVisualStyle] = useState<"Storybook" | "Comic" | "Cozy board">("Storybook");
  const [voiceTone, setVoiceTone] = useState<"Warm teacher" | "Cheerful kuya/ate" | "Energetic">("Warm teacher");
  const [aspect, setAspect] = useState<"9:16" | "16:9">("9:16");

  const [activeVideo, setActiveVideo] = useState<VideoCardSpec | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing || !activeVideo) return;
    const t = setTimeout(() => {
      setSceneIdx((prev) => {
        if (prev + 1 >= activeVideo.scenes.length) {
          setPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 3800);
    return () => clearTimeout(t);
  }, [playing, activeVideo, sceneIdx]);

  const toggleSelect = (id: string) => {
    setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v)));
  };

  const selectedCount = videos.filter((v) => v.selected).length;

  const openPreview = (v: VideoCardSpec) => {
    setActiveVideo(v);
    setSceneIdx(0);
    setPlaying(true);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-outline-variant/80 bg-berry-container/55 p-5 sm:p-7 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <TurioMascot mood="cheering" size={72} animate />
            <div className="space-y-1">
              <Badge tone="berry">
                <Clapperboard className="w-3.5 h-3.5" />
                <span>UI preview • no editing skills needed</span>
              </Badge>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
                Demo & short example video studio
              </h1>
              <p className="text-sm text-on-surface-variant max-w-[60ch]">
                Choose an overall topic demo video plus optional short clips for each example
                in your lesson plan, tuned for elementary and high school learners.
              </p>
            </div>
          </div>
          <Link
            href="/studio"
            className="shrink-0 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-surface-container-lowest border border-outline-variant px-5 py-2.5 text-sm font-bold text-on-surface hover:bg-surface-container-low transition"
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Back to Ask Turio</span>
          </Link>
        </div>
      </section>

      <Card tone="secondary" className="p-4 flex items-start gap-3 text-xs font-semibold">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Frontend UI/UX preview:</strong> Preview the storyboard selection, visual styles,
          and animated scene player now. Automated MP4 video rendering connects in Phase 2.
        </span>
      </Card>

      <Card className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <FieldLabel htmlFor="video-plan">Source lesson plan</FieldLabel>
          <select
            id="video-plan"
            value={selectedPlanId}
            onChange={(e) => setSelectedPlanId(e.target.value)}
            className={fieldBaseClass}
          >
            {plans.length === 0 ? (
              <option>Sample Photosynthesis plan</option>
            ) : (
              plans.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))
            )}
          </select>
        </div>

        <div>
          <FieldLabel>Visual style</FieldLabel>
          <div className="grid grid-cols-3 gap-1.5">
            {(["Storybook", "Comic", "Cozy board"] as const).map((st) => (
              <button
                type="button"
                key={st}
                aria-pressed={visualStyle === st}
                onClick={() => setVisualStyle(st)}
                className={cn(
                  "min-h-11 rounded-2xl border px-1 text-[11px] font-bold transition cursor-pointer",
                  visualStyle === st
                    ? "bg-berry-container border-berry/40 text-on-berry-container"
                    : "bg-surface-container-low border-outline-variant text-on-surface-variant"
                )}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="video-voice">Narrator voice</FieldLabel>
          <select
            id="video-voice"
            value={voiceTone}
            onChange={(e) => setVoiceTone(e.target.value as typeof voiceTone)}
            className={fieldBaseClass}
          >
            <option>Warm teacher</option>
            <option>Cheerful kuya/ate</option>
            <option>Energetic</option>
          </select>
        </div>

        <div>
          <FieldLabel>Screen format</FieldLabel>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={aspect === "9:16"}
              onClick={() => setAspect("9:16")}
              className={cn(
                "inline-flex min-h-11 items-center justify-center gap-1 rounded-2xl border text-xs font-bold transition cursor-pointer",
                aspect === "9:16"
                  ? "bg-primary-container border-primary/40 text-on-primary-container"
                  : "bg-surface-container-low border-outline-variant text-on-surface-variant"
              )}
            >
              <Smartphone className="w-3.5 h-3.5" /> 9:16
            </button>
            <button
              type="button"
              aria-pressed={aspect === "16:9"}
              onClick={() => setAspect("16:9")}
              className={cn(
                "inline-flex min-h-11 items-center justify-center gap-1 rounded-2xl border text-xs font-bold transition cursor-pointer",
                aspect === "16:9"
                  ? "bg-tertiary-container border-tertiary/40 text-on-tertiary-container"
                  : "bg-surface-container-low border-outline-variant text-on-surface-variant"
              )}
            >
              <Monitor className="w-3.5 h-3.5" /> 16:9
            </button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">
              Pick videos to include ({selectedCount} of {videos.length})
            </h2>
            <p className="text-xs text-on-surface-variant">
              Students can keep just the overall demo video or add short clips per example.
            </p>
          </div>
          <Button
            type="button"
            onClick={() =>
              notify(
                `Queued ${selectedCount} storyboard(s) (${visualStyle}, ${aspect}, ${voiceTone}). MP4 rendering arrives in Phase 2.`,
                "sparkle"
              )
            }
          >
            <Film className="w-4 h-4" />
            <span>Queue selected ({selectedCount})</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {videos.map((v) => {
            const firstScene = v.scenes[0];
            return (
              <Card
                key={v.id}
                className={cn(
                  "p-4 flex flex-col justify-between gap-3.5 transition",
                  v.selected ? "border-berry/45" : "opacity-85"
                )}
              >
                <button
                  type="button"
                  onClick={() => openPreview(v)}
                  className={cn(
                    "group relative w-full overflow-hidden rounded-2xl aspect-[16/9] flex flex-col items-center justify-center p-5 text-center cursor-pointer",
                    firstScene.toneClass
                  )}
                >
                  <span className="text-5xl mb-2 transition group-hover:scale-110">
                    {firstScene.emoji}
                  </span>
                  <div className="font-display text-base font-bold leading-snug max-w-sm">
                    {firstScene.caption}
                  </div>
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="rounded-full bg-surface-container-lowest/90 text-on-surface px-2.5 py-0.5 text-[11px] font-bold">
                      {v.kind === "overall" ? "Overall demo" : "Short clip"}
                    </span>
                    <span className="rounded-full bg-surface-container-lowest/90 text-on-surface px-2 py-0.5 text-[11px] font-bold">
                      {v.totalSec}s
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-on-surface text-surface shadow-pill transition group-hover:scale-110">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </button>

                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold text-on-surface leading-snug">
                        {v.title}
                      </h3>
                      <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                        {v.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSelect(v.id)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-surface-container-low cursor-pointer"
                      aria-label={v.selected ? "Deselect video" : "Select video"}
                      aria-pressed={v.selected}
                    >
                      {v.selected ? (
                        <CheckSquare className="w-5 h-5 text-berry" />
                      ) : (
                        <Square className="w-5 h-5 text-on-surface-variant" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge tone={v.audience === "Elementary" ? "secondary" : "tertiary"}>
                        {v.audience}
                      </Badge>
                      <Badge tone="neutral">{v.scenes.length} scenes</Badge>
                    </div>
                    <Button variant="tonal" size="sm" onClick={() => openPreview(v)}>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Preview</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Animated Scene Player Modal */}
      {activeVideo && activeVideo.scenes[sceneIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="animate-turio-pop w-full max-w-2xl rounded-[28px] border border-outline-variant bg-surface p-5 sm:p-6 shadow-float space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-berry">
                  Storyboard preview • {visualStyle} • {voiceTone}
                </p>
                <h3 className="font-display text-lg font-bold text-on-surface">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setActiveVideo(null);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className={cn(
                "relative rounded-3xl aspect-[16/9] p-6 sm:p-8 flex flex-col items-center justify-center text-center transition-colors duration-300",
                activeVideo.scenes[sceneIdx].toneClass
              )}
            >
              <span className="text-6xl sm:text-7xl animate-turio-bob mb-3">
                {activeVideo.scenes[sceneIdx].emoji}
              </span>
              <div className="font-display text-xl sm:text-2xl font-bold leading-snug max-w-lg">
                {activeVideo.scenes[sceneIdx].caption}
              </div>
              <span className="absolute top-3 left-3 rounded-full bg-surface-container-lowest/90 text-on-surface px-3 py-1 text-[11px] font-bold">
                Scene {sceneIdx + 1} of {activeVideo.scenes.length} • {activeVideo.scenes[sceneIdx].label}
              </span>
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-surface-container-lowest/90 text-on-surface px-2.5 py-1 text-[11px] font-bold">
                <Volume2 className="w-3 h-3" /> {aspect}
              </span>
            </div>

            <Card tone="low" className="p-4 text-sm text-on-surface">
              <span className="text-xs font-bold text-primary block mb-1">
                Narration script
              </span>
              {activeVideo.scenes[sceneIdx].narration}
            </Card>

            <div className="flex items-center gap-1.5">
              {activeVideo.scenes.map((sc, i) => (
                <button
                  type="button"
                  key={sc.id}
                  onClick={() => setSceneIdx(i)}
                  className={cn(
                    "h-2.5 flex-1 rounded-full transition cursor-pointer",
                    i === sceneIdx ? "bg-primary" : i < sceneIdx ? "bg-primary/40" : "bg-surface-container-high"
                  )}
                  aria-label={`Jump to scene ${i + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-on-surface-variant">
                {activeVideo.scenes[sceneIdx].durationSec}s scene
              </span>
              <div className="flex items-center gap-2">
                <Button onClick={() => setPlaying((p) => !p)}>
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  <span>{playing ? "Pause" : "Play preview"}</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSceneIdx((i) => (i + 1) % activeVideo.scenes.length)}
                >
                  <SkipForward className="w-4 h-4" />
                  <span>Next</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
