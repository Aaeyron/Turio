"use client";

import React from "react";
import { cn } from "@/lib/core/utils";

export type TurioMood = "happy" | "thinking" | "cheering" | "waving";

interface TurioMascotProps {
  mood?: TurioMood;
  size?: number;
  className?: string;
  animate?: boolean;
}

/**
 * Hand-painted brush-sketch logo mark abstractly evoking Turio's face
 * (open ear-tuft brow sweep, loose spectacles gesture, leaf flicks, warm ochre beak dab)
 * without copying the literal mascot character.
 */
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
      {/* Subtle organic watercolor wash behind the brow */}
      <path
        d="M15 33 C13 22, 23 15, 34 16 C45 17, 53 24, 50 35 C47 45, 39 50, 29 49 C20 48, 16 42, 15 33 Z"
        fill="#E7F0EA"
        opacity="0.82"
      />

      {/* Loose sage painted leaf flicks rising above the brow */}
      <path
        d="M31 20 C27 14, 21 12, 17 12 C20 17, 25 20, 31 20 Z"
        fill="#5F8D77"
        opacity="0.92"
      />
      <path
        d="M32 19 C35 12, 41 9, 47 10 C43 16, 38 19, 32 19 Z"
        fill="#1E4D3B"
        opacity="0.88"
      />

      {/* Continuous calligraphic brush sweep forming owl ear tufts & brow */}
      <path
        d="M12 20 C16 24, 21 26, 26 25 C29 24.5, 31 27, 32 29.5 C33.5 27, 36 24.5, 40 24.5 C45 24.5, 49 21.5, 53 18"
        stroke="#1E4D3B"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Tapered open brush arcs suggesting cheeks (negative-space face contour) */}
      <path
        d="M13 24 C10 34, 13 44, 21 50"
        stroke="#1E4D3B"
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M51 23 C54 33, 51 43, 43 49"
        stroke="#1E4D3B"
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.82"
      />
      {/* Gentle incomplete bottom brush flick */}
      <path
        d="M24 52 C29 54.5, 35 54.5, 40 52"
        stroke="#5F8D77"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Freehand open-stroke spectacles gesture */}
      <path
        d="M28 33.5 C27 29.2, 22.8 27.6, 19.3 29.5 C16.2 31.2, 16.2 36.2, 19.4 38.4 C22.5 40.4, 27 38.8, 28 35"
        stroke="#1E4D3B"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M36 33.5 C37 29.2, 41.2 27.6, 44.7 29.5 C47.8 31.2, 47.8 36.2, 44.6 38.4 C41.5 40.4, 37 38.8, 36 35"
        stroke="#1E4D3B"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M28.5 33.2 Q32 31.2 35.5 33.2"
        stroke="#1E4D3B"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Abstract painted eye dabs (minimal, expressive, not literal) */}
      <ellipse
        cx="22.8"
        cy="34"
        rx="2.3"
        ry="2.8"
        transform="rotate(-8 22.8 34)"
        fill="#1E4D3B"
      />
      <ellipse
        cx="41.2"
        cy="34"
        rx="2.3"
        ry="2.8"
        transform="rotate(8 41.2 34)"
        fill="#1E4D3B"
      />

      {/* Warm ochre painted teardrop dab for the beak */}
      <path
        d="M32 36.5 C34.8 39, 35.2 42.5, 32 45.2 C28.8 42.5, 29.2 39, 32 36.5 Z"
        fill="#C99A5B"
      />
    </svg>
  );
}
