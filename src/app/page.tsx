"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpenCheck,
  Presentation,
  Mic,
  Clapperboard,
  ArrowRight,
  Sparkles,
  Star,
  Clock,
  Smartphone,
  WifiOff,
  FileDown,
  ClipboardCheck,
  Send,
} from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { useWorkspace } from "@/context/WorkspaceContext";
import { LESSON_TEMPLATES } from "@/lib/templates";
import { cn, docTypeMeta, formatRelativeDate } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const { ready, documents, folders, settings, isEffectivelyOffline, syncQueue } =
    useWorkspace();
  const [quickPrompt, setQuickPrompt] = useState("");
  const [includeVideos, setIncludeVideos] = useState(true);

  const planCount = documents.filter((d) => d.type === "lesson_plan").length;
  const slideCount = documents.filter((d) => d.type === "presentation").length;
  const demoCount = documents.filter((d) => d.type === "demo_script").length;
  const recentDocs = documents.slice(0, 6);

  const handleAskTurio = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickPrompt.trim()) params.set("q", quickPrompt.trim());
    if (includeVideos) params.set("videos", "1");
    router.push(`/studio${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Cozy Prompt-First Hero */}
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-[#EFE6DA] bg-turio-hero p-5 sm:p-8 shadow-cozy">
        <div className="relative flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex-1 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#EFE6DA] px-3 py-1 text-xs font-extrabold text-[#2F7D6D] shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#F4B942]" />
              <span>
                {isEffectivelyOffline
                  ? "Cozy Offline Mode • Drafts stay safe on your device"
                  : "Web-first today • Android & Apple roadmap"}
              </span>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-[#2A2522]">
                Hi, {settings.studentName}!{" "}
                <span className="text-[#2F7D6D]">What are we teaching next?</span>
              </h1>
              <p className="text-sm sm:text-base font-medium text-[#6D625A] leading-relaxed">
                Send Turio your lesson topic once to craft your{" "}
                <strong className="text-[#2A2522]">Lesson Plan</strong>,{" "}
                <strong className="text-[#2A2522]">PPT Slides</strong>,{" "}
                <strong className="text-[#2A2522]">Demo Script</strong>, and optional{" "}
                <strong className="text-[#A63D6D]">Short Example Videos</strong>.
              </p>
            </div>

            {/* Interactive Prompt-First Bar */}
            <form
              onSubmit={handleAskTurio}
              className="rounded-3xl border-2 border-[#EFE6DA] bg-white p-2 shadow-cozy focus-within:border-[#2F7D6D] transition"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={quickPrompt}
                  onChange={(e) => setQuickPrompt(e.target.value)}
                  placeholder="e.g., Grade 7 Science lesson on Photosynthesis with fun short clips..."
                  className="flex-1 bg-transparent px-4 py-3 text-sm font-semibold text-[#2A2522] placeholder:text-[#A69A90] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2F7D6D] px-5 py-3 text-sm font-bold text-white shadow-pill transition hover:bg-[#236154] active:translate-y-0.5 shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Ask Turio</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-1.5 pt-1 text-[11px] font-bold text-[#7A6F66]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#E7F4F0] px-2.5 py-0.5 text-[#246658]">
                    ✓ Lesson Plan
                  </span>
                  <span className="rounded-full bg-[#EFEFFD] px-2.5 py-0.5 text-[#5547B8]">
                    ✓ PPT Slides
                  </span>
                  <span className="rounded-full bg-[#FFECE8] px-2.5 py-0.5 text-[#B94C38]">
                    ✓ Demo Script
                  </span>
                  <button
                    type="button"
                    onClick={() => setIncludeVideos((v) => !v)}
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 transition cursor-pointer",
                      includeVideos
                        ? "bg-[#FDF0F6] border-[#DF6C9F] text-[#9A2F61]"
                        : "bg-white border-[#EFE6DA] text-[#9A8C81]"
                    )}
                  >
                    {includeVideos ? "✓ Short Videos" : "+ Short Videos"}
                  </button>
                </div>
                <Link href="/studio" className="text-[#2F7D6D] hover:underline">
                  Full prompt options →
                </Link>
              </div>
            </form>
          </div>

          <div className="flex items-center gap-3 lg:flex-col lg:items-center shrink-0">
            <TurioMascot
              mood={isEffectivelyOffline ? "offline" : "waving"}
              size={108}
              animate
              className="drop-shadow-sm"
            />
            <div className="rounded-2xl bg-white/95 border border-[#EFE6DA] px-3.5 py-1.5 text-center shadow-xs">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C7E73]">
                {syncQueue.length > 0 ? "Queued Safely" : "Offline Ready"}
              </div>
              <div className="font-display text-sm font-bold text-[#2F7D6D]">
                {documents.length} saved items
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Studio Quick Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Link
          href="/plans"
          className="group rounded-3xl border-2 border-[#EFE6DA] bg-white p-5 shadow-cozy transition hover:-translate-y-0.5 hover:border-[#2F7D6D]"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E7F4F0] text-[#2F7D6D]">
              <BookOpenCheck className="w-5 h-5" />
            </span>
            <span className="rounded-full bg-[#E7F4F0] px-2.5 py-0.5 text-[11px] font-extrabold text-[#246658]">
              {planCount} plans
            </span>
          </div>
          <h2 className="font-display text-base font-bold text-[#2A2522] group-hover:text-[#2F7D6D] transition">
            Lesson Plans
          </h2>
          <p className="mt-1 text-xs font-medium text-[#6D625A] leading-snug">
            4As, DLP, DLL, 5Es, UbD, OBE & Modular guides.
          </p>
        </Link>

        <Link
          href="/slides"
          className="group rounded-3xl border-2 border-[#EFE6DA] bg-white p-5 shadow-cozy transition hover:-translate-y-0.5 hover:border-[#7C6EE6]"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFEFFD] text-[#6355C7]">
              <Presentation className="w-5 h-5" />
            </span>
            <span className="rounded-full bg-[#EFEFFD] px-2.5 py-0.5 text-[11px] font-extrabold text-[#5547B8]">
              {slideCount} decks
            </span>
          </div>
          <h2 className="font-display text-base font-bold text-[#2A2522] group-hover:text-[#6355C7] transition">
            Slide Decks (PPT)
          </h2>
          <p className="mt-1 text-xs font-medium text-[#6D625A] leading-snug">
            Cute themes, Present Mode & editable .PPTX export.
          </p>
        </Link>

        <Link
          href="/demos"
          className="group rounded-3xl border-2 border-[#EFE6DA] bg-white p-5 shadow-cozy transition hover:-translate-y-0.5 hover:border-[#F07F6B]"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFECE8] text-[#D15B47]">
              <Mic className="w-5 h-5" />
            </span>
            <span className="rounded-full bg-[#FFECE8] px-2.5 py-0.5 text-[11px] font-extrabold text-[#B94C38]">
              {demoCount} scripts
            </span>
          </div>
          <h2 className="font-display text-base font-bold text-[#2A2522] group-hover:text-[#D15B47] transition">
            Demo Scripts
          </h2>
          <p className="mt-1 text-xs font-medium text-[#6D625A] leading-snug">
            Timed cues, checklists & live teleprompter timer.
          </p>
        </Link>

        <Link
          href="/videos"
          className="group rounded-3xl border-2 border-[#EFE6DA] bg-white p-5 shadow-cozy transition hover:-translate-y-0.5 hover:border-[#DF6C9F]"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF0F6] text-[#A63D6D]">
              <Clapperboard className="w-5 h-5" />
            </span>
            <span className="rounded-full bg-[#FDF0F6] border border-[#F5CBE0] px-2.5 py-0.5 text-[10px] font-extrabold text-[#9A2F61]">
              UI Preview
            </span>
          </div>
          <h2 className="font-display text-base font-bold text-[#2A2522] group-hover:text-[#A63D6D] transition">
            Video Studio
          </h2>
          <p className="mt-1 text-xs font-medium text-[#6D625A] leading-snug">
            Overall demo & short example clips — zero editing!
          </p>
        </Link>
      </section>

      {/* Recent Materials */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#2A2522]">
              Jump back in
            </h2>
            <p className="text-xs font-medium text-[#6D625A]">
              Saved locally across {folders.length} folders in your workspace
            </p>
          </div>
          <Link
            href="/library"
            className="inline-flex items-center gap-1 rounded-full bg-white border border-[#EFE6DA] px-3.5 py-1.5 text-xs font-extrabold text-[#2F7D6D] hover:bg-[#E7F4F0] transition"
          >
            <span>View library</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!ready ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-32 animate-pulse rounded-3xl bg-[#F3EBE0]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {recentDocs.map((doc) => {
              const meta = docTypeMeta(doc.type);
              return (
                <Link
                  key={doc.id}
                  href={`${meta.href}/${doc.id}`}
                  className="group flex flex-col justify-between rounded-3xl border border-[#EFE6DA] bg-white p-4 shadow-cozy transition hover:border-[#2F7D6D]/50 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold",
                          meta.badgeClass
                        )}
                      >
                        {meta.label}
                      </span>
                      {doc.favorite && (
                        <Star className="w-4 h-4 fill-[#F4B942] text-[#F4B942]" />
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold leading-snug text-[#2A2522] group-hover:text-[#2F7D6D] line-clamp-2">
                      {doc.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#6D625A] line-clamp-2">
                      {doc.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F6EFE6] flex items-center justify-between text-[11px] font-bold text-[#8C7E73]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeDate(doc.updatedAt)}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5",
                        doc.syncStatus === "pending"
                          ? "bg-[#FFF6DF] text-[#8A5D0A]"
                          : "bg-[#E7F4F0] text-[#246658]"
                      )}
                    >
                      {doc.syncStatus === "pending" ? "Queued" : "Saved"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Template Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#2A2522]">
            Start from a template
          </h2>
          <span className="text-xs font-bold text-[#8C7E73]">
            DepEd & CHED ready
          </span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
          {LESSON_TEMPLATES.map((tpl) => (
            <Link
              key={tpl.id}
              href={`/plans/new?template=${tpl.id}`}
              className="min-w-[195px] shrink-0 rounded-2xl border border-[#EFE6DA] bg-white p-4 shadow-xs transition hover:border-[#2F7D6D] hover:shadow-cozy"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="rounded-xl bg-[#FFF6DF] px-2.5 py-1 text-xs font-extrabold text-[#7D5708]">
                  {tpl.shortName}
                </span>
                <span className="text-[10px] font-extrabold uppercase text-[#9A8C81]">
                  {tpl.category === "DepEd" ? "DepEd" : "CHED/Gen"}
                </span>
              </div>
              <div className="font-display text-sm font-bold text-[#2A2522] leading-snug">
                {tpl.name}
              </div>
              <p className="mt-1 text-[11px] font-medium text-[#6D625A] line-clamp-2">
                {tpl.bestFor}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Highlights */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="flex items-start gap-3 rounded-2xl bg-[#E7F4F0]/70 border border-[#C7E5DC] p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2F7D6D]">
            <WifiOff className="w-4 h-4" />
          </span>
          <div>
            <div className="text-sm font-extrabold text-[#1F5E50]">Offline-first drafts</div>
            <p className="text-xs font-medium text-[#356C5F] mt-0.5">
              Edit safely on weak signal—changes queue and sync when online.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-2xl bg-[#EFEFFD]/75 border border-[#D6D2FA] p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#6355C7]">
            <FileDown className="w-4 h-4" />
          </span>
          <div>
            <div className="text-sm font-extrabold text-[#4539A5]">DOCX, PPTX & PDF</div>
            <p className="text-xs font-medium text-[#5A50A8] mt-0.5">
              Download formatted files right from your phone or laptop browser.
            </p>
          </div>
        </div>
        <Link
          href="/evaluate"
          className="flex items-start gap-3 rounded-2xl bg-[#FFF6DF] border border-[#F5DF9E] p-4 transition hover:brightness-98"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#C96A2E]">
            <Smartphone className="w-4 h-4" />
          </span>
          <div>
            <div className="text-sm font-extrabold text-[#7D5708] inline-flex items-center gap-1">
              Mobile-first + Survey <ClipboardCheck className="w-3.5 h-3.5" />
            </div>
            <p className="text-xs font-medium text-[#8C6818] mt-0.5">
              Built for phones today & native apps next. Share feedback!
            </p>
          </div>
        </Link>
      </section>
    </div>
  );
}
