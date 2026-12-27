"use client";

import React, { useMemo, useState } from "react";
import { Download, Star } from "lucide-react";
import { Button, FieldLabel, PageHeader, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { EvaluationResponse } from "@/lib/core/types";
import { cn, createId, triggerBlobDownload } from "@/lib/core/utils";

const CRITERIA = [
  { key: "functionalSuitability", label: "Functional suitability", desc: "Lesson plans, slides, demos & exports meet student needs" },
  { key: "performanceEfficiency", label: "Performance efficiency", desc: "Fast loading and responsive generation" },
  { key: "usability", label: "Usability", desc: "Simple, clear, and easy to edit" },
  { key: "reliability", label: "Reliability", desc: "Online workspace saves cleanly without errors or data loss" },
  { key: "compatibility", label: "Compatibility", desc: "Works smoothly across phone, tablet, and desktop" },
  { key: "userSatisfaction", label: "Overall satisfaction", desc: "Likely to recommend to fellow Education students" },
] as const;

export default function EvaluatePage() {
  const { evaluations, saveEvaluation } = useWorkspace();
  const [studentLevel, setStudentLevel] = useState("3rd year BSED / BEED");
  const [primaryDevice, setPrimaryDevice] = useState("Android smartphone");
  const [favoriteFeature, setFavoriteFeature] = useState("Ask Turio prompt studio");
  const [comments, setComments] = useState("");
  const [ratings, setRatings] = useState<EvaluationResponse["ratings"]>({
    functionalSuitability: 5,
    performanceEfficiency: 5,
    usability: 5,
    reliability: 5,
    compatibility: 5,
    userSatisfaction: 5,
  });

  const averages = useMemo(() => {
    if (evaluations.length === 0) return null;
    const out: Record<string, string> = {};
    for (const c of CRITERIA) {
      out[c.key] = (evaluations.reduce((s, e) => s + e.ratings[c.key], 0) / evaluations.length).toFixed(2);
    }
    return out;
  }, [evaluations]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveEvaluation({
      id: createId("eval"),
      createdAt: new Date().toISOString(),
      studentLevel, primaryDevice, ratings: { ...ratings }, favoriteFeature, comments: comments.trim(),
    });
    setComments("");
  };

  const exportCsv = () => {
    const headers = ["id", "createdAt", "studentLevel", "primaryDevice", ...CRITERIA.map((c) => c.key), "favoriteFeature", "comments"];
    const rows = evaluations.map((ev) => [
      ev.id, ev.createdAt, ev.studentLevel, ev.primaryDevice,
      ...CRITERIA.map((c) => ev.ratings[c.key]), ev.favoriteFeature,
      `"${ev.comments.replace(/"/g, '""')}"`,
    ]);
    triggerBlobDownload(new Blob([[headers.join(","), ...rows.map((r) => r.join(","))].join("\n")], { type: "text/csv" }), "turio-evaluations.csv");
  };

  return (
    <div className="max-w-3xl space-y-10">
      <PageHeader
        title="Feedback survey"
        subtitle="ISO/IEC 25010 evaluation form for Education students. Export responses as CSV anytime."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="ev-level">Year or program</FieldLabel>
            <select id="ev-level" value={studentLevel} onChange={(e) => setStudentLevel(e.target.value)} className={fieldBaseClass}>
              <option>1st year Education</option>
              <option>2nd year Education</option>
              <option>3rd year BSED / BEED</option>
              <option>4th year practice teacher</option>
              <option>Faculty / cooperating teacher</option>
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="ev-device">Primary device</FieldLabel>
            <select id="ev-device" value={primaryDevice} onChange={(e) => setPrimaryDevice(e.target.value)} className={fieldBaseClass}>
              <option>Android smartphone</option>
              <option>iPhone / iPad</option>
              <option>Laptop / desktop</option>
              <option>Tablet</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {CRITERIA.map((item) => (
            <div key={item.key} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-ink">{item.label}</div>
                <div className="text-xs text-ink-muted">{item.desc}</div>
              </div>
              <div className="flex items-center gap-1" role="group" aria-label={`Rate ${item.label}`}>
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setRatings((prev) => ({ ...prev, [item.key]: score }))}
                    className="h-9 w-9 flex items-center justify-center rounded-md hover:bg-surface-muted cursor-pointer"
                    aria-label={`${item.label} ${score} out of 5`}
                    aria-pressed={ratings[item.key] >= score}
                  >
                    <Star className={cn("w-4 h-4", ratings[item.key] >= score ? "fill-accent text-accent" : "text-border")} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div>
          <FieldLabel htmlFor="ev-fav">Favorite feature</FieldLabel>
          <select id="ev-fav" value={favoriteFeature} onChange={(e) => setFavoriteFeature(e.target.value)} className={fieldBaseClass}>
            <option>Ask Turio prompt studio</option>
            <option>Lesson plan builder</option>
            <option>Slide deck generator & PPTX export</option>
            <option>Demo script & live timer</option>
            <option>Video studio preview</option>
            <option>Cloud workspace & exports</option>
          </select>
        </div>

        <div>
          <FieldLabel htmlFor="ev-notes" hint="Optional">Comments or suggestions</FieldLabel>
          <textarea id="ev-notes" rows={3} value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Share what worked well or what we should improve." className={fieldBaseClass} />
        </div>

        <Button type="submit" size="lg">Submit feedback</Button>
      </form>

      {evaluations.length > 0 && averages && (
        <section className="space-y-4 pt-6 border-t border-border">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">Responses ({evaluations.length})</h2>
            <Button variant="secondary" size="sm" onClick={exportCsv}>
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
            {CRITERIA.map((c) => (
              <div key={c.key} className="border-b border-border pb-3">
                <div className="text-2xl font-bold text-primary">{averages[c.key]}</div>
                <div className="text-xs text-ink-muted">{c.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
