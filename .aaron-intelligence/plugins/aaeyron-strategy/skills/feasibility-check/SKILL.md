---
name: feasibility-check
description: Checks whether a product idea or big feature can realistically be built with the time, people, skills, budget and data available, and cuts it down to a buildable MVP. Use at the start of a new product, hackathon, capstone or client project, or when the user asks if something is possible, realistic or doable by a deadline.
---

# feasibility-check

Answer honestly: "can this be built, by these people, by this date, for this money?"
Then shape the idea into something that can.

## Find out (ask only what is missing)

- The deadline, and how many hours per week are available
- Who builds it and what they already know
- Monthly budget (hosting, APIs, devices)
- Data: does the needed data exist, can you get it, and is it legal to use?
- Things you depend on: outside APIs, hardware, approvals, app store review

## Rate five risks

| Risk | Question | Rating |
|---|---|---|
| Technical | Has anyone built something like this with these tools? Is any part unknown? | low / med / high |
| Data | Do we have the data, in the right form and amount, with permission? | |
| Time | Do the tasks fit the available hours, with 30% extra time for surprises? | |
| Skill | Does the team know the tools, or must they learn something before they can finish? | |
| Outside | API limits, pricing, approvals, app store review times | |

For every high risk, suggest a **spike**: the smallest test (an hour to a day) that
proves the risky part works or shows it does not. Spikes run first.

## Cut it down to an MVP

1. List every feature the user mentioned.
2. Mark each one: **must** (the product fails without it), **should**, or **later**.
3. The MVP is the musts only, each in its smallest version.
4. Estimate the musts in half-days. If they don't fit with the extra time, cut again, or
   say plainly that the deadline is not realistic and what would make it realistic.

## Open source helpers

- `/grill-me` (Matt Pocock, typed by the user): a longer interview when the idea is unclear.
- `viability-check` (this repo) runs first: is the idea worth building at all?

This skill adds: the five risk ratings and the cut down MVP.

## Output

```
Feasibility: GO / GO WITH CUTS / NOT AS SCOPED
Risks: <table>
Spikes first: <list>
MVP: <musts>
Later: <list>
Estimate: <half-days> vs available <half-days>
```

Write what is in and out of the MVP in `DECISIONS.md`. Then go to `stack-decider`.
