"use client";

import React, { useMemo, useState } from "react";
import { ClipboardCheck, Download, Star, Heart } from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { Badge, Button, Card, FieldLabel, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { EvaluationResponse } from "@/lib/types";
import { cn, createId, triggerBlobDownload } from "@/lib/utils";

const CRITERIA = [
  { key: "functionalSuitability", label: "Functional suitability", desc: "Lesson plans, slides, demos & exports meet student needs" },
  { key: "performanceEfficiency", label: "Performance efficiency", desc: "Fast loading and responsive generation on my device" },
  { key: "usability", label: "Usability", desc: "Easy to navigate, friendly, and comfortable to edit" },
  { key: "reliability", label: "Reliability", desc: "Offline drafts save safely without losing work" },
  { key: "compatibility", label: "Compatibility", desc: "Works smoothly on phone, tablet, laptop & exported files" },
  { key: "userSatisfaction", label: "Overall satisfaction", desc: "I would recommend YourFriendlyTurio to fellow students" },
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
      const avg = evaluations.reduce((sum, ev) => sum + ev.ratings[c.key], 0) / evaluations.length;
      out[c.key] = avg.toFixed(2);
    }
    return out;
  }, [evaluations]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveEvaluation({
      id: createId("eval"),
      createdAt: new Date().toISOString(),
      studentLevel,
      primaryDevice,
      ratings: { ...ratings },
      favoriteFeature,
      comments: comments.trim(),
    });
    setComments("");
  };

  const exportCsv = () => {
    const headers = [
      "id",
      "createdAt",
      "studentLevel",
      "primaryDevice",
      ...CRITERIA.map((c) => c.key),
      "favoriteFeature",
      "comments",
    ];
    const rows = evaluations.map((ev) => [
      ev.id,
      ev.createdAt,
      ev.studentLevel,
      ev.primaryDevice,
      ...CRITERIA.map((c) => ev.ratings[c.key]),
      ev.favoriteFeature,
      `"${ev.comments.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    triggerBlobDownload(new Blob([csv], { type: "text/csv" }), "turio-evaluations.csv");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4 rounded-[28px] border border-outline-variant/80 bg-turio-hero p-5 sm:p-6 shadow-card">
        <TurioMascot mood="cheering" size={64} animate />
        <div>
          <Badge tone="primary">
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>ISO/IEC 25010 evaluation</span>
          </Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1">
            Help Turio improve
          </h1>
          <p className="text-sm text-on-surface-variant">
            Collect student ratings directly and export CSV for your evaluation chapter.
          </p>
        </div>
      </div>

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <FieldLabel htmlFor="eval-level">Year or program</FieldLabel>
              <select id="eval-level" value={studentLevel} onChange={(e) => setStudentLevel(e.target.value)} className={fieldBaseClass}>
                <option>1st year Education</option>
                <option>2nd year Education</option>
                <option>3rd year BSED / BEED</option>
                <option>4th year practice teacher</option>
                <option>Faculty / cooperating teacher</option>
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="eval-device">Primary device</FieldLabel>
              <select id="eval-device" value={primaryDevice} onChange={(e) => setPrimaryDevice(e.target.value)} className={fieldBaseClass}>
                <option>Android smartphone</option>
                <option>iPhone / iPad</option>
                <option>Laptop / desktop</option>
                <option>Tablet</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            {CRITERIA.map((item) => (
              <div
                key={item.key}
                className="rounded-2xl border border-outline-variant/70 bg-surface-container-low p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-on-surface">{item.label}</div>
                  <div className="text-xs text-on-surface-variant">{item.desc}</div>
                </div>
                <div className="flex items-center gap-1" role="group" aria-label={`Rate ${item.label}`}>
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      type="button"
                      key={score}
                      onClick={() => setRatings((prev) => ({ ...prev, [item.key]: score }))}
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-xl border transition cursor-pointer",
                        ratings[item.key] >= score
                          ? "bg-secondary-container border-secondary/50 text-secondary"
                          : "bg-surface-container-lowest border-outline-variant text-on-surface-variant/40"
                      )}
                      aria-label={`${item.label} ${score} out of 5`}
                      aria-pressed={ratings[item.key] >= score}
                    >
                      <Star className={cn("w-4 h-4", ratings[item.key] >= score && "fill-current")} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div>
            <FieldLabel htmlFor="eval-fav">Favorite feature</FieldLabel>
            <select id="eval-fav" value={favoriteFeature} onChange={(e) => setFavoriteFeature(e.target.value)} className={fieldBaseClass}>
              <option>Ask Turio prompt studio</option>
              <option>Lesson plan builder</option>
              <option>Slide deck generator & PPTX export</option>
              <option>Demo script & live timer</option>
              <option>Video studio preview</option>
              <option>Offline drafts & sync</option>
            </select>
          </div>

          <div>
            <FieldLabel htmlFor="eval-comments" hint="Optional">Suggestions or notes</FieldLabel>
            <textarea
              id="eval-comments"
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="What would make Turio even more helpful for your classes?"
              className={fieldBaseClass}
            />
          </div>

          <Button type="submit" size="lg" className="w-full">
            <Heart className="w-4 h-4 fill-current" />
            <span>Submit feedback</span>
          </Button>
        </form>
      </Card>

      {evaluations.length > 0 && averages && (
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">
                Saved responses ({evaluations.length})
              </h2>
              <p className="text-xs text-on-surface-variant">
                Ready to export for your evaluation tables
              </p>
            </div>
            <Button variant="tonal" size="sm" onClick={exportCsv}>
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {CRITERIA.map((c) => (
              <div key={c.key} className="rounded-2xl bg-surface-container-low p-3.5 text-center">
                <div className="font-display text-2xl font-bold text-primary">
                  {averages[c.key]}
                </div>
                <div className="text-xs font-semibold text-on-surface-variant leading-tight mt-0.5">
                  {c.label}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
