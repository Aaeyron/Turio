"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Presentation, Loader2, Sparkles, X, Clock } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { SlideCanvas } from "@/components/SlideCanvas";
import { Badge, Button, Card, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
import { generatePresentationAI } from "@/lib/ai-client";
import { SLIDE_THEMES, GRADE_LEVEL_SUGGESTIONS, SUBJECT_SUGGESTIONS } from "@/lib/templates";
import type { LanguageOption, LessonPlanDoc, PresentationDoc, SlideThemeId } from "@/lib/types";
import { cn, createId, formatRelativeDate } from "@/lib/utils";

function SlidesPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { documents, saveDocument, isEffectivelyOffline, settings, folders } = useWorkspace();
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
  const [linkedPlanId, setLinkedPlanId] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const handleLinkPlan = (pid: string) => {
    setLinkedPlanId(pid);
    const p = plans.find((x) => x.id === pid);
    if (p) {
      setTopic(p.title.replace(/\s*\([^)]*\)\s*$/, ""));
      setSubject(p.content.subject);
      setGradeLevel(p.content.gradeLevel);
      setLanguage(p.content.language);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      notify("Enter a slide deck topic first.", "warning");
      return;
    }
    setBusy(true);
    try {
      const linked = plans.find((p) => p.id === linkedPlanId);
      const res = await generatePresentationAI(
        {
          kind: "presentation",
          topic: topic.trim(),
          subject,
          gradeLevel,
          slideCount,
          themeId,
          language,
          objectives: linked?.content.objectives,
          outlineHints: linked?.content.sections.map((s) => s.title).join(", "),
          sourcePlanTitle: linked?.title,
          apiKeyOverride: settings.aiApiKeyOverride || undefined,
        },
        isEffectivelyOffline
      );

      const now = new Date().toISOString();
      const doc: PresentationDoc = {
        id: createId("slides"),
        type: "presentation",
        title: `${topic.trim()} deck`,
        description: `${res.data.slides.length}-slide ${themeId} presentation for ${gradeLevel} ${subject}`,
        folderId: folders[0]?.id || "folder_default",
        tags: [subject, gradeLevel, "PPTX Ready"],
        favorite: false,
        status: "draft",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: { ...res.data, themeId, linkedPlanId: linkedPlanId || undefined },
      };
      await saveDocument(doc, true);
      notify(res.message || "Presentation generated.", "sparkle");
      router.push(`/slides/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Slide decks (PPT)"
        subtitle="Turn topics or lesson plans into editable presentations and .PPTX files."
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="w-4 h-4" />
            <span>New presentation</span>
          </Button>
        }
      />

      {showForm && (
        <Card className="animate-turio-pop p-5 sm:p-6 border-tertiary/35">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge tone="tertiary">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Slide deck generator</span>
              </Badge>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container cursor-pointer"
                aria-label="Close generator"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {plans.length > 0 && (
              <div>
                <FieldLabel htmlFor="slide-link-plan" hint="Optional">
                  Link an existing lesson plan
                </FieldLabel>
                <select
                  id="slide-link-plan"
                  value={linkedPlanId}
                  onChange={(e) => handleLinkPlan(e.target.value)}
                  className={fieldBaseClass}
                >
                  <option value="">Start fresh from a topic...</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.content.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="slide-topic">Presentation topic</FieldLabel>
                <input
                  id="slide-topic"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., The water cycle, Filipino folk tales, Fractions"
                  className={fieldBaseClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="slide-subject">Subject</FieldLabel>
                <input id="slide-subject" list="slide-subjects" value={subject} onChange={(e) => setSubject(e.target.value)} className={fieldBaseClass} />
                <datalist id="slide-subjects">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
              </div>
              <div>
                <FieldLabel htmlFor="slide-grade">Grade level</FieldLabel>
                <input id="slide-grade" list="slide-grades" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} className={fieldBaseClass} />
                <datalist id="slide-grades">{GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}</datalist>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="slide-count">Slide count ({slideCount})</FieldLabel>
                <input
                  id="slide-count"
                  type="range"
                  min={5}
                  max={12}
                  value={slideCount}
                  onChange={(e) => setSlideCount(Number(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-[11px] font-semibold text-on-surface-variant">
                  <span>5 quick slides</span>
                  <span>12 full deck</span>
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
                          ? "bg-tertiary-container text-on-tertiary-container border-tertiary/40"
                          : "bg-surface-container-low text-on-surface-variant border-outline-variant"
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <FieldLabel>Classroom theme</FieldLabel>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {SLIDE_THEMES.map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    aria-pressed={themeId === t.id}
                    onClick={() => setThemeId(t.id)}
                    className={cn(
                      "rounded-2xl border-2 p-2.5 text-left transition cursor-pointer",
                      themeId === t.id ? "border-primary ring-1 ring-primary/40" : "border-outline-variant"
                    )}
                    style={{ backgroundColor: t.bg }}
                  >
                    <div className="flex items-center gap-1 mb-1.5">
                      <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: t.primary }} />
                      <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: t.accent }} />
                    </div>
                    <div className="text-xs font-bold leading-tight" style={{ color: t.text }}>{t.name}</div>
                    <div className="text-[10px] font-medium" style={{ color: t.muted }}>{t.tagline}</div>
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" size="lg" disabled={busy} className="w-full">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Presentation className="w-4 h-4" />}
              <span>{busy ? "Designing slides..." : "Generate editable slide deck"}</span>
            </Button>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {decks.map((deck) => (
          <Link key={deck.id} href={`/slides/${deck.id}`} className="group block">
            <Card className="p-3.5 space-y-3 transition hover:bg-surface-container-low">
              {deck.content.slides[0] && (
                <SlideCanvas
                  slide={deck.content.slides[0]}
                  themeId={deck.content.themeId}
                  index={0}
                  total={deck.content.slides.length}
                  subject={deck.content.subject}
                  gradeLevel={deck.content.gradeLevel}
                  deckTitle={deck.title}
                  compact
                />
              )}
              <div className="px-1">
                <h3 className="font-display text-base font-bold text-on-surface group-hover:text-primary line-clamp-1">
                  {deck.title}
                </h3>
                <div className="mt-1 flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                  <span>{deck.content.slides.length} slides • {deck.content.gradeLevel}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {formatRelativeDate(deck.updatedAt)}
                  </span>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function SlidesPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-surface-container-low" />}>
      <SlidesPageInner />
    </Suspense>
  );
}
