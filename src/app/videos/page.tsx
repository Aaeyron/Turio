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
  bg: string;
  accent: string;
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
    title: "Overall Topic Demo Video — Photosynthesis",
    subtitle: "Full 2-minute walkthrough summarizing the lesson hook, leaf recipe & exit ticket",
    audience: "High School",
    totalSec: 120,
    selected: true,
    scenes: [
      {
        id: "sc_o1",
        label: "Hook & Greeting",
        durationSec: 25,
        caption: "Wait… does a mango tree line up at the canteen for lunch? 🌱",
        narration: "\"Good day, Grade 7! Ever wondered how trees eat and grow tall without visiting a canteen? Let's peek inside a green leaf!\"",
        bg: "#E7F4F0",
        accent: "#2F7D6D",
        emoji: "🌳",
      },
      {
        id: "sc_o2",
        label: "Inputs Going IN",
        durationSec: 35,
        caption: "Sunlight + Water + Carbon Dioxide enter the Leaf Kitchen!",
        narration: "\"Three simple ingredients power the leaf kitchen: bright sunlight, water from the roots, and carbon dioxide from the air.\"",
        bg: "#FFF6DF",
        accent: "#C9880C",
        emoji: "☀️",
      },
      {
        id: "sc_o3",
        label: "Outputs Coming OUT",
        durationSec: 35,
        caption: "Glucose (plant food!) + Fresh Oxygen we breathe!",
        narration: "\"Inside chlorophyll, plants turn those ingredients into sweet glucose energy and release oxygen—our fresh air!\"",
        bg: "#EFEFFD",
        accent: "#6355C7",
        emoji: "💨",
      },
      {
        id: "sc_o4",
        label: "Wrap-Up Chant",
        durationSec: 25,
        caption: "Sun, Water, Air go IN — Sugar & Oxygen WIN! ✨",
        narration: "\"Repeat with me! Sun, water, air go in—sugar and oxygen win! Awesome job, future scientists!\"",
        bg: "#FFECE8",
        accent: "#D15B47",
        emoji: "🎉",
      },
    ],
  },
  {
    id: "vid_ex_1",
    kind: "example",
    title: "Example 1: The Mango Tree's Secret Kitchen",
    subtitle: "Playful animated story explaining chlorophyll like a cozy chef inside a leaf",
    audience: "Elementary",
    totalSec: 40,
    selected: true,
    scenes: [
      {
        id: "sc_e1a",
        label: "Meet Chef Leaf",
        durationSec: 20,
        caption: "Hi! I'm Chef Leaf — I cook using SUNLIGHT! 🍃",
        narration: "\"Meet Chef Chlorophyll! No gas stove needed—just friendly sunshine pouring through the green kitchen window.\"",
        bg: "#E7F4F0",
        accent: "#2F7D6D",
        emoji: "👨‍🍳",
      },
      {
        id: "sc_e1b",
        label: "Yummy Glucose",
        durationSec: 20,
        caption: "Out pops sweet plant energy + oxygen bubbles!",
        narration: "\"Poof! Chef Leaf whips up sweet glucose so the mango tree grows strong and shares crisp oxygen with us.\"",
        bg: "#FFF6DF",
        accent: "#C9880C",
        emoji: "🥭",
      },
    ],
  },
  {
    id: "vid_ex_2",
    kind: "example",
    title: "Example 2: Why Indoor Plants Lean to Windows",
    subtitle: "Relatable classroom curiosity clip showing phototropism & sunlight chasing",
    audience: "High School",
    totalSec: 35,
    selected: true,
    scenes: [
      {
        id: "sc_e2a",
        label: "Real-Life Clue",
        durationSec: 18,
        caption: "Notice your plant tilting toward the window? Here's why!",
        narration: "\"Your house plant isn't shy—it's leaning closer to capture every bit of sunlight it needs for photosynthesis.\"",
        bg: "#EFEFFD",
        accent: "#6355C7",
        emoji: "🪴",
      },
      {
        id: "sc_e2b",
        label: "Quick Challenge",
        durationSec: 17,
        caption: "Try rotating a potted plant 180° this week & observe!",
        narration: "\"Turn the pot around today and watch what happens in three days. Science is happening right on your windowsill!\"",
        bg: "#E7F4F0",
        accent: "#2F7D6D",
        emoji: "🔎",
      },
    ],
  },
  {
    id: "vid_ex_3",
    kind: "example",
    title: "Example 3: Rice & Banana Farms in Our Barangay",
    subtitle: "Community-contextualized example connecting plants to local food & clean air",
    audience: "Elementary",
    totalSec: 45,
    selected: false,
    scenes: [
      {
        id: "sc_e3a",
        label: "Local Harvest",
        durationSec: 22,
        caption: "From golden sunshine to warm rice on our table! 🌾",
        narration: "\"Every spoonful of rice starts with sunshine, rain, and tiny green leaves working quietly in our local farms.\"",
        bg: "#FFF6DF",
        accent: "#C96A2E",
        emoji: "🌾",
      },
      {
        id: "sc_e3b",
        label: "Thank a Tree",
        durationSec: 23,
        caption: "One tree gives shade, food & clean air every day!",
        narration: "\"Next time you walk home under a banana or mango tree, give it a tiny mental thank-you!\"",
        bg: "#FFECE8",
        accent: "#D15B47",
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
  const [visualStyle, setVisualStyle] = useState<"Storybook" | "Comic" | "Cozy Board">("Storybook");
  const [voiceTone, setVoiceTone] = useState<"Warm Teacher" | "Cheerful Kuya/Ate" | "Energetic">("Warm Teacher");
  const [aspect, setAspect] = useState<"9:16" | "16:9">("9:16");

  // Interactive Scene Player modal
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
    setVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v))
    );
  };

  const selectedCount = videos.filter((v) => v.selected).length;

  const openPreview = (v: VideoCardSpec) => {
    setActiveVideo(v);
    setSceneIdx(0);
    setPlaying(true);
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="rounded-[2rem] border-2 border-[#F5CBE0] bg-[#FDF0F6] p-5 sm:p-7 shadow-cozy">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <TurioMascot mood="cheering" size={76} animate />
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#F5CBE0] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#A63D6D]">
                <Clapperboard className="w-3.5 h-3.5" />
                <span>UI Preview • No Editing Skills Needed</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A2522]">
                AI Demo & Short Example Video Studio
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[#6B3B52] max-w-2xl">
                Pick an overall topic demo video plus optional short, engaging clips for{" "}
                <strong>each example in your lesson plan</strong> — specially crafted for
                Elementary and High School learners.
              </p>
            </div>
          </div>
          <Link
            href="/studio"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C74A83] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-pill hover:bg-[#AE3C70]"
          >
            <Sparkles className="w-4 h-4 text-[#F4B942]" />
            <span>Back to Ask Turio</span>
          </Link>
        </div>
      </section>

      {/* Honest Preview Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#F5DF9E] bg-[#FFF6DF] px-4 py-3 text-xs font-semibold text-[#7D5708]">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Frontend UI/UX Preview:</strong> This studio lets you preview and test the full
          storyboard, selection toggles, style controls, and animated scene playback flow before we connect an AI video-rendering API (TTS + animated scenes → MP4).
        </span>
      </div>

      {/* Style Controls Bar */}
      <section className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C7E73]">
            Source Lesson Plan
          </label>
          <select
            value={selectedPlanId}
            onChange={(e) => setSelectedPlanId(e.target.value)}
            className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2 text-xs font-bold"
          >
            {plans.length === 0 ? (
              <option>Sample Photosynthesis Plan</option>
            ) : (
              plans.map((p) => (
                <option key={p.id} value={p.id}>
                  📘 {p.title}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C7E73]">
            Visual Style
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(["Storybook", "Comic", "Cozy Board"] as const).map((st) => (
              <button
                type="button"
                key={st}
                onClick={() => setVisualStyle(st)}
                className={cn(
                  "rounded-xl border py-2 text-[10px] font-extrabold cursor-pointer",
                  visualStyle === st
                    ? "bg-[#FDF0F6] border-[#DF6C9F] text-[#9A2F61]"
                    : "bg-[#FFFBF5] border-[#EFE6DA] text-[#5C524A]"
                )}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C7E73]">
            Narrator Voice
          </label>
          <select
            value={voiceTone}
            onChange={(e) => setVoiceTone(e.target.value as typeof voiceTone)}
            className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2 text-xs font-bold"
          >
            <option>Warm Teacher</option>
            <option>Cheerful Kuya/Ate</option>
            <option>Energetic</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C7E73]">
            Screen Format
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setAspect("9:16")}
              className={cn(
                "inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-extrabold cursor-pointer",
                aspect === "9:16"
                  ? "bg-[#E7F4F0] border-[#2F7D6D] text-[#1F5E50]"
                  : "bg-[#FFFBF5] border-[#EFE6DA] text-[#5C524A]"
              )}
            >
              <Smartphone className="w-3.5 h-3.5" /> 9:16 Phone
            </button>
            <button
              type="button"
              onClick={() => setAspect("16:9")}
              className={cn(
                "inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-extrabold cursor-pointer",
                aspect === "16:9"
                  ? "bg-[#EFEFFD] border-[#7C6EE6] text-[#4539A5]"
                  : "bg-[#FFFBF5] border-[#EFE6DA] text-[#5C524A]"
              )}
            >
              <Monitor className="w-3.5 h-3.5" /> 16:9 Screen
            </button>
          </div>
        </div>
      </section>

      {/* Overall Video + Per-Example Video Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#2A2522]">
              Pick Videos to Include ({selectedCount}/{videos.length} selected)
            </h2>
            <p className="text-xs font-medium text-[#6D625A]">
              Students can choose just the overall demo video, or add short engaging clips per lesson example.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              notify(
                `Queued ${selectedCount} storyboard(s) in ${visualStyle} • ${aspect} (${voiceTone}) — AI MP4 rendering coming in Phase 2!`,
                "sparkle"
              )
            }
            className="inline-flex items-center gap-2 rounded-2xl bg-[#2F7D6D] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-pill hover:bg-[#236154] cursor-pointer"
          >
            <Film className="w-4 h-4" />
            <span>Queue Selected ({selectedCount})</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {videos.map((v) => {
            const firstScene = v.scenes[0];
            return (
              <div
                key={v.id}
                className={cn(
                  "rounded-3xl border-2 bg-white p-4 shadow-cozy transition flex flex-col justify-between gap-3.5",
                  v.selected ? "border-[#DF6C9F]" : "border-[#EFE6DA] opacity-85"
                )}
              >
                {/* Fake cute thumbnail preview */}
                <button
                  type="button"
                  onClick={() => openPreview(v)}
                  className="group relative w-full overflow-hidden rounded-2xl aspect-[16/9] flex flex-col items-center justify-center p-5 text-center cursor-pointer"
                  style={{ backgroundColor: firstScene.bg }}
                >
                  <span className="text-4xl sm:text-5xl mb-2 transition group-hover:scale-110">
                    {firstScene.emoji}
                  </span>
                  <div
                    className="font-display text-sm sm:text-base font-bold leading-snug max-w-sm"
                    style={{ color: firstScene.accent }}
                  >
                    {firstScene.caption}
                  </div>
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[10px] font-extrabold",
                        v.kind === "overall"
                          ? "bg-[#C74A83] text-white"
                          : "bg-white text-[#7D5708]"
                      )}
                    >
                      {v.kind === "overall" ? "Overall Demo Video" : "Short Example Clip"}
                    </span>
                    <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-extrabold text-[#2A2522]">
                      {v.totalSec}s
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#2A2522]/85 text-white shadow-md transition group-hover:scale-110">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </button>

                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#2A2522] leading-snug">
                        {v.title}
                      </h3>
                      <p className="text-xs font-medium text-[#6D625A] mt-0.5">
                        {v.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSelect(v.id)}
                      className="shrink-0 p-1 text-[#A63D6D] cursor-pointer"
                      aria-label="Toggle video selection"
                    >
                      {v.selected ? (
                        <CheckSquare className="w-5 h-5" />
                      ) : (
                        <Square className="w-5 h-5 text-[#B5A99E]" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-extrabold",
                          v.audience === "Elementary"
                            ? "bg-[#FFF6DF] text-[#7D5708]"
                            : "bg-[#EFEFFD] text-[#4539A5]"
                        )}
                      >
                        {v.audience} Vibe
                      </span>
                      <span className="rounded-full bg-[#F7F0E6] px-2.5 py-0.5 text-[10px] font-bold text-[#5C524A]">
                        {v.scenes.length} scenes
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openPreview(v)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#FDF0F6] px-3 py-1 text-[11px] font-extrabold text-[#9A2F61] hover:brightness-96 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Preview Storyboard</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Animated Scene Player Modal */}
      {activeVideo && activeVideo.scenes[sceneIdx] && (
        <div className="fixed inset-0 z-50 bg-[#1B1816]/90 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="animate-turio-pop w-full max-w-2xl rounded-3xl bg-[#FFFBF5] p-5 sm:p-6 shadow-cozy-lg space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#A63D6D]">
                  Storyboard Preview • {visualStyle} • {voiceTone}
                </div>
                <h3 className="font-display text-lg font-bold text-[#2A2522]">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setActiveVideo(null);
                }}
                className="rounded-full p-2 text-[#6D625A] hover:bg-[#EFE6DA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scene Frame */}
            <div
              className="relative rounded-3xl aspect-[16/9] p-6 sm:p-8 flex flex-col items-center justify-center text-center transition-colors duration-500"
              style={{ backgroundColor: activeVideo.scenes[sceneIdx].bg }}
            >
              <span className="text-6xl sm:text-7xl animate-turio-bob mb-3">
                {activeVideo.scenes[sceneIdx].emoji}
              </span>
              <div
                className="font-display text-xl sm:text-2xl font-bold leading-snug max-w-lg"
                style={{ color: activeVideo.scenes[sceneIdx].accent }}
              >
                {activeVideo.scenes[sceneIdx].caption}
              </div>
              <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold text-[#2A2522]">
                Scene {sceneIdx + 1} / {activeVideo.scenes.length} • {activeVideo.scenes[sceneIdx].label}
              </span>
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold text-[#5C524A]">
                <Volume2 className="w-3 h-3" /> {aspect}
              </span>
            </div>

            {/* Narration Script */}
            <div className="rounded-2xl bg-[#E7F4F0]/60 border border-[#C7E5DC] p-3.5 text-xs sm:text-sm font-semibold text-[#1F5E50]">
              <span className="text-[10px] font-extrabold uppercase tracking-wider block mb-0.5 text-[#2F7D6D]">
                AI Narration Script
              </span>
              {activeVideo.scenes[sceneIdx].narration}
            </div>

            {/* Scene Progress & Controls */}
            <div className="flex items-center gap-1.5">
              {activeVideo.scenes.map((sc, i) => (
                <button
                  type="button"
                  key={sc.id}
                  onClick={() => setSceneIdx(i)}
                  className={cn(
                    "h-2 flex-1 rounded-full transition cursor-pointer",
                    i === sceneIdx ? "bg-[#C74A83]" : i < sceneIdx ? "bg-[#F0A6C7]" : "bg-[#EFE6DA]"
                  )}
                  aria-label={`Jump to scene ${i + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8C7E73]">
                {activeVideo.scenes[sceneIdx].durationSec}s scene duration
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-[#C74A83] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  <span>{playing ? "Pause" : "Play Preview"}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSceneIdx((i) => (i + 1) % activeVideo.scenes.length)
                  }
                  className="inline-flex items-center gap-1 rounded-2xl border border-[#EFE6DA] bg-white px-3.5 py-2.5 text-xs font-bold cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" /> Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
