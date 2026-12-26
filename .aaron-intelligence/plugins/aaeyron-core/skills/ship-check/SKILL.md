---
name: ship-check
description: Final release gate before an app, feature or AI capability goes to real users or a demo. Use when the user says deploy, ship, launch, release, go live, demo day, "is it ready" or "can we go live", or after output-auditor passes on user-facing work.
---

# ship-check

The last check before launch. Run every check, report honestly, and stop the launch for
anything that could hurt users or leak data. Small visual issues do not stop it.

## Checks that stop the launch

1. **Tests:** all tests pass on your computer and in CI (the automatic checks on each
   push). Run them now.
2. **Audit:** the `output-auditor` result is PASS, or PASS WITH GAPS where no gap is serious.
3. **Secrets:** no keys in the repo or in the app code sent to users; `.env` is in
   `.gitignore`; live (production) keys are different from test (development) keys.
4. **Data:** Row Level Security (or the same kind of protection) is on for every table
   with user data; personal data is collected only if the spec needs it.
5. **Security review:** run `differential-review` (Trail of Bits) if installed. If not,
   check the changes for injection, broken access control, unsafe file uploads and open
   redirects.
6. **AI features:** the `llm-feature-safety` checklist is complete and the latest prompt
   or model meets the `llm-eval` passing score.
7. **UI/UX:** for changes users can see, the `ui-ux-design` review is PASS or PASS
   WITH FIXES, with no blocking item left.
8. **Undo plan:** you know how to undo this release (go back to the previous deploy, undo
   the database migration, or turn off a feature flag).
9. **Privacy:** if the app collects personal data, `privacy-check` is PASS or PASS WITH
   FIXES (consent, privacy notice, access control).
10. **Reliability:** for real users, `reliability-check` is READY or READY WITH FIXES (user
    data has a tested backup; errors never lose user input).

## Checks to report (they do not stop the launch)

- `web-design-guidelines` findings not already covered by the `ui-ux-design` review
- speed of the main pages (Lighthouse or similar)
- `sustainability-check` cost estimate reviewed
- analytics events from `behavior-insights` are being recorded
- the README explains how to run and deploy the app
- the app works on the supported browsers and devices (`ui-ux-design` checklist, part 9)

If `shipping-and-launch` (addyosmani) is installed, use its launch checklist for the
release itself.

## Open source helpers

- `security-and-hardening` (addyosmani): input checks, login, sessions, secrets,
  package audit.
- `performance-optimization` (addyosmani): load time and slow queries, measured.
- `observability-and-instrumentation` (addyosmani): logs, metrics and alerts for real users.
- `accessibility-engineering` (addyosmani): fixes for WCAG problems found in review.
- `shipping-and-launch` (addyosmani): release, watch and undo steps.

This skill adds: one GO / NO-GO that joins every gate's result.

## Output

```
Ship verdict: GO / GO WITH NOTES / NO-GO
Blocking: <failed items with how to fix>
Notes: <findings that do not block>
Rollback: <how to undo>
```

Add the release date and any known gaps you accepted to `DECISIONS.md`.
