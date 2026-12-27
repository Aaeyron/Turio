"use client";

import React, { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save, Play, Pause, RotateCcw, Plus, Trash2, CheckSquare, Square, X, Timer } from "lucide-react";
import { ExportMenu } from "@/components/workspace/ExportMenu";
import { Badge, Button, FieldLabel, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { DemoScriptDoc } from "@/lib/core/types";
import { cn, createId, formatTimer } from "@/lib/core/utils";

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
    if (existing && existing.type === "demo_script" && !draft) setDraft(structuredClone(existing));
  }, [existing, draft]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const phaseRanges = useMemo(() => {
    if (!draft) return [];
    let acc = 0;
    return draft.content.phases.map((p) => { const start = acc; const end = acc + p.minutes * 60; acc = end; return { id: p.id, start, end }; });
  }, [draft]);

  if (!ready) return <div className="py-12 text-sm text-ink-muted">Loading...</div>;
  if (!draft) {
    return (
      <div className="py-16 text-center space-y-2">
        <h2 className="text-lg font-semibold text-ink">Demo script not found</h2>
        <Link href="/demos" className="text-sm font-medium text-primary hover:underline">Back to demo scripts</Link>
      </div>
    );
  }

  const c = draft.content;
  const plannedMinutes = c.phases.reduce((sum, p) => sum + (Number(p.minutes) || 0), 0);
  const remainingSec = Math.max(0, c.totalMinutes * 60 - elapsedSec);
  const activeIdx = phaseRanges.findIndex((r) => elapsedSec >= r.start && elapsedSec < r.end);
  const currentPhaseIndex = activeIdx === -1 ? c.phases.length - 1 : activeIdx;

  const patchDraft = (fn: (prev: DemoScriptDoc) => DemoScriptDoc) => { setDraft((p) => (p ? fn(p) : p)); setDirty(true); };

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Link href="/demos" className="text-ink-muted hover:text-ink" aria-label="Back to demos"><ArrowLeft className="w-4 h-4" /></Link>
          <input aria-label="Demo script title" value={draft.title} onChange={(e) => patchDraft((p) => ({ ...p, title: e.target.value }))} className="text-xl font-bold tracking-[-0.02em] text-ink bg-transparent focus:outline-none min-w-0 flex-1" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => { setRehearsing(true); setRunning(false); }}><Timer className="w-3.5 h-3.5" /> <span>Rehearse</span></Button>
          <Button variant={dirty ? "danger" : "secondary"} size="sm" onClick={async () => { await saveDocument(draft); setDirty(false); }}><Save className="w-3.5 h-3.5" /> <span>Save</span></Button>
          <ExportMenu doc={draft} />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <FieldLabel htmlFor="dm-aff">Opening note</FieldLabel>
          <textarea id="dm-aff" rows={2} value={c.openingAffirmation} onChange={(e) => patchDraft((p) => ({ ...p, content: { ...p.content, openingAffirmation: e.target.value } }))} className={fieldBaseClass} />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink-muted">Pacing: {plannedMinutes} min planned / {c.totalMinutes} min target</span>
            <Badge tone={plannedMinutes > c.totalMinutes ? "accent" : "primary"}>
              {plannedMinutes > c.totalMinutes ? `+${plannedMinutes - c.totalMinutes}m over` : `${c.totalMinutes - plannedMinutes}m buffer`}
            </Badge>
          </div>
          <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
            <div className={cn("h-full rounded-full", plannedMinutes > c.totalMinutes ? "bg-accent" : "bg-primary")} style={{ width: `${Math.min(100, (plannedMinutes / Math.max(1, c.totalMinutes)) * 100)}%` }} />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between pb-2">
          <h2 className="text-base font-semibold text-ink">Script phases</h2>
          <button
            type="button"
            onClick={() => patchDraft((p) => ({ ...p, content: { ...p.content, phases: [...p.content.phases, { id: createId("ph"), phaseName: "New phase", minutes: 5, teacherScript: "", expectedStudentResponse: "", slideOrBoardCue: "", classroomTip: "" }] } }))}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add phase
          </button>
        </div>

        <div className="divide-y divide-border border-t border-border">
          {c.phases.map((phase, idx) => (
            <section key={phase.id} className="py-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <input aria-label={`Phase ${idx + 1} name`} value={phase.phaseName} onChange={(e) => patchDraft((p) => { const next = [...p.content.phases]; next[idx] = { ...next[idx], phaseName: e.target.value }; return { ...p, content: { ...p.content, phases: next } }; })} className="text-base font-semibold text-ink bg-transparent focus:outline-none flex-1" />
                <div className="flex items-center gap-2">
                  <input aria-label="Minutes" type="number" min={1} max={60} value={phase.minutes} onChange={(e) => patchDraft((p) => { const next = [...p.content.phases]; next[idx] = { ...next[idx], minutes: Number(e.target.value) || 1 }; return { ...p, content: { ...p.content, phases: next } }; })} className="w-14 h-8 rounded-md border border-border bg-surface text-xs text-center text-ink" />
                  <span className="text-xs text-ink-muted">min</span>
                  <button type="button" onClick={() => patchDraft((p) => ({ ...p, content: { ...p.content, phases: p.content.phases.filter((_, k) => k !== idx) } }))} className="p-1.5 text-ink-muted hover:text-accent cursor-pointer" aria-label="Delete phase"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div>
                <FieldLabel htmlFor={`sc-${idx}`}>Teacher script</FieldLabel>
                <textarea id={`sc-${idx}`} rows={3} value={phase.teacherScript} onChange={(e) => patchDraft((p) => { const next = [...p.content.phases]; next[idx] = { ...next[idx], teacherScript: e.target.value }; return { ...p, content: { ...p.content, phases: next } }; })} className={fieldBaseClass} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <FieldLabel htmlFor={`rs-${idx}`}>Expected response</FieldLabel>
                  <textarea id={`rs-${idx}`} rows={2} value={phase.expectedStudentResponse} onChange={(e) => patchDraft((p) => { const next = [...p.content.phases]; next[idx] = { ...next[idx], expectedStudentResponse: e.target.value }; return { ...p, content: { ...p.content, phases: next } }; })} className={fieldBaseClass} />
                </div>
                <div>
                  <FieldLabel htmlFor={`cu-${idx}`}>Slide / board cue</FieldLabel>
                  <textarea id={`cu-${idx}`} rows={2} value={phase.slideOrBoardCue} onChange={(e) => patchDraft((p) => { const next = [...p.content.phases]; next[idx] = { ...next[idx], slideOrBoardCue: e.target.value }; return { ...p, content: { ...p.content, phases: next } }; })} className={fieldBaseClass} />
                </div>
                <div>
                  <FieldLabel htmlFor={`tp-${idx}`}>Tip</FieldLabel>
                  <textarea id={`tp-${idx}`} rows={2} value={phase.classroomTip} onChange={(e) => patchDraft((p) => { const next = [...p.content.phases]; next[idx] = { ...next[idx], classroomTip: e.target.value }; return { ...p, content: { ...p.content, phases: next } }; })} className={fieldBaseClass} />
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-border">
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-ink">Checklist</h3>
          <div className="divide-y divide-border">
            {c.materialsChecklist.map((item) => (
              <button
                type="button" key={item.id}
                onClick={() => patchDraft((p) => ({ ...p, content: { ...p.content, materialsChecklist: p.content.materialsChecklist.map((m) => (m.id === item.id ? { ...m, checked: !m.checked } : m)) } }))}
                className="flex w-full items-center gap-2.5 py-2.5 text-left text-sm text-ink cursor-pointer"
              >
                {item.checked ? <CheckSquare className="w-4 h-4 text-primary shrink-0" /> : <Square className="w-4 h-4 text-ink-muted shrink-0" />}
                <span className={item.checked ? "line-through text-ink-muted" : ""}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-ink">Rubric focus</h3>
          <ul className="space-y-2 text-sm text-ink-muted list-disc pl-5">
            {c.rubricFocus.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      </div>

      {rehearsing && (
        <div role="dialog" aria-modal="true" aria-label="Rehearsal teleprompter" className="dark fixed inset-0 z-50 bg-surface text-ink flex flex-col p-6 overflow-y-auto">
          <div className="mx-auto w-full max-w-2xl flex-1 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-ink-muted">{draft.title}</span>
              <button type="button" onClick={() => { setRunning(false); setRehearsing(false); }} className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-surface-muted cursor-pointer" aria-label="Close"><X className="w-4 h-4" /></button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
              <div className="text-4xl font-bold tracking-tight">
                {formatTimer(elapsedSec)} <span className="text-lg font-normal text-ink-muted">/ {formatTimer(remainingSec)} left</span>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setRunning((r) => !r)}>
                  {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  <span>{running ? "Pause" : "Start"}</span>
                </Button>
                <Button variant="secondary" onClick={() => { setRunning(false); setElapsedSec(0); }} aria-label="Reset timer">
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {c.phases[currentPhaseIndex] && (
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-2">
                  <Badge tone="primary">{currentPhaseIndex + 1} / {c.phases.length}: {c.phases[currentPhaseIndex].phaseName}</Badge>
                  <Badge tone="neutral">{c.phases[currentPhaseIndex].minutes} min</Badge>
                </div>
                <p className="text-xl sm:text-2xl font-medium leading-relaxed text-ink">
                  {c.phases[currentPhaseIndex].teacherScript}
                </p>
                <p className="text-sm text-ink-muted">Cue: {c.phases[currentPhaseIndex].slideOrBoardCue}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
              {c.phases.map((p, i) => (
                <button
                  type="button" key={p.id} onClick={() => setElapsedSec(phaseRanges[i]?.start ?? 0)}
                  className={cn("h-8 rounded-md px-2.5 text-xs font-medium cursor-pointer", i === currentPhaseIndex ? "bg-primary text-on-primary" : "text-ink-muted hover:text-ink")}
                >
                  {i + 1}. {p.phaseName}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
