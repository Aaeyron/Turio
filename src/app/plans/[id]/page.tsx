"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clapperboard,
  Clock,
  Compass,
  GraduationCap,
  Lightbulb,
  Loader2,
  Package,
  Presentation,
  Sparkles,
} from "lucide-react";
import { ExportMenu } from "@/components/workspace/ExportMenu";
import { Badge, Button, SurfacePanel } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/providers/ToastProvider";
import { generateCartoonVideoAI, generatePresentationAI } from "@/lib/ai/ai-client";
import { analyzePrompt, assignSceneTransitions } from "@/lib/core/prompt-analyzer";
import { saveCartoonVideo } from "@/lib/storage/cartoon-store";
import { getTemplateSpec } from "@/lib/core/templates";
import type { LessonPlanDoc, PresentationDoc } from "@/lib/core/types";
import { cn, createId } from "@/lib/core/utils";

const SEGMENT_TONES = [
  "bg-primary",
  "bg-primary/75",
  "bg-accent",
  "bg-primary/50",
  "bg-accent/70",
  "bg-primary/35",
];

/**
 * Prompt-only, read-only Overall Lesson Planning Guide for teachers and student-teachers.
 * No manual editing controls — review the full DepEd/CHED guide, export DOCX/PDF,
 * generate a matching Canva-standard PPT or Demo Video, or re-prompt Turio.
 */
