---
name: llm-feature-safety
description: Safety baseline for any LLM, chatbot, RAG, agent or AI feature inside a web or mobile app. Use when designing or reviewing such a feature, before it ships, or when the user asks "is the chatbot safe", or about prompt injection, AI security, privacy, bias, fairness or guardrails.
---

# llm-feature-safety

Do not trust the AI model: what goes in can be an attack, and what comes out can be
wrong. Apply every item that fits the feature's AI level (from `ai-ladder`). Details for
each item are in `references/checklist.md`; read it when building or reviewing.

## The basic safety list

1. **Server only.** API keys and model calls stay on the server. Never in the browser,
   the mobile app, or a public repo.
2. **Input.** Limit how long the input can be. Keep your own instructions to the model
   separate from user text and from looked-up content. Treat documents, web pages and
   file contents as data, never as instructions (this blocks prompt injection).
3. **Output.** Check structured output against a schema. Escape output before showing it
   as HTML. Never run model output as code, SQL or shell commands.
4. **Give tools as little power as possible (L3 and up).** Few tools, narrow inputs,
   read-only by default. Anything that writes, pays, sends a message or deletes needs the
   user to confirm on screen. Tools follow the same permissions as the user; the model
   never gets admin rights.
5. **Data protection.** Send the model only the fields it needs. Remove or hide personal
   data where possible. Check how long the AI provider keeps the data and whether it
   trains on it. Tell users in plain words that AI processes what they type.
6. **Cost and abuse limits.** Limits on requests per user, maximum tokens, time limits,
   and a monthly spending cap.
7. **When it fails.** Have a clear backup when the model errors, takes too long, or
   returns bad output. The app still works without the AI part.
8. **Honest screens.** Label AI-made content. Show sources for answers from your own data
   (RAG). Make it easy to correct or report a bad answer.
9. **High-risk topics.** For health, legal, money, safety or minors: a narrower scope,
   firmer refusals, and a person reviewing where mistakes could cause harm.
10. **Logs.** Log prompts, outputs, tool calls and costs for fixing problems, with
    personal data removed and a time limit on how long logs are kept.
11. **Fair and open (responsible AI).** Test answers across user groups (names, gender,
    language, region, Taglish) in `llm-eval` and fix gaps. The AI never makes the final
    call on a person (grades, hiring, loans, admission, discipline): a person decides and
    the user can appeal. Explain in plain words what the AI does, what it can't do, and
    that it can be wrong. Do not feed it sensitive traits unless the feature needs them.

## Open source helpers

- `security-and-hardening` (addyosmani): the app around the LLM: input, login, keys, data.
- `differential-review` (Trail of Bits): security review of each change.
- `privacy-check` (this repo): consent and the privacy notice for data sent to the AI.

This skill adds: the risks only LLM features have (prompt injection, data leaks through
the model, unsafe output, runaway cost, unfair answers).

## Output

A checklist with each item marked done, not applicable (with the reason), or missing
(with the fix). Any missing item from 1 to 4 blocks `ship-check`.
