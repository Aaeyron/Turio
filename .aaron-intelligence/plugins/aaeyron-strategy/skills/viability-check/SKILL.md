---
name: viability-check
description: Checks whether an app idea is worth building: real demand, who has the problem, what they use today, competitors, and the one reason users would switch. Finds the cheapest test for the riskiest guess. Use at the start of a new product, capstone title or client project, or when the user asks "will people use this", "is this a good idea", or who the competitors are.
---

# viability-check

`feasibility-check` asks "can we build it?" This skill asks "should we?" An app that
works but solves no real problem fails users, clients and capstone panels alike. Answer
with evidence, not hope.

## 1. The problem, in one sentence

Write it as: "<who> struggles to <do what> because <why>, and today they <current
workaround>." If you cannot fill in every part, the idea is not ready: ask the user.

## 2. Evidence that the problem is real

Collect at least two kinds. Mark each one strong or weak.

| Evidence | Strong when |
|---|---|
| Talks with likely users | 5 or more people describe the problem without being led |
| Complaints already out there | reviews of other apps, forum posts, group chats, news |
| Numbers | counts from the client or school (for example, 300 students queue daily) |
| Studies | for capstone work, studies found with `literature-review` (scite) |
| Someone already pays or spends time | money, hours or a messy spreadsheet spent on it today |

Never invent quotes, numbers or users. If there is no evidence yet, say so and plan the
test in step 5.

## 3. What people use today (competitors)

Search the web for real alternatives: apps, websites, spreadsheets, paper forms, group
chats, doing nothing. List 3 to 6, each with its source link.

| Alternative | What it does well | What it lacks for our users | Price |
|---|---|---|---|

Then write the **one reason to switch**: the single thing ours does clearly better for
these users (faster, cheaper, offline, in Filipino, made for this school's process). "It
has AI" is not a reason by itself.

If a strong free alternative already does the job, say so plainly and suggest a sharper
angle, a narrower user group, or a different idea.

## 4. Rate four questions

| Question | Rating |
|---|---|
| **Desirable:** do the users want this enough to change habits? | strong / unclear / weak |
| **Different:** is the reason to switch clear and true? | |
| **Reachable:** can we get it to the first 20 users (a school, a client, a group)? | |
| **Worth it:** does the value cover the cost and effort (with `sustainability-check` numbers for products; the panel's "significance of the study" for capstones)? | |

## 5. Test the riskiest guess first

Name the one guess that, if wrong, sinks the idea. Pick the cheapest test, smallest first:

- 5 short user talks with the same 3 questions
- a one-page mockup or clickable prototype shown to 5 users
- a sign-up form or landing page, counting real sign-ups
- a manual version ("concierge"): do the job by hand for a week before building it

Write the test, the pass mark (for example, 3 of 5 users say they would use it weekly),
and the date. Tests run before the build, like spikes in `feasibility-check`.

## For capstone and thesis work

- Step 1 becomes the background and the statement of the problem.
- Steps 2 and 3 become the significance of the study and part of the RRL: competitors are
  "related systems". Cite real ones only.
- The beneficiaries named in step 1 are the respondents for evaluation in Chapter 4.

## Open source helpers

- `idea-refine` (addyosmani): widen and then sharpen a vague idea before this check.
- `/grill-me` (Matt Pocock, typed by the user): a deep interview about the idea.
- `literature-review` (this repo): studies that show the problem exists.

This skill adds: real evidence, a competitor table with sources, the one reason to
switch, and a cheap test with a pass mark before any code.

## Output

```
Viability: STRONG / NEEDS PROOF / WEAK
Problem: <one sentence>
Evidence: <items, strong or weak>
Alternatives: <3 to 6, with links>
Reason to switch: <one line>
Ratings: desirable <>, different <>, reachable <>, worth it <>
Riskiest guess: <guess> -> test: <test>, pass mark: <mark>, by: <date>
```

Write the verdict and the riskiest guess in `DECISIONS.md`. STRONG or NEEDS PROOF (with
the test planned) goes on to `feasibility-check` or `stack-decider`. WEAK stops and
offers sharper options.
