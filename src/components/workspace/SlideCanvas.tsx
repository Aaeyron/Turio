"use client";

import React from "react";
import { getSlideTheme } from "@/lib/core/templates";
import type { SlideItem, SlideThemeId } from "@/lib/core/types";
import { cn } from "@/lib/core/utils";
import { Sparkles, CheckCircle2, HelpCircle, Users } from "lucide-react";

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
        "relative aspect-[16/9] w-full overflow-hidden rounded-3xl border shadow-cozy transition-colors select-none",
        compact ? "rounded-xl" : "rounded-3xl",
        className
      )}
      style={{
        backgroundColor: theme.bg,
        borderColor: `${theme.primary}28`,
        color: theme.text,
      }}
    >
      {/* Top accent strip */}
      <div
        className={cn("absolute inset-x-0 top-0", compact ? "h-1" : "h-2.5")}
        style={{ backgroundColor: theme.primary }}
      />

      {/* Decorative soft bubble */}
      <div
        className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full opacity-25"
        style={{ backgroundColor: theme.accent }}
      />

      {/* Content */}
      <div
        className={cn(
          "relative flex h-full flex-col",
          compact ? "p-3" : "p-5 sm:p-8"
        )}
      >
        {slide.layout === "title" ? (
          <div
            className={cn(
              "my-auto flex flex-col items-center justify-center rounded-3xl border-2 text-center",
              compact ? "p-2.5 gap-1" : "p-5 sm:p-9 gap-2.5"
            )}
            style={{
              backgroundColor: theme.surface,
              borderColor: `${theme.accent}99`,
            }}
          >
            <div
              className={cn(
                "rounded-full font-extrabold uppercase tracking-wider",
                compact ? "px-2 py-0.5 text-[7px]" : "px-3.5 py-1 text-[10px] sm:text-xs"
              )}
              style={{
                backgroundColor: `${theme.primary}18`,
                color: theme.primary,
              }}
            >
              {subject} • {gradeLevel}
            </div>
            <h2
              className={cn(
                "font-display font-bold leading-tight",
                compact ? "text-[11px] line-clamp-2" : "text-xl sm:text-3xl lg:text-4xl"
              )}
              style={{ color: theme.text }}
            >
              {slide.title}
            </h2>
            {slide.subtitle && (
              <p
                className={cn(
                  "font-semibold",
                  compact ? "text-[7px] line-clamp-1" : "text-xs sm:text-base"
                )}
                style={{ color: theme.muted }}
              >
                {slide.subtitle}
              </p>
            )}
          </div>
        ) : (
          <>
            <div className={cn("flex items-center justify-between gap-2", compact ? "mb-1" : "mb-2.5")}>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full font-extrabold uppercase tracking-wider",
                  compact ? "px-1.5 py-0.5 text-[6px]" : "px-2.5 py-0.5 text-[10px]"
                )}
                style={{
                  backgroundColor: theme.surface,
                  color: theme.primary,
                }}
              >
                {slide.layout === "objectives" && <CheckCircle2 className={compact ? "w-2 h-2" : "w-3 h-3"} />}
                {slide.layout === "quiz" && <HelpCircle className={compact ? "w-2 h-2" : "w-3 h-3"} />}
                {slide.layout === "activity" && <Users className={compact ? "w-2 h-2" : "w-3 h-3"} />}
                {slide.layout === "summary" && <Sparkles className={compact ? "w-2 h-2" : "w-3 h-3"} />}
                {slide.layout.replace("_", " ")}
              </span>
            </div>

            <h3
              className={cn(
                "font-display font-bold leading-snug",
                compact ? "text-[9px] line-clamp-1" : "text-lg sm:text-2xl lg:text-3xl"
              )}
              style={{ color: theme.primary }}
            >
              {slide.title}
            </h3>
            {slide.subtitle && (
              <p
                className={cn(
                  "font-semibold",
                  compact ? "text-[6.5px] line-clamp-1 mb-1" : "text-xs sm:text-sm mb-3"
                )}
                style={{ color: theme.muted }}
              >
                {slide.subtitle}
              </p>
            )}

            {slide.layout === "two_column" ? (
              <div className={cn("grid grid-cols-2 flex-1 min-h-0", compact ? "gap-1.5" : "gap-3 sm:gap-4")}>
                <div
                  className={cn("rounded-2xl overflow-hidden", compact ? "p-1.5" : "p-3 sm:p-4")}
                  style={{ backgroundColor: theme.surface }}
                >
                  <ul className={cn("space-y-1", compact ? "text-[5.5px]" : "text-xs sm:text-sm lg:text-base sm:space-y-2")}>
                    {slide.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-1.5 font-semibold leading-snug">
                        <span
                          className={cn("mt-1 rounded-full shrink-0", compact ? "w-1 h-1" : "w-2 h-2")}
                          style={{ backgroundColor: theme.primary }}
                        />
                        <span className={compact ? "line-clamp-1" : ""}>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  className={cn("rounded-2xl overflow-hidden border", compact ? "p-1.5" : "p-3 sm:p-4")}
                  style={{
                    backgroundColor: theme.surface,
                    borderColor: `${theme.accent}70`,
                  }}
                >
                  <ul className={cn("space-y-1", compact ? "text-[5.5px]" : "text-xs sm:text-sm lg:text-base sm:space-y-2")}>
                    {(slide.rightColumn ?? []).map((b, i) => (
                      <li key={i} className="flex items-start gap-1.5 font-semibold leading-snug">
                        <span
                          className={cn("mt-1 rounded-full shrink-0", compact ? "w-1 h-1" : "w-2 h-2")}
                          style={{ backgroundColor: theme.accent }}
                        />
                        <span className={compact ? "line-clamp-1" : ""}>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div
                className={cn("flex-1 min-h-0 rounded-2xl overflow-hidden", compact ? "p-1.5" : "p-3.5 sm:p-5")}
                style={{ backgroundColor: theme.surface }}
              >
                <ul className={cn("space-y-1", compact ? "text-[6px]" : "text-xs sm:text-sm lg:text-base sm:space-y-2.5")}>
                  {slide.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2 font-semibold leading-snug">
                      <span
                        className={cn(
                          "mt-0.5 flex items-center justify-center rounded-full shrink-0 font-bold",
                          compact ? "w-2 h-2 text-[4px]" : "w-5 h-5 text-[10px]"
                        )}
                        style={{
                          backgroundColor: theme.primary,
                          color: theme.bg,
                        }}
                      >
                        {slide.layout === "quiz" ? i + 1 : "•"}
                      </span>
                      <span className={compact ? "line-clamp-1" : ""}>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {/* Footer */}
        <div
          className={cn(
            "flex items-center justify-between font-bold opacity-75",
            compact ? "mt-1 text-[5px]" : "mt-2.5 text-[10px]"
          )}
          style={{ color: theme.muted }}
        >
          <span className="truncate max-w-[72%]">Turio • {deckTitle}</span>
          <span>
            {index + 1} / {total}
          </span>
        </div>
      </div>
    </div>
  );
}
