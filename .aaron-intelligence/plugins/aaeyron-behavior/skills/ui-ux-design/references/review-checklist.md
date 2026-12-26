# UI/UX review checklist

Items marked **[B]** block the release. The rest are fixes, most important first.
Check every changed screen at 360px wide, at tablet and desktop width, in light and dark
mode, at 200% text size, and with the keyboard only (web).

## 1. Every state is designed
- [B] Loading: something appears within about 100ms (a spinner for short waits, a
  skeleton shape for content that takes longer). Nothing jumps when the content arrives.
- [B] Error: says what went wrong in plain words and what to do next, with a retry. No
  technical messages or stack traces.
- [B] Empty: explains why it is empty and offers the next step ("No orders yet. Browse the menu").
- Success: the user can see that the action worked (a message, an updated list, a toast).
- Offline and no permission: handled where they can happen.

## 2. Usability (based on Nielsen's 10 heuristics)
- Status is visible: the user always knows where they are and what is happening.
- Words match the user's world: no internal or technical terms.
- Easy to undo or cancel. Actions that delete, pay or send ask for confirmation.
- Consistent with the platform: back works as expected (Android predictive back, iOS back
  swipe, browser back on the web).
- Prevent errors: limit choices, use pickers for dates, disable impossible actions and
  explain why.
- Show, don't make users remember: keep entered data, show recent items and good defaults.
- Shortcuts for frequent users don't get in the way of new users.
- Clean and focused: every element has a job; remove anything that doesn't.
- Clear error messages next to the field that caused them.
- Help is close to where it is needed (hints, examples), not hidden in a help page.

## 3. Layout and the clean look
- [B] Nothing is cut off, overlapping or scrolling sideways at 360px wide or at 200% text.
- One main action per screen, visibly the strongest button.
- Spacing follows the 4dp grid; related items are closer together than unrelated ones.
- Things line up on shared edges; text is left-aligned (centered only for short headings).
- Reading text stays under about 75 characters per line.
- One icon set, one corner style, at most two shadow styles.
- The navigation pattern matches the screen size (bar, rail or drawer).

## 4. Forms
- [B] Every field has a visible label (not only a placeholder).
- Errors show after the user leaves the field or submits, never while they are still typing.
- Entered data is kept when there is an error.
- The right keyboard opens (email, number, phone) and autofill works (`autocomplete`).
- Ask only for what is needed. Mark optional fields, not required ones, when most are required.

## 5. Accessibility (WCAG 2.2 AA)
- [B] Text contrast at least 4.5:1 (3:1 for large text, and for icons, borders and
  focus rings that matter).
- [B] Everything works with a keyboard (web), in a sensible order, and the focus ring is
  always visible and never hidden behind sticky headers or footers.
- [B] Buttons, icons and images have names for screen readers (labels, `alt`, `Semantics`).
- [B] Tap targets at least 48x48dp (44pt on iOS); WCAG minimum 24x24 CSS px.
- Meaning never depends on color alone.
- Anything done by dragging also has a simple tap or click way to do it.
- Users don't have to type the same information twice in one flow.
- Logging in doesn't need memory puzzles; allow paste and password managers.
- "Reduce motion" is respected; nothing flashes more than 3 times a second.

## 6. Consistency across the whole app
- [B] Colors, font sizes, spacing and corner radius come from the design tokens. Search
  the changed code for raw hex colors and one-off sizes.
- The same job uses the same component on every screen (buttons, dialogs, toasts, cards).
- The same thing has the same name everywhere, and buttons use clear verbs
  ("Save changes", not "OK"). Use one capitalization style (sentence case).
- Errors, empty states, confirmations and loading look and sound the same everywhere.
- Dark mode works on every screen, not only the new one.

## 7. Platform habits
- Android: edge-to-edge layout with content clear of system bars; predictive back works.
- iOS: content inside the safe areas; back swipe works; text follows Dynamic Type.
- Web: links are links and buttons are buttons; the page title changes per page;
  the URL changes when the view changes, so back and sharing work.

## 8. Feels fast
- Feedback to a tap or click within about 100ms (pressed state, spinner).
- Images are sized, compressed and loaded lazily; the layout doesn't jump while they load.
- For safe actions (like, add to cart), show the result right away and undo if the
  server fails.

## 9. Works on every device and browser (compatibility)
- [B] Works in the latest two versions of Chrome, Safari, Firefox and Edge, and in
  Safari on iPhone. Check the project's own browser list if it has one.
- [B] Mobile: works on the oldest OS version the app supports (write it down) and on a
  low-end Android phone or emulator with little memory.
- Usable on a slow connection (throttle to "Slow 4G" or "3G" in dev tools).
- No feature depends only on hover, a mouse, or a large screen.
- Copy, paste, autofill, the password manager and the system back button all work.

## 10. Language and local formats (localization)
- Words on screen come from one strings file (for example `l10n` ARB files in Flutter, or
  a messages file on the web), not typed into each widget, so another language can be added.
- If users are Filipino: decide English, Filipino or both, and keep it the same on every
  screen. Taglish is fine in examples, not in buttons and errors.
- Dates, times, numbers and money use the user's locale (for example ₱1,250.00 and
  18 Dec 2026). Never build dates by hand.
- Layouts survive longer text: allow about 30% more length for translations.
- Use `flutter-setup-localization` (Flutter) when adding a second language.
