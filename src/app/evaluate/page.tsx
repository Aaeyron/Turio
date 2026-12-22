"use client";

import React, { useMemo, useState } from "react";
import { ClipboardCheck, Download, Star, Heart } from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { EvaluationResponse } from "@/lib/types";
import { cn, createId, triggerBlobDownload } from "@/lib/utils";

const CRITERIA = [
  { key: "functionalSuitability", label: "Functional Suitability", desc: "Lesson plans, slides, demos & exports meet student needs" },
  { key: "performanceEfficiency", label: "Performance Efficiency", desc: "Fast loading and responsive generation on my device" },
  { key: "usability", label: "Usability", desc: "Easy to navigate, cute, friendly & comfortable to edit" },
  { key: "reliability", label: "Reliability", desc: "Offline drafts save safely without losing my work" },
  { key: "compatibility", label: "Compatibility", desc: "Works smoothly on phone, tablet, laptop & exported files" },
  { key: "userSatisfaction", label: "Overall Satisfaction", desc: "I would recommend YourFriendlyTurio to fellow Education students" },
] as const;

export default function EvaluatePage() {
  const { evaluations, saveEvaluation } = useWorkspace();
  const [studentLevel, setStudentLevel] = useState("3rd Year BSED/BEED");
  const [primaryDevice, setPrimaryDevice] = useState("Android Smartphone");
  const [favoriteFeature, setFavoriteFeature] = useState("AI Lesson Plan Builder");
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
      const avg =
        evaluations.reduce((sum, ev) => sum + ev.ratings[c.key], 0) /
        evaluations.length;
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
      <div className="flex items-center gap-4 rounded-3xl border-2 border-[#EFE6DA] bg-turio-dots p-5 shadow-cozy">
        <TurioMascot mood="cheering" size={68} animate />
        <div>
          <div className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#2F7D6D]">
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>ISO/IEC 25010 Evaluation</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A2522]">
            Help Turio Grow Better!
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#6D625A]">
            Supports Objective 8 — collect ratings directly from Education students and export CSV for your study.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#EFE6DA] bg-white p-5 sm:p-6 shadow-cozy space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Year / Program
            </label>
            <select
              value={studentLevel}
              onChange={(e) => setStudentLevel(e.target.value)}
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2.5 text-sm font-semibold"
            >
              <option>1st Year Education</option>
              <option>2nd Year Education</option>
              <option>3rd Year BSED/BEED</option>
              <option>4th Year Practice Teacher</option>
              <option>Faculty / Cooperating Teacher</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Primary Device
            </label>
            <select
              value={primaryDevice}
              onChange={(e) => setPrimaryDevice(e.target.value)}
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2.5 text-sm font-semibold"
            >
              <option>Android Smartphone</option>
              <option>iPhone / iPad</option>
              <option>Laptop / Desktop</option>
              <option>Tablet</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {CRITERIA.map((item) => (
            <div
              key={item.key}
              className="rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div>
                <div className="text-sm font-extrabold text-[#2A2522]">{item.label}</div>
                <div className="text-[11px] font-medium text-[#6D625A]">{item.desc}</div>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    type="button"
                    key={score}
                    onClick={() =>
                      setRatings((prev) => ({ ...prev, [item.key]: score }))
                    }
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl border transition cursor-pointer",
                      ratings[item.key] >= score
                        ? "bg-[#FFF6DF] border-[#F4B942] text-[#C9880C]"
                        : "bg-white border-[#EFE6DA] text-[#C5BAB0]"
                    )}
                    aria-label={`${item.label} ${score} stars`}
                  >
                    <Star
                      className={cn(
                        "w-4 h-4",
                        ratings[item.key] >= score && "fill-[#F4B942]"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
            Favorite Feature
          </label>
          <select
            value={favoriteFeature}
            onChange={(e) => setFavoriteFeature(e.target.value)}
            className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-3 py-2.5 text-sm font-semibold"
          >
            <option>AI Lesson Plan Builder</option>
            <option>Slide Deck Generator & PPTX Export</option>
            <option>Teaching Demo Script & Timer</option>
            <option>Offline Drafts & Sync</option>
            <option>Cute & Friendly Design</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
            Suggestions or Sweet Notes
          </label>
          <textarea
            rows={3}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="What would make Turio even more helpful for your classes?"
            className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] p-3 text-sm font-medium focus:border-[#2F7D6D] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2F7D6D] px-6 py-3.5 text-sm font-bold text-white shadow-pill hover:bg-[#236154] cursor-pointer"
        >
          <Heart className="w-4 h-4 fill-current text-[#FFCDC4]" />
          <span>Submit Feedback</span>
        </button>
      </form>

      {/* Summary */}
      {evaluations.length > 0 && averages && (
        <div className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#2A2522]">
                Saved Responses ({evaluations.length})
              </h2>
              <p className="text-xs font-medium text-[#6D625A]">
                Ready to export for your capstone / evaluation tables
              </p>
            </div>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#E7F4F0] px-4 py-2 text-xs font-extrabold text-[#1F5E50] hover:brightness-96 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {CRITERIA.map((c) => (
              <div key={c.key} className="rounded-2xl bg-[#FFFBF5] border border-[#EFE6DA] p-3 text-center">
                <div className="font-display text-2xl font-bold text-[#2F7D6D]">
                  {averages[c.key]}
                </div>
                <div className="text-[11px] font-bold text-[#6D625A] leading-tight mt-0.5">
                  {c.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
