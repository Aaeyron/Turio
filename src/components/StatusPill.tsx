"use client";

import React from "react";
import Link from "next/link";
import { RefreshCw, WifiOff } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

export function StatusPill({ compact = false }: { compact?: boolean }) {
  const { isEffectivelyOffline, syncQueue, isSyncing } = useWorkspace();

  if (isSyncing) {
    return (
      <Link
        href="/offline"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
      >
        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        {!compact && <span>Syncing</span>}
      </Link>
    );
  }

  if (isEffectivelyOffline) {
    return (
      <Link
        href="/offline"
        className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-2 py-1 text-xs font-medium text-on-accent"
      >
        <WifiOff className="w-3.5 h-3.5" />
        <span>{compact ? "Offline" : `Offline (${syncQueue.length} queued)`}</span>
      </Link>
    );
  }

  if (syncQueue.length > 0) {
    return (
      <Link
        href="/offline"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        <span>{compact ? syncQueue.length : `${syncQueue.length} pending`}</span>
      </Link>
    );
  }

  return (
    <Link
      href="/offline"
      className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
      {!compact && <span>Saved offline</span>}
    </Link>
  );
}
