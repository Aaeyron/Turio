---
name: behavior-insights
description: Works out who will use the product and how they will really behave, including with AI features, then defines what to measure. Use when planning a new product or feature, designing onboarding or AI interactions, adding analytics, reading user feedback, or when the user asks how users will react, use, or misuse something.
---

# behavior-insights

Products fail when they are built for an imagined user. Base the plan on real people,
predict the behavior that matters, and decide how you will find out if you were right.

## 1. User profiles (personas): 2 or 3, short

For each: who they are, the main thing they need the product for, their device and
internet connection, how comfortable they are with apps and with AI, and what would make
them give up. Base them on what the user told you or on real interviews. Mark guesses as
guesses.

## 2. Predict behavior

For the main flow, write what each persona will most likely do, including:
- where they hesitate or leave (forced sign-up, long forms, slow pages),
- how they treat AI answers: trust them too much, ignore them, or try to break them,
- what they type into an AI box (short, vague, in Taglish or another mix, with typos),
- ways people might misuse it (spam, copying data in bulk, tricking the AI, fake accounts).

Pass the AI-related predictions to `llm-eval` as test cases, and to `llm-feature-safety`.

## 3. Design for it

For each risky behavior, add one small design fix: a good default, a hint, an example of
what to type, a confirmation step, an undo, a "was this helpful?" button.

## 4. Measure

Define 5 to 10 analytics events, no more:

| Event | When it is recorded | Details saved | Question it answers |
|---|---|---|---|
| signup_completed | account created | method | Does sign-up work? |
| ai_suggestion_shown | AI answer shown | feature, latency_ms | Is the AI used? |
| ai_suggestion_accepted | user keeps or uses it | feature | Is the AI useful? |

Never put personal data in event details. Pick one **north-star metric** (the one number
that goes up only when users get real value) and one **guardrail metric** (a number that
warns you when something goes wrong, for example the error or complaint rate).

## 5. Learn

After launch: compare real events with the predictions, read feedback and failed AI
conversations every week, and turn what you find into tasks and new test cases.

## Open source helpers

- `observability-and-instrumentation` (addyosmani): logs, metrics and alerts in code.

This skill adds: which user actions matter, the personas, and what to learn from them.

## Output

The personas, the behavior predictions with their design fixes, the event table, and the
north-star and guardrail metrics. Save it as `docs/behavior.md` in the project.
