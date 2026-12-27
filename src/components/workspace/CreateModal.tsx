"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, BookOpenCheck, Presentation, Clapperboard, X, ArrowRight } from "lucide-react";

interface CreateModalProps {
  open: boolean;
  onClose: () => void;
}

const ITEMS = [
  { href: "/studio", title: "Ask Turio (All 3 steps)", desc: "Generate a Lesson Guide, PPT deck, and Full Demo Video from one prompt", icon: Sparkles },
  { href: "/plans/new", title: "1. Lesson planning guide", desc: "Guided DepEd & CHED templates built for future educators", icon: BookOpenCheck },
  { href: "/slides?new=1", title: "2. PPT slide deck", desc: "Editable classroom slides with .PPTX and .PDF download", icon: Presentation },
  { href: "/videos?new=1", title: "3. Full lesson demo video", desc: "Complete animated walkthrough with captions, transcript & voiceover", icon: Clapperboard },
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
