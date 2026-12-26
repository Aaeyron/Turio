"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause, X, SkipForward, CheckSquare, Square, Film } from "lucide-react";
import { Badge, Button, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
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
    subtitle: "Full 2-minute walkthrough covering hook, key process, and wrap-up.",
    audience: "High School",
    totalSec: 120,
    selected: true,
    scenes: [
      { id: "sc_o1", label: "Hook", durationSec: 25, caption: "Does a mango tree visit the canteen for lunch?", narration: "\"Good day, Grade 7! Ever wondered how trees eat and grow tall without visiting a canteen?\"" },
      { id: "sc_o2", label: "Inputs", durationSec: 35, caption: "Sunlight + water + carbon dioxide enter the leaf.", narration: "\"Three ingredients power the leaf: sunlight, water from roots, and carbon dioxide from air.\"" },
      { id: "sc_o3", label: "Outputs", durationSec: 35, caption: "Glucose (plant food) + fresh oxygen released.", narration: "\"Inside chlorophyll, plants produce glucose energy and release the oxygen we breathe.\"" },
      { id: "sc_o4", label: "Wrap-up", durationSec: 25, caption: "Sun, water, air go in — sugar and oxygen win.", narration: "\"Repeat with me! Sun, water, air go in — sugar and oxygen win!\"" },
    ],
  },
  {
    id: "vid_ex_1",
    kind: "example",
    title: "Example 1: The mango tree's kitchen",
    subtitle: "Simple animated story explaining chlorophyll for younger learners.",
    audience: "Elementary",
    totalSec: 40,
    selected: true,
    scenes: [
      { id: "sc_e1a", label: "Meet Chef Leaf", durationSec: 20, caption: "Chef Leaf cooks using bright sunlight.", narration: "\"Meet Chef Chlorophyll! No stove needed — just sunshine through the green leaf.\"" },
      { id: "sc_e1b", label: "Plant energy", durationSec: 20, caption: "Sweet glucose + fresh oxygen bubbles.", narration: "\"Chef Leaf whips up glucose so the mango tree grows strong and shares clean air.\"" },
    ],
  },
  {
    id: "vid_ex_2",
    kind: "example",
    title: "Example 2: Why indoor plants lean to windows",
    subtitle: "Short relatable curiosity clip showing sunlight chasing.",
    audience: "High School",
    totalSec: 35,
    selected: true,
    scenes: [
      { id: "sc_e2a", label: "Observation", durationSec: 18, caption: "Why does a houseplant tilt toward the window?", narration: "\"Your houseplant isn't shy — it's leaning closer to capture sunlight.\"" },
      { id: "sc_e2b", label: "Try it", durationSec: 17, caption: "Rotate the pot 180° and watch for three days.", narration: "\"Turn the pot around today and observe the direction it grows by Friday.\"" },
    ],
  },
  {
    id: "vid_ex_3",
    kind: "example",
    title: "Example 3: Local rice & banana farms",
    subtitle: "Community example linking plants to daily food and clean air.",
    audience: "Elementary",
    totalSec: 45,
    selected: false,
    scenes: [
      { id: "sc_e3a", label: "Harvest", durationSec: 22, caption: "From sunshine to warm rice on our table.", narration: "\"Every grain of rice starts with sunshine, rain, and green leaves in our farms.\"" },
      { id: "sc_e3b", label: "Reflection", durationSec: 23, caption: "One tree gives shade, food, and clean air.", narration: "\"Next time you pass a banana or mango tree, thank it for keeping the air fresh.\"" },
    ],
  },
];

