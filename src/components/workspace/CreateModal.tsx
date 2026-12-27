"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, BookOpenCheck, Presentation, Mic, Clapperboard, X, ArrowRight } from "lucide-react";

interface CreateModalProps {
  open: boolean;
  onClose: () => void;
}

const ITEMS = [
  { href: "/studio", title: "Ask Turio", desc: "Generate a plan, slides, demo script, and video plan from one prompt", icon: Sparkles },
  { href: "/plans/new", title: "Lesson plan", desc: "DepEd 4As, DLP, DLL, 5Es, UbD, OBE & Modular templates", icon: BookOpenCheck },
  { href: "/slides?new=1", title: "Slide deck", desc: "Create editable slides and download as .PPTX or .PDF", icon: Presentation },
  { href: "/demos?new=1", title: "Demo script", desc: "Timed script cues, checklist, and rehearsal timer", icon: Mic },
  { href: "/videos", title: "Video studio", desc: "Preview overall demo and per-example short clips", icon: Clapperboard },
];

export function CreateModal({ open, onClose }: CreateModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-modal-title"
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="animate-fade-in relative w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 id="create-modal-title" className="text-base font-semibold text-ink">
            Create new
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-border">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="flex items-center gap-3 py-3.5 group"
              >
                <Icon className="w-4 h-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-ink group-hover:text-primary transition">
                    {item.title}
                  </div>
                  <p className="text-xs text-ink-muted leading-snug">{item.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 text-ink-muted group-hover:text-primary transition" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
