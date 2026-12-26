# YourFriendlyTurio Design System (v4 — Purposeful LMS)

Built around learner-centric LMS usability, **WCAG 2.2 AA** accessibility, bite-sized modular structure, active learning feedback, role-based dashboards, and long-term interoperability (`SCORM`, `xAPI`, `LTI`).

## 1. Two-Color Palette (+ Balanced Neutrals)

| Token | Light | Dark | Role |
|---|---|---|---|
| `surface` | `#F7F8FA` | `#0E1113` | Soft calm page canvas |
| `surface-card` | `#FFFFFF` | `#161B1F` | Focal content surface (max 1 layer) |
| `surface-muted` | `#EEF1F4` | `#1E252A` | Subtle hover / bar track |
| `border` | `#E2E7EC` | `#283138` | Crisp `1px` hairline divider |
| `ink` | `#131A1F` | `#EEF2F5` | Primary text |
| `ink-muted` | `#52606A` | `#96A5B0` | Secondary copy & meta |
| **`primary` (Color 1)** | `#0F766E` | `#2DD4BF` | Academic Teal — main actions, active progress, nav state |
| `primary-soft` | `#E6F4F2` | `#123431` | Active tint & completed steps |
| `on-primary` | `#FFFFFF` | `#062421` | Text on primary |
| **`accent` (Color 2)** | `#B45309` | `#FBBF24` | Warm Gold — streaks, milestones, quiz feedback, offline alert |
| `accent-soft` | `#FEF3C7` | `#33260F` | Subtle highlight badge |

## 2. Single Consistent Font: `Inter`
- Headings, modules, body, inputs, labels, and tabular numeric metrics (`tabular-nums`) all use `Inter`.
- Strict hierarchy: Page title `26–30px / 700` → Section `17px / 600` → Module title `15px / 600` → Body `14px / 400` → Meta `12px / 500`.

## 3. Core LMS Experience Elements
- **Navigation:** Calm `w-60` grouped LMS sidebar on desktop (`Dashboard`, `Ask Turio`, `Learning Modules`, `Workspace`), flat bottom tab bar on mobile (`Home`, `Ask`, `Plans`, `Slides`, `More`).
- **Role-Based Dashboards (`/`):** Interactive switcher for `Learner` (student teacher), `Instructor` (adviser review), and `Admin` (workspace health & standards).
- **Modular Progress & Gamification:** Visual 4-step readiness bar (`Plan → Slides → Demo → Video`), daily prep streak, and milestone badges.
- **Active Learning:** Interactive quick self-check quiz on Home with instant explanatory feedback and live score tracking.
- **WCAG Accessibility:** Skip-to-content link, `role="progressbar"` with ARIA values, `aria-live="polite"` notifications, visible focus rings, light/dark mode, reduced motion, and **Video Studio Captions + Synced Transcripts**.
- **Interoperability (`/offline`):** `SCORM 1.2/2004`, `xAPI`, and `LTI 1.3` readiness panel with live **xAPI-shaped JSON export**.
