"use client";

import React from "react";
import Link from "next/link";
import { WifiOff } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

export function StatusPill({ compact = false }: { compact?: boolean }) {
  const { isBrowserOnline, isCloudConfigured } = useWorkspace();

  if (!isBrowserOnline) {
    return (
      <Link
        href="/settings"
        className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-2 py-1 text-xs font-medium text-on-accent"
      >
        <WifiOff className="w-3.5 h-3.5" />
        <span>{compact ? "No internet" : "Internet required"}</span>
      </Link>
    );
  }

  return (
    <Link
      href="/settings"
      className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
      {!compact && <span>{isCloudConfigured ? "Online · Cloud" : "Online"}</span>}
    </Link>
  );
}
