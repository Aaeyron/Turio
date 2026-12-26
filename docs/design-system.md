# YourFriendlyTurio Design System

A warm, cute, and ultra-readable design system built on **Material 3 Expressive** roles, **Apple HIG** floating navigation clarity, and **WCAG 2.2 AA** accessibility — implemented as CSS-first **Tailwind CSS v4** tokens in `src/app/globals.css`.

## Standards checked
- **Date:** 2026-12-26
- **Sources:**
  - Google Material 3 / M3 Expressive (`m3.material.io`) — spring-inspired motion, tonal surface containers, expanded expressive shapes on hero items, semantic color roles.
  - Apple Human Interface Guidelines (`developer.apple.com/design`) — Liquid Glass guidance: keep translucent glass strictly on the floating navigation/control layer (tab dock, sticky header, sheets), keep content cards opaque tonal surfaces, honor safe areas and `Reduce Motion` / `Reduce Transparency`.
  - W3C WCAG 2.2 (`w3.org/WAI`) — current W3C Recommendation (updated Dec 2024; WCAG 3.0 remains Working Draft). Requires 4.5:1 text contrast, 3:1 UI/large text, visible focus rings, and generous tap targets.
  - Tailwind CSS v4 (`tailwindcss.com`) — CSS-first `@theme inline` + `@custom-variant dark (&:where(.dark, .dark *));` so runtime dark/light overrides work cleanly without repeating `dark:` prefixes everywhere.
- **Changes from baseline:** Adopted `@custom-variant dark` + `@theme inline` semantic variables, M3 Expressive spring easing, and strict separation of floating glass nav layer vs. tonal content layer.

## Design Base & Seed Palette
- **Base:** Material 3 tokens on Tailwind CSS v4 (with cute editorial warmth)
- **Seed color:** `#2B7A69` (Botanical Sage — calm, trustworthy, study-friendly)
- **Fonts:**
  - Display / Headlines: `Fredoka` (friendly rounded character)
  - Body / UI / Forms: `Plus Jakarta Sans` (crisp legibility on small phone screens)
- **Icons:** `lucide-react` (single icon set across the entire app)
- **Corner scale:** `rounded-xl` (12px controls), `rounded-2xl` (16px compact cards/inputs), `rounded-3xl` (24px hero/studio cards), `rounded-full` (pills/chips/status)
- **Shadows:** Flat tonal surface hierarchy by default; 1 soft floating shadow (`--shadow-float`) reserved for floating dock, active FAB, modals, and toasts.

### Color Roles (Light & Dark)
| Token | Light ("Warm Ivory Stationery") | Dark ("Late-Night Study") | Role |
|---|---|---|---|
| `surface` | `#FAF7F2` | `#121715` | Page background |
| `surface-container-lowest` | `#FFFFFF` | `#181F1C` | Elevated crisp cards |
| `surface-container-low` | `#F4EFE7` | `#1D2522` | Subtle grouped areas / inputs |
| `surface-container` | `#ECE6DB` | `#242E2A` | Nested chips / dividers |
| `surface-container-high` | `#E4DDD0` | `#2D3934` | Strong subtle containers |
| `on-surface` | `#1F2421` | `#EEF3F0` | Primary text (≥12:1 contrast) |
| `on-surface-variant` | `#59605B` | `#AAB5AF` | Secondary text (≥5.5:1 contrast) |
| `outline` | `#7A817C` | `#6D7A74` | Input borders |
| `outline-variant` | `#DDD6C9` | `#2E3A35` | Hairline dividers |
| `primary` / `on-primary` | `#246A5B` / `#FFFFFF` | `#6CD1B8` / `#08241E` | Single strongest action per screen |
| `primary-container` / `on-primary-container` | `#D7EFE9` / `#134238` | `#184238` / `#B9F0E1` | Lesson Plans, active pills |
| `secondary` / `on-secondary` | `#9A6300` / `#FFFFFF` | `#F6C665` / `#2E1C00` | Warm highlight accents |
| `secondary-container` / `on-secondary-container` | `#FDF0CE` / `#5C3B00` | `#3F3014` / `#FDE4A6` | Highlights, Ask Turio accent, offline notice |
| `tertiary` / `on-tertiary` | `#5848B8` / `#FFFFFF` | `#B8AEFF` / `#211466` | Slide Decks (PPT) accent |
| `tertiary-container` / `on-tertiary-container` | `#ECE9FD` / `#33277A` | `#2D2658` / `#E2DCFF` | Slide containers |
| `coral` / `coral-container` | `#B84534` / `#FDE9E5` | `#FF9E8E` / `#4A231D` | Demo Scripts accent |
| `berry` / `berry-container` | `#A23468` / `#FCEBF3` | `#F79AC5` / `#461F33` | Video Studio accent |
| `danger` / `danger-container` | `#BA2D2D` / `#FCE8E8` | `#FF9B9B` / `#471E1E` | Errors & destructive actions |

## Screen Size Classes & Navigation
- **Compact (`< 768px`, phones):** Sticky compact translucent header + **floating translucent bottom pill dock** (`Home`, `Plans`, center `Ask Turio`, `Slides`, `More` drawer for `Demos`, `Videos`, `Library`, `Sync`, `Survey`).
- **Expanded (`>= 768px`, tablets & desktop):** Clean persistent surface navigation rail (`w-64`) with primary action, grouped sections, light/dark toggle, and offline status pill.

## Main Screens & States
Every screen shares `PageHeader`, `Card`, `Button`, `Badge`, `EmptyState`, and form primitives from `src/components/ui.tsx`, supporting **loading, empty, error/offline, and success** states with plain encouraging copy in **sentence case**.

1. **Home (`/`)** — One main action: send a prompt to Turio. Compact bento overview of all 4 studios + recent materials + template strip.
2. **Ask Turio Studio (`/studio`)** — One main action: build a teaching bundle from one prompt. Output toggles, starter chips, progress indicator, tabbed result preview.
3. **Lesson Plans (`/plans`, `/plans/new`, `/plans/[id]`)** — One main action: create/save plan. Structured DepEd/CHED templates, Bloom's helper, inline editor, DOCX/PDF export, one-click conversion to slides/demo.
4. **Slide Decks (`/slides`, `/slides/[id]`)** — One main action: generate/present slides. Theme picker, visual canvas, Present Mode, PPTX/PDF export.
5. **Demo Scripts (`/demos`, `/demos/[id]`)** — One main action: rehearse/save demo. Pacing bar, script cards, bag checklist, live teleprompter timer.
6. **Video Studio (`/videos`)** — One main action: preview/queue selected videos. Overall demo video + per-example short clips (Elementary/HS vibes), honest UI preview badge, animated scene player.
7. **Library (`/library`)** — Search, folder pills, type filters, star/duplicate/delete, empty state.
8. **Sync & Settings (`/offline`)** — Connection status, cached count, simulated offline toggle, profile, theme switcher, optional Gemini/Supabase settings.
9. **Evaluation Survey (`/evaluate`)** — ISO/IEC 25010 5-star ratings, live averages, CSV export.
