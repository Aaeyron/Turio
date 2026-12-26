"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Sparkles,
  BookOpenCheck,
  Presentation,
  Mic,
  Clapperboard,
  FolderKanban,
  CloudOff,
  ClipboardCheck,
  Plus,
  Menu,
  X,
} from "lucide-react";
import { TurioMascot } from "./TurioMascot";
import { StatusPill } from "./StatusPill";
import { CreateModal } from "./CreateModal";
import { ThemeToggle } from "./ui";
import { cn } from "@/lib/utils";

const TOP_NAV = [
  { href: "/", label: "Home" },
  { href: "/studio", label: "Ask Turio" },
  { href: "/plans", label: "Plans" },
  { href: "/slides", label: "Slides" },
  { href: "/demos", label: "Demos" },
  { href: "/videos", label: "Videos" },
  { href: "/library", label: "Library" },
];

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/studio", label: "Ask", icon: Sparkles },
  { href: "/plans", label: "Plans", icon: BookOpenCheck },
  { href: "/slides", label: "Slides", icon: Presentation },
];

const MORE_LINKS = [
  { href: "/demos", label: "Demo scripts", icon: Mic },
  { href: "/videos", label: "Video studio", icon: Clapperboard },
  { href: "/library", label: "Library", icon: FolderKanban },
  { href: "/offline", label: "Sync & settings", icon: CloudOff },
  { href: "/evaluate", label: "Feedback survey", icon: ClipboardCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [createOpen, setCreateOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Clean Slim Horizontal Top Navigation (Desktop & Tablet) */}
      <header className="no-print sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <TurioMascot size={26} />
              <span className="text-sm font-bold tracking-tight text-ink">
                YourFriendlyTurio
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
              {TOP_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex h-14 items-center px-2.5 text-sm font-medium transition",
                      active ? "text-primary font-semibold" : "text-ink-muted hover:text-ink"
                    )}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute inset-x-2.5 bottom-0 h-0.5 bg-primary rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <StatusPill />
            </div>
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-on-primary hover:bg-primary-hover transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New</span>
            </button>
          </div>
        </div>
      </header>

      {/* Open Spacious Main Content */}
      <main className="pb-24 md:pb-16 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </div>
      </main>

      {/* Clean Subtle Desktop Footer Links */}
      <footer className="no-print hidden md:block border-t border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5 text-xs text-ink-muted">
          <span>YourFriendlyTurio — Web-first teaching workspace</span>
          <div className="flex items-center gap-5">
            <Link href="/offline" className="hover:text-ink transition">Sync & settings</Link>
            <Link href="/evaluate" className="hover:text-ink transition">Feedback survey</Link>
          </div>
        </div>
      </footer>

      {/* Flat Clean Mobile Bottom Tab Bar */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface md:hidden pb-safe"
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
                  active ? "text-primary" : "text-ink-muted"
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
            aria-label="More options"
          >
            <Menu className="w-[18px] h-[18px]" />
            <span className="leading-none">More</span>
          </button>
        </div>
      </nav>

      {/* Clean Mobile More Sheet */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:hidden" role="dialog" aria-modal="true" aria-label="More pages">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMoreOpen(false)} />
          <div className="animate-fade-in relative w-full rounded-t-2xl border-t border-border bg-surface p-5 pb-safe">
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
              {MORE_LINKS.map((item) => {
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
