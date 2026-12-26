"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Mic, Loader2, Sparkles, X, Clock } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { Badge, Button, Card, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
import { generateDemoScriptAI } from "@/lib/ai-client";
import { GRADE_LEVEL_SUGGESTIONS, SUBJECT_SUGGESTIONS } from "@/lib/templates";
import type { DemoScriptDoc, LanguageOption, LessonPlanDoc, PresentationDoc } from "@/lib/types";
import { cn, createId, formatRelativeDate } from "@/lib/utils";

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
  const [teachingStyle, setTeachingStyle] = useState("Warm, Interactive & Student-Centered");
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [linkedPlanId, setLinkedPlanId] = useState("");
  const [linkedPresentationId, setLinkedPresentationId] = useState("");
  const [busy, setBusy] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      notify("Enter your teaching demo topic first.", "warning");
      return;
    }
    setBusy(true);
    try {
      const plan = plans.find((p) => p.id === linkedPlanId);
      const deck = decks.find((d) => d.id === linkedPresentationId);
      const res = await generateDemoScriptAI(
        {
          kind: "demo_script",
          topic: topic.trim(),
          subject,
          gradeLevel,
          totalMinutes,
          teachingStyle,
          language,
          objectives: plan?.content.objectives,
          sectionTitles: plan?.content.sections.map((s) => s.title),
          slideTitles: deck?.content.slides.map((s) => s.title),
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );

      const now = new Date().toISOString();
      const doc: DemoScriptDoc = {
        id: createId("demo"),
        type: "demo_script",
        title: `${totalMinutes}-min ${topic.trim()} demo`,
        description: `${subject} • ${gradeLevel} • ${res.data.phases.length} timed script phases`,
        folderId: folders[0]?.id || "folder_default",
        tags: ["Demo Prep", subject, `${totalMinutes}m`],
        favorite: false,
        status: "draft",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: {
          ...res.data,
          linkedPlanId: linkedPlanId || undefined,
          linkedPresentationId: linkedPresentationId || undefined,
        },
      };
      await saveDocument(doc, true);
      notify(res.message || "Demo script ready to rehearse.", "sparkle");
      router.push(`/demos/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Demo scripts"
        subtitle="Timed teacher scripts, student response cues, checklists, and live teleprompter timer."
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="w-4 h-4" />
            <span>New demo script</span>
          </Button>
        }
      />

      {showForm && (
        <Card className="animate-turio-pop p-5 sm:p-6 border-coral/35">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge tone="coral">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Demo script builder</span>
              </Badge>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container cursor-pointer"
                aria-label="Close builder"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="demo-topic">Demo topic</FieldLabel>
                <input
                  id="demo-topic"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Parts of speech, Photosynthesis, Local history"
                  className={fieldBaseClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="demo-plan" hint="Optional">Link lesson plan</FieldLabel>
                <select
                  id="demo-plan"
                  value={linkedPlanId}
                  onChange={(e) => {
                    setLinkedPlanId(e.target.value);
                    const p = plans.find((x) => x.id === e.target.value);
                    if (p) {
                      setTopic(p.title.replace(/\s*\([^)]*\)\s*$/, ""));
                      setSubject(p.content.subject);
                      setGradeLevel(p.content.gradeLevel);
                    }
                  }}
                  className={fieldBaseClass}
                >
                  <option value="">None</option>
                  {plans.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="demo-deck" hint="Optional">Link slide deck</FieldLabel>
                <select
                  id="demo-deck"
                  value={linkedPresentationId}
                  onChange={(e) => setLinkedPresentationId(e.target.value)}
                  className={fieldBaseClass}
                >
                  <option value="">None</option>
                  {decks.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="demo-subject">Subject</FieldLabel>
                <input id="demo-subject" list="demo-subjects" value={subject} onChange={(e) => setSubject(e.target.value)} className={fieldBaseClass} />
                <datalist id="demo-subjects">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
              </div>
              <div>
                <FieldLabel htmlFor="demo-grade">Grade level</FieldLabel>
                <input id="demo-grade" list="demo-grades" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} className={fieldBaseClass} />
                <datalist id="demo-grades">{GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}</datalist>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <FieldLabel>Target time limit</FieldLabel>
                <div className="grid grid-cols-4 gap-2">
                  {[15, 30, 45, 60].map((m) => (
                    <button
                      type="button"
                      key={m}
                      aria-pressed={totalMinutes === m}
                      onClick={() => setTotalMinutes(m)}
                      className={cn(
                        "min-h-11 rounded-2xl border text-xs font-bold cursor-pointer",
                        totalMinutes === m
                          ? "bg-coral text-on-coral border-coral"
                          : "bg-surface-container-low text-on-surface-variant border-outline-variant"
                      )}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel>Language</FieldLabel>
                <div className="grid grid-cols-3 gap-2">
                  {(["English", "Filipino", "Bilingual"] as LanguageOption[]).map((l) => (
                    <button
                      type="button"
                      key={l}
                      aria-pressed={language === l}
                      onClick={() => setLanguage(l)}
                      className={cn(
                        "min-h-11 rounded-2xl border text-xs font-bold cursor-pointer",
                        language === l
                          ? "bg-coral-container text-on-coral-container border-coral/40"
                          : "bg-surface-container-low text-on-surface-variant border-outline-variant"
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="demo-style">Teaching style</FieldLabel>
              <input id="demo-style" value={teachingStyle} onChange={(e) => setTeachingStyle(e.target.value)} className={fieldBaseClass} />
            </div>

            <Button type="submit" size="lg" disabled={busy} className="w-full">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
              <span>{busy ? "Crafting script..." : "Generate demo script"}</span>
            </Button>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {demos.map((demo) => {
          const doneCount = demo.content.materialsChecklist.filter((m) => m.checked).length;
          return (
            <Link key={demo.id} href={`/demos/${demo.id}`} className="group block">
              <Card className="p-5 h-full transition hover:bg-surface-container-low">
                <div className="flex items-center justify-between mb-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-coral-container text-on-coral-container">
                    <Mic className="w-5 h-5" />
                  </span>
                  <Badge tone="secondary">
                    {demo.content.totalMinutes} min • {demo.content.phases.length} cues
                  </Badge>
                </div>
                <h3 className="font-display text-lg font-bold text-on-surface group-hover:text-primary transition">
                  {demo.title}
                </h3>
                <p className="mt-1 text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                  {demo.content.openingAffirmation}
                </p>
                <div className="mt-4 pt-3 border-t border-outline-variant/60 flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                  <span>Checklist: {doneCount}/{demo.content.materialsChecklist.length} packed</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {formatRelativeDate(demo.updatedAt)}
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function DemosPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-surface-container-low" />}>
      <DemosPageInner />
    </Suspense>
  );
}