export default function PlanGuideViewerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { ready, getDocumentById, saveDocument, settings } = useWorkspace();
  const { notify } = useToast();

  const existing = getDocumentById(id);
  const [converting, setConverting] = useState<"slides" | "video" | null>(null);

  if (!ready) return <div className="py-12 text-sm text-ink-muted">Loading lesson guide...</div>;
  if (!existing || existing.type !== "lesson_plan") {
    return (
      <div className="py-16 text-center space-y-2">
        <h2 className="text-lg font-semibold text-ink">Lesson planning guide not found</h2>
        <Link href="/plans" className="text-sm font-medium text-primary hover:underline">
          Back to lesson planning guides
        </Link>
      </div>
    );
  }

  const doc = existing as LessonPlanDoc;
  const c = doc.content;
  const tpl = getTemplateSpec(c.templateId);
  const totalSectionMins = c.sections.reduce((sum, s) => sum + (Number(s.durationMinutes) || 0), 0);
  const pacingBase = Math.max(totalSectionMins, c.durationMinutes || 1);
  const cleanTopic = doc.title.replace(/\s*\([^)]*\)\s*$/, "");

  const handleToSlides = async () => {
    setConverting("slides");
    try {
      const analysis = analyzePrompt(`${cleanTopic} ${c.subject} ${c.gradeLevel}`);
      const res = await generatePresentationAI({
        kind: "presentation",
        topic: cleanTopic,
        subject: c.subject,
        gradeLevel: c.gradeLevel,
        slideCount: 7,
        themeId: analysis.themeId,
        language: c.language,
        objectives: c.objectives,
        outlineHints: c.sections.map((s) => s.title).join(", "),
        sourcePlanTitle: doc.title,
        apiKeyOverride: settings.aiApiKeyOverride || undefined,
      });
      const now = new Date().toISOString();
      const deck: PresentationDoc = {
        id: createId("slides"),
        type: "presentation",
        title: `${cleanTopic} — Canva PPT`,
        description: `7-slide Canva-standard deck • ${c.gradeLevel} ${c.subject}`,
        folderId: doc.folderId,
        tags: [c.subject, c.gradeLevel, "Canva Standard"],
        favorite: false,
        status: "ready",
        source: res.source,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
        content: { ...res.data, themeId: analysis.themeId, linkedPlanId: doc.id },
      };
      await saveDocument(deck, true);
      notify(`Canva-standard PPT ready (${analysis.themeReason})!`);
      router.push(`/slides/${deck.id}`);
    } finally {
      setConverting(null);
    }
  };

  const handleToVideo = async () => {
    setConverting("video");
    try {
      const analysis = analyzePrompt(`${cleanTopic} ${c.subject} ${c.gradeLevel}`);
      const res = await generateCartoonVideoAI({
        kind: "cartoon_video",
        topic: cleanTopic,
        subject: c.subject,
        gradeLevel: c.gradeLevel,
        audience: analysis.audience,
        language: c.language,
        videoKind: "overall_demo",
        sourceContext: `Learning Competency: ${c.learningCompetency}\nObjectives:\n${c.objectives.map((o) => `- ${o}`).join("\n")}`,
        apiKeyOverride: settings.aiApiKeyOverride || undefined,
      });
      const enriched = {
        ...res.data,
        themeId: analysis.themeId,
        voicePitch: analysis.voicePitch,
        voiceRate: analysis.voiceRate,
        voiceLabel: analysis.voiceLabel,
        scenes: assignSceneTransitions(res.data.scenes),
      };
      saveCartoonVideo(enriched);
      notify("Full demo topic presentation video ready!");
      router.push(`/videos?id=${encodeURIComponent(enriched.id)}`);
    } finally {
      setConverting(null);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/plans"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-card px-3 text-xs font-medium text-ink-muted hover:text-ink transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All guides</span>
          </Link>
          <Badge tone="primary">{tpl.name}</Badge>
          <Badge tone="accent">Prompt-generated · Ready to teach</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={handleToSlides} disabled={Boolean(converting)}>
            {converting === "slides" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Presentation className="w-3.5 h-3.5" />
            )}
            <span>Next: Canva PPT</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={handleToVideo} disabled={Boolean(converting)}>
            {converting === "video" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Clapperboard className="w-3.5 h-3.5" />
            )}
            <span>Bonus Demo Video</span>
          </Button>
          <ExportMenu doc={doc} />
        </div>
      </div>

      {/* Publication-Grade Read-Only Lesson Guide Sheet */}
      <SurfacePanel className="border-t-4 border-t-primary space-y-6 p-5 sm:p-8">
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            {tpl.category} Overall Lesson Planning Guide · {c.language}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink leading-tight">
            {doc.title}
          </h1>
          <p className="text-sm text-ink-muted">{doc.description}</p>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-border">
          {[
            { label: "Subject", val: c.subject, icon: BookOpen },
            { label: "Grade level", val: c.gradeLevel, icon: GraduationCap },
            { label: "Quarter / Term", val: c.quarterOrTerm, icon: Calendar },
            { label: "Approach", val: c.instructionalApproach, icon: Compass },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.label} className="rounded-lg bg-surface p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  <Icon className="w-3.5 h-3.5 text-primary/80" />
                  <span>{f.label}</span>
                </div>
                <p className="text-sm font-semibold text-ink">{f.val}</p>
              </div>
            );
          })}
        </div>

        {/* Learning Competency Callout */}
        <div className="rounded-xl border-l-4 border-l-primary bg-primary-soft/55 p-4 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            DepEd / CHED Learning Competency
          </p>
          <p className="text-sm font-medium text-ink leading-relaxed">{c.learningCompetency}</p>
        </div>

        {/* SMART Objectives */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-ink">
            Learning objectives ({c.objectives.length})
          </h2>
          <ol className="space-y-2">
            {c.objectives.map((obj, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink leading-relaxed"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary text-xs font-semibold tabular-nums">
                  {idx + 1}
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Visual Lesson Pacing Bar */}
        <div className="pt-4 border-t border-border space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <Clock className="w-3.5 h-3.5 text-primary" />
              Time-paced classroom flow
            </span>
            <span className="text-ink-muted tabular-nums">
              {totalSectionMins} min total · Target {c.durationMinutes} min
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-muted gap-0.5">
            {c.sections.map((sec, idx) => (
              <div
                key={sec.id}
                style={{ width: `${((sec.durationMinutes || 5) / pacingBase) * 100}%` }}
                className={cn("h-full", SEGMENT_TONES[idx % SEGMENT_TONES.length])}
                title={`${sec.title}: ${sec.durationMinutes ?? 5} min`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-muted">
            {c.sections.map((sec, idx) => (
              <span key={sec.id} className="inline-flex items-center gap-1.5">
                <span className={cn("h-2 w-2 rounded-full", SEGMENT_TONES[idx % SEGMENT_TONES.length])} />
                <span>
                  {sec.title} ({sec.durationMinutes ?? 5}m)
                </span>
              </span>
            ))}
          </div>
        </div>
      </SurfacePanel>

      {/* Instructional Materials */}
      <SurfacePanel className="space-y-3">
        <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
          <Package className="w-4 h-4 text-primary" />
          Instructional materials to prepare
        </h2>
        <div className="flex flex-wrap gap-2">
          {c.materials.map((mat, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>{mat}</span>
            </span>
          ))}
        </div>
      </SurfacePanel>

      {/* Step-by-Step Teaching Procedure Cards */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-ink">
          Step-by-step teaching procedure
        </h2>
        <div className="space-y-4">
          {c.sections.map((sec, idx) => (
            <SurfacePanel key={sec.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-border">
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary text-xs font-bold tabular-nums">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-ink">{sec.title}</h3>
                    {sec.subtitle && (
                      <p className="text-xs text-ink-muted">{sec.subtitle}</p>
                    )}
                  </div>
                </div>
                {sec.durationMinutes && (
                  <Badge tone="neutral" className="tabular-nums">
                    {sec.durationMinutes} min
                  </Badge>
                )}
              </div>

              <ul className="space-y-2 text-sm text-ink leading-relaxed pl-1">
                {sec.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {sec.teacherNote && (
                <div className="rounded-lg bg-primary-soft/55 px-3.5 py-2.5 text-xs text-ink flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-primary">Educator tip:</strong> {sec.teacherNote}
                  </span>
                </div>
              )}
            </SurfacePanel>
          ))}
        </div>
      </section>

      {/* Assessment, Assignment & Reflection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SurfacePanel className="space-y-1.5">
          <h3 className="text-sm font-semibold text-ink">Assessment & mastery target</h3>
          <p className="text-sm text-ink-muted leading-relaxed">{c.assessmentNotes}</p>
        </SurfacePanel>
        <SurfacePanel className="space-y-1.5">
          <h3 className="text-sm font-semibold text-ink">Take-home assignment</h3>
          <p className="text-sm text-ink-muted leading-relaxed">{c.assignment}</p>
        </SurfacePanel>
      </div>

      {/* Prompt-Only Adjustment Callout */}
      <SurfacePanel className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-primary-soft/45 border-primary/20">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-ink">Want a different angle, grade level, or style?</h3>
          <p className="text-xs text-ink-muted">
            Turio is prompt-driven — simply ask Turio to regenerate with your preferred topic or tone.
          </p>
        </div>
        <Link
          href={`/studio?q=${encodeURIComponent(`Create a ${c.gradeLevel} ${c.subject} lesson guide and Canva PPT on ${cleanTopic}`)}`}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-on-primary hover:bg-primary-hover transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Re-prompt Turio</span>
        </Link>
      </SurfacePanel>
    </div>
  );
}
