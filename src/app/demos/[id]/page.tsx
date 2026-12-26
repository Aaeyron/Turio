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
import { Badge, Button, Card, FieldLabel, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { DemoScriptDoc } from "@/lib/types";
import { cn, createId, formatTimer } from "@/lib/utils";

export default function DemoEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { ready, getDocumentById, saveDocument } = useWorkspace();

  const existing = getDocumentById(id);
  const [draft, setDraft] = useState<DemoScriptDoc | null>(null);
  const [dirty, setDirty] = useState(false);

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

  if (!ready) return <div className="h-96 animate-pulse rounded-3xl bg-surface-container-low" />;

  if (!draft) {
    return (
      <Card className="p-10 text-center space-y-3">
        <TurioMascot mood="thinking" size={72} className="mx-auto" />
        <h2 className="font-display text-xl font-bold text-on-surface">Demo script not found</h2>
        <Link href="/demos" className="text-sm font-bold text-primary underline">Return to demo scripts</Link>
      </Card>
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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/demos"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant"
            aria-label="Back to demo scripts"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <input
            aria-label="Demo script title"
            value={draft.title}
            onChange={(e) => patchDraft((p) => ({ ...p, title: e.target.value }))}
            className="font-display text-xl sm:text-2xl font-bold text-on-surface bg-transparent border-b border-transparent focus:border-primary focus:outline-none min-w-0 flex-1"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="tonal" size="sm" onClick={() => { setRehearsing(true); setRunning(false); }}>
            <Timer className="w-4 h-4" />
            <span>Rehearse mode</span>
          </Button>
          <Button variant={dirty ? "tonal" : "outline"} size="sm" onClick={handleSave}>
            <Save className="w-4 h-4" />
            <span>Save</span>
          </Button>
          <ExportMenu doc={draft} />
        </div>
      </div>

      <Card tone="coral" className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <TurioMascot mood="cheering" size={48} />
          <div className="flex-1 space-y-1.5">
            <label htmlFor="demo-affirm" className="text-xs font-bold">
              Pep talk before you begin
            </label>
            <textarea
              id="demo-affirm"
              rows={2}
              value={c.openingAffirmation}
              onChange={(e) => patchDraft((p) => ({ ...p, content: { ...p.content, openingAffirmation: e.target.value } }))}
              className={cn(fieldBaseClass, "bg-surface-container-lowest")}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Pacing: {plannedMinutes} min planned / {c.totalMinutes} min target</span>
            <Badge tone={plannedMinutes > c.totalMinutes ? "danger" : "primary"}>
              {plannedMinutes > c.totalMinutes
                ? `+${plannedMinutes - c.totalMinutes}m over`
                : plannedMinutes === c.totalMinutes
                  ? "Exact match"
                  : `${c.totalMinutes - plannedMinutes}m cushion`}
            </Badge>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-container-lowest">
            {c.phases.map((p, i) => {
              const barCls = ["bg-primary", "bg-secondary", "bg-tertiary", "bg-coral", "bg-berry"];
              const pct = plannedMinutes > 0 ? (p.minutes / plannedMinutes) * 100 : 0;
              return <div key={p.id} style={{ width: `${pct}%` }} className={barCls[i % barCls.length]} title={`${p.phaseName}: ${p.minutes} min`} />;
            })}
          </div>
        </div>
      </Card>

      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-on-surface">Script & cues</h2>
          <Button
            variant="tonal"
            size="sm"
            onClick={() =>
              patchDraft((p) => ({
                ...p,
                content: {
                  ...p.content,
                  phases: [
                    ...p.content.phases,
                    {
                      id: createId("ph"),
                      phaseName: "New demo phase",
                      minutes: 5,
                      teacherScript: "\"Type your cue here...\"",
                      expectedStudentResponse: "Expected learner reaction...",
                      slideOrBoardCue: "Slide or board note",
                      classroomTip: "Encouraging delivery tip",
                    },
                  ],
                },
              }))
            }
          >
            <Plus className="w-3.5 h-3.5" /> Add phase
          </Button>
        </div>

        {c.phases.map((phase, idx) => (
          <Card key={phase.id} className="p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-coral-container text-on-coral-container text-xs font-bold">
                  {idx + 1}
                </span>
                <input
                  aria-label={`Phase ${idx + 1} name`}
                  value={phase.phaseName}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.phases];
                      next[idx] = { ...next[idx], phaseName: e.target.value };
                      return { ...p, content: { ...p.content, phases: next } };
                    })
                  }
                  className="font-display text-lg font-bold text-on-surface bg-transparent focus:outline-none flex-1"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  aria-label={`Phase ${idx + 1} minutes`}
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
                  className="w-16 min-h-9 rounded-full border border-outline-variant bg-coral-container text-on-coral-container px-2 text-xs font-bold text-center"
                />
                <span className="text-xs font-semibold text-on-surface-variant">min</span>
                <button
                  type="button"
                  onClick={() =>
                    patchDraft((p) => ({
                      ...p,
                      content: { ...p.content, phases: p.content.phases.filter((_, k) => k !== idx) },
                    }))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-danger-container hover:text-on-danger-container cursor-pointer"
                  aria-label={`Delete phase ${idx + 1}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <FieldLabel htmlFor={`ph-script-${idx}`}>What you say (teacher script)</FieldLabel>
              <textarea
                id={`ph-script-${idx}`}
                rows={3}
                value={phase.teacherScript}
                onChange={(e) =>
                  patchDraft((p) => {
                    const next = [...p.content.phases];
                    next[idx] = { ...next[idx], teacherScript: e.target.value };
                    return { ...p, content: { ...p.content, phases: next } };
                  })
                }
                className={fieldBaseClass}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <FieldLabel htmlFor={`ph-resp-${idx}`}>Expected student response</FieldLabel>
                <textarea
                  id={`ph-resp-${idx}`}
                  rows={2}
                  value={phase.expectedStudentResponse}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.phases];
                      next[idx] = { ...next[idx], expectedStudentResponse: e.target.value };
                      return { ...p, content: { ...p.content, phases: next } };
                    })
                  }
                  className={fieldBaseClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor={`ph-cue-${idx}`}>Slide / board cue</FieldLabel>
                <textarea
                  id={`ph-cue-${idx}`}
                  rows={2}
                  value={phase.slideOrBoardCue}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.phases];
                      next[idx] = { ...next[idx], slideOrBoardCue: e.target.value };
                      return { ...p, content: { ...p.content, phases: next } };
                    })
                  }
                  className={fieldBaseClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor={`ph-tip-${idx}`}>Delivery tip</FieldLabel>
                <textarea
                  id={`ph-tip-${idx}`}
                  rows={2}
                  value={phase.classroomTip}
                  onChange={(e) =>
                    patchDraft((p) => {
                      const next = [...p.content.phases];
                      next[idx] = { ...next[idx], classroomTip: e.target.value };
                      return { ...p, content: { ...p.content, phases: next } };
                    })
                  }
                  className={fieldBaseClass}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 space-y-3">
          <h3 className="font-display text-lg font-bold text-primary">Demo-day bag checklist</h3>
          <div className="space-y-2">
            {c.materialsChecklist.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className="flex w-full min-h-11 items-center gap-3 rounded-2xl bg-surface-container-low px-3.5 py-2.5 text-left text-sm font-medium text-on-surface hover:bg-primary-container/50 cursor-pointer"
              >
                {item.checked ? <CheckSquare className="w-4 h-4 text-primary shrink-0" /> : <Square className="w-4 h-4 text-on-surface-variant shrink-0" />}
                <span className={item.checked ? "line-through opacity-60" : ""}>{item.label}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card tone="secondary" className="p-5 space-y-3">
          <h3 className="font-display text-lg font-bold">Observer rubric focus</h3>
          <ul className="space-y-2">
            {c.rubricFocus.map((r, i) => (
              <li key={i} className="flex items-start gap-2.5 rounded-2xl bg-surface-container-lowest/90 text-on-surface px-3.5 py-2.5 text-sm font-semibold">
                <span className="text-secondary">★</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {rehearsing && (
        <div role="dialog" aria-modal="true" aria-label="Live rehearsal teleprompter" className="dark fixed inset-0 z-50 bg-surface text-on-surface flex flex-col p-4 sm:p-6 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl flex-1 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-primary">Live rehearsal teleprompter</p>
                <div className="font-display text-lg font-bold truncate">{draft.title}</div>
              </div>
              <button type="button" onClick={() => { setRunning(false); setRehearsing(false); }} className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high cursor-pointer" aria-label="Close teleprompter">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-3xl bg-surface-container-low border border-outline-variant p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-on-surface-variant">Elapsed / remaining</div>
                <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
                  {formatTimer(elapsedSec)}{" "}
                  <span className="text-xl text-secondary">/ {formatTimer(remainingSec)} left</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={() => setRunning((r) => !r)}>
                  {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  <span>{running ? "Pause" : "Start"}</span>
                </Button>
                <button
                  type="button"
                  onClick={() => { setRunning(false); setElapsedSec(0); }}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high cursor-pointer"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {c.phases[currentPhaseIndex] && (
              <div className="rounded-3xl bg-surface-container-lowest border border-outline-variant text-on-surface p-6 sm:p-8 shadow-float space-y-4">
                <div className="flex items-center justify-between">
                  <Badge tone="coral">
                    Phase {currentPhaseIndex + 1} of {c.phases.length}: {c.phases[currentPhaseIndex].phaseName}
                  </Badge>
                  <Badge tone="primary">{c.phases[currentPhaseIndex].minutes} min</Badge>
                </div>
                <p className="text-xl sm:text-2xl font-bold leading-relaxed">
                  {c.phases[currentPhaseIndex].teacherScript}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Badge tone="tertiary">Cue: {c.phases[currentPhaseIndex].slideOrBoardCue}</Badge>
                  <Badge tone="secondary">Tip: {c.phases[currentPhaseIndex].classroomTip}</Badge>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {c.phases.map((p, i) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setElapsedSec(phaseRanges[i]?.start ?? 0)}
                  className={cn(
                    "min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer",
                    i === currentPhaseIndex ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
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
