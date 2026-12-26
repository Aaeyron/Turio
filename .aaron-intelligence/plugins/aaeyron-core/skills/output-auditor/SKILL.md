---
name: output-auditor
description: Checks what an AI agent actually produced against the spec and explains it in plain language. Use after a feature or task is built, before claiming it is done, when the user asks what changed, "did it do what I asked" or whether it works, or when reviewing AI-generated code, content or LLM outputs.
---

# output-auditor

AI work often looks finished before it really is. Compare what was asked for with what
was actually built, and explain the result so someone who is not a developer can trust
it or spot what is missing.

## Steps

1. **Gather what was asked:** the spec, ticket or user request, plus `DECISIONS.md`.
2. **Gather what was built:** the changes (`git diff`, changed files), test results,
   screenshots, eval results. Run the tests yourself; do not trust an earlier claim that
   they pass.
3. **Make a requirement table.** For each requirement, mark it:

   | Requirement | Status | Evidence |
   |---|---|---|
   | ... | done / partial / missing / not testable | test name, file:line, screenshot |

4. **Look for the usual AI mistakes:**
   - made-up APIs, packages, settings or environment variables that do not exist
   - TODOs, placeholders, fake data or fixed values left in code that real users will run
   - tests that check nothing useful, or that were changed just to pass
   - errors that are caught and then ignored (`catch {}`, bare `except`)
   - secret keys in app code or in committed files
   - extra changes nobody asked for
   - changes that go against `DECISIONS.md` (a new library, a new service)
5. **Explain it in plain words:** three to six sentences someone who is not a developer
   can follow: what it does now, what it does not do yet, and what to try to see it work.

## Open source helpers

- `code-review-and-quality` (addyosmani): line by line code quality.
- `verification-before-completion` (superpowers): proof that each task runs.

This skill adds: a check that the result matches what the user asked, in plain words.

## Output

```
Audit: PASS / PASS WITH GAPS / FAIL
<requirement table>
Issues found: <list with file:line>
In plain words: <short explanation>
Try it: <steps to see it working>
```

If the result is not PASS, list the smallest fixes and go back to the build loop.
