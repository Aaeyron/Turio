"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  Clapperboard,
  Mic,
  Presentation,
  Send,
  Star,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { LESSON_TEMPLATES } from "@/lib/templates";
import { cn, docTypeMeta, formatRelativeDate } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const { ready, documents, settings, isEffectivelyOffline } = useWorkspace();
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
    <div className="space-y-14">
      {/* Open Typographic Hero — Zero Background Card Wrapper */}
      <section className="max-w-2xl space-y-6 pt-2 sm:pt-6">
        <div className="space-y-2.5">
          {isEffectivelyOffline && (
            <Badge tone="accent">Offline mode — changes save locally</Badge>
          )}
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink leading-[1.15]">
            Hi, {settings.studentName}.<br />
            Prepare your next lesson in one place.
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Describe your topic once. Turio prepares your lesson plan, slide deck,
            demo script, and optional short example videos.
          </p>
        </div>

        {/* Single Clean Prompt Input */}
        <form onSubmit={handleAskTurio} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="home-prompt" className="sr-only">
              Describe your lesson topic
            </label>
            <input
              id="home-prompt"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder="e.g., Grade 7 Science lesson on Photosynthesis with fun short clips"
              className="flex-1 h-12 rounded-lg border border-border bg-surface px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none transition"
            />
            <Button type="submit" size="lg" className="h-12 px-5 shrink-0">
              <Send className="w-4 h-4" />
              <span>Ask Turio</span>
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
            <span>Includes: Plan, Slides, Demo script</span>
            <button
              type="button"
              onClick={() => setIncludeVideos((v) => !v)}
              aria-pressed={includeVideos}
              className={cn(
                "font-medium transition cursor-pointer",
                includeVideos ? "text-primary" : "text-ink-muted hover:text-ink"
              )}
            >
              {includeVideos ? "✓ Short videos included" : "+ Include short videos"}
            </button>
            <Link href="/studio" className="text-primary font-medium hover:underline">
              All options →
            </Link>
          </div>
        </form>
      </section>

      {/* Open 4-Column Studio Index (Hairline Top, No Boxes) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 pt-6 border-t border-border">
        {[
          { href: "/plans", title: "Lesson plans", meta: `${planCount} saved`, desc: "DepEd 4As, DLP, DLL, 5Es, UbD & CHED templates.", icon: BookOpenCheck },
          { href: "/slides", title: "Slide decks", meta: `${slideCount} decks`, desc: "Editable slides with Present mode and .PPTX export.", icon: Presentation },
          { href: "/demos", title: "Demo scripts", meta: `${demoCount} scripts`, desc: "Timed cues, checklist, and live rehearsal timer.", icon: Mic },
          { href: "/videos", title: "Video studio", meta: "UI preview", desc: "Overall demo and short example clips, no editing.", icon: Clapperboard },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.href} href={s.href} className="group block space-y-2">
              <div className="flex items-center justify-between text-ink-muted">
                <Icon className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium">{s.meta}</span>
              </div>
              <h2 className="text-base font-semibold text-ink group-hover:text-primary transition">
                {s.title}
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                {s.desc}
              </p>
            </Link>
          );
        })}
      </section>

      {/* Recent Materials — Clean Hairline List (Zero Card Grid Clutter) */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-ink">
            Recent materials
          </h2>
          <Link
            href="/library"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <span>Open library</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!ready ? (
          <div className="divide-y divide-border border-y border-border">
            {[1, 2, 3].map((n) => (
              <div key={n} className="py-4">
                <div className="h-4 w-56 rounded bg-surface-muted animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {recentDocs.map((doc) => {
              const meta = docTypeMeta(doc.type);
              return (
                <Link
                  key={doc.id}
                  href={`${meta.href}/${doc.id}`}
                  className="group flex items-center justify-between gap-4 py-4 hover:bg-surface-muted/60 -mx-3 px-3 rounded-lg transition"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold text-ink group-hover:text-primary truncate transition">
                        {doc.title}
                      </span>
                      {doc.favorite && (
                        <Star className="w-3.5 h-3.5 shrink-0 fill-accent text-accent" aria-label="Starred" />
                      )}
                    </div>
                    <p className="text-xs text-ink-muted truncate">
                      {doc.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge tone={meta.badgeTone} className="hidden sm:inline-flex">
                      {meta.shortLabel}
                    </Badge>
                    <span className="text-xs text-ink-muted w-16 text-right">
                      {formatRelativeDate(doc.updatedAt)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Templates — Clean Compact Links */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-ink">
            Start from a template
          </h2>
          <span className="text-xs text-ink-muted">DepEd & CHED</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
          {LESSON_TEMPLATES.map((tpl) => (
            <Link
              key={tpl.id}
              href={`/plans/new?template=${tpl.id}`}
              className="group border-b border-border pb-3 hover:border-primary transition"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink group-hover:text-primary transition">
                  {tpl.shortName}
                </span>
                <span className="text-[11px] text-ink-muted">
                  {tpl.category === "DepEd" ? "DepEd" : "Gen"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted truncate">
                {tpl.name}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
