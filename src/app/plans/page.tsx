"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, BookOpenCheck, Clock, Sparkles, Star } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { LESSON_TEMPLATES, getTemplateSpec } from "@/lib/templates";
import type { LessonPlanDoc } from "@/lib/types";
import { cn, formatRelativeDate } from "@/lib/utils";
import { Badge, Card, PageHeader } from "@/components/ui";

export default function PlansPage() {
  const { documents } = useWorkspace();
  const [cat, setCat] = useState<"All" | "DepEd" | "CHED / General">("All");

  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");
  const visibleTemplates = LESSON_TEMPLATES.filter((t) => cat === "All" || t.category === cat);

  return (
    <div className="space-y-7">
      <PageHeader
        title="Lesson plans"
        subtitle="DepEd and CHED-aligned structures ready to customize, export, and edit offline."
        action={
          <Link
            href="/plans/new"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-primary shadow-pill hover:bg-primary-hover transition"
          >
            <Plus className="w-4 h-4" />
            <span>New lesson plan</span>
          </Link>
        }
      />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-on-surface">
            <Sparkles className="w-4 h-4 text-secondary" />
            <span>Templates</span>
          </div>
          <div className="flex gap-1.5">
            {(["All", "DepEd", "CHED / General"] as const).map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCat(c)}
                className={cn(
                  "min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer",
                  cat === c
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-surface-container-lowest text-on-surface-variant border-outline-variant"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visibleTemplates.map((tpl) => (
            <Link
              key={tpl.id}
              href={`/plans/new?template=${tpl.id}`}
              className="group rounded-3xl border border-outline-variant/80 bg-surface-container-lowest p-5 shadow-card transition hover:bg-surface-container-low"
            >
              <div className="flex items-center justify-between mb-3">
                <Badge tone="primary">{tpl.shortName}</Badge>
                <Badge tone="secondary">{tpl.category}</Badge>
              </div>
              <h3 className="font-display text-base font-bold text-on-surface group-hover:text-primary transition">
                {tpl.name}
              </h3>
              <p className="mt-1 text-xs text-on-surface-variant leading-relaxed">
                {tpl.description}
              </p>
              <div className="mt-3 text-xs font-bold text-primary">
                Best for: {tpl.bestFor} →
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-on-surface">
          Saved lesson plans ({plans.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {plans.map((plan) => {
            const tpl = getTemplateSpec(plan.content.templateId);
            return (
              <Link key={plan.id} href={`/plans/${plan.id}`} className="group block">
                <Card className="p-5 h-full transition hover:bg-surface-container-low">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
                        <BookOpenCheck className="w-4 h-4" />
                      </span>
                      <Badge tone="secondary">{tpl.shortName}</Badge>
                      <Badge tone="neutral">{plan.content.gradeLevel}</Badge>
                    </div>
                    {plan.favorite && (
                      <Star className="w-4 h-4 fill-secondary text-secondary" />
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-on-surface group-hover:text-primary transition">
                    {plan.title}
                  </h3>
                  <p className="mt-1 text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                    {plan.content.learningCompetency}
                  </p>
                  <div className="mt-4 pt-3 border-t border-outline-variant/60 flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                    <span>
                      {plan.content.subject} • {plan.content.durationMinutes} min • {plan.content.language}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {formatRelativeDate(plan.updatedAt)}
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
