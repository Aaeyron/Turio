"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpenCheck,
  Presentation,
  Mic,
  FolderKanban,
  CloudOff,
  ClipboardCheck,
  Plus,
  Sparkles,
} from "lucide-react";
import { TurioMascot } from "./TurioMascot";
import { StatusPill } from "./StatusPill";
import { CreateModal } from "./CreateModal";
import { useWorkspace } from "@/context/WorkspaceContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/plans", label: "Plans", icon: BookOpenCheck },
  { href: "/slides", label: "Slides", icon: Presentation },
  { href: "/demos", label: "Demos", icon: Mic },
  { href: "/library", label: "Library", icon: FolderKanban },
];

const SECONDARY_LINKS = [
  { href: "/offline", label: "Sync & Settings", icon: CloudOff },
  { href: "/evaluate", label: "Feedback Survey", icon: ClipboardCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isEffectivelyOffline, settings, syncQueue } = useWorkspace();
  const [createOpen, setCreateOpen] = useState(false);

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
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition",
                  active
                    ? "bg-[#E7F4F0] text-[#246658]"
                    : "text-[#5C524A] hover:bg-[#F7F0E6] hover:text-[#2A2522]"
                )}
              >
                <Icon className={cn("w-4 h-4", active && "text-[#2F7D6D]")} />
                <span>{item.label}</span>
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
              <span className="text-xs font-extrabold text-[#7D5708]">
                {settings.studentName}
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#C96A2E]">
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
      <main className="md:pl-64 pb-24 md:pb-12 min-h-screen">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[#EFE6DA] bg-white/95 backdrop-blur-md md:hidden pb-safe"
        aria-label="Primary mobile navigation"
      >
        <div className="grid grid-cols-5 px-2 pt-1.5">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-[11px] font-bold transition",
                  active ? "text-[#2F7D6D]" : "text-[#7A6F66]"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-11 items-center justify-center rounded-xl transition",
                    active ? "bg-[#E7F4F0]" : "bg-transparent"
                  )}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <span className="leading-none">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CreateModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
