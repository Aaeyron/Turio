"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Loader2, X } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/providers/ToastProvider";
import { SlideCanvas } from "@/components/workspace/SlideCanvas";
import { Button, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
import { generatePresentationAI } from "@/lib/ai/ai-client";
import { SLIDE_THEMES, GRADE_LEVEL_SUGGESTIONS, SUBJECT_SUGGESTIONS } from "@/lib/core/templates";
import type { LanguageOption, LessonPlanDoc, PresentationDoc, SlideThemeId } from "@/lib/core/types";
import { cn, createId, formatRelativeDate } from "@/lib/core/utils";

function SlidesPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { documents, saveDocument, settings, folders } = useWorkspace();
  const { notify } = useToast();

  const decks = documents.filter((d): d is PresentationDoc => d.type === "presentation");
  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");

  const [showForm, setShowForm] = useState(params.get("new") === "1");
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("Science");
  const [gradeLevel, setGradeLevel] = useState("Grade 7");
  const [slideCount, setSlideCount] = useState(7);
  const [themeId, setThemeId] = useState<SlideThemeId>("matcha");
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [linkedPlanId, setLinkedPlanId] = useState("");
  const [busy, setBusy] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      notify("Enter a topic first.", "warning");
      return;
    }
    setBusy(true);
    try {
      const linked = plans.find((p) => p.id === linkedPlanId);
      const res = await generatePresentationAI({
        kind: "presentation", topic: topic.trim(), subject, gradeLevel, slideCount, themeId, language,
        objectives: linked?.content.objectives, outlineHints: linked?.content.sections.map((s) => s.title).join(", "),
        sourcePlanTitle: linked?.title, apiKeyOverride: settings.aiApiKeyOverride || undefined,
      });
      const now = new Date().toISOString();
      const doc: PresentationDoc = {
        id: createId("slides"), type: "presentation", title: `${topic.trim()} deck`,
        description: `${res.data.slides.length} slides • ${gradeLevel} ${subject}`,
        folderId: folders[0]?.id || "folder_default", tags: [subject, gradeLevel],
        favorite: false, status: "draft", source: res.source, createdAt: now, updatedAt: now, syncStatus: "pending", version: 1,
        content: { ...res.data, themeId, linkedPlanId: linkedPlanId || undefined },
      };
      await saveDocument(doc, true);
      notify(res.message || "Slide deck created.");
      router.push(`/slides/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Canva-standard PPT decks"
        subtitle="Step 2 of 3 — Ready-made, joyful classroom presentations engineered for Filipino Elementary & High School learners. Preview examples below or prompt Turio for your lesson."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/studio"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover transition"
            >
              <Plus className="w-4 h-4" />
              <span>Prompt a new PPT</span>
            </Link>
            <Button variant="secondary" onClick={() => setShowForm((v) => !v)}>
              {showForm ? <X className="w-4 h-4" /> : null}
              <span>{showForm ? "Close quick generator" : "Quick PPT from plan"}</span>
            </Button>
          </div>
        }
      />

      {showForm && (
        <form onSubmit={handleGenerate} className="animate-fade-in max-w-2xl space-y-5 pb-8 border-b border-border">
          {plans.length > 0 && (
            <div>
              <FieldLabel htmlFor="sl-link" hint="Optional">Link a lesson plan</FieldLabel>
              <select
                id="sl-link"
                value={linkedPlanId}
                onChange={(e) => {
                  setLinkedPlanId(e.target.value);
                  const p = plans.find((x) => x.id === e.target.value);
                  if (p) {
                    setTopic(p.title.replace(/\s*\([^)]*\)\s*$/, ""));
                    setSubject(p.content.subject);
                    setGradeLevel(p.content.gradeLevel);
                    setLanguage(p.content.language);
                  }
                }}
                className={fieldBaseClass}
              >
                <option value="">Start from scratch</option>
                {plans.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
          )}

          <div>
            <FieldLabel htmlFor="sl-topic">Topic</FieldLabel>
            <input id="sl-topic" required value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., The water cycle" className={fieldBaseClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="sl-subject">Subject</FieldLabel>
              <input id="sl-subject" list="sl-subs" value={subject} onChange={(e) => setSubject(e.target.value)} className={fieldBaseClass} />
              <datalist id="sl-subs">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
            </div>
            <div>
              <FieldLabel htmlFor="sl-grade">Grade level</FieldLabel>
              <input id="sl-grade" list="sl-grds" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} className={fieldBaseClass} />
              <datalist id="sl-grds">{GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}</datalist>
            </div>
            <div>
              <FieldLabel htmlFor="sl-count">Slides ({slideCount})</FieldLabel>
              <input id="sl-count" type="range" min={5} max={12} value={slideCount} onChange={(e) => setSlideCount(Number(e.target.value))} className="w-full accent-primary mt-2" />
            </div>
            <div>
              <FieldLabel htmlFor="sl-lang">Language</FieldLabel>
              <select id="sl-lang" value={language} onChange={(e) => setLanguage(e.target.value as LanguageOption)} className={fieldBaseClass}>
                <option>English</option>
                <option>Filipino</option>
                <option>Bilingual</option>
              </select>
            </div>
          </div>

          <div>
            <FieldLabel>Slide export theme</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {SLIDE_THEMES.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  aria-pressed={themeId === t.id}
                  onClick={() => setThemeId(t.id)}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium cursor-pointer",
                    themeId === t.id ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.primary }} />
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={busy}>
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{busy ? "Generating..." : "Create deck"}</span>
          </Button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
        {decks.map((deck) => (
          <Link key={deck.id} href={`/slides/${deck.id}`} className="group block space-y-2.5">
            {deck.content.slides[0] && (
              <SlideCanvas
                slide={deck.content.slides[0]} themeId={deck.content.themeId}
                index={0} total={deck.content.slides.length}
                subject={deck.content.subject} gradeLevel={deck.content.gradeLevel}
                deckTitle={deck.title} compact
              />
            )}
            <div>
              <h3 className="text-[15px] font-semibold text-ink group-hover:text-primary truncate transition">
                {deck.title}
              </h3>
              <p className="text-xs text-ink-muted">
                {deck.content.slides.length} slides • {deck.content.gradeLevel} • {formatRelativeDate(deck.updatedAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function SlidesPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-ink-muted">Loading...</div>}>
      <SlidesPageInner />
    </Suspense>
  );
}
