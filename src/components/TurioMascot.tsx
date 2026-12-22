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

export function TurioMascot({
  mood = "happy",
  size = 56,
  className,
  animate = false,
}: TurioMascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(animate && "animate-turio-bob", "shrink-0", className)}
      aria-label="Turio friendly mascot"
    >
      {/* Background badge */}
      <circle
        cx="64"
        cy="68"
        r="52"
        fill={
          mood === "offline"
            ? "#FFF6DF"
            : mood === "cheering"
              ? "#FFECE8"
              : mood === "thinking"
                ? "#EFEFFD"
                : "#E7F4F0"
        }
      />

      {/* Little feet */}
      <ellipse cx="48" cy="108" rx="9" ry="5" fill="#F4B942" />
      <ellipse cx="80" cy="108" rx="9" ry="5" fill="#F4B942" />

      {/* Cute plump body */}
      <circle cx="64" cy="70" r="39" fill={mood === "offline" ? "#4F8A7B" : "#2F7D6D"} />
      {/* Cream belly / face */}
      <ellipse cx="64" cy="77" rx="29" ry="26" fill="#FFFBF5" />

      {/* Sprout leaves on top */}
      <path d="M64 33C64 20 77 12 88 15C85 27 77 33 64 33Z" fill="#7AC79A" />
      <path d="M64 33C64 22 52 16 42 20C46 29 54 33 64 33Z" fill="#52AE7F" />
      <path d="M64 34V27" stroke="#236154" strokeWidth="2.5" strokeLinecap="round" />

      {/* Wings / little hands */}
      {mood === "cheering" ? (
        <>
          <path d="M27 65C18 53 20 42 29 44C35 46 34 59 31 67" fill="#236154" />
          <path d="M101 65C110 53 108 42 99 44C93 46 94 59 97 67" fill="#236154" />
        </>
      ) : mood === "waving" ? (
        <>
          <ellipse cx="26" cy="74" rx="7" ry="12" transform="rotate(-14 26 74)" fill="#236154" />
          <path d="M99 66C110 57 114 48 106 44C99 41 95 54 96 64" fill="#236154" />
        </>
      ) : (
        <>
          <ellipse cx="26" cy="75" rx="7" ry="12" transform="rotate(-10 26 75)" fill="#236154" />
          <ellipse cx="102" cy="75" rx="7" ry="12" transform="rotate(10 102 75)" fill="#236154" />
        </>
      )}

      {/* Glasses */}
      <circle cx="50.5" cy="68" r="11" fill="#FFFFFF" stroke="#F4B942" strokeWidth="3.8" />
      <circle cx="77.5" cy="68" r="11" fill="#FFFFFF" stroke="#F4B942" strokeWidth="3.8" />
      <path d="M61.5 68H66.5" stroke="#F4B942" strokeWidth="3.8" strokeLinecap="round" />

      {/* Eyes based on mood */}
      {mood === "offline" ? (
        <>
          <path d="M46 69C48 65 53 65 55 69" stroke="#2A2522" strokeWidth="3" strokeLinecap="round" />
          <path d="M73 69C75 65 80 65 82 69" stroke="#2A2522" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : mood === "cheering" ? (
        <>
          <path d="M46 70C48 64 53 64 55 70" stroke="#2A2522" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M73 70C75 64 80 64 82 70" stroke="#2A2522" strokeWidth="3.2" strokeLinecap="round" />
        </>
      ) : mood === "thinking" ? (
        <>
          <circle cx="52.5" cy="65.5" r="4" fill="#2A2522" />
          <circle cx="79.5" cy="65.5" r="4" fill="#2A2522" />
          <circle cx="53.8" cy="64" r="1.4" fill="#FFFFFF" />
          <circle cx="80.8" cy="64" r="1.4" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <circle cx="50.5" cy="68" r="4.1" fill="#2A2522" />
          <circle cx="77.5" cy="68" r="4.1" fill="#2A2522" />
          <circle cx="52.1" cy="66.3" r="1.5" fill="#FFFFFF" />
          <circle cx="79.1" cy="66.3" r="1.5" fill="#FFFFFF" />
        </>
      )}

      {/* Rosy cheeks */}
      <ellipse cx="39" cy="79" rx="5.5" ry="3.2" fill="#F9B5A8" opacity="0.88" />
      <ellipse cx="89" cy="79" rx="5.5" ry="3.2" fill="#F9B5A8" opacity="0.88" />

      {/* Mouth */}
      {mood === "thinking" ? (
        <circle cx="66" cy="83" r="3" fill="#2A2522" />
      ) : mood === "cheering" ? (
        <path d="M57 81C59 88 69 88 71 81Z" fill="#F07F6B" stroke="#2A2522" strokeWidth="2.5" strokeLinejoin="round" />
      ) : (
        <path d="M57.5 81.5C60.5 85.8 67.5 85.8 70.5 81.5" stroke="#2A2522" strokeWidth="3.2" strokeLinecap="round" />
      )}

      {/* Sparkles / accents */}
      {mood === "cheering" && (
        <>
          <path d="M104 22L106.2 27.8L112 30L106.2 32.2L104 38L101.8 32.2L96 30L101.8 27.8L104 22Z" fill="#F4B942" />
          <path d="M22 25L23.5 29L27.5 30.5L23.5 32L22 36L20.5 32L16.5 30.5L20.5 29L22 25Z" fill="#F07F6B" />
        </>
      )}
      {mood === "thinking" && (
        <>
          <circle cx="101" cy="34" r="4" fill="#B6AFF5" />
          <circle cx="109" cy="24" r="6" fill="#7C6EE6" />
        </>
      )}
      {mood === "offline" && (
        <text x="96" y="34" fontSize="14" fontWeight="800" fill="#D15B47" fontFamily="Nunito, sans-serif">
          zZ
        </text>
      )}
      {(mood === "happy" || mood === "waving") && (
        <path d="M103 23L104.8 27.6L109.4 29.4L104.8 31.2L103 35.8L101.2 31.2L96.6 29.4L101.2 27.6L103 23Z" fill="#F4B942" />
      )}
    </svg>
  );
}
