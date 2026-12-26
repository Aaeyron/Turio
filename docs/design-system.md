# YourFriendlyTurio Design System (v3 — Calm Paper & Cobalt)

A simple, open, and easy-to-scan design system built on **two brand colors**, **one font (`Inter`)**, generous whitespace, and hairline dividers instead of heavy boxes.

## Standards checked
- **Date:** 2026-12-26
- **Sources:** Material 3 color roles & spacing (`m3.material.io`), Apple HIG navigation clarity (`developer.apple.com/design`), WCAG 2.2 AA (`w3.org/WAI`), Tailwind CSS v4 (`tailwindcss.com`).
- **Direction (D-003):** Replaced the multi-color sage/pastel container-heavy look with a crisp monochrome + **Royal Cobalt** + **Warm Amber** system using `Inter` exclusively.

## 1. Two-Color Palette (+ Clean Neutrals)

| Token | Light | Dark | Use |
|---|---|---|---|
| `surface` | `#FFFFFF` | `#0F1115` | Main open page background |
| `surface-muted` | `#F4F5F8` | `#171A21` | Subtle input fills & hover states only |
| `border` | `#E5E7EB` | `#262B36` | Crisp `1px` hairline dividers |
| `ink` | `#111827` | `#F3F4F6` | Primary text & headings |
| `ink-muted` | `#64748B` | `#94A3B8` | Descriptions, metadata, inactive links |
| **`primary` (Color 1)** | `#2351F5` | `#6E91FF` | Main CTA, active links, key focus |
| `primary-soft` | `#EEF2FF` | `#1A2447` | Active subtle tint / highlights |
| `on-primary` | `#FFFFFF` | `#0B1020` | Text on primary button |
| **`accent` (Color 2)** | `#B45309` | `#FBBF24` | Stars, offline alert, preview marker |
| `accent-soft` | `#FEF3C7` | `#2E2410` | Subtle accent tag background |

No mint, lavender, peach, or berry accents anywhere in the UI shell.

## 2. Single Font Family: `Inter`
Used consistently for **every** element:
- **Page title:** `text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-tight`
- **Section heading:** `text-lg font-semibold tracking-[-0.015em]`
- **Row / item title:** `text-[15px] font-semibold leading-snug`
- **Body copy:** `text-sm font-normal leading-relaxed` (max ~68ch)
- **Labels / meta:** `text-xs font-medium`

## 3. Open Layout (Anti-Container-Soup Rules)
- **Top horizontal navigation bar** (`h-14`, single `1px` bottom border) on desktop — no left sidebar.
- **Flat clean bottom tab bar** on mobile (`Home`, `Ask`, `Plans`, `Slides`, `More`).
- **Whitespace and `border-b` hairline rows** separate content instead of nested boxes.
- **Maximum 1 level of container** (only when an interactive input group or editor truly needs framing).
- **One primary filled button per screen.** Secondary actions are plain bordered or text links.
- **WCAG 2.2 AA:** 4.5:1+ contrast, visible `focus-visible` ring, `44px+` touch targets, `prefers-reduced-motion`.
