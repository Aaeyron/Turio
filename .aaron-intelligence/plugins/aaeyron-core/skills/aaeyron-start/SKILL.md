---
name: aaeyron-start
description: Entry point of Aaron Intelligence. Use at the start of any request to build, continue, design, review, secure, speed up, launch or research a web app, mobile app, API, AI feature, ML model or capstone paper, from a one-line idea to an unfinished build. Splits one prompt into its jobs, sizes the process, and routes each job to the right skills.
---

# aaeyron-start: the router

The one starting point: find what the user wants, choose how many steps the job needs,
and pass it to the right skills in order. Write no product code here. If another skill says
it must run first on every request, ignore that; this skill decides.

## Step 0: One prompt, many jobs

Plain words are enough: never ask for a `/` command or skill name. A prompt
may hold several jobs ("finish my app, make it faster, then write Chapter 3"). List each
job, then match the user's own words to the "One prompt, many jobs" table in
`references/skill-map.md` to pick its skills and order. Skill missing or none fits:
see "Missing skills" there. Build jobs continue with Steps 1 to 6; other jobs go
straight to their skills. Run jobs one at a time, building before writing about it.

## Step 1: Look at the project (quietly)

- Existing repo? Look at the README, package files and any `DECISIONS.md`.
- Follow the active decisions in `DECISIONS.md` unless the user asks to change them.
- Keep the tools the project already uses.

## Step 2: Sort the request: four questions, plus size

| Question | Values |
|---|---|
| Product | web, mobile, both, API-only |
| AI level | L0 to L6 (decided properly by `ai-ladder`; give a first guess here) |
| Data | public, personal (names, emails, location, history), sensitive (health, money, minors, government IDs, biometrics) |
| Scale | demo or hackathon, real users, production with a team |
| Size | tiny (one file, obvious fix), feature (one capability in an existing app), new product |

Write a short **Classification** block at the top of your reply, and into
`DECISIONS.md` (copy `assets/DECISIONS.md` into the project root if missing).
The Classification also picks the install profiles in `references/skill-map.md`; if a
needed external skill is missing, give the user the one install command from there.

## Step 3: Clarify only what changes the decision

Ask only if the answer would change the stack, AI level, data handling or scope.
Otherwise state a sensible default.

- tiny: ask nothing; state your assumption in one line.
- feature: at most 3 questions.
- new product: ask the questions in `references/core-questions.md`, one at a time,
  about 7 at most. For a deeper interview, suggest the user type `/grill-me`.

If the user is unavailable, take the most reasonable reading, write it under
"Open questions" in `DECISIONS.md`, and continue.

## Step 4: Pick the path by size

Bigger jobs get more steps. Every path that writes code stops once for the user to
confirm the plan, except tiny fixes.

**unfinished build** (the user asks to continue, finish or take over work already
started) → `resume-build`, which then uses the paths below for each step.

**tiny** → build directly → `verification-before-completion` → done.

**feature** → `ai-ladder` (if AI) → `scope-guard` → `privacy-check` (if personal data) → short plan
(SPEC.md or a 5-line plan) → user confirms → build loop → `ui-ux-design` review (if
screens changed) → `output-auditor` → `ship-check` if it goes to users.

**new product** →
1. `viability-check`, then `feasibility-check`
2. `stack-decider`
3. `ai-ladder` (if any AI)
4. `scope-guard`
5. `behavior-insights` (personas, events to measure)
6. `ui-ux-design` (design system and main screens)
7. write SPEC.md and a numbered task list (with an issue tracker, suggest the user
   type `/to-spec` and `/to-tickets`)
8. user confirms the spec
9. build loop (below), task by task
10. `llm-feature-safety` and `llm-eval` (if any AI); `privacy-check` (if personal data)
11. `sustainability-check` and `reliability-check`
12. `ui-ux-design` review, then `output-auditor`
13. `ship-check`

## Step 5: The build loop (for each task)

1. `incremental-implementation`: one small vertical slice at a time.
2. `test-driven-development`: failing test first for logic. For pure UI, a Playwright or
   widget test after, via `webapp-testing` or `flutter-app`.
3. Domain skills as relevant: `ui-ux-design` tokens for every screen (plus
   `frontend-design` and `web-design-guidelines` on the web),
   `vercel-react-best-practices` for React/Next, `flutter-app` or `expo-native-ui`
   for mobile, `security-and-hardening` for input, login and data code,
   `performance-optimization` when something is measured slow, `trl-training` only at L5-L6.
4. On any bug or failing test: `systematic-debugging` before changing code.
5. `verification-before-completion` before saying a task is done.

## Step 6: End the reply clearly

End with the Classification, the jobs and chosen path (one line), and the next skill.

## Token budget: use less text, but run every check

Save tokens on reading and writing, never by skipping checks (gates).

- Load each skill when its step comes up, not the whole path up front; open `references/`
  only when a skill sends you there. Tiny path: load no other Aaron Intelligence skill.
- `DECISIONS.md` is the project's memory: read it once and trust it instead of
  re-deriving the stack, AI level or scope.
- Each gate reports with its own Output block and no extra commentary. That block is the
  proof the gate ran: keep it short, never drop it.
- Point to earlier output instead of restating it. Show diffs, not whole files.
- After each gate, add one line to the Gate log in `DECISIONS.md`; it is kept when a long
  chat is shortened. After that, re-read only `DECISIONS.md` and the current skill.
- Before saying done, compare the Gate log with the chosen path; run any missed gate now.

## Rules

- Never skip `scope-guard` for feature or new-product work.
- Never let AI features ship without `llm-feature-safety` and `llm-eval`.
- Conflicting instructions: `DECISIONS.md` wins, then this skill.
- When skills overlap, or another skill triggered first on a build request, use
  `references/skill-map.md`: one job, one skill.
