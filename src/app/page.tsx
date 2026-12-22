"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  Presentation,
  Mic,
  ArrowRight,
  Sparkles,
  Star,
  Clock,
  Smartphone,
  WifiOff,
  FileDown,
  ClipboardCheck,
} from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { useWorkspace } from "@/context/WorkspaceContext";
import { LESSON_TEMPLATES } from "@/lib/templates";
import { cn, docTypeMeta, formatRelativeDate } from "@/lib/utils";

export default function HomePage() {
  const { ready, documents, folders, settings, isEffectivelyOffline, syncQueue } =
    useWorkspace();

  const planCount = documents.filter((d) => d.type === "lesson_plan").length;
  const slideCount = documents.filter((d) => d.type === "presentation").length;
  const demoCount = documents.filter((d) => d.type === "demo_script").length;
  const recentDocs = documents.slice(0, 6);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Cozy Hero Greeting Card */}
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-[#EFE6DA] bg-turio-dots p-5 sm:p-8 shadow-cozy">
        <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#E7F4F0] opacity-80" />
        <div className="pointer-events-none absolute -bottom-14 left-1/3 h-36 w-36 rounded-full bg-[#FFF6DF] opacity-80" />

        <div className="relative flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-5">
          <div className="max-w-xl space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#EFE6DA] px-3 py-1 text-xs font-extrabold text-[#2F7D6D] shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#F4B942]" />
              <span>
                {isEffectivelyOffline
                  ? "Cozy Offline Mode • Everything saves safely"
                  : "Web-first • Mobile & Apple ready roadmap"}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-[#2A2522]">
              Hi, {settings.studentName}!{" "}
              <span className="text-[#2F7D6D]">Let&apos;s prep a wonderful class.</span>
            </h1>

            <p className="text-sm sm:text-base font-medium text-[#6D625A] leading-relaxed">
              Plan DepEd or CHED lessons, generate cute PowerPoint decks, and rehearse
              your teaching demo script — all in one phone-friendly workspace.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/plans/new"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#2F7D6D] px-5 py-3 text-sm font-bold text-white shadow-pill transition hover:bg-[#236154] active:translate-y-0.5"
              >
                <BookOpenCheck className="w-4 h-4" />
                <span>New Lesson Plan</span>
              </Link>
              <Link
                href="/slides?new=1"
                className="inline-flex items-center gap-2 rounded-2xl bg-white border-2 border-[#D6D2FA] px-4 py-3 text-sm font-bold text-[#5547B8] transition hover:bg-[#EFEFFD]"
              >
                <Presentation className="w-4 h-4" />
                <span>Make Slides</span>
              </Link>
              <Link
                href="/demos?new=1"
                className="inline-flex items-center gap-2 rounded-2xl bg-white border-2 border-[#FAD1C8] px-4 py-3 text-sm font-bold text-[#B94C38] transition hover:bg-[#FFECE8]"
              >
                <Mic className="w-4 h-4" />
                <span>Demo Script</span>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:flex-col sm:items-center shrink-0">
            <TurioMascot
              mood={isEffectivelyOffline ? "offline" : "waving"}
              size={104}
              animate
              className="drop-shadow-sm"
            />
            <div className="rounded-2xl bg-white/95 border border-[#EFE6DA] px-3 py-1.5 text-center shadow-xs">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C7E73]">
                {syncQueue.length > 0 ? "Saved Pending" : "Ready Locally"}
              </div>
              <div className="font-display text-sm font-bold text-[#2F7D6D]">
                {documents.length} items cached
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Quick Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/plans"
          className="group rounded-3xl border-2 border-[#EFE6DA] bg-white p-5 shadow-cozy transition hover:-translate-y-0.5 hover:border-[#2F7D6D]"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F4F0] text-[#2F7D6D]">
              <BookOpenCheck className="w-6 h-6" />
            </span>
            <span className="rounded-full bg-[#E7F4F0] px-3 py-1 text-xs font-extrabold text-[#246658]">
              {planCount} plans
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-[#2A2522] group-hover:text-[#2F7D6D] transition">
            Lesson Plan Studio
          </h2>
          <p className="mt-1 text-xs font-medium text-[#6D625A] leading-relaxed">
            4As, DLP, DLL, 5Es, UbD, OBE & Modular guides with Bloom&apos;s helper.
          </p>
        </Link>

        <Link
          href="/slides"
          className="group rounded-3xl border-2 border-[#EFE6DA] bg-white p-5 shadow-cozy transition hover:-translate-y-0.5 hover:border-[#7C6EE6]"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFEFFD] text-[#6355C7]">
              <Presentation className="w-6 h-6" />
            </span>
            <span className="rounded-full bg-[#EFEFFD] px-3 py-1 text-xs font-extrabold text-[#5547B8]">
              {slideCount} decks
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-[#2A2522] group-hover:text-[#6355C7] transition">
            Slide Deck Maker
          </h2>
          <p className="mt-1 text-xs font-medium text-[#6D625A] leading-relaxed">
            Cute themes, Present Mode, and real editable .PPTX & .PDF downloads.
          </p>
        </Link>

        <Link
          href="/demos"
          className="group rounded-3xl border-2 border-[#EFE6DA] bg-white p-5 shadow-cozy transition hover:-translate-y-0.5 hover:border-[#F07F6B]"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFECE8] text-[#D15B47]">
              <Mic className="w-6 h-6" />
            </span>
            <span className="rounded-full bg-[#FFECE8] px-3 py-1 text-xs font-extrabold text-[#B94C38]">
              {demoCount} scripts
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-[#2A2522] group-hover:text-[#D15B47] transition">
            Demo Prep Studio
          </h2>
          <p className="mt-1 text-xs font-medium text-[#6D625A] leading-relaxed">
            Timed cues, expected student responses, checklist & rehearsal timer.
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
              Synced locally across {folders.length} folders in your academic workspace
            </p>
          </div>
          <Link
            href="/library"
            className="inline-flex items-center gap-1 rounded-full bg-white border border-[#EFE6DA] px-3.5 py-1.5 text-xs font-extrabold text-[#2F7D6D] hover:bg-[#E7F4F0] transition"
          >
            <span>View all</span>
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

      {/* Helpful Bottom Trio: Built for Students */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="flex items-start gap-3 rounded-2xl bg-[#E7F4F0]/70 border border-[#C7E5DC] p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2F7D6D]">
            <WifiOff className="w-4 h-4" />
          </span>
          <div>
            <div className="text-sm font-extrabold text-[#1F5E50]">Offline-first drafts</div>
            <p className="text-xs font-medium text-[#356C5F] mt-0.5">
              Keep editing on weak signal—Turio queues changes and syncs when online.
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
              Export real formatted files right from your phone or laptop browser.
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
              Built for Android/iOS browser today & future native apps. Share feedback!
            </p>
          </div>
        </Link>
      </section>
    </div>
  );
}
