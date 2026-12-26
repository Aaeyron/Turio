"use client";

import React from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

/* ─────────────────────────────── Button ─────────────────────────────── */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary hover:bg-primary-hover",
  secondary:
    "bg-surface text-ink border border-border hover:bg-surface-muted",
  ghost:
    "bg-transparent text-ink-muted hover:bg-surface-muted hover:text-ink",
  danger:
    "bg-accent-soft text-on-accent hover:brightness-95",
};

const BUTTON_SIZES = {
  sm: "h-9 px-3.5 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-lg gap-2",
  lg: "h-11 px-5 text-sm rounded-lg gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium transition cursor-pointer disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      {...props}
    />
  );
}

/* ─────────────────────────────── Badge ─────────────────────────────── */

export type BadgeTone = "neutral" | "primary" | "accent";

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  const tones: Record<BadgeTone, string> = {
    neutral: "bg-surface-muted text-ink-muted",
    primary: "bg-primary-soft text-primary",
    accent: "bg-accent-soft text-on-accent",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium leading-5",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ─────────────────────────────── PageHeader ─────────────────────────────── */

export function PageHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border",
        className
      )}
    >
      <div className="space-y-1 max-w-2xl">
        <h1 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.025em] text-ink leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-ink-muted leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 flex flex-wrap items-center gap-2">{action}</div>}
    </header>
  );
}

/* ─────────────────────────────── ThemeToggle ─────────────────────────────── */

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "inline-flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink transition cursor-pointer",
        compact ? "h-9 w-9" : "h-9 px-3 gap-2 text-xs font-medium border border-border"
      )}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? (
        <Sun className="w-4 h-4 text-accent" />
      ) : (
        <Moon className="w-4 h-4" />
      )}
      {!compact && <span>{theme === "dark" ? "Light" : "Dark"}</span>}
    </button>
  );
}

/* ─────────────────────────────── EmptyState ─────────────────────────────── */

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="py-14 text-center space-y-2 border-b border-border">
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {actionHref && actionLabel && (
        <div className="pt-2">
          <Link
            href={actionHref}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover transition"
          >
            {actionLabel}
          </Link>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────── ProgressBar ─────────────────────────────── */

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = "primary",
  className,
}: {
  value: number;
  max?: number;
  label: string;
  tone?: "primary" | "accent";
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, Math.round((value / Math.max(1, max)) * 100)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-surface-muted", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-300",
          tone === "accent" ? "bg-accent" : "bg-primary"
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/* ─────────────────────────────── SurfacePanel ─────────────────────────────── */

export function SurfacePanel({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface-card p-5 sm:p-6",
        className
      )}
      {...props}
    />
  );
}

/* ─────────────────────────────── Form Fields ─────────────────────────────── */

export const fieldBaseClass =
  "w-full min-h-10 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none transition";

export function FieldLabel({
  children,
  htmlFor,
  hint,
}: {
  children: React.ReactNode;
  htmlFor?: string;
  hint?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 mb-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-ink">
        {children}
      </label>
      {hint && <span className="text-xs text-ink-muted">{hint}</span>}
    </div>
  );
}
