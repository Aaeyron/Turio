"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles, Loader2, Wand2 } from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { Badge, Button, Card, FieldLabel, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { generateLessonPlanAI } from "@/lib/ai-client";
import {
  BLOOMS_VERBS,
  GRADE_LEVEL_SUGGESTIONS,
  INSTRUCTIONAL_APPROACHES,
  LESSON_TEMPLATES,
  SUBJECT_SUGGESTIONS,
} from "@/lib/templates";
import type { LanguageOption, LessonPlanDoc, TemplateId } from "@/lib/types";
import { cn, createId } from "@/lib/utils";

function NewPlanFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { saveDocument, settings, isEffectivelyOffline, folders } = useWorkspace();
  const { notify } = useToast();

  const initialTpl = (params.get("template") as TemplateId) || settings.preferredTemplate || "4as";
  const [templateId, setTemplateId] = useState<TemplateId>(
    LESSON_TEMPLATES.some((t) => t.id === initialTpl) ? initialTpl : "4as"
  );
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("Science");
  const [gradeLevel, setGradeLevel] = useState("Grade 7");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [instructionalApproach, setInstructionalApproach] = useState(INSTRUCTIONAL_APPROACHES[0]);
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [quarterOrTerm, setQuarterOrTerm] = useState("Quarter 1 / Week 2");
  const [learningCompetency, setLearningCompetency] = useState("");
  const [customObjectives, setCustomObjectives] = useState("");
  const [extraNotes, setExtraNotes] = useState("");
  const [folderId, setFolderId] = useState(folders[0]?.id || "folder_default");
  const [busy, setBusy] = useState(false);

  const appendVerb = (verb: string) => {
    const starter = `${verb.charAt(0).toUpperCase() + verb.slice(1)} the key concepts of ${topic || "this lesson"}...`;
    setCustomObjectives((prev) => (prev.trim() ? `${prev.trim()}\n${starter}` : starter));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      notify("Give Turio a lesson topic first.", "warning");
      return;
    }

    setBusy(true);
    try {
      const res = await generateLessonPlanAI(
        {
          kind: "lesson_plan",
          templateId,
          topic: topic.trim(),
          subject,
          gradeLevel,
          durationMinutes,
          instructionalApproach,
          language,
          quarterOrTerm,
          learningCompetency,
          customObjectives,
          extraNotes,
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );

      const now = new Date().toISOString();
      const doc: LessonPlanDoc = {
        id: createId("plan"),
        type: "lesson_plan",
        title: `${topic.trim()} (${templateId.toUpperCase()})`,
        description: `${subject} • ${gradeLevel} • ${durationMinutes} min • ${language}`,
        folderId,
        tags: [templateId.toUpperCase(), subject, gradeLevel],
        favorite: false,
        status: "draft",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: res.data,
      };

      await saveDocument(doc, true);
      notify(res.message || "Lesson plan ready to edit.", "sparkle");
      router.push(`/plans/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <Link
        href="/plans"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-on-surface-variant hover:text-primary"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to lesson plans</span>
      </Link>

      <div className="flex items-center gap-4 rounded-[28px] border border-outline-variant/80 bg-turio-hero p-5 shadow-card">
        <TurioMascot mood={busy ? "thinking" : "cheering"} size={60} animate={busy} />
        <div>
          <Badge tone="primary">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Lesson plan builder</span>
          </Badge>
          <h1 className="font-display text-2xl font-bold text-on-surface mt-1">
            Tell Turio about your lesson
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            {isEffectivelyOffline
              ? "Offline mode active — using Turio's Smart Template Engine locally."
              : "Uses Gemini AI when configured, or Turio's Smart Template Engine offline."}
          </p>
        </div>
      </div>

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleGenerate} className="space-y-5">
          <div className="space-y-2">
            <FieldLabel>1. Choose structure template</FieldLabel>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LESSON_TEMPLATES.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  aria-pressed={templateId === t.id}
                  onClick={() => setTemplateId(t.id)}
                  className={cn(
                    "min-h-14 rounded-2xl border p-3 text-left transition cursor-pointer",
                    templateId === t.id
                      ? "border-primary bg-primary-container text-on-primary-container"
                      : "border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container"
                  )}
                >
                  <div className="font-display text-sm font-bold">{t.shortName}</div>
                  <div className="text-[11px] opacity-75">
                    {t.category === "DepEd" ? "DepEd" : "CHED / Gen"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="plan-topic">2. Lesson topic</FieldLabel>
            <input
              id="plan-topic"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Parts of a plant cell, Adding fractions, Elements of a short story"
              className={fieldBaseClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="plan-subject">Subject area</FieldLabel>
              <input id="plan-subject" list="subject-list" value={subject} onChange={(e) => setSubject(e.target.value)} className={fieldBaseClass} />
              <datalist id="subject-list">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
            </div>
            <div>
              <FieldLabel htmlFor="plan-grade">Grade or year level</FieldLabel>
              <input id="plan-grade" list="grade-list" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} className={fieldBaseClass} />
              <datalist id="grade-list">{GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}</datalist>
            </div>
            <div>
              <FieldLabel>Duration (minutes)</FieldLabel>
              <div className="grid grid-cols-4 gap-2">
                {[30, 45, 60, 90].map((m) => (
                  <button
                    type="button"
                    key={m}
                    aria-pressed={durationMinutes === m}
                    onClick={() => setDurationMinutes(m)}
                    className={cn(
                      "min-h-11 rounded-2xl border text-xs font-bold transition cursor-pointer",
                      durationMinutes === m
                        ? "bg-primary text-on-primary border-primary"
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
                {(["English", "Filipino", "Bilingual"] as LanguageOption[]).map((lang) => (
                  <button
                    type="button"
                    key={lang}
                    aria-pressed={language === lang}
                    onClick={() => setLanguage(lang)}
                    className={cn(
                      "min-h-11 rounded-2xl border text-xs font-bold transition cursor-pointer",
                      language === lang
                        ? "bg-secondary-container text-on-secondary-container border-secondary/40"
                        : "bg-surface-container-low text-on-surface-variant border-outline-variant"
                    )}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="plan-approach">Instructional approach</FieldLabel>
              <select
                id="plan-approach"
                value={instructionalApproach}
                onChange={(e) => setInstructionalApproach(e.target.value)}
                className={fieldBaseClass}
              >
                {INSTRUCTIONAL_APPROACHES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="plan-folder">Save to folder</FieldLabel>
              <select
                id="plan-folder"
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                className={fieldBaseClass}
              >
                {folders.map((f) => <option key={f.id} value={f.id}>{f.emoji} {f.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="plan-comp" hint="Optional">Learning competency</FieldLabel>
            <input
              id="plan-comp"
              value={learningCompetency}
              onChange={(e) => setLearningCompetency(e.target.value)}
              placeholder="Paste MELC or syllabus competency, or leave blank"
              className={fieldBaseClass}
            />
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="plan-objs" hint="Tap a Bloom's verb to add">
              Custom objectives (optional)
            </FieldLabel>
            <div className="flex flex-wrap gap-1.5">
              {BLOOMS_VERBS.flatMap((group) =>
                group.verbs.slice(0, 2).map((verb) => (
                  <button
                    type="button"
                    key={verb}
                    onClick={() => appendVerb(verb)}
                    className="min-h-8 rounded-full bg-tertiary-container px-3 py-1 text-xs font-bold text-on-tertiary-container hover:brightness-95 cursor-pointer"
                  >
                    + {verb}
                  </button>
                ))
              )}
            </div>
            <textarea
              id="plan-objs"
              rows={3}
              value={customObjectives}
              onChange={(e) => setCustomObjectives(e.target.value)}
              placeholder="One objective per line (leave blank to auto-generate 3 Bloom's objectives)"
              className={fieldBaseClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <FieldLabel htmlFor="plan-quarter">Quarter or term</FieldLabel>
              <input id="plan-quarter" value={quarterOrTerm} onChange={(e) => setQuarterOrTerm(e.target.value)} className={fieldBaseClass} />
            </div>
            <div>
              <FieldLabel htmlFor="plan-notes" hint="Optional">Extra notes</FieldLabel>
              <input id="plan-notes" value={extraNotes} onChange={(e) => setExtraNotes(e.target.value)} placeholder="e.g., No projector, 40 students" className={fieldBaseClass} />
            </div>
          </div>

          <Button type="submit" size="lg" disabled={busy} className="w-full">
            {busy ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Crafting your lesson plan...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                <span>Generate editable lesson plan</span>
              </>
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default function NewPlanPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-surface-container-low" />}>
      <NewPlanFormInner />
    </Suspense>
  );
}
