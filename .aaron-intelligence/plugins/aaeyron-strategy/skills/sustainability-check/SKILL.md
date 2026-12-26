---
name: sustainability-check
description: Estimates the running cost, maintenance load and environmental footprint of an app or AI feature, and suggests cheaper, greener, easier-to-maintain options. Use before launch, when adding LLM or ML features, when choosing paid services, or when the user asks how much it costs to run, "is it too expensive", or whether it can be maintained.
---

# sustainability-check

A product is not done if it cannot pay its bills, or if nobody can keep it running after
the builder leaves. Check three things: money, upkeep (maintainability) and environmental impact.

## 1. Money: monthly running cost

Make a small table and write down your assumptions (users per month, requests per user):

| Item | Unit price (check the provider's current pricing page) | Usage | Monthly |
|---|---|---|---|
| Hosting | | | |
| Database / storage | | | |
| LLM tokens: input + output | | requests x tokens | |
| Embeddings (turning text into vectors for AI search) | | | |
| Other APIs | | | |

Always look up today's prices instead of guessing. Mark any number you could not check.

Ways to lower AI costs, cheapest first:
- Don't call the LLM when plain code (L0) can answer (see `ai-ladder`).
- Use the smallest model that passes `llm-eval`.
- Save and reuse answers to identical requests; limit output tokens; send less text.
- Group jobs that are not urgent and run them together.
- Set a hard monthly spending limit and limits on requests per user.

## 2. Upkeep and maintainability: who keeps it running

- If the builder is gone, can one other person run, deploy and fix it using only the README?
- How many libraries it depends on, and how many are no longer updated or still early
  versions (before 1.0).
- Free plans that pause or end (projects that sleep when unused), and what happens then.
- For client work: accounts are owned by the client or organization, not a personal account.
- Backups, and how to restore them (tested in `reliability-check`).
- Code health: a linter runs in CI; tests cover the main flows; no file so long or
  tangled that only its author can change it (`code-review-and-quality` finds these).
- Handover: the README explains setup, deploy and common fixes; big decisions are in
  `DECISIONS.md` so the next person knows why.

## 3. Environmental impact: greener choices

- Smaller models and fewer AI calls (the same steps that cut cost).
- For low traffic, avoid servers that run all the time; use serverless hosting or hosting
  that shuts down when unused.
- Compress images, load media only when needed, and cache pages that don't change.
- Host in a region close to the users.

## Open source helpers

- `performance-optimization` (addyosmani): make it use less compute before paying for more.
- `documentation-and-adrs` (addyosmani): handover docs and decision records.
- `code-review-and-quality` (addyosmani): finds code that is hard to maintain.

This skill adds: monthly cost, upkeep, maintainability and environmental impact, in numbers.

## Output

```
Monthly cost (at <N> users): ~<amount>, biggest driver: <item>
Cost risks: <list>, with limits set: yes/no
Maintenance risks: <list>, handover ready: yes/no
Greener / cheaper options: <list>
```

Write the accepted costs and limits in `DECISIONS.md`.
