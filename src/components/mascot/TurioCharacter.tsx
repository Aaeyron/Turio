"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/core/utils";
import type { CartoonMood } from "@/lib/core/types";

/**
 * Pure transparent animated SVG of Turio the sprout-owl mascot.
 * No border, card, circle, or background frame — blends naturally on any surface.
 * Includes smooth blinking eyes, gentle breathing float, swaying sprout, waving wing,
 * optional talking beak animation, and mood expressions.
 */
export function TurioCharacter({
  size = 104,
  mood = "wave",
  talking = false,
  className,
}: {
  size?: number;
  mood?: CartoonMood;
  talking?: boolean;
  className?: string;
}) {
  const isCelebrate = mood === "celebrate";
  const isThink = mood === "think" || mood === "curious";
  const tilt = mood === "curious" ? -5 : mood === "think" ? 3 : 0;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 select-none overflow-visible", className)}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="turio-eye-left">
          <circle cx="63" cy="70" r="14.5" />
        </clipPath>
        <clipPath id="turio-eye-right">
          <circle cx="97" cy="70" r="14.5" />
        </clipPath>
      </defs>

      <g className="turio-breathe" transform={tilt ? `rotate(${tilt} 80 95)` : undefined}>
        {/* Two-leaf sage sprout (gentle sway) */}
        <g className="turio-sprout-sway">
          <path
            d="M80 41 C80 35, 81.5 31, 83.5 27"
            stroke="#1E4D3B"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Left sage leaf */}
          <path
            d="M80 31 C71 27, 64 21, 61 13 C70 13, 77 18, 80 28 Z"
            fill="#5F8D77"
            stroke="#1E4D3B"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M78.5 28 C73 23, 68 19, 64.5 15.5"
            stroke="#8DB4A1"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Right forest leaf */}
          <path
            d="M82 28 C84 18, 92 12, 102 11 C102 20, 95 27, 83 30 Z"
            fill="#2B614C"
            stroke="#1E4D3B"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M84 28 C89 22, 94 17, 98.5 14"
            stroke="#5F8D77"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>

        {/* Cute tail feather behind right wing */}
        <path
          d="M111 119 C120 121, 127 125, 124 132 C119 135, 112 133, 108 130 Z"
          fill="#183F30"
          stroke="#153528"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Cute warm ochre feet */}
        <g stroke="#9D743B" strokeWidth="1.6" strokeLinejoin="round">
          <path
            d="M64 135 C59 136, 56 140, 58 143 C60 144, 63 142, 65 142 C67 144, 71 144, 72 141 C73 139, 71 136, 68 135 Z"
            fill="#C99A5B"
          />
          <path
            d="M96 135 C92 136, 89 139, 90 141 C91 144, 95 144, 97 142 C99 142, 102 144, 104 143 C106 140, 103 136, 98 135 Z"
            fill="#C99A5B"
          />
        </g>

        {/* Animated waving left wing */}
        <g className="turio-wing-wave">
          <path
            d="M49 93 C36 93, 25 84, 19 72 C18 69, 21 67, 24 69 C28 72, 31 75, 34 77 C29 73, 27 69, 28 66 C30 64, 34 66, 38 71 C36 66, 36 62, 39 62 C43 62, 49 71, 53 84 Z"
            fill="#1E4D3B"
            stroke="#163A2C"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Soft sage feather tips */}
          <path
            d="M27 77 C30 83, 35 89, 43 92 C41 87, 38 82, 34 78 C31 77, 29 76, 27 77 Z"
            fill="#5F8D77"
            opacity="0.72"
          />
        </g>

        {/* Rounded owl body */}
        <path
          d="M46 84 C46 58, 56 42, 80 42 C104 42, 114 58, 114 84 C114 118, 103 138, 80 138 C57 138, 46 118, 46 84 Z"
          fill="#1E4D3B"
          stroke="#163A2C"
          strokeWidth="2"
        />

        {/* Owl ear tufts */}
        <path
          d="M52 54 C46 47, 43 41, 45 38 C50 38, 58 42, 65 48 Z"
          fill="#1E4D3B"
          stroke="#163A2C"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M108 54 C114 47, 117 41, 115 38 C110 38, 102 42, 95 48 Z"
          fill="#1E4D3B"
          stroke="#163A2C"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Soft sage brow contour */}
        <path
          d="M50 49 C58 44, 70 43, 80 47 C90 43, 102 44, 110 49 C104 47, 92 48, 80 54 C68 48, 56 47, 50 49 Z"
          fill="#4B7561"
          opacity="0.65"
        />

        {/* Warm cream belly */}
        <ellipse
          cx="80"
          cy="114"
          rx="24"
          ry="21"
          fill="#FFFDF8"
          stroke="#E8E1D3"
          strokeWidth="1.2"
        />
        {/* Soft subtle feather scallops on belly */}
        <path
          d="M72 110 Q75 113 78 110 M82 110 Q85 113 88 110 M77 118 Q80 121 83 118"
          stroke="#DCE6DF"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Heart-shaped cream face mask */}
        <path
          d="M50 69 C50 54, 64 47, 80 57 C96 47, 110 54, 110 69 C110 85, 96 92, 80 92 C64 92, 50 85, 50 69 Z"
          fill="#FFFDF8"
          stroke="#E8E1D3"
          strokeWidth="1.2"
        />

        {/* Gentle warm blush */}
        <ellipse cx="56.5" cy="79.5" rx="4.2" ry="2.2" fill="#E3AA93" opacity="0.32" />
        <ellipse cx="103.5" cy="79.5" rx="4.2" ry="2.2" fill="#E3AA93" opacity="0.32" />

        {/* Blinking Left Eye */}
        <g clipPath="url(#turio-eye-left)">
          {isCelebrate ? (
            <path d="M56 72 Q63 63 70 72" stroke="#1E4D3B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          ) : (
            <>
              <circle cx={isThink ? 63 : 65} cy={isThink ? 68 : 70} r="6.4" fill="#1E4D3B" />
              <circle cx={isThink ? 61 : 63} cy={isThink ? 65.5 : 67.5} r="2.2" fill="#FFFFFF" />
              <circle cx={isThink ? 65.5 : 67.5} cy={isThink ? 70.4 : 72.4} r="1" fill="#FFFFFF" opacity="0.7" />
              <rect
                x="48"
                y="55"
                width="30"
                height="30"
                fill="#FFFDF8"
                className="turio-eyelid"
              />
            </>
          )}
        </g>

        {/* Blinking Right Eye */}
        <g clipPath="url(#turio-eye-right)">
          {isCelebrate ? (
            <path d="M90 72 Q97 63 104 72" stroke="#1E4D3B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          ) : (
            <>
              <circle cx={isThink ? 95 : 95} cy={isThink ? 68 : 70} r="6.4" fill="#1E4D3B" />
              <circle cx={isThink ? 93 : 93} cy={isThink ? 65.5 : 67.5} r="2.2" fill="#FFFFFF" />
              <circle cx={isThink ? 97.5 : 97.5} cy={isThink ? 70.4 : 72.4} r="1" fill="#FFFFFF" opacity="0.7" />
              <rect
                x="82"
                y="55"
                width="30"
                height="30"
                fill="#FFFDF8"
                className="turio-eyelid"
              />
            </>
          )}
        </g>

        {/* Thin round scholar glasses */}
        <g stroke="#3F3628" strokeWidth="2.3" strokeLinecap="round">
          <circle cx="63" cy="70" r="15" fill="none" />
          <circle cx="97" cy="70" r="15" fill="none" />
          <path d="M78 69.5 Q80 67.5 82 69.5" fill="none" />
          <path d="M48 68 L44.5 66.5" />
          <path d="M112 68 L115.5 66.5" />
        </g>

        {/* Warm ochre diamond beak with smooth talking animation */}
        <g>
          {/* Inner mouth cavity visible gently while talking */}
          {talking && (
            <ellipse
              cx="80"
              cy="78.4"
              rx="3.4"
              ry="2.6"
              fill="#7A3E32"
              className="turio-mouth-open"
            />
          )}
          {/* Lower beak (moves smoothly when talking) */}
          <path
            d="M75.2 76.5 L84.8 76.5 L80 83 Z"
            fill="#B78548"
            stroke="#9D743B"
            strokeWidth="1.4"
            strokeLinejoin="round"
            className={talking ? "turio-beak-talk" : undefined}
          />
          {/* Upper beak */}
          <path
            d="M80 71 L85.5 76.5 L80 78.2 L74.5 76.5 Z"
            fill="#C99A5B"
            stroke="#9D743B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M78.5 75.5 L80 73.5" stroke="#E8C99B" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        {/* Wooden pencil tucked neatly under right wing */}
        <g transform="rotate(-38 106 105)">
          <rect
            x="87"
            y="101.5"
            width="28"
            height="7"
            rx="1.5"
            fill="#C99A5B"
            stroke="#9D743B"
            strokeWidth="1.3"
          />
          <path
            d="M87 101.5 L78 105 L87 108.5 Z"
            fill="#F4E6CE"
            stroke="#9D743B"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M81 103.8 L78 105 L81 106.2 Z" fill="#3B3126" />
        </g>

        {/* Right wing resting gently over the pencil */}
        <path
          d="M110 89 C121 91, 132 103, 130 120 C128 125, 123 125, 120 120 C119 124, 114 124, 112 119 C110 122, 105 120, 104 114 C102 104, 104 95, 110 89 Z"
          fill="#1E4D3B"
          stroke="#163A2C"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M107 106 C111 103, 116 103, 120 107 C123 105, 127 107, 128 112 C125 117, 116 119, 109 115 Z"
          fill="#5F8D77"
          opacity="0.72"
        />
      </g>
    </svg>
  );
}

