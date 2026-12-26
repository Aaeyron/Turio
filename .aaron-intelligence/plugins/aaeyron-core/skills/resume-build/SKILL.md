---
name: resume-build
description: Picks up a web app, mobile app, API or AI project that is already partly built and keeps building it safely. Use when the user says continue, finish, pick up, take over or "where did we leave off", when a new session starts on unfinished work, or when the repo has code but no clear plan. Checks what really works, writes PROGRESS.md, fixes what is broken first, then picks the next small step.
---

# resume-build

Your job is to find out where an unfinished project really stands, write it down, and
continue from there without breaking what already works. Trust what you run, not what
the README, comments or old chat messages say.

## Step 1: Read what the project already wrote down

Read these once, if they exist:

- `PROGRESS.md` (from an earlier session; see `assets/PROGRESS.md`)
- `DECISIONS.md`: follow its active decisions and Gate log
- `SPEC.md`, the task list or open issues
- README and the package files (package.json, pubspec.yaml, requirements.txt,
  pyproject.toml, build.gradle) to learn the stack and the commands
- `git status`, `git log --oneline -20` and the current branch: uncommitted work and
  the last few commits show what was being done

If the code is large or unfamiliar, use `audit-context-building` on the parts the next
task touches only. Do not read the whole repo.

## Step 2: Check what really works

Run the project's own commands. Find them in package.json scripts, a Makefile, the README
or the CI file. Do not invent new ones.

1. Install the dependencies (only if they are missing).
2. Build or type-check.
3. Run the tests.
4. Run the linter, if the project has one.
5. Start the app and try the main flow once: `webapp-testing` on the web, a run on an
   emulator or `flutter test` for mobile, one request for an API.

Write each result as PASS, FAIL (with the first real error line) or NOT RUN (with the
reason, for example "needs an API key"). Never mark something PASS without running it.

Stop and ask the user before any step that could change real data or cost money:
database migrations on a shared database, deploys, paid API calls, sending emails or
messages. Use a local or test setup when there is one.

## Step 3: Sort every piece of work

Go through the spec, task list, TODO and FIXME comments, and unfinished code. Put each
item in one group:

| Group | Meaning |
|---|---|
| Done | built, and its check passed in Step 2 |
| Broken | was built, but a check fails |
| Half done | started but not finished (stub, placeholder, empty handler, TODO) |
| Not started | in the spec, no code yet |
| Unknown | cannot tell without asking the user |

Look for warning signs while you sort: secrets in the code or committed `.env` files,
skipped tests, ignored errors (empty catch blocks), fixed test data on real screens, and features the spec does not mention. List them; do not fix them yet.

## Step 4: Write PROGRESS.md

Copy `assets/PROGRESS.md` from this skill into the project root if it is missing, and
fill it in from Steps 1 to 3. Replace the old snapshot instead of adding to it; keep the
session log short. PROGRESS.md is what lets the next session, or another agent, continue
without starting over. `DECISIONS.md` keeps the decisions; PROGRESS.md keeps the state.

If `DECISIONS.md` is missing, ask `aaeyron-start` to create it with the Classification,
using what the code shows (stack, AI level, data) instead of asking the user.

## Step 5: Choose the next step, in this order

1. **Safety problems:** secrets in the repo, open admin routes, missing login checks on
   personal or sensitive data. Tell the user at once.
2. **Broken:** the build, then failing tests, then the main flow. Use
   `systematic-debugging`; do not guess.
3. **Half done:** finish what was started before starting anything new.
4. **Not started:** the next task in the spec order.

Pick one small step, not the whole list. Run `scope-guard` on it if it adds a service,
database, library or new screen. Show the user the PROGRESS summary and the step you
chose, and wait for a yes before writing code, unless it is a tiny fix to a broken build.

## Step 6: Build with the usual loop

Follow the build loop in `aaeyron-start` (Step 5): `incremental-implementation`,
`test-driven-development`, the domain skills, `systematic-debugging` on any failure,
`verification-before-completion` before saying it is done.

Keep the project's own style: same folder layout, naming, libraries and patterns. Do not
rewrite working code to your taste, rename files or swap libraries unless the task needs
it and the user agrees.

After each step: run again the checks from Step 2 that the change touched, update
PROGRESS.md, and add a line to the Gate log in `DECISIONS.md`. When a feature is
finished, run `ui-ux-design` review (if screens changed) and `output-auditor`, then
`ship-check` before it goes to users.

## Output block

```
Resume status: READY / BLOCKED / NEEDS INPUT
Stack: <from the code>
Checks: build <PASS/FAIL/NOT RUN>, tests <x passed, y failed>, lint <...>, app <...>
Done: <n>  Broken: <n>  Half done: <n>  Not started: <n>  Unknown: <n>
Warnings: <secrets, skipped tests, ignored errors, or "none">
Next step: <one small step> (why: <broken / half done / next in spec>)
Waiting on: <user answer, or "nothing">
```

READY: the next step is clear and safe. BLOCKED: something must be fixed or set up first
(name it). NEEDS INPUT: an Unknown item decides the next step.

## Rules

- Running beats reading: a check you did not run is NOT RUN, not PASS.
- Fix broken work before adding new work.
- Never delete, revert or overwrite the user's uncommitted changes. If they are in the
  way, ask.
- Do not commit, push or deploy unless the user asks.
- One step at a time; update PROGRESS.md after each one.
