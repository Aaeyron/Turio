"use client";

import React, { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  X,
  Timer,
} from "lucide-react";
import { ExportMenu } from "@/components/ExportMenu";
import { TurioMascot } from "@/components/TurioMascot";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { DemoScriptDoc } from "@/lib/types";
import { cn, createId, formatTimer } from "@/lib/utils";

export default function DemoEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { ready, getDocumentById, saveDocument } = useWorkspace();

  const existing = getDocumentById(id);
  const [draft, setDraft] = useState<DemoScriptDoc | null>(null);
  const [dirty, setDirty] = useState(false);

  // Rehearsal teleprompter state
  const [rehearsing, setRehearsing] = useState(false);
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (existing && existing.type === "demo_script" && !draft) {
      setDraft(structuredClone(existing));
    }
  }, [existing, draft]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const phaseRanges = useMemo(() => {
    if (!draft) return [];
    let acc = 0;
    return draft.content.phases.map((p) => {
      const start = acc;
      const end = acc + p.minutes * 60;
      acc = end;
      return { id: p.id, start, end };
    });
  }, [draft]);

  if (!ready) {
    return <div className="h-96 animate-pulse rounded-3xl bg-[#F3EBE0]" />;
  }

  if (!draft) {
    return (
      <div className="rounded-3xl border border-[#EFE6DA] bg-white p-10 text-center space-y-3">
        <TurioMascot mood="thinking" size={76} className="mx-auto" />
        <h2 className="font-display text-xl font-bold">Demo script not found</h2>
        <Link href="/demos" className="text-sm font-bold text-[#D15B47] underline">
          Return to Demo Studio
        </Link>
      </div>
    );
  }

  const c = draft.content;
  const plannedMinutes = c.phases.reduce((sum, p) => sum + (Number(p.minutes) || 0), 0);
  const totalSec = c.totalMinutes * 60;
  const remainingSec = Math.max(0, totalSec - elapsedSec);
  const activePhaseIdx = phaseRanges.findIndex((r) => elapsedSec >= r.start && elapsedSec < r.end);
  const currentPhaseIndex = activePhaseIdx === -1 ? c.phases.length - 1 : activePhaseIdx;

  const patchDraft = (fn: (prev: DemoScriptDoc) => DemoScriptDoc) => {
    setDraft((prev) => (prev ? fn(prev) : prev));
    setDirty(true);
  };

  const handleSave = async () => {
    await saveDocument(draft);
    setDirty(false);
  };

  const toggleCheck = (mcId: string) => {
    patchDraft((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        materialsChecklist: prev.content.materialsChecklist.map((m) =>
          m.id === mcId ? { ...m, checked: !m.checked } : m
        ),
      },
    }));
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/demos"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#EFE6DA] bg-white text-[#5C524A]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <input
            value={draft.title}
            onChange={(e) => patchDraft((p) => ({ ...p, title: e.target.value }))}
            className="font-display text-xl sm:text-2xl font-bold text-[#2A2522] bg-transparent border-b-2 border-transparent focus:border-[#F07F6B] focus:outline-none min-w-0 flex-1"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setRehearsing(true);
              setRunning(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#F07F6B] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-pill hover:bg-[#DC6B57] cursor-pointer"
          >
            <Timer className="w-4 h-4" />
            <span>Rehearse Mode</span>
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

      {/* Pep Talk & Time Budget Bar */}
      <div className="rounded-3xl border-2 border-[#FAD1C8] bg-[#FFECE8]/65 p-5 space-y-3">
        <div className="flex items-start gap-3">
          <TurioMascot mood="cheering" size={48} />
          <div className="flex-1 space-y-1">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#B94C38]">
              Pep Talk Before You Start
            </div>
            <textarea
              rows={2}
              value={c.openingAffirmation}
              onChange={(e) =>
                patchDraft((p) => ({
                  ...p,
                  content: { ...p.content, openingAffirmation: e.target.value },
                }))
              }
              className="w-full rounded-xl bg-white/85 px-3 py-2 text-sm font-semibold text-[#2A2522] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-[#5C524A]">
              Run-of-Show Pacing: {plannedMinutes} min planned / {c.totalMinutes} min target
            </span>
            <span className={plannedMinutes > c.totalMinutes ? "text-[#B94C38]" : "text-[#2F7D6D]"}>
              {plannedMinutes > c.totalMinutes
                ? `+${plannedMinutes - c.totalMinutes}m over budget`
                : plannedMinutes === c.totalMinutes
                  ? "Exact match! ✨"
                  : `${c.totalMinutes - plannedMinutes}m cushion`}
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-white">
            {c.phases.map((p, i) => {
              const palette = ["#2F7D6D", "#F4B942", "#7C6EE6", "#F07F6B", "#52AE7F", "#E39B38", "#6355C7"];
              const pct = plannedMinutes > 0 ? (p.minutes / plannedMinutes) * 100 : 0;
              return (
                <div
                  key={p.id}
                  style={{ width: `${pct}%`, backgroundColor: palette[i % palette.length] }}
                  title={`${p.phaseName}: ${p.minutes} min`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Phase Script Cards */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#2A2522]">
            Script & Teaching Cues
          </h2>
          <button
            type="button"
            onClick={() =>
              patchDraft((p) => ({
                ...p,
                content: {
                  ...p.content,
                  phases: [
                    ...p.content.phases,
                    {
                      id: createId("ph"),
                      phaseName: "New Demo Phase",
                      minutes: 5,
                      teacherScript: "\"Type your friendly cue here...\"",
                      expectedStudentResponse: "Expected learner reaction...",
                      slideOrBoardCue: "Slide / board note",
                      classroomTip: "Encouraging delivery tip",
                    },
                  ],
                },
              }))
            }
            className="inline-flex items-center gap-1 rounded-full bg-[#FFECE8] px-3 py-1.5 text-xs font-extrabold text-[#B94C38] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Phase
          </button>
        </div>

        {c.phases.map((phase, idx) => (
          <div
            key={phase.id}
            className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F07F6B] text-xs font-extrabold text-white">
                  {idx + 1}
                </span>
                <input
                  value={phase.phaseName}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.phases];
                      next[idx] = { ...next[idx], phaseName: e.target.value };
                      return { ...p, content: { ...p.content, phases: next } };
                    })
                  }
                  className="font-display text-lg font-bold text-[#2A2522] bg-transparent focus:outline-none flex-1"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={phase.minutes}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.phases];
                      next[idx] = { ...next[idx], minutes: Number(e.target.value) || 1 };
                      return { ...p, content: { ...p.content, phases: next } };
                    })
                  }
                  className="w-14 rounded-xl border border-[#FAD1C8] bg-[#FFECE8] px-2 py-1 text-xs font-extrabold text-[#B94C38] text-center"
                />
                <span className="text-xs font-bold text-[#8C7E73]">min</span>
                <button
                  type="button"
                  onClick={() =>
                    patchDraft((p) => ({
                      ...p,
                      content: {
                        ...p.content,
                        phases: p.content.phases.filter((_, k) => k !== idx),
                      },
                    }))
                  }
                  className="p-1.5 text-[#9A8C81] hover:text-[#B94C38] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#2F7D6D]">
                What You Say (Teacher Script)
              </label>
              <textarea
                rows={3}
                value={phase.teacherScript}
                onChange={(e) =>
                  patchDraft((p) => {
                    const next = [...p.content.phases];
                    next[idx] = { ...next[idx], teacherScript: e.target.value };
                    return { ...p, content: { ...p.content, phases: next } };
                  })
                }
                className="w-full rounded-2xl border border-[#C7E5DC] bg-[#E7F4F0]/40 p-3 text-sm font-semibold focus:border-[#2F7D6D] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#6D625A]">
                  Expected Student Response
                </label>
                <textarea
                  rows={2}
                  value={phase.expectedStudentResponse}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.phases];
                      next[idx] = { ...next[idx], expectedStudentResponse: e.target.value };
                      return { ...p, content: { ...p.content, phases: next } };
                    })
                  }
                  className="w-full rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] p-2.5 text-xs font-medium"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#6355C7]">
                  Slide / Board Cue
                </label>
                <textarea
                  rows={2}
                  value={phase.slideOrBoardCue}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.phases];
                      next[idx] = { ...next[idx], slideOrBoardCue: e.target.value };
                      return { ...p, content: { ...p.content, phases: next } };
                    })
                  }
                  className="w-full rounded-xl border border-[#D6D2FA] bg-[#EFEFFD]/50 p-2.5 text-xs font-medium"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#C96A2E]">
                  Delivery Tip
                </label>
                <textarea
                  rows={2}
                  value={phase.classroomTip}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.phases];
                      next[idx] = { ...next[idx], classroomTip: e.target.value };
                      return { ...p, content: { ...p.content, phases: next } };
                    })
                  }
                  className="w-full rounded-xl border border-[#F5DF9E] bg-[#FFF6DF]/70 p-2.5 text-xs font-medium"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Materials Checklist + Rubric Focus */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy space-y-3">
          <h3 className="font-display text-lg font-bold text-[#2F7D6D]">
            Demo Day Bag Checklist
          </h3>
          <div className="space-y-2">
            {c.materialsChecklist.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className="flex w-full items-center gap-3 rounded-2xl bg-[#FFFBF5] border border-[#EFE6DA] px-3.5 py-2.5 text-left text-sm font-semibold hover:bg-[#E7F4F0]/50 cursor-pointer"
              >
                {item.checked ? (
                  <CheckSquare className="w-4 h-4 text-[#2F7D6D] shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-[#9A8C81] shrink-0" />
                )}
                <span className={item.checked ? "line-through opacity-60" : ""}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#EFE6DA] bg-[#FFF6DF]/80 p-5 shadow-cozy space-y-3">
          <h3 className="font-display text-lg font-bold text-[#7D5708]">
            Observer Rubric Focus
          </h3>
          <ul className="space-y-2">
            {c.rubricFocus.map((r, i) => (
              <li key={i} className="flex items-start gap-2.5 rounded-2xl bg-white/85 px-3.5 py-2.5 text-sm font-bold text-[#2A2522]">
                <span className="text-[#F4B942]">★</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Live Teleprompter / Rehearsal Mode Modal */}
      {rehearsing && (
        <div className="fixed inset-0 z-50 bg-[#1D2B28] text-[#FFFBF5] flex flex-col p-4 sm:p-6 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl flex-1 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#F4C95D]">
                  Live Rehearsal Teleprompter
                </div>
                <div className="font-display text-lg font-bold truncate">{draft.title}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setRehearsing(false);
                }}
                className="rounded-full bg-white/15 hover:bg-white/25 p-2 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Timer Display */}
            <div className="rounded-3xl bg-[#273B37] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#B8D0C9]">Elapsed / Remaining</div>
                <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
                  {formatTimer(elapsedSec)}{" "}
                  <span className="text-xl text-[#F4C95D]">/ {formatTimer(remainingSec)} left</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#F4C95D] px-5 py-3 text-sm font-extrabold text-[#1D2B28] cursor-pointer"
                >
                  {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{running ? "Pause" : "Start"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setElapsedSec(0);
                  }}
                  className="rounded-2xl bg-white/15 p-3 hover:bg-white/25 cursor-pointer"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Current Active Cue */}
            {c.phases[currentPhaseIndex] && (
              <div className="rounded-3xl bg-[#FFFBF5] text-[#2A2522] p-6 sm:p-8 shadow-cozy-lg space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#FFECE8] px-3 py-1 text-xs font-extrabold text-[#B94C38]">
                    Phase {currentPhaseIndex + 1} of {c.phases.length}: {c.phases[currentPhaseIndex].phaseName}
                  </span>
                  <span className="text-xs font-extrabold text-[#2F7D6D]">
                    {c.phases[currentPhaseIndex].minutes} min
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-bold leading-relaxed">
                  {c.phases[currentPhaseIndex].teacherScript}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="rounded-xl bg-[#EFEFFD] px-3 py-1.5 text-xs font-bold text-[#4539A5]">
                    Cue: {c.phases[currentPhaseIndex].slideOrBoardCue}
                  </span>
                  <span className="rounded-xl bg-[#FFF6DF] px-3 py-1.5 text-xs font-bold text-[#7D5708]">
                    Tip: {c.phases[currentPhaseIndex].classroomTip}
                  </span>
                </div>
              </div>
            )}

            {/* Quick Phase Jump */}
            <div className="flex flex-wrap gap-2">
              {c.phases.map((p, i) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setElapsedSec(phaseRanges[i]?.start ?? 0)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer",
                    i === currentPhaseIndex
                      ? "bg-[#F4C95D] text-[#1D2B28]"
                      : "bg-white/10 text-white/80 hover:bg-white/20"
                  )}
                >
                  {i + 1}. {p.phaseName} ({p.minutes}m)
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
