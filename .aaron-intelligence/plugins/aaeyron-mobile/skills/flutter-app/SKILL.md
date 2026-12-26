---
name: flutter-app
description: Builds, structures, tests and releases Flutter mobile apps with safe, simple defaults. Use when creating a Flutter or Dart app, adding features or screens to one, connecting it to Supabase or an API, adding on-device or cloud AI to it, writing widget tests, or preparing an Android or iOS release.
---

# flutter-app

Simple folders, few packages, and easy to test from the start.

## Defaults

| Part | Default | Change only if |
|---|---|---|
| Folders | one folder per feature: `lib/features/<feature>/{data,logic,ui}`, plus `lib/core` | — |
| App state | Riverpod, or plain `ChangeNotifier` for small apps | the existing app uses something else |
| Moving between screens | go_router | — |
| Backend | supabase_flutter, or `http`/`dio` to your API | — |
| Data classes | plain Dart classes with `fromJson`/`toJson`; add freezed only when they get big | — |
| Saving on the phone | shared_preferences for settings; drift or sqflite for offline data | — |
| Secret keys | none in the app; call your backend for anything that needs a key | — |
| Design | a Material 3 theme made with `ui-ux-design` (`ColorScheme.fromSeed`, the M3 type scale); widgets use `Theme.of(context)`, never fixed colors or font sizes | — |
| Code style checks (lints) | flutter_lints (or very_good_analysis) from day one | — |

Prefer official and widely used packages. Every new package needs a reason in
`DECISIONS.md`. Check on pub.dev first that it is still updated and supports your
platforms.

## AI inside a Flutter app

- Cloud LLM: the app calls your backend, and the backend calls the model (see
  `llm-feature-safety`). Never put an API key inside the app.
- AI that runs on the phone (reading text from images, sorting into labels): prefer the
  phone platform's ML kits, or TFLite models with a plugin that is still updated. Test on
  a cheap Android phone, and check the app size and memory use.
- Always show loading, error and offline states for AI calls.

## Build loop

1. Write the data classes and logic with unit tests (`flutter test`).
2. Build the screens; add a widget test for the main path of each screen.
3. Handle loading, empty, error and offline states on every screen that shows data.
4. Accessibility: `Semantics` labels on icon buttons, enough color contrast, text that can
   grow to 200% without breaking the layout, and tap areas of at least 48x48.
5. Run `flutter analyze` with zero warnings before calling a task done.

## Open source helpers

Official Flutter skills (flutter/skills), used inside this skill's defaults:

- `flutter-apply-architecture-best-practices`: the UI, logic and data layers.
- `flutter-add-widget-test`: widget tests with `WidgetTester`.
- `flutter-build-responsive-layout`: layouts for phone, tablet and desktop.

This skill adds: the package choices, safe AI setup, design tokens from `ui-ux-design`
and the release checklist. When they differ, this skill and `DECISIONS.md` win.

## Release checklist

- App id, name, icons and splash screen set; version number / build number increased.
- Android: release signing set up, the signing key file NOT in the repo; code shrinking
  (minify) tested.
- iOS: bundle id, signing team, and permission messages (camera, photos, location)
  written in plain words.
- Ask for permissions only when the feature is used, with a screen explaining why.
- A privacy policy link ready (app stores require it when you collect data).
- Test the release version on a real phone, not only the debug version.