export default function VideosPage() {
  const { documents } = useWorkspace();
  const { notify } = useToast();
  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");

  const [videos, setVideos] = useState<VideoCardSpec[]>(SAMPLE_VIDEOS);
  const [selectedPlanId, setSelectedPlanId] = useState(plans[0]?.id ?? "");
  const [visualStyle, setVisualStyle] = useState("Clean illustrated");
  const [voiceTone, setVoiceTone] = useState("Warm teacher");
  const [aspect, setAspect] = useState<"9:16" | "16:9">("9:16");

  const [activeVideo, setActiveVideo] = useState<VideoCardSpec | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);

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
    }, 3600);
    return () => clearTimeout(t);
  }, [playing, activeVideo, sceneIdx]);

  const toggleSelect = (id: string) => {
    setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v)));
  };

  const selectedCount = videos.filter((v) => v.selected).length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Video studio"
        subtitle="Preview an overall topic demo video plus optional short clips per lesson example — no video editing required."
        action={
          <Button
            onClick={() =>
              notify(`Queued ${selectedCount} storyboard(s) (${aspect}, ${voiceTone}). MP4 rendering arrives in Phase 2.`)
            }
          >
            <Film className="w-4 h-4" />
            <span>Queue selected ({selectedCount})</span>
          </Button>
        }
      />

      <p className="text-xs text-on-accent bg-accent-soft px-3.5 py-2.5 rounded-lg inline-block">
        UI preview: Interactive storyboard flow ready before automated MP4 rendering is connected.
      </p>

      {/* Clean Open Settings Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-border">
        <div>
          <FieldLabel htmlFor="vid-plan">Source lesson plan</FieldLabel>
          <select id="vid-plan" value={selectedPlanId} onChange={(e) => setSelectedPlanId(e.target.value)} className={fieldBaseClass}>
            {plans.length === 0 ? <option>Sample Photosynthesis plan</option> : plans.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </div>
        <div>
          <FieldLabel htmlFor="vid-style">Visual style</FieldLabel>
          <select id="vid-style" value={visualStyle} onChange={(e) => setVisualStyle(e.target.value)} className={fieldBaseClass}>
            <option>Clean illustrated</option>
            <option>Storybook</option>
            <option>Whiteboard</option>
          </select>
        </div>
        <div>
          <FieldLabel htmlFor="vid-voice">Narrator voice</FieldLabel>
          <select id="vid-voice" value={voiceTone} onChange={(e) => setVoiceTone(e.target.value)} className={fieldBaseClass}>
            <option>Warm teacher</option>
            <option>Cheerful kuya/ate</option>
            <option>Energetic narrator</option>
          </select>
        </div>
        <div>
          <FieldLabel>Aspect ratio</FieldLabel>
          <div className="grid grid-cols-2 gap-2">
            {(["9:16", "16:9"] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                aria-pressed={aspect === ratio}
                onClick={() => setAspect(ratio)}
                className={cn(
                  "h-10 rounded-lg border text-xs font-medium transition cursor-pointer",
                  aspect === ratio
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-surface text-ink-muted hover:text-ink"
                )}
              >
                {ratio === "9:16" ? "9:16 Phone" : "16:9 Screen"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Clean Hairline List of Videos */}
      <div className="divide-y divide-border border-b border-border">
        {videos.map((v) => (
          <div key={v.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => toggleSelect(v.id)}
                className="mt-0.5 text-primary cursor-pointer shrink-0"
                aria-label={v.selected ? `Deselect ${v.title}` : `Select ${v.title}`}
                aria-pressed={v.selected}
              >
                {v.selected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-ink-muted" />}
              </button>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[15px] font-semibold text-ink">{v.title}</h2>
                  <Badge tone={v.kind === "overall" ? "primary" : "neutral"}>
                    {v.kind === "overall" ? "Overall demo" : "Example clip"}
                  </Badge>
                  <Badge tone="accent">{v.audience}</Badge>
                </div>
                <p className="text-sm text-ink-muted">{v.subtitle}</p>
                <p className="text-xs text-ink-muted">
                  {v.totalSec}s • {v.scenes.length} scenes
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="shrink-0 self-start sm:self-center"
              onClick={() => {
                setActiveVideo(v);
                setSceneIdx(0);
                setPlaying(true);
              }}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Preview</span>
            </Button>
          </div>
        ))}
      </div>

      {/* Minimal Scene Player Modal */}
      {activeVideo && activeVideo.scenes[sceneIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
        >
          <div className="animate-fade-in w-full max-w-xl rounded-2xl border border-border bg-surface p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-ink-muted">{visualStyle} • {voiceTone} • {aspect}</p>
                <h3 className="text-base font-semibold text-ink mt-0.5">{activeVideo.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => { setPlaying(false); setActiveVideo(null); }}
                className="h-8 w-8 flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-surface-muted aspect-[16/9] p-6 flex flex-col items-center justify-center text-center space-y-3 relative">
              <span className="text-xs font-semibold text-primary">
                Scene {sceneIdx + 1} of {activeVideo.scenes.length} — {activeVideo.scenes[sceneIdx].label}
              </span>
              <p className="text-xl font-semibold text-ink max-w-md leading-snug">
                {activeVideo.scenes[sceneIdx].caption}
              </p>
              {captionsOn && (
                <div
                  aria-live="polite"
                  className="absolute inset-x-4 bottom-3 rounded-md bg-black/80 px-3 py-1.5 text-xs font-medium text-white"
                >
                  {activeVideo.scenes[sceneIdx].narration}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={captionsOn}
                  onClick={() => setCaptionsOn((v) => !v)}
                  className={cn(
                    "h-8 rounded-md border px-2.5 text-xs font-semibold transition cursor-pointer",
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
                    "h-8 rounded-md border px-2.5 text-xs font-semibold transition cursor-pointer",
                    showTranscript
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  {showTranscript ? "Hide transcript" : "Show transcript"}
                </button>
              </div>
              <span className="text-xs text-ink-muted">WCAG captions & transcript</span>
            </div>

            {showTranscript && (
              <div className="max-h-36 overflow-y-auto rounded-lg border border-border bg-surface p-3 space-y-2 text-xs">
                {activeVideo.scenes.map((sc, i) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSceneIdx(i)}
                    className={cn(
                      "block w-full rounded-md p-2 text-left transition cursor-pointer",
                      i === sceneIdx ? "bg-primary-soft text-ink" : "text-ink-muted hover:bg-surface-muted"
                    )}
                  >
                    <strong className="text-primary">
                      {i + 1}. {sc.label} ({sc.durationSec}s):
                    </strong>{" "}
                    {sc.narration}
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-1.5">
              {activeVideo.scenes.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSceneIdx(i)}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition cursor-pointer",
                    i === sceneIdx ? "bg-primary" : i < sceneIdx ? "bg-primary/35" : "bg-border"
                  )}
                  aria-label={`Jump to scene ${i + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-ink-muted">{activeVideo.scenes[sceneIdx].durationSec}s scene</span>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => setPlaying((p) => !p)}>
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{playing ? "Pause" : "Play"}</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSceneIdx((i) => (i + 1) % activeVideo.scenes.length)}
                >
                  <SkipForward className="w-3.5 h-3.5" />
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
