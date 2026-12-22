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
    title: "Ask Turio (All-in-One Prompt)",
    desc: "Send one topic prompt to create Plan + Slides + Demo Script + Videos",
    icon: Sparkles,
    bg: "bg-[#FFF6DF]",
    text: "text-[#8A5D0A]",
    ring: "border-[#F4B942] hover:border-[#E09F1F]",
    featured: true,
  },
  {
    href: "/plans/new",
    title: "AI Lesson Plan",
    desc: "DepEd 4As, DLP, DLL, 5Es, UbD, OBE & Modular templates",
    icon: BookOpenCheck,
    bg: "bg-[#E7F4F0]",
    text: "text-[#246658]",
    ring: "border-[#EFE6DA] hover:border-[#2F7D6D]",
    featured: false,
  },
  {
    href: "/slides?new=1",
    title: "Presentation Deck (PPT)",
    desc: "Turn any topic or lesson plan into cute editable PPTX slides",
    icon: Presentation,
    bg: "bg-[#EFEFFD]",
    text: "text-[#5547B8]",
    ring: "border-[#EFE6DA] hover:border-[#7C6EE6]",
    featured: false,
  },
  {
    href: "/demos?new=1",
    title: "Teaching Demo Script",
    desc: "Timed script cues, board transitions & teleprompter timer",
    icon: Mic,
    bg: "bg-[#FFECE8]",
    text: "text-[#B94C38]",
    ring: "border-[#EFE6DA] hover:border-[#F07F6B]",
    featured: false,
  },
  {
    href: "/videos",
    title: "Demo & Short Example Videos",
    desc: "Storyboards & AI short clips for Elementary & High School learners",
    icon: Clapperboard,
    bg: "bg-[#FDF0F6]",
    text: "text-[#A63D6D]",
    ring: "border-[#EFE6DA] hover:border-[#DF6C9F]",
    featured: false,
  },
];

export function CreateModal({ open, onClose }: CreateModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-[#2A2522]/40 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="animate-turio-slide-up relative w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-[#EFE6DA] bg-[#FFFBF5] p-5 sm:p-6 shadow-cozy-lg max-h-[88vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <TurioMascot mood="cheering" size={48} />
            <div>
              <div className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#2F7D6D]">
                <Sparkles className="w-3.5 h-3.5 text-[#F4B942]" /> Quick Create
              </div>
              <h2 className="font-display text-xl font-bold text-[#2A2522]">
                What are we prepping today?
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#6D625A] hover:bg-[#EFE6DA] cursor-pointer"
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
                className={`flex items-center gap-3.5 rounded-2xl border-2 bg-white p-3.5 transition ${item.ring} hover:shadow-cozy`}
              >
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.bg} ${item.text}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold text-[#2A2522] truncate">
                      {item.title}
                    </span>
                    {item.featured && (
                      <span className="shrink-0 rounded-full bg-[#2F7D6D] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        NEW
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-[#6D625A] leading-snug">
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
