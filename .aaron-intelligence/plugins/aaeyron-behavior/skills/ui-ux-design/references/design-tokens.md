# Design tokens: the detailed values

Design tokens are named values (colors, sizes, fonts) that every screen uses instead of
raw numbers. Change a token once and the whole app changes with it.

These are the stable Material 3 values: the baseline. Material keeps adding to them
(M3 Expressive in 2025, and a new spacing system and layout guidance announced at Google
I/O 2026). Always do the "search for the latest standards" step in `SKILL.md` first, and
use the newer values wherever they differ from this page.

## 1. Color

Make the whole palette from **one brand (seed) color** with a tool, not by hand:
- Figma or web: Material Theme Builder; in code: `@material/material-color-utilities`.
- Flutter: `ColorScheme.fromSeed(seedColor: ..., brightness: ...)`.
- Compose: `dynamicColorScheme` on Android 12+ when you want colors from the user's
  wallpaper, with your seed scheme as the fallback.

Color roles (use the role, never the raw color):

| Role | Use it for |
|---|---|
| `primary` / `onPrimary` | main buttons, active states / text and icons on them |
| `primaryContainer` / `onPrimaryContainer` | softer highlighted areas, tonal buttons |
| `secondary`, `tertiary` (+ `on…`, `…Container`) | less important accents; tertiary for contrast accents |
| `error` / `onError` / `errorContainer` | errors only |
| `surface` / `onSurface` | the page background / main text |
| `onSurfaceVariant` | secondary text, icons |
| `surfaceContainerLowest`, `…Low`, `surfaceContainer`, `…High`, `…Highest` | cards, sheets, menus, navigation, from lowest to highest |
| `outline` / `outlineVariant` | borders of inputs / dividers |
| `inverseSurface` / `inverseOnSurface` | snackbars and toasts |

Rules:
- Always put `onX` content on an `X` background, so contrast is correct automatically.
- Make light and dark schemes from the same seed. Test both.
- Text contrast is at least 4.5:1 (3:1 for large text and for icons and borders that matter).
- Never show meaning with color alone: add an icon or words.

## 2. Typography

Material 3 type scale (size / line height, in sp on mobile; use the same numbers in px
on the web, written as rem):

| Style | Large | Medium | Small | Used for |
|---|---|---|---|---|
| Display | 57/64 | 45/52 | 36/44 | big numbers, hero text, rarely |
| Headline | 32/40 | 28/36 | 24/32 | screen titles |
| Title | 22/28 | 16/24 | 14/20 | section and card titles, app bars |
| Body | 16/24 | 14/20 | 12/16 | reading text; Body Large is the default |
| Label | 14/20 | 12/16 | 11/16 | buttons, chips, tabs, captions |

- Fonts: Roboto or Roboto Flex on Android; the system font (SF Pro) on iOS; on the web,
  Roboto, Inter or one brand font. At most two families: one for headings, one for text.
- Use weights 400 (regular) and 500 (medium) for most text; 600 to 700 only for emphasis.
- Let users make text bigger: `sp` on Android, Dynamic Type on iOS, `rem` on the web.
  Layouts must still work at 200%.

## 3. Spacing and layout

- Base grid: **4dp**. Common steps: 4, 8, 12, 16, 24, 32, 48, 64.
- Inside a component, use 4 to 12; between related items, 8 to 16; between sections, 24 to 48.
- Screen side margins: 16dp on phones, 24dp on tablets and desktops.
- Keep reading text at most about 75 characters wide (around 640 to 720px).

Screen size classes (Material window size classes) and navigation:

| Class | Width | Navigation | Layout |
|---|---|---|---|
| Compact | under 600 | bottom navigation bar (3 to 5 places) | one column |
| Medium | 600 to 839 | navigation rail | one or two panes |
| Expanded | 840 to 1199 | navigation rail or open drawer | two panes (list and detail) |
| Large / Extra-large | 1200 and up | open drawer or expanded rail | two or three panes, max content width |

On the web, set these widths as custom Tailwind breakpoints so web and mobile match.

## 4. Shape (corner radius)

| Token | Radius | Typical use |
|---|---|---|
| none | 0 | full-screen areas |
| extra-small | 4 | small chips, tooltips |
| small | 8 | text fields (top corners), menus |
| medium | 12 | cards |
| large | 16 | floating action buttons (FAB), navigation drawers, side sheets |
| extra-large | 28 | dialogs, bottom sheets |
| full | pill | buttons (M3 default), search bars, badges |

M3 Expressive adds bigger steps (about 20, 32 and 48) and shape changes on press. Use
them only on hero items, and keep the same token for the same component everywhere.

## 5. Elevation

Levels 0 to 5 = 0, 1, 3, 6, 8 and 12dp. In Material 3, height is shown mainly by
**surface tone** (the surface container roles), with soft shadows only where something
floats (menus, FABs, dialogs). Use at most two shadow styles in the whole app.

## 6. Motion

- M3 Expressive uses **spring-based motion**: "spatial" springs for position and size
  (they may bounce a little) and "effects" springs for color and opacity (no bounce),
  each with fast, default and slow speeds. Compose: `MotionScheme.expressive()` or
  `MotionScheme.standard()`.
- Without springs: 100 to 200ms for small changes (buttons, toggles), 250 to 400ms for
  bigger ones (sheets, page changes), using Material's emphasized easing.
- Respect "reduce motion" (`prefers-reduced-motion`, `MediaQuery.disableAnimations`):
  swap movement for a simple fade.

## 7. Interaction states

State layers are the on-color placed over the component, at:
hover 8%, focus 10%, pressed 10%, dragged 16%. Disabled content uses 38% opacity
(12% for disabled containers). Keyboard focus always shows a clear focus ring.

## 8. Touch and click targets

- Material: at least **48x48dp**. Apple: at least **44x44pt**. WCAG 2.2 minimum: 24x24 CSS px.
- Use 48 on every platform for anything a thumb will tap. The visible icon can be smaller;
  the tap area cannot.

## 9. Putting tokens in code

- **Flutter:** one `ThemeData(colorScheme: ColorScheme.fromSeed(...), textTheme: ...)`
  in `lib/core/theme/`. Widgets read `Theme.of(context).colorScheme` and `textTheme`,
  never `Color(0xFF...)` or fixed font sizes.
- **Compose:** one `MaterialTheme` (or the Expressive theme) with your `ColorScheme`,
  `Typography` and `Shapes`.
- **Web (Tailwind v4):** define the tokens once in CSS with `@theme` (for example
  `--color-primary`, `--color-on-primary`, `--color-surface-container`, `--radius-md`),
  plus a dark-mode set of the same variables. shadcn/ui reads the same CSS variables.
  Components use the token classes (`bg-primary`, `text-on-surface`), never `#hex`
  values or `[13px]`-style one-off sizes.
