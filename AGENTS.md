<!-- aaron-intelligence:start -->
## Aaron Intelligence: guide for AI assistants that can't load skills

For AI assistants that do not load skills on their own. Read the matching SKILL.md before
doing the job.

For any request (build, continue, design, review, secure, speed up, launch or research),
start with `.aaron-intelligence/plugins/aaeyron-core/skills/aaeyron-start/SKILL.md` and follow its steps. One
prompt can hold several jobs: its Step 0 splits them and the skill map routes each one. Read each other skill only when its step comes up, and follow the "Token budget" section of
`aaeyron-start`. When two skills could do the same job, use
`.aaron-intelligence/plugins/aaeyron-core/skills/aaeyron-start/references/skill-map.md`.

| Skill | Path | Use when |
|---|---|---|
| aaeyron-start | .aaron-intelligence/plugins/aaeyron-core/skills/aaeyron-start/SKILL.md | any request (always first) |
| resume-build | .aaron-intelligence/plugins/aaeyron-core/skills/resume-build/SKILL.md | continuing, finishing or taking over a project that is already partly built |
| stack-decider | .aaron-intelligence/plugins/aaeyron-core/skills/stack-decider/SKILL.md | choosing frameworks, database, hosting, architecture |
| ai-ladder | .aaron-intelligence/plugins/aaeyron-core/skills/ai-ladder/SKILL.md | adding any AI, LLM or ML |
| scope-guard | .aaron-intelligence/plugins/aaeyron-core/skills/scope-guard/SKILL.md | before approving a plan; when adding infrastructure |
| output-auditor | .aaron-intelligence/plugins/aaeyron-core/skills/output-auditor/SKILL.md | after building, before claiming done |
| ship-check | .aaron-intelligence/plugins/aaeyron-core/skills/ship-check/SKILL.md | before deploy, launch or demo |
| viability-check | .aaron-intelligence/plugins/aaeyron-strategy/skills/viability-check/SKILL.md | is the idea worth building: demand, competitors |
| feasibility-check | .aaron-intelligence/plugins/aaeyron-strategy/skills/feasibility-check/SKILL.md | new product, deadline questions |
| sustainability-check | .aaron-intelligence/plugins/aaeyron-strategy/skills/sustainability-check/SKILL.md | running cost, maintainability, footprint |
| reliability-check | .aaron-intelligence/plugins/aaeyron-strategy/skills/reliability-check/SKILL.md | errors, backups, offline, growth, moving hosts |
| privacy-check | .aaron-intelligence/plugins/aaeyron-strategy/skills/privacy-check/SKILL.md | personal data, consent, Data Privacy Act (RA 10173) |
| llm-feature-safety | .aaron-intelligence/plugins/aaeyron-llm/skills/llm-feature-safety/SKILL.md | designing or reviewing an LLM feature |
| llm-eval | .aaron-intelligence/plugins/aaeyron-llm/skills/llm-eval/SKILL.md | measuring AI quality, before shipping AI |
| behavior-insights | .aaron-intelligence/plugins/aaeyron-behavior/skills/behavior-insights/SKILL.md | personas, analytics, user reactions |
| ui-ux-design | .aaron-intelligence/plugins/aaeyron-behavior/skills/ui-ux-design/SKILL.md | designing screens, colors, fonts, design system; reviewing UI/UX and consistency |
| flutter-app | .aaron-intelligence/plugins/aaeyron-mobile/skills/flutter-app/SKILL.md | Flutter apps |
| literature-review | .aaron-intelligence/plugins/aaeyron-research/skills/literature-review/SKILL.md | research papers, RRL, checked citations (based on scite) |
| capstone-paper | .aaron-intelligence/plugins/aaeyron-research/skills/capstone-paper/SKILL.md | BSIT capstone or thesis: title proposal, Chapters 1 to 5, defense |
| plain-writing | .aaron-intelligence/plugins/aaeyron-research/skills/plain-writing/SKILL.md | wording of any research text; run its checker script |

For capstone work you can also act as `.aaron-intelligence/plugins/aaeyron-research/agents/capstone-researcher.md`:
read it and follow its steps.
<!-- aaron-intelligence:end -->
