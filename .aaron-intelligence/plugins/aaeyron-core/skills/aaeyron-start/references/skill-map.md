# Skill map: one skill per job

Open this when more than one skill could fit a job, or when another skill started before
`aaeyron-start` on a build or change request. One job, one skill. Skills in the "Not"
column do the same job: do not load them for that job unless the user names them.

## Which one wins (higher wins)

1. `DECISIONS.md`
2. `aaeyron-start` (the only starting point)
3. the Aaron Intelligence gate for the current step
4. the external skill chosen below for that step

If an external skill started first on a build or change request (for example
`test-driven-development`, which says it applies to "any feature"), go through `aaeyron-start` first,
then use that skill at its step. A tiny request may go straight to the skill it needs.

## One prompt, many jobs

Split the prompt into jobs, then run each job's skills in the order shown. Aaron
Intelligence skills decide and check; the open source skills after them do the detailed
work. Several jobs in one prompt: build or fix first, then check, then write about it.

| If the prompt says... | Job | Skills, in order |
|---|---|---|
| build, make, create an app or system | new product | `aaeyron-start` new product path |
| add, change, fix, "make me a ..." in my app | feature or tiny | `aaeyron-start` feature or tiny path |
| continue, finish, take over, where did we stop | unfinished build | `resume-build`, then the paths above |
| is it a good idea, will people use it, competitors | viability | `viability-check`, with `idea-refine` for a vague idea |
| is it possible, by when, MVP | feasibility | `feasibility-check` |
| which stack, framework, database, API design | stack | `stack-decider`, `api-and-interface-design` |
| add AI, chatbot, recommendations, model | AI level | `ai-ladder`, then `llm-feature-safety`, `llm-eval` |
| navbar, header, footer, page, form, button, dashboard, colors, make it look clean or nicer | design | `ui-ux-design`, with `frontend-design` (web) or `flutter-build-responsive-layout` (Flutter) |
| review the UI, accessibility, consistency | design review | `ui-ux-design` review, `web-design-guidelines`, `accessibility-engineering` |
| is it safe, security, login, user data | security | `security-and-hardening`, `differential-review` (changes), `llm-feature-safety` (AI) |
| slow, laggy, faster, takes long to load | speed | `performance-optimization`, then `sustainability-check` if cost changes |
| review my code, clean it up | code review | `code-review-and-quality`, then `scope-guard` on anything it adds |
| bug, error, crash, not working, failing test | debugging | `systematic-debugging`, then `verification-before-completion` |
| analytics, users, what to measure, logs | measuring | `behavior-insights`, `observability-and-instrumentation` |
| cost, upkeep, can we afford it, hard to maintain, handover | sustainability | `sustainability-check`, `documentation-and-adrs` |
| what if it crashes, backups, offline, more users, move hosts | reliability | `reliability-check`, `observability-and-instrumentation`, `ci-cd-and-automation` |
| personal data, privacy, consent form, Data Privacy Act, NPC | privacy | `privacy-check`, `security-and-hardening` |
| bias, fair, unfair AI, explain the AI | responsible AI | `llm-feature-safety` item 11, fairness pairs in `llm-eval` |
| other browsers, old phones, Filipino or English, translate | compatibility, language | `ui-ux-design` review parts 9 and 10, `flutter-setup-localization` |
| ready to launch, deploy, demo | launch | `output-auditor`, then `ship-check` with `shipping-and-launch` |
| Flutter app | mobile | `flutter-app`, with `flutter-apply-architecture-best-practices`, `flutter-add-widget-test` |
| RRL, related studies, sources | research | `literature-review` (scite), `citation-management` for sources scite lacks |
| capstone, thesis, chapter, defense | paper | `capstone-paper`, `statistical-analysis` (Chapter 4), `peer-review` (before defense), or the `capstone-researcher` agent |
| it sounds like AI, fix the wording | wording |
| what can you do, which skill should I use | help | list the jobs in this table in plain words and ask what they want | `plain-writing` |

## Quality map: every quality and who checks it

Based on ISO/IEC 25010, plus product and AI checks. Use it when the user asks about a
quality, or for a capstone's evaluation chapter.

