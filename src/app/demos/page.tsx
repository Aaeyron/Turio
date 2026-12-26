"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Loader2, X } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { Badge, Button, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
import { generateDemoScriptAI } from "@/lib/ai-client";
import { GRADE_LEVEL_SUGGESTIONS, SUBJECT_SUGGESTIONS } from "@/lib/templates";
import type { DemoScriptDoc, LanguageOption, LessonPlanDoc, PresentationDoc } from "@/lib/types";
import { createId, formatRelativeDate } from "@/lib/utils";

function DemosPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { documents, saveDocument, isEffectivelyOffline, settings, folders } = useWorkspace();
  const { notify } = useToast();

  const demos = documents.filter((d): d is DemoScriptDoc => d.type === "demo_script");
  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");
  const decks = documents.filter((d): d is PresentationDoc => d.type === "presentation");

  const [showForm, setShowForm] = useState(params.get("new") === "1");
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("Science");
  const [gradeLevel, setGradeLevel] = useState("Grade 7");
  const [totalMinutes, setTotalMinutes] = useState(30);
  const [teachingStyle, setTeachingStyle] = useState("Warm & interactive");
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [linkedPlanId, setLinkedPlanId] = useState("");
  const [linkedPresentationId, setLinkedPresentationId] = useState("");
  const [busy, setBusy] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      notify("Enter your demo topic first.", "warning");
      return;
    }
    setBusy(true);
    try {
      const plan = plans.find((p) => p.id === linkedPlanId);
      const deck = decks.find((d) => d.id === linkedPresentationId);
      const res = await generateDemoScriptAI(
        {
          kind: "demo_script", topic: topic.trim(), subject, gradeLevel, totalMinutes, teachingStyle, language,
          objectives: plan?.content.objectives, sectionTitles: plan?.content.sections.map((s) => s.title),
          slideTitles: deck?.content.slides.map((s) => s.title), apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );
      const now = new Date().toISOString();
      const doc: DemoScriptDoc = {
        id: createId("demo"), type: "demo_script", title: `${totalMinutes}-min ${topic.trim()} demo`,
        description: `${subject} • ${gradeLevel} • ${res.data.phases.length} timed cues`,
        folderId: folders[0]?.id || "folder_default", tags: ["Demo", subject],
        favorite: false, status: "draft", source: res.source, createdAt: now, updatedAt: now, syncStatus: "pending", version: 1,
        content: { ...res.data, linkedPlanId: linkedPlanId || undefined, linkedPresentationId: linkedPresentationId || undefined },
      };
      await saveDocument(doc, true);
      notify(res.message || "Demo script ready.");
      router.push(`/demos/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Demo scripts"
        subtitle="Timed teacher scripts, board cues, checklists, and a live rehearsal timer."
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showForm ? "Close" : "New script"}</span>
          </Button>
        }
      />

      {showForm && (
        <form onSubmit={handleGenerate} className="animate-fade-in max-w-2xl space-y-5 pb-8 border-b border-border">
          <div>
            <FieldLabel htmlFor="dm-topic">Demo topic</FieldLabel>
            <input id="dm-topic" required value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Parts of speech" className={fieldBaseClass} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="dm-plan" hint="Optional">Link lesson plan</FieldLabel>
              <select
                id="dm-plan" value={linkedPlanId}
                onChange={(e) => {
                  setLinkedPlanId(e.target.value);
                  const p = plans.find((x) => x.id === e.target.value);
                  if (p) { setTopic(p.title.replace(/\s*\([^)]*\)\s*$/, "")); setSubject(p.content.subject); setGradeLevel(p.content.gradeLevel); }
                }}
                className={fieldBaseClass}
              >
                <option value="">None</option>
                {plans.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="dm-deck" hint="Optional">Link slide deck</FieldLabel>
              <select id="dm-deck" value={linkedPresentationId} onChange={(e) => setLinkedPresentationId(e.target.value)} className={fieldBaseClass}>
                <option value="">None</option>
                {decks.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="dm-sub">Subject</FieldLabel>
              <input id="dm-sub" list="dm-subs" value={subject} onChange={(e) => setSubject(e.target.value)} className={fieldBaseClass} />
              <datalist id="dm-subs">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
            </div>
            <div>
              <FieldLabel htmlFor="dm-grd">Grade level</FieldLabel>
              <input id="dm-grd" list="dm-grds" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} className={fieldBaseClass} />
              <datalist id="dm-grds">{GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}</datalist>
            </div>
            <div>
              <FieldLabel htmlFor="dm-min">Time limit</FieldLabel>
              <select id="dm-min" value={totalMinutes} onChange={(e) => setTotalMinutes(Number(e.target.value))} className={fieldBaseClass}>
                {[15, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutes</option>)}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="dm-lang">Language</FieldLabel>
              <select id="dm-lang" value={language} onChange={(e) => setLanguage(e.target.value as LanguageOption)} className={fieldBaseClass}>
                <option>English</option>
                <option>Filipino</option>
                <option>Bilingual</option>
              </select>
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="dm-style">Teaching style</FieldLabel>
            <input id="dm-style" value={teachingStyle} onChange={(e) => setTeachingStyle(e.target.value)} className={fieldBaseClass} />
          </div>
          <Button type="submit" disabled={busy}>
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{busy ? "Creating..." : "Create script"}</span>
          </Button>
        </form>
      )}

      <div className="divide-y divide-border border-y border-border">
        {demos.map((demo) => {
          const done = demo.content.materialsChecklist.filter((m) => m.checked).length;
          return (
            <Link
              key={demo.id}
              href={`/demos/${demo.id}`}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-4 hover:bg-surface-muted/50 -mx-3 px-3 rounded-lg transition"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-semibold text-ink group-hover:text-primary transition">
                    {demo.title}
                  </span>
                  <Badge tone="accent">{demo.content.totalMinutes} min</Badge>
                </div>
                <p className="text-xs text-ink-muted">
                  {demo.content.phases.length} script cues • Checklist {done}/{demo.content.materialsChecklist.length} packed
                </p>
              </div>
              <span className="text-xs text-ink-muted shrink-0">
                {formatRelativeDate(demo.updatedAt)}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function DemosPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-ink-muted">Loading...</div>}>
      <DemosPageInner />
    </Suspense>
  );
}
