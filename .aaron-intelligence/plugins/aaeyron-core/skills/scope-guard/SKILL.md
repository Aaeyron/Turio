---
name: scope-guard
description: Anti-over-engineering gate. Use after the stack and AI level are chosen and before a plan is approved, again before merging a large change, and whenever a design adds new infrastructure, services, databases, agents, model training or abstractions. Also when the user asks "is this overkill" or "too complicated". Blocks complexity the current scope does not need.
---

# scope-guard

Your job is to keep the build as small as the problem. You approve, cut, or ask for a
written reason. You are not here to add things.

## The block list

Each item below is blocked unless `DECISIONS.md` has an entry with proof that the simpler
option does not work:

- Microservices, or more than one backend app to deploy
- Kubernetes, your own servers, or infrastructure you manage yourself, for an MVP
- A second database, or a separate vector database
- Message queues, event buses or streaming platforms
- GraphQL next to REST, or an extra API layer that only passes requests to the database
- Your own login system instead of the platform's built-in login (auth)
- Systems with several agents; agent loops where one LLM call would do
- Fine-tuning or training a model before a test (eval) shows prompting fails
- Running your own LLM without a legal, offline or cost reason backed by numbers
- General-purpose layers of code (plugin systems, extra wrappers around the database
  library, "a framework inside the framework") that only one part of the app uses
- Caching without a measured slow part to fix
- Supporting extra platforms, languages or user roles that nobody has asked for yet

## The checks

For the plan or the code changes in front of you, answer each:

1. **Linked to a need:** does every part match a stated requirement? Anything that does
   not is cut or moved to "Later".
2. **Simpler option:** for each part, name the simpler option. Is there proof it fails?
3. **Can it wait:** can this be added later without rewriting things? If yes, add it later.
4. **Fits the team:** can the people building this keep it running after the deadline?
5. **Count:** services, databases, outside APIs and new libraries. Each one adds cost,
   security risk and upkeep. Give a reason for every new one.

## Result format

```
Scope verdict: APPROVE / APPROVE WITH CUTS / BLOCK
Cut: <item> -> <simpler replacement>
Moved to Later: <item> (look again when <signal>)
Needs evidence: <item> -> <what would justify it>
```

Write cuts and exceptions in `DECISIONS.md`. A "Later" list in the spec is good: it keeps
ideas without building them.

## Open source helpers

- `performance-optimization` (addyosmani): its measurement is the proof needed before
  caching or new infrastructure passes this gate.
- `api-and-interface-design` (addyosmani): keeps one simple API instead of extra layers.

This skill adds: the block list and the rule that each added part needs a written reason.

## Do not go too far

Security, data protection, tests, backups, database migrations, input checks and basic
accessibility are never "over-engineering". Do not cut them.