| Quality | Checked by |
|---|---|
| Worth building (viability, desirability) | `viability-check` |
| Can be built (feasibility) | `feasibility-check` |
| Does what was asked (functional suitability) | `output-auditor`, tests |
| Easy to use (usability), consistent | `ui-ux-design` |
| Accessible | `ui-ux-design`, `accessibility-engineering` |
| Works everywhere (compatibility) | `ui-ux-design` checklist part 9 |
| Local language and formats (localization) | `ui-ux-design` checklist part 10, `flutter-setup-localization` |
| Fast (performance efficiency) | `performance-optimization` |
| Keeps working (reliability), can grow (scalability), can move (portability) | `reliability-check` |
| Safe from attacks (security) | `security-and-hardening`, `differential-review`, `ship-check` |
| Personal data and the law (privacy) | `privacy-check` |
| Affordable, maintainable, green (sustainability) | `sustainability-check` |
| Can be seen when live (observability) | `observability-and-instrumentation` |
| Can be proven (testability) | `test-driven-development`, `verification-before-completion` |
| AI accurate, safe and fair (responsible AI) | `llm-eval`, `llm-feature-safety` |

## Missing skills, or no skill fits

- **An Aaron Intelligence or external skill is not installed:** do the job by its row
  here and its line in `aaeyron-start`, with every gate. Tell the user once, in one line,
  what was missing and the install command (`python setup.py`, or
  `python external-skills/install.py --profile <profile> --project .`).
- **No skill in this map fits the job:** do it with care, still run the gates that apply
  (`scope-guard`, `verification-before-completion`, `output-auditor`), and end with one
  line: "No Aaron Intelligence skill covers <job> yet; a skill for it could be added."
- **A skill fits but its advice looks outdated** (a newer framework version, a changed
  standard): follow the official source, say what differs, and suggest updating the skill.
- Never stop or refuse a job only because a skill is missing.

## Brain: Aaron Intelligence (decide and check)

| Job | Skill | When |
|---|---|---|
| Start every request, pick the steps | `aaeyron-start` | every build or change request |
| Continue a half-built project | `resume-build` | continue, finish or take over work already started; a new session on unfinished work |
| Is it worth building: demand, competitors, reason to switch | `viability-check` | new product, capstone title, "is this a good idea" |
| Can it be built, by when | `feasibility-check` | new product, deadline questions |
| Stack and architecture | `stack-decider` | new product, new infrastructure |
| How much AI | `ai-ladder` | any AI, LLM or ML |
| Stop over-complicated plans | `scope-guard` | every plan for a feature or product |
| Users and what to measure | `behavior-insights` | new product, analytics, user reactions |
| Design system, screens, UX and consistency check | `ui-ux-design` | any screen users see: design before building, review before `output-auditor` |
| LLM feature safety | `llm-feature-safety` | any LLM feature, before it ships |
| AI quality | `llm-eval` | any AI feature; before climbing the ladder |
| Running cost, upkeep, maintainability | `sustainability-check` | before launch, paid services, AI costs, handover |
| Keeps working: errors, backups, offline, growth, moving hosts | `reliability-check` | before launch with real user data |
| Personal data: RA 10173, consent, retention, breach plan | `privacy-check` | any personal data; capstone respondents |
| Did we build what was asked | `output-auditor` | end of a feature or product |
| Go / no-go | `ship-check` | before deploy, launch or demo |
| Flutter app | `flutter-app` | the project uses Flutter |
| Research papers, RRL, checked citations | `literature-review` (based on scite) | related literature or studies, sources, a research gap |
| Capstone or thesis paper | `capstone-paper` | BSIT title proposal, Chapters 1 to 5, system design, testing, statistics, defense |
| Plain wording for research text | `plain-writing` | any paper writing; "it sounds like AI" |

## Hands: external skills (do the work)

