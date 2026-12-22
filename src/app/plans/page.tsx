"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, BookOpenCheck, Clock, Sparkles, Star } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { LESSON_TEMPLATES, getTemplateSpec } from "@/lib/templates";
import type { LessonPlanDoc } from "@/lib/types";
import { cn, formatRelativeDate } from "@/lib/utils";

export default function PlansPage() {
  const { documents } = useWorkspace();
  const [cat, setCat] = useState<"All" | "DepEd" | "CHED / General">("All");

  const plans = documents.filter((d): d is LessonPlanDoc => d.type === "lesson_plan");
  const visibleTemplates = LESSON_TEMPLATES.filter((t) => cat === "All" || t.category === cat);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A2522]">
            Lesson Plan Studio
          </h1>
          <p className="text-sm font-medium text-[#6D625A]">
            Build DepEd & CHED-aligned plans in minutes — editable offline anytime.
          </p>
        </div>
        <Link
          href="/plans/new"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2F7D6D] px-5 py-3 text-sm font-bold text-white shadow-pill transition hover:bg-[#236154]"
        >
          <Plus className="w-4 h-4 stroke-[2.6]" />
          <span>Generate Lesson Plan</span>
        </Link>
      </div>

      {/* Template Picker */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#2A2522]">
            <Sparkles className="w-4 h-4 text-[#F4B942]" />
            <span>Structured Templates</span>
          </div>
          <div className="flex gap-1.5">
            {(["All", "DepEd", "CHED / General"] as const).map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCat(c)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-extrabold border transition cursor-pointer",
                  cat === c
                    ? "bg-[#2F7D6D] text-white border-[#2F7D6D]"
                    : "bg-white text-[#5C524A] border-[#EFE6DA]"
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
              className="group rounded-3xl border-2 border-[#EFE6DA] bg-white p-4 shadow-cozy transition hover:border-[#2F7D6D] hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="rounded-xl bg-[#E7F4F0] px-2.5 py-1 text-xs font-extrabold text-[#246658]">
                  {tpl.shortName}
                </span>
                <span className="rounded-full bg-[#FFF6DF] px-2.5 py-0.5 text-[10px] font-extrabold text-[#7D5708]">
                  {tpl.category}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-[#2A2522] group-hover:text-[#2F7D6D]">
                {tpl.name}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#6D625A] leading-snug">
                {tpl.description}
              </p>
              <div className="mt-2.5 text-[11px] font-bold text-[#2F7D6D]">
                Best for: {tpl.bestFor} →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Saved Lesson Plans */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[#2A2522]">
          My Saved Lesson Plans ({plans.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {plans.map((plan) => {
            const tpl = getTemplateSpec(plan.content.templateId);
            return (
              <Link
                key={plan.id}
                href={`/plans/${plan.id}`}
                className="group rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy transition hover:border-[#2F7D6D]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E7F4F0] text-[#2F7D6D]">
                      <BookOpenCheck className="w-4 h-4" />
                    </span>
                    <span className="rounded-full bg-[#FFF6DF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#7D5708]">
                      {tpl.shortName}
                    </span>
                    <span className="rounded-full bg-[#F7F0E6] px-2.5 py-0.5 text-[11px] font-bold text-[#5C524A]">
                      {plan.content.gradeLevel}
                    </span>
                  </div>
                  {plan.favorite && (
                    <Star className="w-4 h-4 fill-[#F4B942] text-[#F4B942]" />
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-[#2A2522] group-hover:text-[#2F7D6D]">
                  {plan.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#6D625A] line-clamp-2">
                  {plan.content.learningCompetency}
                </p>
                <div className="mt-3 pt-2.5 border-t border-[#F6EFE6] flex items-center justify-between text-[11px] font-bold text-[#8C7E73]">
                  <span>
                    {plan.content.subject} • {plan.content.durationMinutes} min • {plan.content.language}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {formatRelativeDate(plan.updatedAt)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
