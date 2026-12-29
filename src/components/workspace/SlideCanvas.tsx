"use client";

import React from "react";
import { getSlideTheme } from "@/lib/core/templates";
import type { SlideItem, SlideThemeId } from "@/lib/core/types";
import { cn } from "@/lib/core/utils";
import {
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Users,
  BookOpen,
  Lightbulb,
  Star,
} from "lucide-react";

interface SlideCanvasProps {
  slide: SlideItem;
  themeId: SlideThemeId;
  index: number;
  total: number;
  subject: string;
  gradeLevel: string;
  deckTitle: string;
  compact?: boolean;
  className?: string;
}

const QUIZ_LETTERS = ["A", "B", "C", "D", "E"];

/**
 * Canva-inspired Philippine classroom slide renderer.
 * Enforces a joyful, high-contrast, child-friendly and teen-friendly visual standard
 * with organic decorative accents, structured cards, and clear typography.
 */
export function SlideCanvas({
  slide,
  themeId,
  index,
  total,
  subject,
  gradeLevel,
  deckTitle,
  compact = false,
  className,
}: SlideCanvasProps) {
  const theme = getSlideTheme(themeId);

  return (
    <div
      className={cn(
        "relative aspect-[16/9] w-full overflow-hidden border transition-colors select-none",
        compact ? "rounded-xl" : "rounded-2xl shadow-[0_6px_28px_rgba(29,42,36,0.08)]",
        className
      )}
      style={{
        backgroundColor: theme.bg,
        borderColor: `${theme.primary}28`,
        color: theme.text,
      }}
    >
      {/* Top Canva-style dual-tone accent bar */}
      <div
        className={cn("absolute inset-x-0 top-0 flex", compact ? "h-1" : "h-2")}
      >
        <div className="w-3/4 h-full" style={{ backgroundColor: theme.primary }} />
        <div className="w-1/4 h-full" style={{ backgroundColor: theme.accent }} />
      </div>

      {/* Decorative organic Canva corner shapes */}
      <div
        className={cn(
          "pointer-events-none absolute rounded-full opacity-20",
          compact ? "-right-4 -top-4 h-12 w-12" : "-right-10 -top-10 h-36 w-36"
        )}
        style={{ backgroundColor: theme.accent }}
      />
      <div
        className={cn(
          "pointer-events-none absolute rounded-full opacity-15",
          compact ? "-left-4 -bottom-5 h-12 w-12" : "-left-12 -bottom-14 h-40 w-40"
        )}
        style={{ backgroundColor: theme.primary }}
      />

      {/* Subtle Canva dot grid accent in top-left */}
      {!compact && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-5 w-14 h-14 opacity-20"
          viewBox="0 0 60 60"
          fill="none"
        >
          {[6, 20, 34, 48].map((x) =>
            [6, 20, 34].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill={theme.primary} />
            ))
          )}
        </svg>
      )}

      {/* Main Slide Frame */}
      <div
        className={cn(
          "relative z-10 flex h-full flex-col",
          compact ? "p-2.5 pt-3" : "p-5 sm:p-8 pt-6 sm:pt-9"
        )}
      >
        {slide.layout === "title" ? (
          /* ── CANVA HERO TITLE SLIDE ── */
          <div
            className={cn(
              "my-auto flex flex-col items-center justify-center border-2 text-center relative overflow-hidden",
              compact ? "rounded-lg p-2 gap-1" : "rounded-3xl p-6 sm:p-10 gap-3"
            )}
            style={{
              backgroundColor: theme.surface,
              borderColor: `${theme.primary}28`,
            }}
          >
            <div
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-wider",
                compact ? "px-2 py-0.5 text-[6px]" : "px-3.5 py-1 text-[10px] sm:text-xs"
              )}
              style={{
                backgroundColor: theme.primary,
                color: theme.bg,
              }}
            >
              {!compact && <Sparkles className="w-3 h-3" />}
              <span>
                {subject} · {gradeLevel}
              </span>
            </div>

            <h2
              className={cn(
                "font-bold tracking-[-0.025em] leading-[1.15] max-w-2xl",
                compact ? "text-[10px] line-clamp-2" : "text-2xl sm:text-3xl lg:text-[40px]"
              )}
              style={{ color: theme.text }}
            >
              {slide.title}
            </h2>

            {slide.subtitle && (
              <p
                className={cn(
                  "font-medium max-w-xl",
                  compact ? "text-[6.5px] line-clamp-1" : "text-xs sm:text-base"
                )}
                style={{ color: theme.muted }}
              >
                {slide.subtitle}
              </p>
            )}

            {!compact && (
              <div
                className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: `${theme.accent}30`,
                  color: theme.text,
                }}
              >
                <Star className="w-3 h-3" style={{ color: theme.primary }} />
                <span>Canva-Standard Classroom Deck · Ready to Present</span>
              </div>
            )}
          </div>
        ) : (
          /* ── CONTENT SLIDES ── */
          <>
            {/* Slide Tag + Header */}
            <div className={cn("flex items-center justify-between gap-2", compact ? "mb-1" : "mb-2")}>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full font-bold uppercase tracking-wider",
                  compact ? "px-1.5 py-0.5 text-[5.5px]" : "px-3 py-1 text-[10px]"
                )}
                style={{
                  backgroundColor: theme.surface,
                  color: theme.primary,
                  border: `1px solid ${theme.primary}25`,
                }}
              >
                {slide.layout === "objectives" && <CheckCircle2 className={compact ? "w-2 h-2" : "w-3 h-3"} />}
                {slide.layout === "quiz" && <HelpCircle className={compact ? "w-2 h-2" : "w-3 h-3"} />}
                {slide.layout === "activity" && <Users className={compact ? "w-2 h-2" : "w-3 h-3"} />}
                {slide.layout === "summary" && <Lightbulb className={compact ? "w-2 h-2" : "w-3 h-3"} />}
                {(slide.layout === "bullets" || slide.layout === "two_column") && (
                  <BookOpen className={compact ? "w-2 h-2" : "w-3 h-3"} />
                )}
                <span>
                  {slide.layout === "objectives"
                    ? "Learning Goals"
                    : slide.layout === "activity"
                    ? "Class Activity"
                    : slide.layout === "quiz"
                    ? "Quick Check"
                    : slide.layout === "summary"
                    ? "Key Takeaway"
                    : slide.layout === "two_column"
                    ? "Compare & Connect"
                    : "Lesson Focus"}
                </span>
              </span>
              {!compact && (
                <span
                  className="text-[11px] font-semibold"
                  style={{ color: theme.muted }}
                >
                  {subject} · {gradeLevel}
                </span>
              )}
            </div>

            <h3
              className={cn(
                "font-bold tracking-[-0.02em] leading-snug",
                compact ? "text-[9px] line-clamp-1 mb-0.5" : "text-lg sm:text-2xl lg:text-[28px] mb-1"
              )}
              style={{ color: theme.primary }}
            >
              {slide.title}
            </h3>

            {slide.subtitle && (
              <p
                className={cn(
                  "font-medium",
                  compact ? "text-[6px] line-clamp-1 mb-1" : "text-xs sm:text-sm mb-3"
                )}
                style={{ color: theme.muted }}
              >
                {slide.subtitle}
              </p>
            )}

            {/* Layout-Specific Canva Body */}
            {slide.layout === "two_column" ? (
              <div className={cn("grid grid-cols-2 flex-1 min-h-0", compact ? "gap-1.5" : "gap-3 sm:gap-4")}>
                <div
                  className={cn("rounded-xl border overflow-hidden", compact ? "p-1.5" : "p-3.5 sm:p-4")}
                  style={{ backgroundColor: theme.surface, borderColor: `${theme.primary}25` }}
                >
                  <ul className={cn("space-y-1", compact ? "text-[5.5px]" : "text-xs sm:text-sm lg:text-[15px] sm:space-y-2")}>
                    {slide.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2 font-medium leading-snug">
                        <span
                          className={cn("mt-1.5 rounded-full shrink-0", compact ? "w-1 h-1" : "w-2 h-2")}
                          style={{ backgroundColor: theme.primary }}
                        />
                        <span className={compact ? "line-clamp-1" : ""}>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  className={cn("rounded-xl border-2 overflow-hidden", compact ? "p-1.5" : "p-3.5 sm:p-4")}
                  style={{ backgroundColor: theme.bg, borderColor: `${theme.accent}95` }}
                >
                  <ul className={cn("space-y-1", compact ? "text-[5.5px]" : "text-xs sm:text-sm lg:text-[15px] sm:space-y-2")}>
                    {(slide.rightColumn ?? []).map((b, i) => (
                      <li key={i} className="flex items-start gap-2 font-medium leading-snug">
                        <span
                          className={cn("mt-1.5 rounded-full shrink-0", compact ? "w-1 h-1" : "w-2 h-2")}
                          style={{ backgroundColor: theme.accent }}
                        />
                        <span className={compact ? "line-clamp-1" : ""}>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : slide.layout === "quiz" ? (
              /* Interactive Canva Quiz Grid */
              <div className={cn("grid grid-cols-1 sm:grid-cols-2 flex-1 min-h-0 content-start", compact ? "gap-1" : "gap-2.5 sm:gap-3")}>
                {slide.bullets.map((b, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex items-start gap-2 rounded-xl border",
                      compact ? "p-1 text-[5.5px]" : "p-3 text-xs sm:text-sm"
                    )}
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: `${theme.primary}25`,
                    }}
                  >
                    <span
                      className={cn(
                        "flex items-center justify-center rounded-lg font-bold shrink-0",
                        compact ? "w-2.5 h-2.5 text-[4.5px]" : "w-6 h-6 text-xs"
                      )}
                      style={{ backgroundColor: theme.primary, color: theme.bg }}
                    >
                      {QUIZ_LETTERS[i] ?? i + 1}
                    </span>
                    <span className={cn("font-medium leading-snug", compact ? "line-clamp-1" : "")}>
                      {b}
                    </span>
                  </div>
                ))}
              </div>
            ) : slide.layout === "objectives" || slide.layout === "activity" ? (
              /* Numbered Step Cards (Canva Classroom Style) */
              <div className={cn("flex-1 min-h-0 flex flex-col justify-center", compact ? "gap-1" : "gap-2 sm:gap-2.5")}>
                {slide.bullets.slice(0, 4).map((b, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border",
                      compact ? "px-1.5 py-1 text-[5.5px]" : "px-3.5 py-2.5 text-xs sm:text-sm lg:text-[15px]"
                    )}
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: `${theme.primary}22`,
                    }}
                  >
                    <span
                      className={cn(
                        "flex items-center justify-center rounded-full font-bold shrink-0",
                        compact ? "w-2.5 h-2.5 text-[4.5px]" : "w-6 h-6 text-xs"
                      )}
                      style={{
                        backgroundColor: i % 2 === 0 ? theme.primary : theme.accent,
                        color: i % 2 === 0 ? theme.bg : theme.text,
                      }}
                    >
                      {i + 1}
                    </span>
                    <span className={cn("font-medium leading-snug", compact ? "line-clamp-1" : "")}>
                      {b}
                    </span>
                  </div>
                ))}
              </div>
            ) : slide.layout === "summary" ? (
              /* Spotlight Takeaway Card */
              <div
                className={cn(
                  "flex-1 min-h-0 rounded-2xl border-l-4 flex flex-col justify-center",
                  compact ? "p-1.5" : "p-4 sm:p-6"
                )}
                style={{
                  backgroundColor: theme.surface,
                  borderLeftColor: theme.primary,
                }}
              >
                <ul className={cn("space-y-1.5", compact ? "text-[5.5px]" : "text-xs sm:text-sm lg:text-base sm:space-y-3")}>
                  {slide.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 font-semibold leading-snug">
                      <Star
                        className={cn("shrink-0 mt-0.5", compact ? "w-2 h-2" : "w-4 h-4")}
                        style={{ color: theme.primary }}
                      />
                      <span className={compact ? "line-clamp-1" : ""}>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              /* Crisp Canva Bullets Card */
              <div
                className={cn("flex-1 min-h-0 rounded-2xl border overflow-hidden", compact ? "p-1.5" : "p-4 sm:p-5")}
                style={{
                  backgroundColor: theme.surface,
                  borderColor: `${theme.primary}20`,
                }}
              >
                <ul className={cn("space-y-1.5", compact ? "text-[6px]" : "text-xs sm:text-sm lg:text-[15px] sm:space-y-2.5")}>
                  {slide.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 font-medium leading-snug">
                      <span
                        className={cn(
                          "mt-1 flex items-center justify-center rounded-md shrink-0 font-bold",
                          compact ? "w-2 h-2 text-[4px]" : "w-5 h-5 text-[10px]"
                        )}
                        style={{
                          backgroundColor: theme.primary,
                          color: theme.bg,
                        }}
                      >
                        {i + 1}
                      </span>
                      <span className={compact ? "line-clamp-1" : ""}>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {/* Clean Canva Slide Footer */}
        <div
          className={cn(
            "flex items-center justify-between font-semibold opacity-80",
            compact ? "mt-1 text-[5px]" : "mt-2.5 text-[10px]"
          )}
          style={{ color: theme.muted }}
        >
          <span className="truncate max-w-[72%]">
            YourFriendlyTurio · {deckTitle}
          </span>
          <span className="tabular-nums">
            {index + 1} / {total}
          </span>
        </div>
      </div>
    </div>
  );
}
