"use client";

import React from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

/* ─────────────────────────────── Button ─────────────────────────────── */

type ButtonVariant = "primary" | "tonal" | "outline" | "ghost" | "danger";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary hover:bg-primary-hover shadow-pill active:scale-[0.98]",
  tonal:
    "bg-primary-container text-on-primary-container hover:brightness-95 dark:hover:brightness-110 active:scale-[0.98]",
  outline:
    "bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low active:scale-[0.98]",
  ghost:
    "bg-transparent text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface",
  danger:
    "bg-danger-container text-on-danger-container hover:brightness-95 active:scale-[0.98]",
};

const BUTTON_SIZES = {
  sm: "min-h-10 px-3.5 py-2 text-xs rounded-full gap-1.5",
  md: "min-h-11 px-4.5 py-2.5 text-sm rounded-full gap-2",
  lg: "min-h-12 px-6 py-3 text-sm sm:text-base rounded-full gap-2",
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
        "inline-flex items-center justify-center font-bold transition cursor-pointer disabled:opacity-45 disabled:pointer-events-none",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      {...props}
    />
  );
}

/* ─────────────────────────────── Card ─────────────────────────────── */

export function Card({
  className,
  tone = "lowest",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  tone?: "lowest" | "low" | "default" | "primary" | "secondary" | "tertiary" | "coral" | "berry";
}) {
  const tones = {
    lowest: "bg-surface-container-lowest border-outline-variant/80",
    low: "bg-surface-container-low border-outline-variant/60",
    default: "bg-surface-container border-outline-variant/60",
    primary: "bg-primary-container text-on-primary-container border-primary/20",
    secondary: "bg-secondary-container text-on-secondary-container border-secondary/20",
    tertiary: "bg-tertiary-container text-on-tertiary-container border-tertiary/20",
    coral: "bg-coral-container text-on-coral-container border-coral/20",
    berry: "bg-berry-container text-on-berry-container border-berry/20",
  };
  return (
    <div
      className={cn(
        "rounded-3xl border shadow-card",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

/* ─────────────────────────────── Badge ─────────────────────────────── */

export type BadgeTone = "neutral" | "primary" | "secondary" | "tertiary" | "coral" | "berry" | "danger";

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
    neutral: "bg-surface-container text-on-surface-variant",
    primary: "bg-primary-container text-on-primary-container",
    secondary: "bg-secondary-container text-on-secondary-container",
    tertiary: "bg-tertiary-container text-on-tertiary-container",
    coral: "bg-coral-container text-on-coral-container",
    berry: "bg-berry-container text-on-berry-container",
    danger: "bg-danger-container text-on-danger-container",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold leading-none",
        tones[tone],
        className
      )}
      children={children}
    />
  );
}

/* ─────────────────────────────── PageHeader ─────────────────────────────── */

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "flex flex-col sm:flex-row sm:items-end justify-between gap-4",
        className
      )}
    >
      <div className="space-y-1 max-w-2xl">
        {eyebrow && (
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-on-surface leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-on-surface-variant leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 flex flex-wrap gap-2">{action}</div>}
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
        "inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition cursor-pointer",
        compact ? "h-10 w-10" : "min-h-10 px-3.5 py-2 gap-2 text-xs font-bold"
      )}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? (
        <Sun className="w-4 h-4 text-secondary" />
      ) : (
        <Moon className="w-4 h-4 text-tertiary" />
      )}
      {!compact && <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
}

/* ─────────────────────────────── EmptyState ─────────────────────────────── */

export function EmptyState({
  icon,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-outline-variant bg-surface-container-lowest p-10 text-center flex flex-col items-center gap-3">
      {icon}
      <h3 className="font-display text-lg font-bold text-on-surface">{title}</h3>
      <p className="text-sm text-on-surface-variant max-w-sm leading-relaxed">
        {description}
      </p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-1 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-primary hover:bg-primary-hover transition"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

/* ─────────────────────────────── Form Fields ─────────────────────────────── */

export const fieldBaseClass =
  "w-full min-h-11 rounded-2xl border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:bg-surface-container-lowest focus:outline-none transition";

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
      <label
        htmlFor={htmlFor}
        className="text-xs font-bold text-on-surface-variant"
      >
        {children}
      </label>
      {hint && <span className="text-[11px] font-semibold text-primary">{hint}</span>}
    </div>
  );
}
