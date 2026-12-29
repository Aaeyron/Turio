"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clapperboard,
  Presentation,
  Send,
  Star,
} from "lucide-react";
import { Badge, Button, ProgressBar, SurfacePanel } from "@/components/ui";
import { TurioHeaderCompanion } from "@/components/mascot/TurioCharacter";
import { useWorkspace } from "@/context/WorkspaceContext";
import { loadCartoonVideos } from "@/lib/storage/cartoon-store";
import { LESSON_TEMPLATES } from "@/lib/core/templates";
import { cn, docTypeMeta, formatRelativeDate } from "@/lib/core/utils";

export default function HomePage() {
  const router = useRouter();
  const { ready, documents, settings, isBrowserOnline } = useWorkspace();
  const [quickPrompt, setQuickPrompt] = useState("");
  const [withDemoVideo, setWithDemoVideo] = useState(true);
  const [videoCount, setVideoCount] = useState(0);

  useEffect(() => {
    setVideoCount(loadCartoonVideos().length);
  }, []);

  const planCount = documents.filter((d) => d.type === "lesson_plan").length;
  const slideCount = documents.filter((d) => d.type === "presentation").length;
  const coreDocuments = useMemo(
    () => documents.filter((d) => d.type === "lesson_plan" || d.type === "presentation"),
    [documents]
  );

  const kitSteps = useMemo(
    () => [
      { label: "1. Lesson planning guide", done: planCount > 0, href: "/plans" },
      { label: "2. PPT slide deck", done: slideCount > 0, href: "/slides" },
      { label: "3. Full demo video", done: videoCount > 0, href: "/videos" },
    ],
    [planCount, slideCount, videoCount]
  );

  const completed = kitSteps.filter((s) => s.done).length;
  const pct = Math.round((completed / kitSteps.length) * 100);

  const handleAskTurio = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickPrompt.trim()) params.set("q", quickPrompt.trim());
    if (withDemoVideo) params.set("videos", "1");
    router.push(`/studio${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="space-y-8">
      {/* Welcoming Minimal Header + Frameless Animated Turio + Chat Bubble */}
      <section className="space-y-5">
        <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="space-y-1.5 w-full sm:max-w-xl min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] text-ink leading-tight">
                Welcome back, {settings.studentName}
              </h1>
              {!isBrowserOnline && <Badge tone="accent">No internet</Badge>}
            </div>
            <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed">
              Prompt-only teaching workspace for Filipino educators — describe your lesson
              and Turio delivers an overall Lesson Guide, a Canva-standard PPT, and an
              optional animated Demo Topic Presentation video.
            </p>
          </div>
          <TurioHeaderCompanion size={104} />
        </div>

        <SurfacePanel className="p-4 sm:p-5 space-y-3">
          <form onSubmit={handleAskTurio} className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor="home-prompt" className="sr-only">
              Describe the lesson topic you want Turio to help prepare
            </label>
            <input
              id="home-prompt"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder='Try: "I need a PPT for this lesson: Photosynthesis for Grade 7"'
              className="flex-1 h-11 rounded-lg border border-border bg-surface px-4 text-sm text-ink placeholder:text-ink-muted/75 focus:border-primary focus:outline-none transition"
            />
            <Button type="submit" size="lg" className="shrink-0">
              <Send className="w-4 h-4" />
              <span>Ask Turio</span>
            </Button>
          </form>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted px-0.5">
            <div className="flex flex-wrap items-center gap-3">
              <span>Auto-detects topic, Canva theme & voice pitch</span>
              <label className="inline-flex items-center gap-1.5 font-semibold text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={withDemoVideo}
                  onChange={(e) => setWithDemoVideo(e.target.checked)}
                  className="accent-primary"
                />
                <span>With demo topic presentation</span>
              </label>
            </div>
            <Link href="/studio" className="text-primary font-medium hover:underline">
              Open Ask Turio →
            </Link>
          </div>
        </SurfacePanel>
      </section>

      {/* 3-Step Live Examples + Readiness Tracker */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              step: "Example 1",
              href: "/plans/plan_seed_photo",
              title: "Lesson planning guide",
              meta: `${planCount} guides`,
              desc: "See a complete DepEd 4As educator guide — objectives, pacing & delivery tips.",
              icon: BookOpenCheck,
            },
            {
              step: "Example 2",
              href: "/slides/slides_seed_photo",
              title: "Canva-standard PPT",
              meta: `${slideCount} decks`,
              desc: "Preview a ready-made 7-slide deck designed for Filipino classrooms (.PPTX/.PDF).",
              icon: Presentation,
            },
            {
              step: "Example 3",
              href: "/videos?id=vid_photo_overall",
              title: "Demo topic video",
              meta: `${videoCount} videos`,
              desc: "Watch animated zoom/slide/fade transitions with SFX, BGM & pitched voiceover.",
              icon: Clapperboard,
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{ animationDelay: `${idx * 70}ms` }}
                className="demo-card-in group flex flex-col justify-between rounded-xl border border-border bg-surface-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 active:scale-[0.985] space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <Icon className="w-4 h-4" />
                    </span>
                    <Badge tone="primary">{item.step}</Badge>
                  </div>
                  <h2 className="text-[15px] font-semibold text-ink group-hover:text-primary transition">
                    {item.title}
                  </h2>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border text-xs font-medium text-ink-muted">
                  <span className="tabular-nums">{item.meta}</span>
                  <span className="text-primary group-hover:translate-x-0.5 transition">Open →</span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Simple Calm Readiness Tracker */}
        <SurfacePanel className="flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div>
              <h2 className="text-[15px] font-semibold text-ink">
                Kit readiness
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Quick check of your prepared materials.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-ink-muted">
                  {completed} of {kitSteps.length} ready
                </span>
                <span className="text-primary font-semibold tabular-nums">{pct}%</span>
              </div>
              <ProgressBar value={completed} max={kitSteps.length} label="Teaching kit readiness" />
            </div>

            <div className="divide-y divide-border border-t border-border">
              {kitSteps.map((step) => (
                <Link
                  key={step.label}
                  href={step.href}
                  className="flex items-center justify-between py-2.5 text-sm group"
                >
                  <span className="flex items-center gap-2.5">
                    <CheckCircle2
                      className={cn(
                        "w-4 h-4 shrink-0",
                        step.done ? "text-primary" : "text-border"
                      )}
                    />
                    <span className="font-medium text-ink group-hover:text-primary transition">
                      {step.label}
                    </span>
                  </span>
                  <span className="text-xs text-ink-muted group-hover:text-primary transition">
                    {step.done ? "View" : "Open"}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-ink-muted">
            Works online — keep an internet connection while generating and saving.
          </p>
        </SurfacePanel>
      </section>

      {/* Recent Materials */}
      <SurfacePanel className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">Recent materials</h2>
          <Link
            href="/library"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>Open library</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!ready ? (
          <div className="py-6 text-sm text-ink-muted">Loading workspace...</div>
        ) : (
          <div className="divide-y divide-border border-t border-border">
            {coreDocuments.slice(0, 5).map((doc) => {
              const meta = docTypeMeta(doc.type);
              return (
                <Link
                  key={doc.id}
                  href={`${meta.href}/${doc.id}`}
                  className="group flex items-center justify-between gap-4 py-3.5 hover:bg-surface-muted/60 -mx-2 px-2 rounded-lg transition"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink group-hover:text-primary truncate transition">
                        {doc.title}
                      </span>
                      {doc.favorite && (
                        <Star className="w-3.5 h-3.5 shrink-0 fill-primary text-primary" aria-label="Starred" />
                      )}
                    </div>
                    <p className="text-xs text-ink-muted truncate">{doc.description}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge tone={meta.badgeTone} className="hidden sm:inline-flex">
                      {meta.shortLabel}
                    </Badge>
                    <span className="text-xs text-ink-muted tabular-nums">
                      {formatRelativeDate(doc.updatedAt)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </SurfacePanel>

      {/* Start From a Template */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">Start from a template</h2>
          <span className="text-xs text-ink-muted">DepEd & CHED</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {LESSON_TEMPLATES.map((tpl, idx) => (
            <Link
              key={tpl.id}
              href={`/plans/new?template=${tpl.id}`}
              style={{ animationDelay: `${idx * 45}ms` }}
              className="demo-card-in group rounded-xl border border-border bg-surface-card p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 active:scale-[0.985]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink group-hover:text-primary transition">
                  {tpl.shortName}
                </span>
                <span className="text-[11px] text-ink-muted">
                  {tpl.category === "DepEd" ? "DepEd" : "General"}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted truncate">{tpl.name}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
