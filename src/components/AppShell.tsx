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
import { useWorkspace } from "@/context/WorkspaceContext";
import { cn } from "@/lib/utils";

const PRIMARY_SIDEBAR = [
  { href: "/", label: "Home", icon: Home },
  { href: "/studio", label: "Ask Turio", icon: Sparkles, badge: "NEW" },
  { href: "/plans", label: "Lesson Plans", icon: BookOpenCheck },
  { href: "/slides", label: "Slide Decks", icon: Presentation },
  { href: "/demos", label: "Demo Scripts", icon: Mic },
  { href: "/videos", label: "Video Studio", icon: Clapperboard, badge: "UI" },
  { href: "/library", label: "My Library", icon: FolderKanban },
];

const SECONDARY_LINKS = [
  { href: "/offline", label: "Sync & Settings", icon: CloudOff },
  { href: "/evaluate", label: "Feedback Survey", icon: ClipboardCheck },
];

const MORE_DRAWER_LINKS = [
  { href: "/demos", label: "Demo Scripts", desc: "Timed cues & teleprompter", icon: Mic, bg: "bg-[#FFECE8]", text: "text-[#B94C38]" },
  { href: "/videos", label: "Video Studio", desc: "Demo & short example clips", icon: Clapperboard, bg: "bg-[#FDF0F6]", text: "text-[#A63D6D]" },
  { href: "/library", label: "My Library", desc: "Folders, search & saved files", icon: FolderKanban, bg: "bg-[#E7F4F0]", text: "text-[#246658]" },
  { href: "/offline", label: "Sync & Settings", desc: "Offline drafts, AI & cloud", icon: CloudOff, bg: "bg-[#FFF6DF]", text: "text-[#7D5708]" },
  { href: "/evaluate", label: "Feedback Survey", desc: "ISO/IEC 25010 evaluation", icon: ClipboardCheck, bg: "bg-[#EFEFFD]", text: "text-[#5547B8]" },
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
    <div className="min-h-screen bg-[#FFFBF5] text-[#2A2522]">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col border-r border-[#EFE6DA] bg-white/95 backdrop-blur-sm z-30">
        <div className="flex items-center gap-3 px-5 pt-5 pb-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <TurioMascot
              mood={isEffectivelyOffline ? "offline" : "happy"}
              size={44}
              animate={!isEffectivelyOffline}
            />
            <div>
              <div className="font-display text-lg font-bold leading-none text-[#2A2522] group-hover:text-[#2F7D6D] transition">
                YourFriendly<span className="text-[#2F7D6D]">Turio</span>
              </div>
              <div className="text-[11px] font-bold text-[#8C7E73] mt-0.5">
                Teaching Prep Buddy
              </div>
            </div>
          </Link>
        </div>

        <div className="px-4 pb-3">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2F7D6D] px-4 py-3 text-sm font-bold text-white shadow-pill transition hover:bg-[#236154] active:translate-y-0.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.6]" />
            <span>Create New</span>
            <Sparkles className="w-3.5 h-3.5 text-[#F4B942]" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto">
          <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-[#9A8C81]">
            Workspace
          </p>
          {PRIMARY_SIDEBAR.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition",
                  active
                    ? item.href === "/studio"
                      ? "bg-[#FFF6DF] text-[#7D5708] shadow-xs"
                      : item.href === "/videos"
                        ? "bg-[#FDF0F6] text-[#A63D6D]"
                        : "bg-[#E7F4F0] text-[#246658]"
                    : "text-[#5C524A] hover:bg-[#F7F0E6] hover:text-[#2A2522]"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "w-4 h-4",
                      active && item.href === "/studio" && "text-[#C9880C]",
                      active && item.href === "/videos" && "text-[#A63D6D]",
                      active && item.href !== "/studio" && item.href !== "/videos" && "text-[#2F7D6D]"
                    )}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[9px] font-extrabold tracking-wide",
                      item.badge === "NEW"
                        ? "bg-[#2F7D6D] text-white"
                        : "bg-[#FDF0F6] border border-[#F5CBE0] text-[#A63D6D]"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[#F1E9DD]">
            <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-[#9A8C81]">
              Tools & Quality
            </p>
            {SECONDARY_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition",
                    active
                      ? "bg-[#FFF6DF] text-[#7D5708]"
                      : "text-[#5C524A] hover:bg-[#F7F0E6] hover:text-[#2A2522]"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.href === "/offline" && syncQueue.length > 0 && (
                    <span className="rounded-full bg-[#F07F6B] px-2 py-0.5 text-[10px] font-extrabold text-white">
                      {syncQueue.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-[#EFE6DA]">
          <div className="rounded-2xl bg-[#FFF6DF] border border-[#F5E0A3] p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-extrabold text-[#7D5708] truncate">
                {settings.studentName}
              </span>
              <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#C96A2E]">
                {settings.streakDays}d streak
              </span>
            </div>
            <StatusPill />
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Top Header */}
      <header className="no-print sticky top-0 z-20 flex md:hidden items-center justify-between gap-2 border-b border-[#EFE6DA] bg-[#FFFBF5]/95 px-4 py-2.5 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <TurioMascot
            mood={isEffectivelyOffline ? "offline" : "happy"}
            size={34}
          />
          <span className="font-display text-base font-bold truncate text-[#2A2522]">
            Turio<span className="text-[#2F7D6D]">.edu</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <StatusPill compact />
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2F7D6D] text-white shadow-pill active:translate-y-0.5 cursor-pointer"
            aria-label="Quick create"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="md:pl-64 pb-28 md:pb-12 min-h-screen">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar with Elevated Ask Turio Center Button */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[#EFE6DA] bg-white/95 backdrop-blur-md md:hidden pb-safe"
        aria-label="Primary mobile navigation"
      >
        <div className="grid grid-cols-5 items-end px-2 pt-1.5">
          <Link
            href="/"
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-bold transition",
              isActive("/") ? "text-[#2F7D6D]" : "text-[#7A6F66]"
            )}
          >
            <span className={cn("flex h-7 w-10 items-center justify-center rounded-xl", isActive("/") && "bg-[#E7F4F0]")}>
              <Home className="w-[18px] h-[18px]" />
            </span>
            <span className="leading-none">Home</span>
          </Link>

          <Link
            href="/plans"
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-bold transition",
              isActive("/plans") ? "text-[#2F7D6D]" : "text-[#7A6F66]"
            )}
          >
            <span className={cn("flex h-7 w-10 items-center justify-center rounded-xl", isActive("/plans") && "bg-[#E7F4F0]")}>
              <BookOpenCheck className="w-[18px] h-[18px]" />
            </span>
            <span className="leading-none">Plans</span>
          </Link>

          {/* Elevated Center Ask Turio CTA */}
          <Link
            href="/studio"
            className="flex flex-col items-center justify-center -mt-5 pb-1 text-[11px] font-extrabold text-[#2F7D6D]"
          >
            <span
              className={cn(
                "flex h-13 w-13 items-center justify-center rounded-2xl bg-[#2F7D6D] text-white border-4 border-white shadow-float transition active:scale-95",
                isActive("/studio") && "bg-[#236154] animate-turio-glow"
              )}
            >
              <Sparkles className="w-6 h-6 text-[#F4B942]" />
            </span>
            <span className="mt-0.5 leading-none">Ask Turio</span>
          </Link>

          <Link
            href="/slides"
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-bold transition",
              isActive("/slides") ? "text-[#6355C7]" : "text-[#7A6F66]"
            )}
          >
            <span className={cn("flex h-7 w-10 items-center justify-center rounded-xl", isActive("/slides") && "bg-[#EFEFFD]")}>
              <Presentation className="w-[18px] h-[18px]" />
            </span>
            <span className="leading-none">Slides</span>
          </Link>

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-bold transition cursor-pointer",
              isActive("/demos") || isActive("/videos") || isActive("/library") || isActive("/offline") || isActive("/evaluate")
                ? "text-[#2F7D6D]"
                : "text-[#7A6F66]"
            )}
          >
            <span className="relative flex h-7 w-10 items-center justify-center rounded-xl">
              <Grid2x2 className="w-[18px] h-[18px]" />
              {syncQueue.length > 0 && (
                <span className="absolute top-0.5 right-1.5 h-2 w-2 rounded-full bg-[#F07F6B]" />
              )}
            </span>
            <span className="leading-none">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Drawer Sheet */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:hidden">
          <div
            className="absolute inset-0 bg-[#2A2522]/40 backdrop-blur-xs"
            onClick={() => setMoreOpen(false)}
          />
          <div className="animate-turio-slide-up relative w-full rounded-t-3xl border-t border-[#EFE6DA] bg-[#FFFBF5] p-5 pb-safe shadow-cozy-lg">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#DFD4C5]" />
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <TurioMascot mood="happy" size={38} />
                <div>
                  <div className="font-display text-lg font-bold text-[#2A2522]">
                    More Studios & Tools
                  </div>
                  <div className="text-[11px] font-bold text-[#8C7E73]">
                    Everything in one cute workspace
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="rounded-full p-2 text-[#6D625A] hover:bg-[#EFE6DA] cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {MORE_DRAWER_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#EFE6DA] bg-white p-3.5 transition hover:border-[#2F7D6D]"
                  >
                    <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", item.bg, item.text)}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-sm font-bold text-[#2A2522]">
                        {item.label}
                      </div>
                      <div className="text-[11px] font-medium text-[#6D625A]">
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