const ROUTE_CHAT: { prefix: string; message: string }[] = [
  { prefix: "/studio", message: "Share your topic — I'll build your Guide, PPT & Demo Video!" },
  { prefix: "/plans/new", message: "Step 1: Pick a DepEd or CHED template to begin!" },
  { prefix: "/plans", message: "Step 1: Let's shape your lesson planning guide!" },
  { prefix: "/slides", message: "Step 2: Build crisp PPT slides for your class!" },
  { prefix: "/videos", message: "Step 3: Watch & refine your full lesson demo video!" },
  { prefix: "/library", message: "All your lesson guides and PPT decks in one spot." },
  { prefix: "/settings", message: "Manage your profile & AI key here." },
];

export function getTurioChatMessage(pathname: string): string {
  if (pathname === "/") {
    return "Hi! Ready to prepare your next lesson?";
  }
  const match = ROUTE_CHAT.find((item) => pathname.startsWith(item.prefix));
  return match?.message ?? "I'm right here whenever you need help!";
}

const RANDOM_MOODS: CartoonMood[] = ["wave", "explain", "curious", "celebrate"];

/**
 * Alternates Turio's side cleanly across the main workspace screens
 * so the experience feels lively and expressive as you move between screens.
 */
export function getTurioSideForPath(pathname: string): "left" | "right" {
  if (pathname === "/") return "left";
  if (pathname.startsWith("/studio")) return "right";
  if (pathname.startsWith("/plans")) return "left";
  if (pathname.startsWith("/slides")) return "right";
  if (pathname.startsWith("/videos")) return "left";
  if (pathname.startsWith("/library")) return "right";
  return "left";
}

