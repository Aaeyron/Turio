"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpenCheck,
  Presentation,
  Mic,
  Clapperboard,
  FolderKanban,
  CloudOff,
  ClipboardCheck,
  Plus,
  Sparkles,
  Grid2x2,
  X,
} from "lucide-react";
import { TurioMascot } from "./TurioMascot";
import { StatusPill } from "./StatusPill";
import { CreateModal } from "./CreateModal";
import { ThemeToggle } from "./ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { cn } from "@/lib/utils";

const PRIMARY_SIDEBAR = [
  { href: "/", label: "Home", icon: Home },
  { href: "/studio", label: "Ask Turio", icon: Sparkles, pill: "New" },
  { href: "/plans", label: "Lesson plans", icon: BookOpenCheck },
  { href: "/slides", label: "Slide decks", icon: Presentation },
  { href: "/demos", label: "Demo scripts", icon: Mic },
  { href: "/videos", label: "Video studio", icon: Clapperboard, pill: "UI" },
  { href: "/library", label: "Library", icon: FolderKanban },
];

const SECONDARY_LINKS = [
  { href: "/offline", label: "Sync & settings", icon: CloudOff },
  { href: "/evaluate", label: "Feedback survey", icon: ClipboardCheck },
];

const MORE_DRAWER_LINKS = [
  { href: "/demos", label: "Demo scripts", desc: "Timed cues & teleprompter", icon: Mic, box: "bg-coral-container text-on-coral-container" },
  { href: "/videos", label: "Video studio", desc: "Demo & short example clips", icon: Clapperboard, box: "bg-berry-container text-on-berry-container" },
  { href: "/library", label: "Library", desc: "Folders, search & saved files", icon: FolderKanban, box: "bg-primary-container text-on-primary-container" },
  { href: "/offline", label: "Sync & settings", desc: "Offline drafts, AI & cloud", icon: CloudOff, box: "bg-secondary-container text-on-secondary-container" },
  { href: "/evaluate", label: "Feedback survey", desc: "ISO/IEC 25010 evaluation", icon: ClipboardCheck, box: "bg-tertiary-container text-on-tertiary-container" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isEffectivelyOffline, settings, syncQueue } = useWorkspace();
  const [createOpen, setCreateOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {/* Desktop / Tablet Persistent Navigation Rail */}
      <aside className="no-print hidden md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col border-r border-outline-variant bg-surface-container-lowest z-30">
        <div className="flex items-center justify-between px-5 pt-5 pb-4">
          <Link href="/" className="flex items-center gap-2.5 group min-w-0">
            <TurioMascot
              mood={isEffectivelyOffline ? "offline" : "happy"}
              size={40}
              animate={!isEffectivelyOffline}
            />
            <div className="min-w-0">
              <div className="font-display text-lg font-bold leading-none text-on-surface group-hover:text-primary transition truncate">
                YourFriendly<span className="text-primary">Turio</span>
              </div>
              <div className="text-[11px] font-semibold text-on-surface-variant mt-1">
                Teaching prep workspace
              </div>
            </div>
          </Link>
        </div>

        <div className="px-4 pb-3">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex w-full min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-bold text-on-primary shadow-pill transition hover:bg-primary-hover active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create new</span>
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto" aria-label="Workspace navigation">
          <p className="px-3.5 pb-1 text-[11px] font-bold text-on-surface-variant">
            Workspace
          </p>
          {PRIMARY_SIDEBAR.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center justify-between gap-2 rounded-full px-3.5 py-2 text-sm font-bold transition",
                  active
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.pill && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      item.pill === "New"
                        ? "bg-secondary-container text-on-secondary-container"
                        : "bg-berry-container text-on-berry-container"
                    )}
                  >
                    {item.pill}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-outline-variant/70">
            <p className="px-3.5 pb-1 text-[11px] font-bold text-on-surface-variant">
              System & feedback
            </p>
            {SECONDARY_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center justify-between gap-2 rounded-full px-3.5 py-2 text-sm font-bold transition",
                    active
                      ? "bg-primary-container text-on-primary-container"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    {item.label}
                  </span>
                  {item.href === "/offline" && syncQueue.length > 0 && (
                    <span className="rounded-full bg-coral text-on-coral px-2 py-0.5 text-[10px] font-bold">
                      {syncQueue.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-outline-variant space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-on-surface truncate">
                {settings.studentName}
              </div>
              <div className="text-[11px] font-medium text-on-surface-variant">
                {settings.streakDays}-day prep streak
              </div>
            </div>
            <ThemeToggle compact />
          </div>
          <StatusPill />
        </div>
      </aside>

      {/* Mobile Sticky Translucent Header (Apple HIG control layer) */}
      <header className="no-print turio-glass sticky top-0 z-20 flex md:hidden items-center justify-between gap-2 border-b px-4 py-2">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <TurioMascot mood={isEffectivelyOffline ? "offline" : "happy"} size={34} />
          <span className="font-display text-base font-bold truncate text-on-surface">
            Turio<span className="text-primary">.edu</span>
          </span>
        </Link>
        <div className="flex items-center gap-1.5">
          <StatusPill compact />
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary shadow-pill active:scale-95 cursor-pointer"
            aria-label="Quick create"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="md:pl-64 pb-32 md:pb-12 min-h-screen">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Floating Liquid-Glass Bottom Navigation Dock */}
      <nav
        className="no-print fixed inset-x-3 bottom-3 z-30 md:hidden pb-safe pointer-events-none"
        aria-label="Primary mobile navigation"
      >
        <div className="turio-glass pointer-events-auto mx-auto max-w-md rounded-full border px-2 py-1.5 shadow-float grid grid-cols-5 items-center">
          {[
            { href: "/", label: "Home", icon: Home, active: isActive("/") },
            { href: "/plans", label: "Plans", icon: BookOpenCheck, active: isActive("/plans") },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-bold transition",
                  item.active
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface-variant"
                )}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="leading-none">{item.label}</span>
              </Link>
            );
          })}

          {/* Center Ask Turio Action */}
          <Link
            href="/studio"
            aria-current={isActive("/studio") ? "page" : undefined}
            aria-label="Ask Turio"
            className="flex flex-col items-center justify-center"
          >
            <span
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary shadow-pill transition active:scale-95",
                isActive("/studio") && "ring-2 ring-primary ring-offset-2 ring-offset-surface"
              )}
            >
              <Sparkles className="w-5 h-5" />
            </span>
          </Link>

          <Link
            href="/slides"
            aria-current={isActive("/slides") ? "page" : undefined}
            className={cn(
              "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-bold transition",
              isActive("/slides")
                ? "bg-tertiary-container text-on-tertiary-container"
                : "text-on-surface-variant"
            )}
          >
            <Presentation className="w-[18px] h-[18px]" />
            <span className="leading-none">Slides</span>
          </Link>

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={cn(
              "relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-bold transition cursor-pointer",
              isActive("/demos") || isActive("/videos") || isActive("/library") || isActive("/offline") || isActive("/evaluate")
                ? "bg-primary-container text-on-primary-container"
                : "text-on-surface-variant"
            )}
            aria-label="More studios and tools"
          >
            <Grid2x2 className="w-[18px] h-[18px]" />
            <span className="leading-none">More</span>
            {syncQueue.length > 0 && (
              <span className="absolute top-1.5 right-3 h-2 w-2 rounded-full bg-coral" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile "More" Drawer Sheet */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:hidden" role="dialog" aria-modal="true" aria-label="More studios and tools">
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setMoreOpen(false)}
          />
          <div className="animate-turio-slide-up relative w-full rounded-t-[28px] border-t border-outline-variant bg-surface p-5 pb-safe shadow-float">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-outline-variant" />
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <TurioMascot mood="happy" size={38} />
                <div>
                  <div className="font-display text-lg font-bold text-on-surface">
                    More studios & tools
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    Everything in one workspace
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {MORE_DRAWER_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className="flex min-h-14 items-center gap-3.5 rounded-2xl border border-outline-variant/80 bg-surface-container-lowest p-3 transition hover:bg-surface-container-low"
                  >
                    <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", item.box)}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-sm font-bold text-on-surface">
                        {item.label}
                      </div>
                      <div className="text-xs text-on-surface-variant">
                        {item.desc}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <CreateModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
