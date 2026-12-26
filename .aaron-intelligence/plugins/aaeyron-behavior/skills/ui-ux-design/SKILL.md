---
name: ui-ux-design
description: Designs clean, consistent UI and UX for web and mobile apps using Google Material 3 (Expressive), Apple's Human Interface Guidelines and WCAG 2.2, then checks screens for usability, accessibility and consistency. Use when building or restyling any page or part of one (navbar, form, dashboard, card), choosing colors, fonts or a design system, "make it look clean", or reviewing a UI.
---

# ui-ux-design

Clean design is a small set of rules used the same way on every screen. This skill has two modes: **Design** (before screens are built) and **Review**
(after they are built, before `output-auditor`).

## The standards it combines

| Standard | Used for |
|---|---|
| Google **Material 3**, with **M3 Expressive** where the platform supports it | the base design system: color roles, type scale, spacing, shapes, elevation, motion, layouts, components |
| Apple **Human Interface Guidelines** | iOS behavior: safe areas, back swipe, tab bars, Dynamic Type, system fonts |
| **WCAG 2.2 level AA** | accessibility: contrast, focus, target size, labels, zoom |
| **Nielsen's 10 usability heuristics** and common UX laws | the UX review: clear status, plain words, error prevention, few choices |

## First: search for the latest standards

The values in `references/design-tokens.md` are only the stable baseline. Before Design mode, and before a Review when the last check in
`docs/design-system.md` is missing or more than about 3 months old:

1. Use your web search or web fetch tool to find the latest version of:
   - Material Design: m3.material.io ("What's new" and the blog), and the Material release
     notes for the project's platform (Flutter, Jetpack Compose);
   - Apple's Human Interface Guidelines (developer.apple.com/design), for iOS apps;
   - WCAG (w3.org/WAI): is a version newer than 2.2 final?
   - the project's UI library and CSS framework (for example Tailwind, shadcn/ui).
2. Trust official sources over blogs.
3. Where the latest differs from the baseline, use the latest and note what changed.
4. Write the date, the sources and the changes under "Standards checked" in
   `docs/design-system.md`. Do not search again for every small task.
5. No search tool? Use the baseline and tell the user it was not checked.

## Mode 1: Design

1. **Pick the base by platform.**
   - Android, Flutter, or one design for web and mobile: Material 3. Flutter uses it by
     default; Jetpack Compose uses `MaterialTheme` (or the Expressive theme where available).
   - iOS only (SwiftUI): Apple HIG with system components; keep the same tokens below.
   - Web: Material 3 rules written as design tokens in Tailwind (CSS variables), plus the
     one component library from `stack-decider` (for example shadcn/ui). Do not start new
     projects on `@material/web`: Google put it in maintenance mode.
   - Flutter on iPhone: keep Material, but respect iOS habits (back swipe, safe areas).
2. **Write the design tokens** (the single source of every color, size and style), using
   `references/design-tokens.md`:
   - color roles made from one brand (seed) color, in light and dark mode,
   - the Material type scale with at most two font families,
   - spacing on a 4dp grid, the shape (corner) scale, elevation, motion,
   - screen size classes and the navigation pattern for each.
   Save them in code (Tailwind theme / `ThemeData` / Compose theme) and summarize them in
   `docs/design-system.md`. Screens use tokens only, never raw hex colors or pixel values.
3. **Plan each main screen** in `docs/design-system.md`:
   - its purpose and its **one main action**,
   - layout for compact (phone), medium (tablet) and expanded (desktop) widths,
   - which components it uses (reuse first),
   - every state: loading, empty, error, success, offline, no permission,
   - the exact wording of titles, buttons, empty states and errors.
4. **Rules for a clean look:**
   - Plenty of space. Separate groups with space before lines or boxes.
   - One accent (primary) color for main actions; everything else uses neutral surfaces.
   - Show depth with surface tones (surface container roles) before shadows.
   - One main (filled) button per screen; other actions are tonal, outlined or text buttons.
   - Clear hierarchy: one headline, then title, body and label sizes from the type scale.
   - Reading text: 45 to 75 characters a line, left-aligned.
   - One icon set (Material Symbols, or SF Symbols on iOS), one corner style, one shadow style.
   - Motion is short and shows where things came from or went.
     Respect "reduce motion".
5. Record the base system, seed color and fonts in `DECISIONS.md`.

## Mode 2: Review (the UI/UX gate)

Run it on every change users can see. Open the app at 360px wide, at tablet and desktop
width, in dark mode, and at 200% text size. Go through `references/review-checklist.md`.
Items marked **[B]** block.

Always check consistency across screens, not only the new one:
- every color, size, radius and font comes from the tokens,
- the same job uses the same component everywhere (one button set, one dialog, one toast),
- the same thing has the same name everywhere ("Order", never "Purchase" elsewhere),
- errors, empty states and confirmations look and sound the same on every screen,
- spacing and alignment follow the 4dp grid.

## Open source helpers

- `frontend-design` (Anthropic) and `web-design-guidelines` (Vercel): web style and code
  check, inside these tokens.
- `accessibility-engineering` (addyosmani): fixes [B] accessibility problems found in review.
- `flutter-build-responsive-layout` (Flutter): the three widths in Flutter.

This skill adds: one token set and review for every platform.

## Output

Design mode:
```
Standards checked: <date>, <sources>, changes from baseline: <list or none>
Design base: Material 3 (+ Expressive) / Apple HIG / Material 3 tokens on Tailwind
Seed color: <hex>, light + dark: yes
Fonts: <family> (type scale: Material 3)
Screens planned: <n>, each with all states: yes/no
Saved: docs/design-system.md, <theme file>
```

Review mode:
```
UI/UX verdict: PASS / PASS WITH FIXES / FAIL
Standards checked: <date of the last check>
Blocking: <[B] items with screen and fix>
Consistency: <off-token values, duplicate components, naming mismatches>
Fixes: <smaller items, most important first>
```

FAIL if any [B] item fails. Fix the blocking items, then run the review again.
