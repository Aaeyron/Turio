"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Globe,
  Layers,
  ListChecks,
  Plus,
  Search,
  Star,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { LESSON_TEMPLATES, getTemplateSpec } from "@/lib/core/templates";
import type { LessonPlanDoc } from "@/lib/core/types";
import { cn, formatRelativeDate } from "@/lib/core/utils";
import { Badge, EmptyState, PageHeader, fieldBaseClass } from "@/components/ui";

const SEGMENT_TONES = [
  "bg-primary",
  "bg-primary/75",
  "bg-accent",
  "bg-primary/50",
  "bg-accent/70",
  "bg-primary/35",
];

export default function PlansPage() {
  const { documents } = useWorkspace();
  const [cat, setCat] = useState<"All" | "DepEd" | "CHED / General">("All");
  const [query, setQuery] = useState("");

  const allPlans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");
  const q = query.trim().toLowerCase();
  const plans = q
    ? allPlans.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.content.subject.toLowerCase().includes(q) ||
          p.content.gradeLevel.toLowerCase().includes(q) ||
          p.content.learningCompetency.toLowerCase().includes(q)
      )
    : allPlans;

  const visibleTemplates = LESSON_TEMPLATES.filter((t) => cat === "All" || t.category === cat);

  return (
    <div className="space-y-10">
      <PageHeader
        title="Lesson planning guide"
        subtitle="Step 1 of 3 — Prompt-generated DepEd & CHED overall lesson guides for teachers and student-teachers. Explore ready examples below or prompt Turio for a new topic."
        action={
          <Link
            href="/studio"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover transition"
          >
            <Plus className="w-4 h-4" />
            <span>Prompt a new lesson guide</span>
          </Link>
        }
      />

      {/* Future Educator Quick Guide Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            num: "01",
            title: "Start with SMART objectives",
            tip: "Use clear action verbs (identify, explain, solve) matched to your learning competency.",
          },
          {
            num: "02",
            title: "Balance your class pacing",
            tip: "Keep warm-up short, spend the core time on guided practice, and leave 5–10 mins for checks.",
          },
          {
            num: "03",
            title: "Flow straight to PPT & Video",
            tip: "Once your lesson guide feels right, generate matching PPT slides and a full demo video in one click.",
          },
        ].map((g) => (
          <div
            key={g.num}
            className="rounded-xl border border-border bg-surface-card p-4 space-y-1"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-primary tabular-nums">{g.num}</span>
              <h2 className="text-xs font-semibold text-ink">{g.title}</h2>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">{g.tip}</p>
          </div>
        ))}
      </section>

      {/* Saved Plans with Richer Document Preview Details */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h2 className="text-lg font-semibold text-ink">Saved plans</h2>
            <span className="text-xs font-medium text-ink-muted tabular-nums">
              {plans.length} of {allPlans.length}
            </span>
          </div>
          {allPlans.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-muted" />
              <label htmlFor="plans-search" className="sr-only">Search lesson plans</label>
              <input
                id="plans-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter plans..."
                className={cn(fieldBaseClass, "pl-9 h-9 text-xs bg-surface-card")}
              />
            </div>
          )}
        </div>

        {plans.length === 0 ? (
          <EmptyState
            title={allPlans.length === 0 ? "No lesson plans yet" : "No plans match your search"}
            description={
              allPlans.length === 0
                ? "Start from one of the templates below or ask Turio to draft your first lesson plan."
                : "Try a different keyword like subject, topic, or grade level."
            }
            actionHref="/plans/new"
            actionLabel="Create lesson plan"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plans.map((plan) => {
              const tpl = getTemplateSpec(plan.content.templateId);
              const totalPlanned = plan.content.sections.reduce(
                (sum, s) => sum + (s.durationMinutes || 0),
                0
              );
              const barTotal = Math.max(totalPlanned, plan.content.durationMinutes || 1);

              return (
                <Link
                  key={plan.id}
                  href={`/plans/${plan.id}`}
                  className="group flex flex-col justify-between rounded-xl border border-border border-l-4 border-l-primary bg-surface-card p-5 transition hover:border-primary/50 hover:shadow-xs space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone="primary">{tpl.shortName}</Badge>
                        <Badge tone={plan.status === "ready" ? "accent" : "neutral"}>
                          {plan.status === "ready" ? "Ready" : "Draft"}
                        </Badge>
                      </div>
                      {plan.favorite && (
                        <Star className="w-4 h-4 fill-primary text-primary shrink-0" aria-label="Starred" />
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-ink group-hover:text-primary leading-snug transition">
                      {plan.title}
                    </h3>

                    <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                      {plan.content.learningCompetency}
                    </p>
                  </div>

                  {/* Metadata & Time Pacing Strip */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-primary/80" />
                        {plan.content.subject} · {plan.content.gradeLevel}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-primary/80" />
                        {plan.content.durationMinutes} min
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5 text-primary/80" />
                        {plan.content.language}
                      </span>
                    </div>

                    {/* Visual section-pacing bar */}
                    <div className="space-y-1.5">
                      <div
                        className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-muted gap-px"
                        aria-hidden="true"
                      >
                        {plan.content.sections.map((sec, idx) => {
                          const w = ((sec.durationMinutes || 5) / barTotal) * 100;
                          return (
                            <div
                              key={sec.id}
                              style={{ width: `${w}%` }}
                              className={cn("h-full", SEGMENT_TONES[idx % SEGMENT_TONES.length])}
                              title={`${sec.title}: ${sec.durationMinutes ?? 5} min`}
                            />
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-ink-muted">
                        <span className="inline-flex items-center gap-3 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <ListChecks className="w-3 h-3" />
                            {plan.content.objectives.length} objectives
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Layers className="w-3 h-3" />
                            {plan.content.sections.length} parts
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-primary">
                          <span>{formatRelativeDate(plan.updatedAt)}</span>
                          <ArrowRight className="w-3 h-3 transition group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Template Gallery with Section Flow Previews */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">Lesson plan templates</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Choose a framework to pre-structure your objectives and procedures.
            </p>
          </div>
          <div className="flex gap-4 text-sm" role="tablist" aria-label="Filter templates by category">
            {(["All", "DepEd", "CHED / General"] as const).map((c) => (
              <button
                type="button"
                role="tab"
                aria-selected={cat === c}
                key={c}
                onClick={() => setCat(c)}
                className={cn(
                  "pb-1 border-b-2 font-medium transition cursor-pointer",
                  cat === c ? "border-primary text-primary" : "border-transparent text-ink-muted hover:text-ink"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleTemplates.map((tpl) => (
            <Link
              key={tpl.id}
              href={`/plans/new?template=${tpl.id}`}
              className="group flex flex-col justify-between rounded-xl border border-border bg-surface-card p-5 transition hover:border-primary/45 space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={tpl.category === "DepEd" ? "primary" : "accent"}>
                    {tpl.shortName}
                  </Badge>
                  <span className="text-[11px] font-medium text-ink-muted">
                    {tpl.category}
                  </span>
                </div>
                <h3 className="text-[15px] font-semibold text-ink group-hover:text-primary transition leading-snug">
                  {tpl.name}
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-border">
                <div className="text-[11px] text-ink-muted leading-relaxed line-clamp-2">
                  <span className="font-semibold text-ink">Flow: </span>
                  {tpl.sections.map((s) => s.title.replace(/^[IVX]+\.\s*|Stage \d:\s*/i, "")).join(" · ")}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-muted truncate pr-2">
                    {tpl.bestFor}
                  </span>
                  <span className="font-semibold text-primary shrink-0 inline-flex items-center gap-1">
                    Use <ArrowRight className="w-3 h-3 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
