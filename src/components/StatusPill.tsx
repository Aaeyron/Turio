"use client";

import React from "react";
import Link from "next/link";
import { Wifi, WifiOff, RefreshCw, CloudUpload } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

export function StatusPill({ compact = false }: { compact?: boolean }) {
  const { isEffectivelyOffline, syncQueue, isSyncing } = useWorkspace();

  if (isSyncing) {
    return (
      <Link
        href="/offline"
        className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-tertiary-container px-3 py-1 text-xs font-bold text-on-tertiary-container transition hover:brightness-95"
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
        className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 text-xs font-bold text-on-secondary-container transition hover:brightness-95"
      >
        <WifiOff className="w-3.5 h-3.5" />
        <span>{compact ? "Offline" : `Offline • ${syncQueue.length} queued`}</span>
      </Link>
    );
  }

  if (syncQueue.length > 0) {
    return (
      <Link
        href="/offline"
        className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-coral-container px-3 py-1 text-xs font-bold text-on-coral-container transition hover:brightness-95"
      >
        <CloudUpload className="w-3.5 h-3.5" />
        <span>{compact ? `${syncQueue.length}` : `${syncQueue.length} pending`}</span>
      </Link>
    );
  }

  return (
    <Link
      href="/offline"
      className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-xs font-bold text-on-primary-container transition hover:brightness-95"
    >
      <Wifi className="w-3.5 h-3.5" />
      {!compact && <span>Offline ready</span>}
    </Link>
  );
}
