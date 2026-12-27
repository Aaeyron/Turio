"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  BookOpenCheck,
  Presentation,
  Mic,
  Clapperboard,
  FolderKanban,
  SlidersHorizontal,
  ClipboardCheck,
  Plus,
  Menu,
  WifiOff,
  X,
} from "lucide-react";
import { TurioMascot } from "./TurioMascot";
import { StatusPill } from "./StatusPill";
import { CreateModal } from "./CreateModal";
import { ThemeToggle } from "./ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { cn } from "@/lib/utils";

const MAIN_NAV = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/studio", label: "Ask Turio", icon: Sparkles },
];

const MODULE_NAV = [
  { href: "/plans", label: "Lesson plans", icon: BookOpenCheck },
  { href: "/slides", label: "Slide decks", icon: Presentation },
  { href: "/demos", label: "Demo scripts", icon: Mic },
  { href: "/videos", label: "Video studio", icon: Clapperboard },
];

const WORKSPACE_NAV = [
  { href: "/library", label: "Library", icon: FolderKanban },
  { href: "/evaluate", label: "Feedback survey", icon: ClipboardCheck },
  { href: "/settings", label: "Settings", icon: SlidersHorizontal },
];

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/studio", label: "Ask", icon: Sparkles },
  { href: "/plans", label: "Plans", icon: BookOpenCheck },
  { href: "/slides", label: "Slides", icon: Presentation },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { settings, isBrowserOnline } = useWorkspace();
  const [createOpen, setCreateOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const renderNavLink = (item: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }) => {
    const Icon = item.icon;
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-9 items-center justify-between gap-2 rounded-lg px-3 text-sm font-medium transition",
          active
            ? "bg-primary-soft text-primary font-semibold"
            : "text-ink-muted hover:bg-surface-muted hover:text-ink"
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-4 h-4 shrink-0" />
          <span className="truncate">{item.label}</span>
        </span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* WCAG Skip Link for keyboard & screen-reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-primary"
      >
        Skip to main content
      </a>

      {/* Calm Grouped LMS Sidebar (Desktop & Tablet) */}
      <aside
        className="no-print hidden md:fixed md:inset-y-0 md:left-0 md:flex md:w-60 md:flex-col border-r border-border bg-surface-card z-30"
        aria-label="Sidebar navigation"
      >
        <div className="flex items-center gap-2.5 px-4 h-14 border-b border-border shrink-0">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <TurioMascot size={26} />
            <span className="text-sm font-bold tracking-tight text-ink truncate">
              YourFriendlyTurio
            </span>
          </Link>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-semibold text-on-primary hover:bg-primary-hover transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create material</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-5" aria-label="Main navigation">
          <div className="space-y-0.5">{MAIN_NAV.map(renderNavLink)}</div>

          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
              Studios
            </p>
            {MODULE_NAV.map(renderNavLink)}
          </div>

          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
              Workspace
            </p>
            {WORKSPACE_NAV.map(renderNavLink)}
          </div>
        </nav>

        <div className="border-t border-border p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-ink truncate">
                {settings.studentName}
              </div>
              <div className="text-[11px] text-ink-muted tabular-nums">
                {settings.streakDays}-day streak
              </div>
            </div>
            <ThemeToggle compact />
          </div>
          <div className="px-1">
            <StatusPill />
          </div>
        </div>
      </aside>

      {/* Mobile Slim Sticky Header */}
      <header className="no-print sticky top-0 z-20 flex md:hidden h-14 items-center justify-between gap-2 border-b border-border bg-surface-card/95 px-4 backdrop-blur-sm">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <TurioMascot size={24} />
          <span className="text-sm font-bold tracking-tight text-ink truncate">
            YourFriendlyTurio
          </span>
        </Link>
        <div className="flex items-center gap-1.5">
          <StatusPill compact />
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary cursor-pointer"
            aria-label="Create material"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="main-content"
        className="md:pl-60 pb-24 md:pb-14 min-h-screen"
      >
        {!isBrowserOnline && (
          <div
            role="alert"
            className="no-print flex items-center justify-center gap-2 border-b border-border bg-accent-soft px-4 py-2.5 text-xs font-medium text-on-accent"
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>
              Internet connection required — YourFriendlyTurio works online only. Reconnect to generate or save changes.
            </span>
          </div>
        )}
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </div>
      </main>

      {/* Flat Mobile Bottom Tab Bar */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface-card md:hidden pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 px-1 py-1">
          {MOBILE_TABS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium transition",
                  active ? "text-primary font-semibold" : "text-ink-muted"
                )}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="leading-none">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium text-ink-muted cursor-pointer"
            aria-label="More pages"
          >
            <Menu className="w-[18px] h-[18px]" />
            <span className="leading-none">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile More Sheet */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:hidden" role="dialog" aria-modal="true" aria-label="More navigation">
          <div className="absolute inset-0 bg-black/45" onClick={() => setMoreOpen(false)} />
          <div className="animate-fade-in relative w-full rounded-t-2xl border-t border-border bg-surface-card p-5 pb-safe">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-ink">More</span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="h-8 w-8 flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-border">
              {[...MODULE_NAV.slice(2), ...WORKSPACE_NAV].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className="flex min-h-12 items-center gap-3 py-2 text-sm font-medium text-ink"
                  >
                    <Icon className="w-4 h-4 text-ink-muted" />
                    <span>{item.label}</span>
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
