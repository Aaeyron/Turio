"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type TurioMood = "happy" | "thinking" | "cheering" | "waving";

interface TurioMascotProps {
  mood?: TurioMood;
  size?: number;
  className?: string;
  animate?: boolean;
}

/** Compact vector mark of Turio, the Forest Green sprout-owl scholar mascot. */
export function TurioMascot({ size = 28, className }: TurioMascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      {/* Two-leaf sage sprout */}
      <path d="M32 16 C32 11, 29 9, 25 8 C23 12, 26 15, 32 16 Z" fill="#5F8D77" />
      <path d="M32 16 C32 10, 36 7, 42 7 C43 12, 39 15, 32 16 Z" fill="var(--primary)" />
      <path d="M32 19 L32 14" stroke="var(--primary)" strokeWidth="2.4" strokeLinecap="round" />
      {/* Body & ear tufts */}
      <path
        d="M15 24 C15 19.5, 19.5 17.5, 23 20 C26 18, 38 18, 41 20 C44.5 17.5, 49 19.5, 49 24 L51 41 C51 52, 42.5 57, 32 57 C21.5 57, 13 52, 13 41 Z"
        fill="var(--primary)"
      />
      {/* Cream belly */}
      <ellipse cx="32" cy="47" rx="11.5" ry="8" fill="#FAF7F2" />
      {/* Cream face mask */}
      <path
        d="M18.5 32.5 C18.5 25, 25 22.8, 32 27.2 C39 22.8, 45.5 25, 45.5 32.5 C45.5 38.5, 39.2 41.5, 32 41.5 C24.8 41.5, 18.5 38.5, 18.5 32.5 Z"
        fill="#FAF7F2"
      />
      {/* Thin round scholar glasses */}
      <circle cx="25.2" cy="32.5" r="5.3" stroke="#1E4D3B" strokeWidth="2" />
      <circle cx="38.8" cy="32.5" r="5.3" stroke="#1E4D3B" strokeWidth="2" />
      <path d="M30.5 32.5 L33.5 32.5" stroke="#1E4D3B" strokeWidth="1.8" strokeLinecap="round" />
      {/* Eyes */}
      <circle cx="25.2" cy="32.5" r="2.3" fill="#1E4D3B" />
      <circle cx="38.8" cy="32.5" r="2.3" fill="#1E4D3B" />
      <circle cx="26.1" cy="31.5" r="0.85" fill="#FAF7F2" />
      <circle cx="39.7" cy="31.5" r="0.85" fill="#FAF7F2" />
      {/* Warm ochre beak */}
      <path d="M32 34.5 L35 37.2 L32 39.9 L29 37.2 Z" fill="#C99A5B" />
    </svg>
  );
}
