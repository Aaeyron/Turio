"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  BookOpenCheck,
  Presentation,
  Mic,
  Clapperboard,
  X,
} from "lucide-react";
import { TurioMascot } from "./TurioMascot";

interface CreateModalProps {
  open: boolean;
  onClose: () => void;
}

const ITEMS = [
  {
    href: "/studio",
    title: "Ask Turio (all-in-one prompt)",
    desc: "Send one topic prompt for plan, slides, demo script, and video plan",
    icon: Sparkles,
    iconBox: "bg-secondary-container text-on-secondary-container",
    featured: true,
  },
  {
    href: "/plans/new",
    title: "Lesson plan",
    desc: "DepEd 4As, DLP, DLL, 5Es, UbD, OBE & Modular guides",
    icon: BookOpenCheck,
    iconBox: "bg-primary-container text-on-primary-container",
    featured: false,
  },
  {
    href: "/slides?new=1",
    title: "Slide deck (PPT)",
    desc: "Turn any topic or lesson plan into editable PPTX slides",
    icon: Presentation,
    iconBox: "bg-tertiary-container text-on-tertiary-container",
    featured: false,
  },
  {
    href: "/demos?new=1",
    title: "Demo script",
    desc: "Timed script cues, board transitions & teleprompter timer",
    icon: Mic,
    iconBox: "bg-coral-container text-on-coral-container",
    featured: false,
  },
  {
    href: "/videos",
    title: "Demo & short example videos",
    desc: "Storyboards tailored for elementary & high school learners",
    icon: Clapperboard,
    iconBox: "bg-berry-container text-on-berry-container",
    featured: false,
  },
];

export function CreateModal({ open, onClose }: CreateModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="create-modal-title">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="animate-turio-slide-up relative w-full sm:max-w-lg rounded-t-[28px] sm:rounded-[28px] border border-outline-variant bg-surface p-5 sm:p-6 shadow-float max-h-[88vh] overflow-y-auto">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-outline-variant sm:hidden" />
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <TurioMascot mood="cheering" size={48} />
            <div>
              <p className="text-xs font-bold text-primary">Quick create</p>
              <h2 id="create-modal-title" className="font-display text-xl font-bold text-on-surface">
                What are we prepping today?
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container cursor-pointer"
            aria-label="Close create dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex min-h-16 items-center gap-3.5 rounded-2xl border p-3.5 transition ${
                  item.featured
                    ? "border-primary/40 bg-surface-container-lowest hover:border-primary"
                    : "border-outline-variant/80 bg-surface-container-lowest hover:bg-surface-container-low"
                }`}
              >
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.iconBox}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold text-on-surface truncate">
                      {item.title}
                    </span>
                    {item.featured && (
                      <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-on-primary">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant leading-snug">
                    {item.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
