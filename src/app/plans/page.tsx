"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { LESSON_TEMPLATES, getTemplateSpec } from "@/lib/templates";
import type { LessonPlanDoc } from "@/lib/types";
import { cn, formatRelativeDate } from "@/lib/utils";
import { Badge, PageHeader } from "@/components/ui";

export default function PlansPage() {
  const { documents } = useWorkspace();
  const [cat, setCat] = useState<"All" | "DepEd" | "CHED / General">("All");

  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");
  const visibleTemplates = LESSON_TEMPLATES.filter((t) => cat === "All" || t.category === cat);

  return (
    <div className="space-y-10">
      <PageHeader
        title="Lesson plans"
        subtitle="Structured DepEd and CHED templates ready to customize, export, and edit offline."
        action={
          <Link
            href="/plans/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover transition"
          >
            <Plus className="w-4 h-4" />
            <span>New lesson plan</span>
          </Link>
        }
      />

      {/* Saved Plans First — Clean List */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Saved plans ({plans.length})</h2>
        <div className="divide-y divide-border border-y border-border">
          {plans.map((plan) => {
            const tpl = getTemplateSpec(plan.content.templateId);
            return (
              <Link
                key={plan.id}
                href={`/plans/${plan.id}`}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-4 hover:bg-surface-muted/50 -mx-3 px-3 rounded-lg transition"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold text-ink group-hover:text-primary transition">
                      {plan.title}
                    </span>
                    <Badge tone="primary">{tpl.shortName}</Badge>
                    {plan.favorite && <Star className="w-3.5 h-3.5 fill-accent text-accent" />}
                  </div>
                  <p className="text-xs text-ink-muted line-clamp-1">
                    {plan.content.subject} • {plan.content.gradeLevel} • {plan.content.durationMinutes} min • {plan.content.language}
                  </p>
                </div>
                <span className="text-xs text-ink-muted shrink-0">
                  {formatRelativeDate(plan.updatedAt)}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Template Index */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Templates</h2>
          <div className="flex gap-4 text-sm">
            {(["All", "DepEd", "CHED / General"] as const).map((c) => (
              <button
                type="button"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
          {visibleTemplates.map((tpl) => (
            <Link
              key={tpl.id}
              href={`/plans/new?template=${tpl.id}`}
              className="group border-b border-border pb-4 hover:border-primary transition"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-semibold text-ink group-hover:text-primary transition">
                  {tpl.name}
                </span>
                <Badge tone={tpl.category === "DepEd" ? "primary" : "neutral"}>
                  {tpl.shortName}
                </Badge>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">{tpl.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
