---
name: reliability-check
description: Checks that an app keeps working and keeps its data safe: error handling, backups that restore, offline use, outside services failing, alerts and safe releases, plus a plan for growing (scalability) and moving hosts (portability). Use before launch or a demo, when real user data is stored, or when the user asks "what if it crashes", "will it handle more users" or "can we move it".
---

# reliability-check

Users forgive a plain app; they do not forgive one that loses their data or breaks in
front of them. Check what happens when things go wrong, before it happens for real.
Test what you can; mark the rest NOT TESTED.

## 1. Errors are handled, not hidden

- Every network or database call handles failure: a clear message in plain words, a way
  to try again, and no lost form input.
- No empty catch blocks or ignored promise errors. A top-level error screen (error
  boundary on the web, `FlutterError.onError` and `runZonedGuarded` in Flutter) shows a
  friendly page instead of a blank one.
- Errors reach an error tracker or the logs with enough detail to fix them, and with
  personal data removed.

## 2. Data is safe and can come back

- Automatic backups for every place user data lives (database, file storage).
- **Restore has been tested once:** restore a backup into a test project and open the app
  on it. A backup that was never restored is a guess.
- Write down in plain words: how much data we could lose (time since the last backup) and
  how long we could be down while restoring.
- Database changes (migrations) can be undone, and risky ones run on a copy first.
- Deleting important records asks for confirmation; consider "soft delete" (hide first,
  remove later) for user content.

## 3. Bad network and offline (always for mobile)

- Every request has a time limit and a loading state; slow networks show progress, not a
  frozen screen.
- Mobile: the last data stays visible offline; actions taken offline are saved and sent
  later, or clearly blocked with a message.
- Double taps and retries do not create duplicates (disable the button while sending, or
  make the server ignore repeats).

## 4. When outside services fail

For each outside service (payments, maps, email, SMS, AI model, login provider):

| Service | If it is down or slow | Limits (rate, quota, free plan) |
|---|---|---|

The app should still open and do its main job, with the broken part clearly marked.

## 5. Know when it breaks

- A health check: an uptime monitor pings the app every few minutes.
- Alerts go to a real person (email or chat), not only to a dashboard.
- A short "what to do when it's down" note in the README: where the logs are, how to
  roll back, who to call.

## 6. Safe releases

- Tests run automatically before every deploy (CI), and a failed test blocks it.
- Each release can be rolled back in minutes (previous deploy, feature flag).

## 7. Growth plan (scalability)

Do not build for scale now (`scope-guard`). Write down when to act instead:

| Limit we will hit first | Sign (measured) | What we do then |
|---|---|---|
| e.g. free database plan connections | errors at ~N users at once | upgrade plan / add connection pooling |
| e.g. slow list page | main page loads over 3 s for real users | `performance-optimization`, add an index |

Base the numbers on the provider's current limits page and a quick load test when the
launch is big.

## 8. Moving out plan (portability)

- Data can be exported in a common format (SQL dump, CSV, JSON).
- Settings are in environment variables, written down in `.env.example`.
- The README says how to deploy on a fresh account. Moving hosts should take a day, not
  a rewrite. Avoid lock-in only where it is cheap; do not add layers just in case.

## Open source helpers

- `observability-and-instrumentation` (addyosmani): logs, metrics, error tracking, alerts.
- `ci-cd-and-automation` (addyosmani): tests before deploy, rollbacks.
- `systematic-debugging` (superpowers): when a failure is found, the real cause first.
- `documentation-and-adrs` (addyosmani): the "when it's down" note and the growth plan.

This skill adds: one checklist that joins errors, backups, offline, outside services,
alerts, releases, growth and moving out, with a READY verdict `ship-check` can use.

## Output

```
Reliability: READY / READY WITH FIXES / NOT READY
Errors: <ok / gaps>
Backups: <where>, restore tested: yes/no, could lose: <time>, down for: <time>
Offline and bad network: <ok / gaps / n.a.>
Outside services: <each with its fallback>
Alerts: <who gets them>
Releases: CI before deploy yes/no, rollback: <how>
Growth plan: <first limit and its sign>
Moving out: export yes/no, env documented yes/no
```

NOT READY when user data has no tested backup, or errors can lose user input. Write the
accepted gaps in `DECISIONS.md`.
