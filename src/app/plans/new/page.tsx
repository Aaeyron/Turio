"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/providers/ToastProvider";
import { generateLessonPlanAI } from "@/lib/ai/ai-client";
import {
  BLOOMS_VERBS,
  GRADE_LEVEL_SUGGESTIONS,
  INSTRUCTIONAL_APPROACHES,
  LESSON_TEMPLATES,
  SUBJECT_SUGGESTIONS,
} from "@/lib/core/templates";
import type { LanguageOption, LessonPlanDoc, TemplateId } from "@/lib/core/types";
import { cn, createId } from "@/lib/core/utils";

function NewPlanFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { saveDocument, settings, folders } = useWorkspace();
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
      notify("Enter a lesson topic first.", "warning");
      return;
    }
    setBusy(true);
    try {
      const res = await generateLessonPlanAI({
        kind: "lesson_plan", templateId, topic: topic.trim(), subject, gradeLevel,
        durationMinutes, instructionalApproach, language, quarterOrTerm,
        learningCompetency, customObjectives, extraNotes,
        apiKeyOverride: settings.aiApiKeyOverride || undefined,
      });
      const now = new Date().toISOString();
      const doc: LessonPlanDoc = {
        id: createId("plan"), type: "lesson_plan", title: `${topic.trim()} (${templateId.toUpperCase()})`,
        description: `${subject} • ${gradeLevel} • ${durationMinutes} min • ${language}`,
        folderId, tags: [templateId.toUpperCase(), subject, gradeLevel],
        favorite: false, status: "draft", source: res.source, createdAt: now, updatedAt: now, syncStatus: "pending", version: 1, content: res.data,
      };
      await saveDocument(doc, true);
      notify(res.message || "Lesson plan created.");
      router.push(`/plans/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/plans" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to lesson plans</span>
      </Link>

      <PageHeader
        title="New lesson plan"
        subtitle="Online AI generation with Gemini when configured, or Turio's server template engine."
      />

      <form onSubmit={handleGenerate} className="space-y-6">
        <div className="space-y-2">
          <FieldLabel>Template</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {LESSON_TEMPLATES.map((t, idx) => (
              <button
                type="button"
                key={t.id}
                aria-pressed={templateId === t.id}
                onClick={() => setTemplateId(t.id)}
                style={{ animationDelay: `${idx * 35}ms` }}
                className={cn(
                  "demo-card-in inline-flex items-center gap-1.5 h-9 rounded-lg border px-3 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer",
                  templateId === t.id
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-surface text-ink-muted hover:border-primary/40 hover:text-ink"
                )}
              >
                {templateId === t.id && (
                  <span aria-hidden="true" className="demo-sparkle h-1.5 w-1.5 rounded-full bg-primary" />
                )}
                <span>{t.shortName}</span>
              </button>
            ))}
          </div>
          {(() => {
            const activeTpl = LESSON_TEMPLATES.find((t) => t.id === templateId);
            return activeTpl ? (
              <p key={activeTpl.id} className="animate-fade-in text-xs text-ink-muted">
                <strong className="text-ink">{activeTpl.name}:</strong> {activeTpl.description}
              </p>
            ) : null;
          })()}
        </div>

        <div>
          <FieldLabel htmlFor="plan-topic">Lesson topic</FieldLabel>
          <input id="plan-topic" required value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Parts of a plant cell" className={fieldBaseClass} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="plan-subject">Subject</FieldLabel>
            <input id="plan-subject" list="sub-list" value={subject} onChange={(e) => setSubject(e.target.value)} className={fieldBaseClass} />
            <datalist id="sub-list">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
          </div>
          <div>
            <FieldLabel htmlFor="plan-grade">Grade level</FieldLabel>
            <input id="plan-grade" list="grd-list" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} className={fieldBaseClass} />
            <datalist id="grd-list">{GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}</datalist>
          </div>
          <div>
            <FieldLabel htmlFor="plan-duration">Duration</FieldLabel>
            <select id="plan-duration" value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className={fieldBaseClass}>
              {[30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} minutes</option>)}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="plan-lang">Language</FieldLabel>
            <select id="plan-lang" value={language} onChange={(e) => setLanguage(e.target.value as LanguageOption)} className={fieldBaseClass}>
              <option>English</option>
              <option>Filipino</option>
              <option>Bilingual</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="plan-approach">Instructional approach</FieldLabel>
            <select id="plan-approach" value={instructionalApproach} onChange={(e) => setInstructionalApproach(e.target.value)} className={fieldBaseClass}>
              {INSTRUCTIONAL_APPROACHES.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="plan-folder">Folder</FieldLabel>
            <select id="plan-folder" value={folderId} onChange={(e) => setFolderId(e.target.value)} className={fieldBaseClass}>
              {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-border space-y-4">
          <div>
            <FieldLabel htmlFor="plan-comp" hint="Optional">Learning competency</FieldLabel>
            <input id="plan-comp" value={learningCompetency} onChange={(e) => setLearningCompetency(e.target.value)} placeholder="Paste MELC or syllabus competency" className={fieldBaseClass} />
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="plan-objs" hint="Optional — click a verb to add">Custom objectives</FieldLabel>
            <div className="flex flex-wrap gap-1.5">
              {BLOOMS_VERBS.flatMap((g) => g.verbs.slice(0, 2)).map((verb) => (
                <button
                  type="button"
                  key={verb}
                  onClick={() => appendVerb(verb)}
                  className="text-xs text-primary hover:underline px-1.5 py-0.5 cursor-pointer"
                >
                  + {verb}
                </button>
              ))}
            </div>
            <textarea id="plan-objs" rows={3} value={customObjectives} onChange={(e) => setCustomObjectives(e.target.value)} placeholder="One objective per line" className={fieldBaseClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="plan-quarter">Quarter / term</FieldLabel>
              <input id="plan-quarter" value={quarterOrTerm} onChange={(e) => setQuarterOrTerm(e.target.value)} className={fieldBaseClass} />
            </div>
            <div>
              <FieldLabel htmlFor="plan-notes" hint="Optional">Notes</FieldLabel>
              <input id="plan-notes" value={extraNotes} onChange={(e) => setExtraNotes(e.target.value)} placeholder="e.g., No projector" className={fieldBaseClass} />
            </div>
          </div>
        </div>

        <Button type="submit" size="lg" disabled={busy}>
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{busy ? "Generating..." : "Generate lesson plan"}</span>
        </Button>
      </form>
    </div>
  );
}

export default function NewPlanPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-ink-muted">Loading...</div>}>
      <NewPlanFormInner />
    </Suspense>
  );
}
