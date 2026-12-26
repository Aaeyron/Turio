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
  Send,
} from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { Badge, Button, Card } from "@/components/ui";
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
    <div className="space-y-8">
      {/* Expressive Tonal Hero + Prompt Bar */}
      <section className="rounded-[28px] border border-outline-variant/80 bg-turio-hero p-5 sm:p-8 shadow-card">
        <div className="flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex-1 max-w-2xl space-y-4">
            <Badge tone={isEffectivelyOffline ? "secondary" : "primary"}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isEffectivelyOffline
                  ? "Offline mode • drafts save safely on this device"
                  : "Web-first today • mobile & Apple next"}
              </span>
            </Badge>

            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-on-surface">
                Hi, {settings.studentName}.{" "}
                <span className="text-primary">What are we teaching next?</span>
              </h1>
              <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed max-w-[60ch]">
                Tell Turio your lesson topic once to prepare your lesson plan, slide deck,
                demo script, and optional short example videos.
              </p>
            </div>

            <form
              onSubmit={handleAskTurio}
              className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-2 shadow-card focus-within:border-primary transition"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="home-quick-prompt" className="sr-only">
                  Describe the lesson you want Turio to prepare
                </label>
                <input
                  id="home-quick-prompt"
                  value={quickPrompt}
                  onChange={(e) => setQuickPrompt(e.target.value)}
                  placeholder="Example: Grade 7 Science lesson on Photosynthesis with fun short clips..."
                  className="flex-1 min-h-12 bg-transparent px-4 py-2 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none"
                />
                <Button type="submit" size="lg" className="shrink-0">
                  <Send className="w-4 h-4" />
                  <span>Ask Turio</span>
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-1.5 pt-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone="primary">Plan</Badge>
                  <Badge tone="tertiary">Slides</Badge>
                  <Badge tone="coral">Demo script</Badge>
                  <button
                    type="button"
                    onClick={() => setIncludeVideos((v) => !v)}
                    aria-pressed={includeVideos}
                    className={cn(
                      "inline-flex min-h-7 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition cursor-pointer",
                      includeVideos
                        ? "bg-berry-container text-on-berry-container"
                        : "bg-surface-container text-on-surface-variant"
                    )}
                  >
                    <span>{includeVideos ? "✓ Short videos" : "+ Short videos"}</span>
                  </button>
                </div>
                <Link
                  href="/studio"
                  className="text-xs font-bold text-primary hover:underline"
                >
                  More options →
                </Link>
              </div>
            </form>
          </div>

          <div className="flex items-center gap-4 lg:flex-col lg:items-center shrink-0">
            <TurioMascot
              mood={isEffectivelyOffline ? "offline" : "waving"}
              size={104}
              animate
            />
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 px-4 py-2 text-left lg:text-center">
              <div className="text-[11px] font-bold text-on-surface-variant">
                {syncQueue.length > 0 ? "Pending sync" : "Ready offline"}
              </div>
              <div className="font-display text-sm font-bold text-primary">
                {documents.length} saved items
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Studios Bento Row */}
      <section className="space-y-3" aria-label="Workspace studios">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              href: "/plans",
              title: "Lesson plans",
              desc: "4As, DLP, DLL, 5Es, UbD, OBE & Modular guides.",
              meta: `${planCount} saved`,
              icon: BookOpenCheck,
              iconCls: "bg-primary-container text-on-primary-container",
            },
            {
              href: "/slides",
              title: "Slide decks (PPT)",
              desc: "Editable themes, Present mode & .PPTX export.",
              meta: `${slideCount} decks`,
              icon: Presentation,
              iconCls: "bg-tertiary-container text-on-tertiary-container",
            },
            {
              href: "/demos",
              title: "Demo scripts",
              desc: "Timed cues, checklists & teleprompter timer.",
              meta: `${demoCount} scripts`,
              icon: Mic,
              iconCls: "bg-coral-container text-on-coral-container",
            },
            {
              href: "/videos",
              title: "Video studio",
              desc: "Overall demo & short example clips — zero editing.",
              meta: "UI preview",
              icon: Clapperboard,
              iconCls: "bg-berry-container text-on-berry-container",
            },
          ].map((studio) => {
            const Icon = studio.icon;
            return (
              <Link
                key={studio.href}
                href={studio.href}
                className="group rounded-3xl border border-outline-variant/80 bg-surface-container-lowest p-5 shadow-card transition hover:bg-surface-container-low"
              >
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", studio.iconCls)}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <Badge tone="neutral">{studio.meta}</Badge>
                </div>
                <h2 className="font-display text-base font-bold text-on-surface group-hover:text-primary transition">
                  {studio.title}
                </h2>
                <p className="mt-1 text-xs text-on-surface-variant leading-relaxed">
                  {studio.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Materials */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">
              Jump back in
            </h2>
            <p className="text-xs text-on-surface-variant">
              Organized across {folders.length} folders on this device
            </p>
          </div>
          <Link
            href="/library"
            className="inline-flex min-h-9 items-center gap-1 rounded-full bg-surface-container-low px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-primary-container transition"
          >
            <span>Open library</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!ready ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-36 animate-pulse rounded-3xl bg-surface-container-low" />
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
                  className="group flex flex-col justify-between rounded-3xl border border-outline-variant/80 bg-surface-container-lowest p-5 shadow-card transition hover:bg-surface-container-low"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Badge tone={meta.badgeTone}>{meta.label}</Badge>
                      {doc.favorite && (
                        <Star className="w-4 h-4 fill-secondary text-secondary" aria-label="Starred" />
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold leading-snug text-on-surface group-hover:text-primary line-clamp-2">
                      {doc.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                      {doc.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-outline-variant/60 flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatRelativeDate(doc.updatedAt)}
                    </span>
                    <Badge tone={doc.syncStatus === "pending" ? "secondary" : "primary"}>
                      {doc.syncStatus === "pending" ? "Queued" : "Saved"}
                    </Badge>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Template Strip */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-on-surface">
            Start from a template
          </h2>
          <span className="text-xs font-semibold text-on-surface-variant">
            DepEd & CHED ready
          </span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
          {LESSON_TEMPLATES.map((tpl) => (
            <Link
              key={tpl.id}
              href={`/plans/new?template=${tpl.id}`}
              className="min-w-[200px] shrink-0 rounded-2xl border border-outline-variant/80 bg-surface-container-lowest p-4 shadow-card transition hover:bg-surface-container-low"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <Badge tone="secondary">{tpl.shortName}</Badge>
                <span className="text-[11px] font-semibold text-on-surface-variant">
                  {tpl.category === "DepEd" ? "DepEd" : "CHED / Gen"}
                </span>
              </div>
              <div className="font-display text-sm font-bold text-on-surface leading-snug">
                {tpl.name}
              </div>
              <p className="mt-1 text-xs text-on-surface-variant line-clamp-2">
                {tpl.bestFor}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Highlights */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <Card tone="low" className="p-4 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary-container text-on-primary-container">
            <WifiOff className="w-4 h-4" />
          </span>
          <div>
            <div className="text-sm font-bold text-on-surface">Offline-first drafts</div>
            <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
              Edit safely on weak signal. Changes queue and sync when back online.
            </p>
          </div>
        </Card>
        <Card tone="low" className="p-4 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-tertiary-container text-on-tertiary-container">
            <FileDown className="w-4 h-4" />
          </span>
          <div>
            <div className="text-sm font-bold text-on-surface">DOCX, PPTX & PDF</div>
            <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
              Download formatted files directly from your phone or laptop browser.
            </p>
          </div>
        </Card>
        <Link href="/evaluate" className="block">
          <Card tone="low" className="p-4 h-full flex items-start gap-3 hover:bg-surface-container transition">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary-container text-on-secondary-container">
              <Smartphone className="w-4 h-4" />
            </span>
            <div>
              <div className="text-sm font-bold text-on-surface">Mobile-first & survey</div>
              <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                Installable on phones today. Share feedback to help improve Turio.
              </p>
            </div>
          </Card>
        </Link>
      </section>
    </div>
  );
}
