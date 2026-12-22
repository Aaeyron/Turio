"use client";

import React from "react";
import Link from "next/link";
import { Wifi, WifiOff, RefreshCw, CloudUpload } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { cn } from "@/lib/utils";

export function StatusPill({ compact = false }: { compact?: boolean }) {
  const { isEffectivelyOffline, syncQueue, isSyncing } = useWorkspace();

  if (isSyncing) {
    return (
      <Link
        href="/offline"
        className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEFFD] border border-[#D6D2FA] px-3 py-1.5 text-xs font-bold text-[#4539A5] transition hover:brightness-95"
      >
        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        {!compact && <span>Syncing...</span>}
      </Link>
    );
  }

  if (isEffectivelyOffline) {
    return (
      <Link
        href="/offline"
        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF6DF] border border-[#F5D687] px-3 py-1.5 text-xs font-bold text-[#8A5D0A] transition hover:brightness-95"
      >
        <WifiOff className="w-3.5 h-3.5" />
        <span>{compact ? "Offline" : `Offline • ${syncQueue.length} saved`}</span>
      </Link>
    );
  }

  if (syncQueue.length > 0) {
    return (
      <Link
        href="/offline"
        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFECE8] border border-[#F7C6BC] px-3 py-1.5 text-xs font-bold text-[#B94C38] transition hover:brightness-95"
      >
        <CloudUpload className="w-3.5 h-3.5" />
        <span>{compact ? `${syncQueue.length}` : `${syncQueue.length} pending`}</span>
      </Link>
    );
  }

  return (
    <Link
      href="/offline"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-[#E7F4F0] border border-[#BFE2D6] px-3 py-1.5 text-xs font-bold text-[#246658] transition hover:brightness-95"
      )}
    >
      <Wifi className="w-3.5 h-3.5" />
      {!compact && <span>Ready offline</span>}
    </Link>
  );
}
