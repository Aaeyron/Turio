"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  ImagePlus,
  Loader2,
  Play,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { SlideCanvas } from "@/components/workspace/SlideCanvas";
import { Badge, Button, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/providers/ToastProvider";
import {
  generateCartoonVideoAI,
  generateDemoScriptAI,
  generateLessonPlanAI,
  generatePresentationAI,
  ingestPhotosAI,
} from "@/lib/ai/ai-client";
import { saveCartoonVideo } from "@/lib/storage/cartoon-store";
import {
  GRADE_LEVEL_SUGGESTIONS,
  LESSON_TEMPLATES,
  SLIDE_THEMES,
  SUBJECT_SUGGESTIONS,
} from "@/lib/core/templates";
import type {
  CartoonVideoPlan,
  DemoScriptDoc,
  LanguageOption,
  LessonPlanDoc,
  PresentationDoc,
  SlideThemeId,
  SourceBrief,
  TemplateId,
} from "@/lib/core/types";
import { cn, createId } from "@/lib/core/utils";

const STARTER_PROMPTS = [
  {
    label: "Photosynthesis (Grade 7, 4As)",
    prompt: "Make a Grade 7 Science lesson on Photosynthesis using DepEd 4As, slides, a 30-min demo script, and a cute cartoon video.",
    subject: "Science",
    grade: "Grade 7",
    template: "4as" as TemplateId,
  },
  {
    label: "Similar fractions (Grade 4, 5Es)",
    prompt: "Create a bilingual Grade 4 Math lesson on Adding Similar Fractions with bibingka and pizza examples, slides, and a short cartoon clip.",
    subject: "Mathematics",
    grade: "Grade 4",
    template: "5es" as TemplateId,
  },
  {
    label: "Figures of speech (Grade 10, DLP)",
    prompt: "Build a Grade 10 English DLP lesson on Simile, Metaphor, and Personification with high-school examples and a cute cartoon demo.",
    subject: "English",
    grade: "Grade 10",
    template: "dlp" as TemplateId,
  },
];

interface AttachedPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

interface GeneratedBundle {
  plan?: LessonPlanDoc;
  deck?: PresentationDoc;
  demo?: DemoScriptDoc;
  cartoon?: CartoonVideoPlan;
  exampleClip?: CartoonVideoPlan;
}

function inferTopic(text: string): string {
  const match = text.trim().match(/(?:about|on)\s+([^,.!?]+)/i);
  if (match?.[1]) {
    return match[1].replace(/\s+(?:using|with)\s+.*/i, "").trim().slice(0, 64);
  }
  return text.trim().split(/[,.!?]/)[0].trim().slice(0, 56) || "My lesson topic";
}

function StudioInner() {
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { saveDocument, settings, folders } = useWorkspace();
  const { notify } = useToast();

  const [prompt, setPrompt] = useState("");
  const [subject, setSubject] = useState("Science");
  const [gradeLevel, setGradeLevel] = useState("Grade 7");
  const [templateId, setTemplateId] = useState<TemplateId>("4as");
  const [themeId, setThemeId] = useState<SlideThemeId>("matcha");
  const [language, setLanguage] = useState<LanguageOption>(settings.defaultLanguage);
  const [videoAudience, setVideoAudience] = useState<"Elementary" | "High School">("Elementary");

  // Photo upload & SourceBrief review (Web-first: upload photos only, no camera capture yet)
  const [photos, setPhotos] = useState<AttachedPhoto[]>([]);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [readingPhotos, setReadingPhotos] = useState(false);
  const [sourceBrief, setSourceBrief] = useState<SourceBrief | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [wantPlan, setWantPlan] = useState(true);
  const [wantSlides, setWantSlides] = useState(true);
  const [wantDemoScript, setWantDemoScript] = useState(true);
  const [wantCartoonDemo, setWantCartoonDemo] = useState(true);
  const [wantExampleClip, setWantExampleClip] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [stepText, setStepText] = useState("");
  const [bundle, setBundle] = useState<GeneratedBundle | null>(null);
  const [activeTab, setActiveTab] = useState<"plan" | "slides" | "demo" | "videos">("plan");

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setPrompt(q);
    if (searchParams.get("videos") === "1") {
      setWantCartoonDemo(true);
      setWantExampleClip(true);
    }
  }, [searchParams]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      for (const p of photos) URL.revokeObjectURL(p.previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addPhotoFiles = (picked: File[]) => {
    if (picked.length === 0) return;

    const allowed = new Set(["image/png", "image/jpeg", "image/webp"]);
    const valid = picked.filter((f) => allowed.has(f.type));
    if (valid.length < picked.length) {
      notify("Only PNG, JPEG, or WebP photos are supported right now.", "warning");
    }

    const remaining = Math.max(0, 5 - photos.length);
    if (remaining === 0) {
      notify("Maximum 5 photos per lesson.", "warning");
      return;
    }

    const added: AttachedPhoto[] = valid.slice(0, remaining).map((file) => ({
      id: createId("ph"),
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...added]);
    setSourceBrief(null);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    addPhotoFiles(picked);
  };

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = Array.from(e.dataTransfer.files || []);
    addPhotoFiles(dropped);
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const next = prev.filter((p) => p.id !== id);
      if (next.length === 0) setConsentAccepted(false);
      return next;
    });
  };

  const handleReadPhotos = async () => {
    if (photos.length === 0) return;
    if (!consentAccepted) {
      notify("Please confirm the privacy checkbox before reading your photos.", "warning");
      return;
    }
    setReadingPhotos(true);
    try {
      const res = await ingestPhotosAI({
        photos: photos.map((p) => p.file),
        language,
        consentAccepted: true,
        apiKeyOverride: settings.aiApiKeyOverride || undefined,
      });
      setSourceBrief(res.data);
      setSubject(res.data.detectedSubject || subject);
      setGradeLevel(res.data.suggestedGradeLevel || gradeLevel);
      if (!prompt.trim()) {
        setPrompt(`Lesson on ${res.data.detectedTitle}: ${res.data.summary}`);
      }
      notify(res.message || "Photos read — review your extracted details below.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not read photos.", "warning");
    } finally {
      setReadingPhotos(false);
    }
  };

  const toggleExampleForVideo = (id: string) => {
    setSourceBrief((prev) =>
      prev
        ? {
            ...prev,
            selectableExamples: prev.selectableExamples.map((ex) =>
              ex.id === id ? { ...ex, selectedForVideo: !ex.selectedForVideo } : ex
            ),
          }
        : null
    );
  };

  const buildSourceContext = (): string | undefined => {
    if (!sourceBrief) return undefined;
    const concepts = sourceBrief.keyConcepts
      .map((c) => `- ${c.heading}: ${c.explanation} (${c.sourceLabel})`)
      .join("\n");
    return `Title: ${sourceBrief.detectedTitle}\nSummary: ${sourceBrief.summary}\nKey Concepts:\n${concepts}`;
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && !sourceBrief) {
      notify("Type your lesson details or upload & read a photo first.", "warning");
      return;
    }
    if (photos.length > 0 && !sourceBrief) {
      notify("Click \"Read photos\" first so you can review what Turio found.", "warning");
      return;
    }

    const topic = sourceBrief?.detectedTitle?.trim() || inferTopic(prompt);
    const folderId = folders[0]?.id || "folder_default";
    const now = new Date().toISOString();
    const apiKeyOverride = settings.aiApiKeyOverride || undefined;
    const sourceContext = buildSourceContext();
    const selectedExamples = sourceBrief?.selectableExamples
      .filter((ex) => ex.selectedForVideo)
      .map((ex) => ({ title: ex.title, text: ex.text }));

    setGenerating(true);
    try {
      let planDoc: LessonPlanDoc | undefined;
      let deckDoc: PresentationDoc | undefined;
      let demoDoc: DemoScriptDoc | undefined;
      let cartoonDoc: CartoonVideoPlan | undefined;
      let exampleDoc: CartoonVideoPlan | undefined;

      if (wantPlan) {
        setStepText("Drafting lesson plan...");
        const res = await generateLessonPlanAI({
          kind: "lesson_plan",
          templateId,
          topic,
          subject,
          gradeLevel,
          durationMinutes: 45,
          instructionalApproach: "Learner-Centered & Interactive",
          language,
          extraNotes: prompt,
          sourceContext,
          apiKeyOverride,
        });
        planDoc = {
          id: createId("plan"),
          type: "lesson_plan",
          title: `${topic} (${templateId.toUpperCase()})`,
          description: `${subject} • ${gradeLevel}`,
          folderId,
          tags: [templateId.toUpperCase(), subject],
          favorite: false,
          status: "draft",
          source: res.source,
          createdAt: now,
          updatedAt: now,
          syncStatus: "pending",
          version: 1,
          content: res.data,
        };
        await saveDocument(planDoc, true);
      }

      if (wantSlides) {
        setStepText("Creating slide deck...");
        const res = await generatePresentationAI({
          kind: "presentation",
          topic,
          subject,
          gradeLevel,
          slideCount: 7,
          themeId,
          language,
          objectives: planDoc?.content.objectives,
          sourcePlanTitle: planDoc?.title,
          sourceContext,
          apiKeyOverride,
        });
        deckDoc = {
          id: createId("slides"),
          type: "presentation",
          title: `${topic} — slides`,
          description: `7-slide deck • ${gradeLevel}`,
          folderId,
          tags: [subject, gradeLevel],
          favorite: false,
          status: "draft",
          source: res.source,
          createdAt: now,
          updatedAt: now,
          syncStatus: "pending",
          version: 1,
          content: { ...res.data, linkedPlanId: planDoc?.id },
        };
        await saveDocument(deckDoc, true);
      }

      if (wantDemoScript) {
        setStepText("Timing demo script...");
        const res = await generateDemoScriptAI({
          kind: "demo_script",
          topic,
          subject,
          gradeLevel,
          totalMinutes: 30,
          teachingStyle: "Warm & Interactive",
          language,
          objectives: planDoc?.content.objectives,
          sectionTitles: planDoc?.content.sections.map((s) => s.title),
          slideTitles: deckDoc?.content.slides.map((s) => s.title),
          sourceContext,
          apiKeyOverride,
        });
        demoDoc = {
          id: createId("demo"),
          type: "demo_script",
          title: `${topic} — demo script`,
          description: "30-min timed script & checklist",
          folderId,
          tags: ["Demo", subject],
          favorite: false,
          status: "draft",
          source: res.source,
          createdAt: now,
          updatedAt: now,
          syncStatus: "pending",
          version: 1,
          content: {
            ...res.data,
            linkedPlanId: planDoc?.id,
            linkedPresentationId: deckDoc?.id,
          },
        };
        await saveDocument(demoDoc, true);
      }

      if (wantCartoonDemo) {
        setStepText("Scripting cute cartoon video...");
        const res = await generateCartoonVideoAI({
          kind: "cartoon_video",
          topic,
          subject,
          gradeLevel,
          audience: videoAudience,
          language,
          videoKind: "overall_demo",
          sourceContext,
          apiKeyOverride,
        });
        cartoonDoc = res.data;
        saveCartoonVideo(res.data);
      }

      if (wantExampleClip) {
        setStepText("Creating example cartoon clip...");
        const res = await generateCartoonVideoAI({
          kind: "cartoon_video",
          topic,
          subject,
          gradeLevel,
          audience: videoAudience,
          language,
          videoKind: "example_clip",
          selectedExamples,
          sourceContext,
          apiKeyOverride,
        });
        exampleDoc = res.data;
        saveCartoonVideo(res.data);
      }

      setBundle({
        plan: planDoc,
        deck: deckDoc,
        demo: demoDoc,
        cartoon: cartoonDoc,
        exampleClip: exampleDoc,
      });
      setActiveTab(planDoc ? "plan" : deckDoc ? "slides" : demoDoc ? "demo" : "videos");
      notify("Your teaching bundle and cute cartoon video are ready!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not generate bundle.", "warning");
    } finally {
      setGenerating(false);
      setStepText("");
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="Ask Turio"
        subtitle="Type your lesson details or upload photos of your notes to create a lesson plan, slide deck, demo script, and cute cartoon video."
      />

      <form onSubmit={handleGenerate} className="space-y-6">
        <div className="space-y-3">
          <FieldLabel htmlFor="studio-prompt">Topic & instructions (or upload photos)</FieldLabel>

          {/* White elevated composer box */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "rounded-2xl border bg-surface-card shadow-[0_1px_3px_rgba(29,42,36,0.05)] transition",
              isDragging
                ? "border-primary bg-primary-soft/20"
                : "border-border focus-within:border-primary/35"
            )}
          >
            <textarea
              id="studio-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Type your lesson topic, grade level, tone, and examples — or drop photos of your notes here..."
              className="w-full resize-none rounded-t-2xl bg-transparent px-4 pt-4 pb-2 text-sm sm:text-[15px] text-ink placeholder:text-ink-muted/75 outline-none leading-relaxed"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="sr-only"
              onChange={handlePhotoSelect}
            />

            {/* Attached photo thumbnails strip */}
            {photos.length > 0 && (
              <div className="px-4 pb-3 space-y-3">
                <div className="flex flex-wrap gap-2.5">
                  {photos.map((p, idx) => (
                    <div
                      key={p.id}
                      className="relative group flex items-center gap-2 rounded-xl border border-border bg-surface p-1.5 pr-7"
                    >
                      <img
                        src={p.previewUrl}
                        alt={`Uploaded lesson photo ${idx + 1}`}
                        className="h-10 w-10 rounded-lg object-cover border border-border"
                      />
                      <div className="min-w-0 max-w-[140px]">
                        <div className="text-[11px] font-medium text-ink truncate">
                          Photo {idx + 1}
                        </div>
                        <div className="text-[10px] text-ink-muted truncate">
                          {p.file.name}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePhoto(p.id)}
                        aria-label={`Remove Photo ${idx + 1}`}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* RA 10173 / NPC Consent notice (unchecked by default) */}
                <label className="flex items-start gap-2.5 rounded-xl bg-primary-soft/60 px-3 py-2.5 text-[11px] text-ink leading-snug cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 accent-primary shrink-0"
                  />
                  <span className="flex-1">
                    <ShieldCheck className="w-3.5 h-3.5 inline text-primary mr-1 -mt-0.5" />
                    I understand photos are sent to Google Gemini only to read lesson text (not saved after extraction), and I removed private student names, grades, or IDs.
                  </span>
                </label>
              </div>
            )}

            {/* Composer footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload PNG, JPEG, or WebP lesson photos (drag & drop also works)"
                  className={cn(
                    "group inline-flex h-9 items-center gap-2 rounded-xl border px-2.5 pr-3 text-xs font-semibold transition cursor-pointer",
                    isDragging
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-primary/25 bg-primary-soft/65 text-primary hover:border-primary/50 hover:bg-primary-soft"
                  )}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary text-on-primary transition-transform group-hover:scale-105">
                    <ImagePlus className="w-3.5 h-3.5" />
                  </span>
                  <span>{photos.length > 0 ? "Add photos" : "Upload photos"}</span>
                </button>
                {prompt.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPrompt("")}
                    className="font-medium text-ink-muted hover:text-ink transition cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {photos.length > 0 && (
                  <Button
                    type="button"
                    variant={sourceBrief ? "secondary" : "primary"}
                    size="sm"
                    onClick={handleReadPhotos}
                    disabled={readingPhotos || !consentAccepted}
                  >
                    {readingPhotos ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    <span>{readingPhotos ? "Reading..." : sourceBrief ? "Re-read photos" : "Read photos"}</span>
                  </Button>
                )}
                <Button
                  type="submit"
                  size="sm"
                  disabled={generating || (photos.length > 0 && !sourceBrief)}
                >
                  {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{generating ? stepText || "Preparing..." : "Generate bundle"}</span>
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="mr-0.5">Try:</span>
            {STARTER_PROMPTS.map((s) => (
              <button
                type="button"
                key={s.label}
                onClick={() => {
                  setPrompt(s.prompt);
                  setSubject(s.subject);
                  setGradeLevel(s.grade);
                  setTemplateId(s.template);
                  setVideoAudience(
                    ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"].includes(s.grade)
                      ? "Elementary"
                      : "High School"
                  );
                }}
                className="rounded-full border border-border bg-surface-card px-3 py-1 font-medium text-ink-muted hover:border-primary/40 hover:text-primary transition cursor-pointer"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Editable SourceBrief Review Card */}
        {sourceBrief && (
          <section className="animate-fade-in rounded-2xl border border-primary/25 bg-surface-card p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-ink">
                    Review what Turio read
                  </h2>
                  <Badge tone={sourceBrief.source === "gemini" ? "primary" : "accent"}>
                    {sourceBrief.source === "gemini" ? "Gemini vision" : "Demo template"}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">
                  Edit any wording before generating your lesson plan, slides, and cartoon video.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSourceBrief(null)}
                className="text-xs text-ink-muted hover:text-ink cursor-pointer"
              >
                Dismiss
              </button>
            </div>

            {sourceBrief.warnings.length > 0 && (
              <div className="rounded-lg bg-accent-soft px-3 py-2 text-xs text-on-accent space-y-1">
                {sourceBrief.warnings.map((w, i) => (
                  <p key={i}>{w}</p>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="sb-title">Detected title</FieldLabel>
                <input
                  id="sb-title"
                  value={sourceBrief.detectedTitle}
                  onChange={(e) => setSourceBrief({ ...sourceBrief, detectedTitle: e.target.value })}
                  className={fieldBaseClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="sb-summary">Summary</FieldLabel>
                <input
                  id="sb-summary"
                  value={sourceBrief.summary}
                  onChange={(e) => setSourceBrief({ ...sourceBrief, summary: e.target.value })}
                  className={fieldBaseClass}
                />
              </div>
            </div>

            {sourceBrief.keyConcepts.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-ink">Key concepts found</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-surface px-3.5">
                  {sourceBrief.keyConcepts.map((kc, i) => (
                    <div key={i} className="py-2.5 text-xs space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-ink">{kc.heading}</strong>
                        <span className="text-[10px] text-ink-muted">{kc.sourceLabel}</span>
                      </div>
                      <p className="text-ink-muted">{kc.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sourceBrief.selectableExamples.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-ink">
                  Pick examples for short cute cartoon videos
                </p>
                <div className="space-y-2">
                  {sourceBrief.selectableExamples.map((ex) => (
                    <label
                      key={ex.id}
                      className="flex items-start gap-2.5 rounded-xl border border-border bg-surface p-3 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={ex.selectedForVideo}
                        onChange={() => toggleExampleForVideo(ex.id)}
                        className="mt-0.5 accent-primary"
                      />
                      <span className="space-y-0.5 flex-1">
                        <strong className="text-ink block">{ex.title}</strong>
                        <span className="text-ink-muted block">{ex.text}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Outputs — Clean Inline Checklist Row */}
        <div className="space-y-3 pt-4 border-t border-border">
          <div className="text-xs font-medium text-ink">Outputs to prepare</div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Lesson plan", on: wantPlan, toggle: () => setWantPlan((v) => !v) },
              { label: "Slide deck (PPT)", on: wantSlides, toggle: () => setWantSlides((v) => !v) },
              { label: "Demo script", on: wantDemoScript, toggle: () => setWantDemoScript((v) => !v) },
              { label: "Cartoon demo video", on: wantCartoonDemo, toggle: () => setWantCartoonDemo((v) => !v) },
              { label: "Short example cartoon", on: wantExampleClip, toggle: () => setWantExampleClip((v) => !v) },
            ].map((item) => (
              <button
                type="button"
                key={item.label}
                aria-pressed={item.on}
                onClick={item.toggle}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition cursor-pointer",
                  item.on
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-surface-card text-ink-muted hover:text-ink"
                )}
              >
                {item.on && <Check className="w-3.5 h-3.5" />}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Simple Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-border">
          <div>
            <FieldLabel htmlFor="studio-subject">Subject</FieldLabel>
            <input id="studio-subject" list="st-sub" value={subject} onChange={(e) => setSubject(e.target.value)} className={cn(fieldBaseClass, "bg-surface-card")} />
            <datalist id="st-sub">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
          </div>
          <div>
            <FieldLabel htmlFor="studio-grade">Grade level</FieldLabel>
            <input id="studio-grade" list="st-grd" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} className={cn(fieldBaseClass, "bg-surface-card")} />
            <datalist id="st-grd">{GRADE_LEVEL_SUGGESTIONS.map((g) => <option key={g} value={g} />)}</datalist>
          </div>
          <div>
            <FieldLabel htmlFor="studio-template">Template</FieldLabel>
            <select id="studio-template" value={templateId} onChange={(e) => setTemplateId(e.target.value as TemplateId)} className={cn(fieldBaseClass, "bg-surface-card")}>
              {LESSON_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.shortName} — {t.category}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="studio-theme">Slide theme</FieldLabel>
            <select id="studio-theme" value={themeId} onChange={(e) => setThemeId(e.target.value as SlideThemeId)} className={cn(fieldBaseClass, "bg-surface-card")}>
              {SLIDE_THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="studio-lang">Language</FieldLabel>
            <select id="studio-lang" value={language} onChange={(e) => setLanguage(e.target.value as LanguageOption)} className={cn(fieldBaseClass, "bg-surface-card")}>
              <option>English</option>
              <option>Filipino</option>
              <option>Bilingual</option>
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="studio-audience">Cartoon style</FieldLabel>
            <select id="studio-audience" value={videoAudience} onChange={(e) => setVideoAudience(e.target.value as "Elementary" | "High School")} className={cn(fieldBaseClass, "bg-surface-card")}>
              <option value="Elementary">Elementary (playful)</option>
              <option value="High School">High school (friendly)</option>
            </select>
          </div>
        </div>
      </form>

      {/* Open Tabbed Bundle Result */}
      {bundle && (
        <section className="animate-fade-in space-y-5 pt-6 border-t border-border">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink">Generated bundle</h2>
            <div className="flex items-center gap-4 border-b border-border">
              {[
                bundle.plan && { id: "plan" as const, label: "Plan" },
                bundle.deck && { id: "slides" as const, label: "Slides" },
                bundle.demo && { id: "demo" as const, label: "Demo" },
                (bundle.cartoon || bundle.exampleClip) && { id: "videos" as const, label: "Cartoon videos" },
              ]
                .filter(Boolean)
                .map((tab) => {
                  const t = tab as { id: "plan" | "slides" | "demo" | "videos"; label: string };
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setActiveTab(t.id)}
                      className={cn(
                        "pb-2 text-sm font-medium border-b-2 -mb-px transition cursor-pointer",
                        activeTab === t.id ? "border-primary text-primary" : "border-transparent text-ink-muted hover:text-ink"
                      )}
                    >
                      {t.label}
                    </button>
                  );
                })}
            </div>
          </div>

          {activeTab === "plan" && bundle.plan && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-ink">{bundle.plan.title}</h3>
                <Link href={`/plans/${bundle.plan.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  Edit & export <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <ul className="space-y-1.5 text-sm text-ink-muted list-disc pl-5">
                {bundle.plan.content.objectives.map((o, i) => <li key={i}>{o}</li>)}
              </ul>
            </div>
          )}

          {activeTab === "slides" && bundle.deck && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-ink">{bundle.deck.title}</h3>
                <Link href={`/slides/${bundle.deck.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  Edit & export PPTX <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {bundle.deck.content.slides.slice(0, 3).map((sl, i) => (
                  <SlideCanvas
                    key={sl.id}
                    slide={sl}
                    themeId={bundle.deck!.content.themeId}
                    index={i}
                    total={bundle.deck!.content.slides.length}
                    subject={bundle.deck!.content.subject}
                    gradeLevel={bundle.deck!.content.gradeLevel}
                    deckTitle={bundle.deck!.title}
                    compact
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === "demo" && bundle.demo && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-ink">{bundle.demo.title}</h3>
                <Link href={`/demos/${bundle.demo.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  Open script & timer <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="divide-y divide-border border-y border-border">
                {bundle.demo.content.phases.slice(0, 3).map((p, i) => (
                  <div key={p.id} className="py-3 flex justify-between gap-4 text-sm">
                    <span className="font-medium text-ink">{i + 1}. {p.phaseName}</span>
                    <span className="text-ink-muted shrink-0">{p.minutes} min</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "videos" && (
            <div className="space-y-3">
              {bundle.cartoon && (
                <div className="rounded-xl border border-border bg-surface-card p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Badge tone="primary">Overall cartoon demo</Badge>
                    <h3 className="text-sm font-semibold text-ink mt-1">{bundle.cartoon.title}</h3>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {bundle.cartoon.scenes.length} scenes · {bundle.cartoon.totalSeconds}s · {bundle.cartoon.audience}
                    </p>
                  </div>
                  <Link href="/videos" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-on-primary hover:bg-primary-hover transition">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Watch in Video Studio</span>
                  </Link>
                </div>
              )}
              {bundle.exampleClip && (
                <div className="rounded-xl border border-border bg-surface-card p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Badge tone="accent">Short example clip</Badge>
                    <h3 className="text-sm font-semibold text-ink mt-1">{bundle.exampleClip.title}</h3>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {bundle.exampleClip.scenes.length} scenes · {bundle.exampleClip.totalSeconds}s
                    </p>
                  </div>
                  <Link href="/videos" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-xs font-medium text-ink hover:border-primary/40 transition">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Open clip</span>
                  </Link>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-ink-muted">Loading...</div>}>
      <StudioInner />
    </Suspense>
  );
}
