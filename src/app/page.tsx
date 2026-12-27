"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clapperboard,
  Mic,
  Presentation,
  Send,
  Star,
} from "lucide-react";
import { Badge, Button, ProgressBar, SurfacePanel } from "@/components/ui";
import { TurioHeaderCompanion } from "@/components/mascot/TurioCharacter";
import { useWorkspace } from "@/context/WorkspaceContext";
import { LESSON_TEMPLATES } from "@/lib/core/templates";
import { cn, docTypeMeta, formatRelativeDate } from "@/lib/core/utils";

export default function HomePage() {
  const router = useRouter();
  const { ready, documents, settings, isBrowserOnline } = useWorkspace();
  const [quickPrompt, setQuickPrompt] = useState("");
  const [includeVideos, setIncludeVideos] = useState(true);

  const planCount = documents.filter((d) => d.type === "lesson_plan").length;
  const slideCount = documents.filter((d) => d.type === "presentation").length;
  const demoCount = documents.filter((d) => d.type === "demo_script").length;

  const kitSteps = useMemo(
    () => [
      { label: "Lesson plan", done: planCount > 0, href: "/plans" },
      { label: "Slide deck", done: slideCount > 0, href: "/slides" },
      { label: "Demo script", done: demoCount > 0, href: "/demos" },
      { label: "Video plan", done: false, href: "/videos" },
    ],
    [planCount, slideCount, demoCount]
  );

  const completed = kitSteps.filter((s) => s.done).length;
  const pct = Math.round((completed / kitSteps.length) * 100);

  const handleAskTurio = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickPrompt.trim()) params.set("q", quickPrompt.trim());
    if (includeVideos) params.set("videos", "1");
    router.push(`/studio${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="space-y-8">
      {/* Welcoming Minimal Header + Frameless Animated Turio + Chat Bubble */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] text-ink leading-tight">
                Welcome back, {settings.studentName}
              </h1>
              {!isBrowserOnline && <Badge tone="accent">No internet</Badge>}
            </div>
            <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed">
              Your calm workspace to draft, organize, and personalize lesson plans,
              presentations, and teaching demonstrations.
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
              placeholder="Share your lesson topic — Turio drafts, you stay in full control..."
              className="flex-1 h-11 rounded-lg border border-border bg-surface px-4 text-sm text-ink placeholder:text-ink-muted/75 focus:border-primary focus:outline-none transition"
            />
            <Button type="submit" size="lg" className="shrink-0">
              <Send className="w-4 h-4" />
              <span>Ask Turio</span>
            </Button>
          </form>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted px-0.5">
            <div className="flex flex-wrap items-center gap-3">
              <span>Prepares: Plan, Slides, Demo script</span>
              <button
                type="button"
                aria-pressed={includeVideos}
                onClick={() => setIncludeVideos((v) => !v)}
                className={cn(
                  "font-medium transition cursor-pointer",
                  includeVideos ? "text-primary" : "text-ink-muted hover:text-ink"
                )}
              >
                {includeVideos ? "✓ Short videos included" : "+ Short videos"}
              </button>
            </div>
            <Link href="/studio" className="text-primary font-medium hover:underline">
              Customize options →
            </Link>
          </div>
        </SurfacePanel>
      </section>

      {/* Core Studios + Readiness Tracker */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              href: "/plans",
              title: "Lesson plans",
              meta: `${planCount} saved`,
              desc: "Structured DepEd & CHED templates ready to edit and export.",
              icon: BookOpenCheck,
            },
            {
              href: "/slides",
              title: "Slide decks",
              meta: `${slideCount} decks`,
              desc: "Customizable classroom slides with .PPTX and .PDF export.",
              icon: Presentation,
            },
            {
              href: "/demos",
              title: "Demo scripts",
              meta: `${demoCount} scripts`,
              desc: "Timed talking points, checklists, and live rehearsal timer.",
              icon: Mic,
            },
            {
              href: "/videos",
              title: "Video studio",
              meta: "Preview",
              desc: "Demo & short example clips with captions and transcripts.",
              icon: Clapperboard,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-xl border border-border bg-surface-card p-5 transition hover:border-primary/45 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-medium text-ink-muted tabular-nums">
                    {item.meta}
                  </span>
                </div>
                <h2 className="text-[15px] font-semibold text-ink group-hover:text-primary transition">
                  {item.title}
                </h2>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {item.desc}
                </p>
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
            {documents.slice(0, 5).map((doc) => {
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
          {LESSON_TEMPLATES.map((tpl) => (
            <Link
              key={tpl.id}
              href={`/plans/new?template=${tpl.id}`}
              className="group rounded-xl border border-border bg-surface-card p-3.5 transition hover:border-primary/45"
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