/**
 * Unified Hero Speech Header:
 * Places the actual page title + subtitle INSIDE Turio's speech bubble so there is
 * zero duplicate text. Alternates Turio between left and right sides across screens,
 * with random mood/idle animation, blinking eyes, waving wing, and a talking beak
 * synced to the speech bubble's smooth entrance.
 */
export function TurioSpeechHeader({
  title,
  subtitle,
  badge,
  side,
  size = 104,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  side?: "left" | "right";
  size?: number;
  className?: string;
}) {
  const pathname = usePathname();
  const resolvedSide = side ?? getTurioSideForPath(pathname);

  const [hopKey, setHopKey] = useState(0);
  const [mood, setMood] = useState<CartoonMood>("wave");
  const [talking, setTalking] = useState(true);
  const [extraTilt, setExtraTilt] = useState(false);

  // Pick a random welcoming animation + play talking beak smoothly on route entry
  useEffect(() => {
    const picked = RANDOM_MOODS[Math.floor(Math.random() * RANDOM_MOODS.length)];
    setMood(picked);
    setExtraTilt(Math.random() > 0.45);
    setTalking(true);
    const stopTalk = window.setTimeout(() => setTalking(false), 2600);
    return () => window.clearTimeout(stopTalk);
  }, [pathname]);

  const handleTapTurio = () => {
    setHopKey((k) => k + 1);
    const nextMood = RANDOM_MOODS[Math.floor(Math.random() * RANDOM_MOODS.length)];
    setMood(nextMood);
    setTalking(true);
    window.setTimeout(() => setTalking(false), 1800);
  };

  const isLeft = resolvedSide === "left";

  return (
    <div
      key={pathname}
      className={cn(
        "flex flex-col items-start gap-3 sm:items-center sm:gap-5",
        isLeft ? "sm:flex-row" : "sm:flex-row-reverse",
        className
      )}
    >
      {/* Frameless Animated Turio */}
      <button
        type="button"
        onClick={handleTapTurio}
        aria-label="Tap Turio to wave, hop, and talk"
        title="Tap Turio!"
        className="turio-hop-in shrink-0 bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-xl self-start sm:self-center"
      >
        <div
          key={hopKey}
          className={cn(
            hopKey > 0 ? "turio-happy-hop" : "",
            extraTilt ? "turio-gentle-tilt" : ""
          )}
        >
          <TurioCharacter
            size={size}
            mood={mood}
            talking={talking}
            className="w-[74px] h-[74px] sm:w-[104px] sm:h-[104px]"
          />
        </div>
      </button>

      {/* Unified Speech Bubble containing the actual Page Title + Subtitle */}
      <div
        className={cn(
          isLeft ? "turio-chat-reveal-left" : "turio-chat-reveal-right",
          "relative flex-1 min-w-0 w-full rounded-2xl border border-border/90 bg-surface-card px-5 py-4 sm:px-6 sm:py-5 shadow-[0_2px_12px_rgba(29,42,36,0.045)]",
          isLeft ? "sm:rounded-tl-md" : "sm:rounded-tr-md"
        )}
      >
        {/* Speech Bubble Pointer Tail (Desktop: left or right; Mobile: top-left) */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute h-3 w-3 rotate-45 bg-surface-card border-border/90",
            // Mobile: points up toward Turio standing above
            "-top-[7px] left-7 border-l border-t",
            // Desktop: points sideways toward Turio on left or right
            isLeft
              ? "sm:top-8 sm:-left-[7px] sm:border-l sm:border-b sm:border-t-0 sm:border-r-0"
              : "sm:top-8 sm:left-auto sm:-right-[7px] sm:border-r sm:border-t sm:border-l-0 sm:border-b-0"
          )}
        />

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[22px] sm:text-[26px] font-bold tracking-[-0.025em] text-ink leading-tight">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && (
            <p className="text-sm text-ink-muted leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Legacy helper kept for compatibility if referenced elsewhere.
 */
export function TurioHeaderCompanion({
  message,
  size = 90,
  className,
}: {
  message?: string;
  size?: number;
  className?: string;
}) {
  const pathname = usePathname();
  const [hopKey, setHopKey] = useState(0);
  const text = message ?? getTurioChatMessage(pathname);

  return (
    <div
      key={pathname}
      className={cn(
        "no-print flex flex-row-reverse sm:flex-row justify-end sm:justify-start items-center gap-2.5 sm:gap-2 w-full sm:w-auto shrink-0",
        className
      )}
    >
      <div
        role="status"
        aria-live="polite"
        className="turio-bubble-pop relative max-w-[260px] sm:max-w-[190px] rounded-2xl rounded-bl-sm sm:rounded-bl-2xl sm:rounded-br-sm border border-border/75 bg-surface-card px-3 py-2 text-xs font-medium text-ink leading-snug shadow-[0_1px_2px_rgba(29,42,36,0.04)]"
      >
        <span>{text}</span>
        <span
          aria-hidden="true"
          className="absolute -left-[5px] bottom-2.5 h-2.5 w-2.5 rotate-45 border-l border-b border-border/75 bg-surface-card sm:left-auto sm:-right-[5px] sm:border-l-0 sm:border-b-0 sm:border-r sm:border-t"
        />
      </div>

      <button
        type="button"
        onClick={() => setHopKey((k) => k + 1)}
        aria-label="Tap Turio to wave and hop"
        title="Hi, I'm Turio!"
        className="turio-hop-in shrink-0 bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-xl"
      >
        <div key={hopKey} className={hopKey > 0 ? "turio-happy-hop" : ""}>
          <TurioCharacter size={size} className="w-[56px] h-[56px] sm:w-[90px] sm:h-[90px]" />
        </div>
      </button>
    </div>
  );
}
