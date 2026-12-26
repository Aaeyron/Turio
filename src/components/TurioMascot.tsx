"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type TurioMood = "happy" | "thinking" | "cheering" | "offline" | "waving";

interface TurioMascotProps {
  mood?: TurioMood;
  size?: number;
  className?: string;
  animate?: boolean;
}

/** Minimal geometric Turio mark using the active 2-color palette (Cobalt + Amber). */
export function TurioMascot({ size = 28, className }: TurioMascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="var(--primary)" />
      <path
        d="M11 11.5C11 10.6716 11.6716 10 12.5 10H19.5C21.9853 10 24 12.0147 24 14.5V25H12.5C11.6716 25 11 24.3284 11 23.5V11.5Z"
        fill="var(--on-primary)"
        opacity="0.96"
      />
      <path
        d="M24 12.5L26 10L26 24.5C26 25.3284 25.3284 26 24.5 26H13"
        stroke="var(--on-primary)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="22.5" cy="12.5" r="2.6" fill="var(--accent)" />
    </svg>
  );
}
