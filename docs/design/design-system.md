# YourFriendlyTurio Design System (v5 — Forest, Sage & Warm Cream)

A **Human-Centered, Minimalist, Learning-Centered, Productivity-Oriented** educational workspace — calm, warm, welcoming, and built for future teachers rather than a traditional LMS.

## 1. Nature-Inspired Palette (Forest + Sage + Warm Cream)

| Token | Light | Dark | Role |
|---|---|---|---|
| `surface` | `#FAF7F2` | `#111614` | Warm cream canvas |
| `surface-card` | `#FFFFFF` | `#18201C` | Clean focal panel (max 1 layer) |
| `surface-muted` | `#F0ECE4` | `#202B26` | Subtle hover & progress track |
| `border` | `#E4DDD2` | `#2A3731` | Gentle hairline divider |
| `ink` | `#1D2A24` | `#EEF3F0` | Primary readable text |
| `ink-muted` | `#55645C` | `#9CB0A6` | Supporting copy & metadata |
| **`primary` (Forest Green)** | `#1E4D3B` | `#6DC09E` | Main actions, active links, progress |
| `primary-hover` | `#163B2D` | `#8BD1B4` | Hover state |
| `primary-soft` (Sage wash) | `#E7F0EA` | `#1D2C25` | Active nav tint & completed steps |
| `on-primary` | `#FFFFFF` | `#092219` | Text on primary button |
| **`accent` (Muted Sage)** | `#4B7561` | `#98C4AE` | Secondary subtle badges & markers |
| `accent-soft` | `#EDF3EF` | `#223029` | Soft neutral-sage highlight |

## 2. Typography
- Single font family everywhere: **`Inter`** (`400 / 500 / 600 / 700`) with `tabular-nums` for timers, durations, and progress percentages.
- Clear hierarchy, left-aligned body copy (`≤68ch`), consistent sentence case.

## 3. Workspace Structure
- **Desktop (`>= md`):** Calm `w-60` sidebar (`Home`, `Ask Turio`, `Lesson plans`, `Slide decks`, `Demo scripts`, `Video studio`, `Library`, `Feedback survey`, `Sync & settings`).
- **Mobile (`< md`):** Slim sticky top header + flat bottom tab bar (`Home`, `Ask`, `Plans`, `Slides`, `More`).
- **AI Philosophy:** Supportive co-pilot — users always edit, customize, and personalize every generated plan, deck, demo script, and video storyboard.
- **Accessibility:** WCAG 2.2 AA contrast, skip-to-content link, visible focus rings, `role="progressbar"`, light/dark mode, reduced motion, and captions/transcripts in Video Studio.