| Job | Use | Not | Profile |
|---|---|---|---|
| Clarify a new product | core questions in this skill; the user may type `/grill-me` | other brainstorm or interview skills | core |
| Spec and tasks | SPEC.md and a task list; the user may type `/to-spec`, `/to-tickets` for an issue tracker | other skills that write specs or product requirements | core |
| Build in small pieces | `incremental-implementation` | other skills that split work into pieces | core |
| Test first | `test-driven-development` (logic) | other TDD skills | core |
| Bugs, failing tests | `systematic-debugging` | guessing and fixing | core |
| Task is done | `verification-before-completion` | | core |
| Security of a change | `differential-review` | Claude Code `/security-review`, unless the user asks | core |
| Secure the whole app: input, login, sessions, data, packages | `security-and-hardening` | | core |
| Make it faster: load time, Core Web Vitals, slow queries | `performance-optimization` | caching or new infrastructure before a measurement | core |
| Code quality review | `code-review-and-quality`, inside `output-auditor` | other general code review skills | core |
| API and module boundaries | `api-and-interface-design`, under `stack-decider` | | core |
| Widen and sharpen a vague idea | `idea-refine`, before `viability-check` | other brainstorm skills | core |
| Decision records and handover docs | `documentation-and-adrs`, with `DECISIONS.md` | | core |
| Tests before deploy, rollbacks | `ci-cd-and-automation`, under `reliability-check` | | core |
| Launch details | `shipping-and-launch`, under `ship-check` | other launch checklists | core |
| Web look and feel | `frontend-design`, inside the `ui-ux-design` tokens | other design style skills | web |
| Web code check against UI rules | `web-design-guidelines`, as part of the `ui-ux-design` review | other usability or accessibility check skills | web |
| React / Next.js | `vercel-react-best-practices` | other React style guides | web |
| Browser tests | `webapp-testing` | other Playwright or browser skills | web |
| Fix accessibility problems (WCAG 2.2 AA) | `accessibility-engineering`, after the `ui-ux-design` review | | web |
| Expo / React Native UI | `expo-native-ui`, only in an existing Expo app | `flutter-app` (never both) | mobile |
| Flutter structure, widget tests, layouts for each screen size | `flutter-apply-architecture-best-practices`, `flutter-add-widget-test`, `flutter-build-responsive-layout`, inside `flutter-app` | `expo-native-ui` (never both) | flutter |
| Flutter second language | `flutter-setup-localization`, after the `ui-ux-design` language check | | flutter |
| Unfamiliar code before review | `audit-context-building`, then `differential-review` | | security |
| Logs, metrics, alerts in production | `observability-and-instrumentation`, under `ship-check` | | security |
| Statistics for Chapter 4 | `statistical-analysis`, inside `capstone-paper` | | research |
| Critique the paper before defense | `peer-review`, inside `capstone-paper` | | research |
| Metadata for sources scite does not have (books, local theses) | `citation-management`, inside `literature-review` | other citation tools | research |
| Fine-tune or train | `trl-training`, only at L5-L6 after `ai-ladder` | any training before an eval says so | ml |
| Write or test a skill | `skill-creator` (two installed copies are the same skill: use one) | | authoring |

## Skills that sound alike but do different jobs

- `incremental-implementation` and `test-driven-development` both say "any feature":
  cut the small piece first, then write the test first inside it.
- `verification-before-completion`, `output-auditor` and `ship-check` check at different
  sizes: one task, one feature, one release.
- `ship-check` decides GO / NO-GO; `shipping-and-launch` adds detail on releasing,
  watching and undoing the release.
- `ui-ux-design` owns the design system and the UI/UX check on every platform. On the
  web, `frontend-design` adds the visual style and `web-design-guidelines` checks the
  code, both inside it. `flutter-app` and `expo-native-ui` build screens with its tokens.
- `literature-review`, `capstone-paper` and `plain-writing` are for writing, not code: they
  run outside the build path. The `capstone-researcher` agent uses all three. For academic sources, prefer
  `literature-review` over general web research skills.
- `resume-build` takes stock of the whole project (what works, what's broken, what's next)
  and writes `PROGRESS.md`; then it follows the normal paths for each step. Continuing
  inside the same chat after it was shortened only needs the Gate log in `DECISIONS.md`.
- `differential-review` checks one change for security problems; `security-and-hardening`
  makes the whole app safe. `code-review-and-quality` checks quality, not security.
- `performance-optimization` fixes measured slowness; `scope-guard` still blocks caching
  or new infrastructure without a measurement.
- `flutter-app` sets this repo's Flutter defaults; the official `flutter-*` skills show
  how to do each part. When they differ, `flutter-app` and `DECISIONS.md` win.
- `literature-review` uses scite for every claim; `citation-management` only fills in
  details for sources scite does not index. It never replaces scite's check.
- `viability-check` asks whether it is worth building; `feasibility-check` whether it can
  be built in time; `sustainability-check` whether it can be paid for and maintained;
  `reliability-check` whether it keeps working.
- `privacy-check` covers the law and the user's rights (RA 10173); `security-and-hardening`
  covers the code; `llm-feature-safety` covers data sent to the AI.
- `DECISIONS.md` stays the decision record; `documentation-and-adrs` only helps write it
  and the handover docs.

## Install only what the project needs

Pick profiles from the Classification. `core` is always included.

| Classification | Profile |
|---|---|
| product is web or both | web |
| product is mobile with Expo | mobile |
| product is mobile with Flutter | flutter |
| AI level L5 or L6 | ml |
| data is sensitive, or scale is production with a team | security |
| working on skills | authoring |
| research, RRL or capstone paper | research |

AI levels L1 to L4 need no extra external skill: `ai-ladder`, `llm-feature-safety` and
`llm-eval` cover them. If a needed skill is missing, suggest:

```
python external-skills/install.py --profile web security --project .
```
