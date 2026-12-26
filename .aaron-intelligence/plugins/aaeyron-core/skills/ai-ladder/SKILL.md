---
name: ai-ladder
description: Decides how much AI a feature really needs, from no AI to rules, one LLM call, RAG, tool calling, an agent, fine-tuning or a custom-trained ML model. Use whenever a request adds AI, an LLM, a chatbot, recommendations, classification, prediction or machine learning to an app, before designing it.
---

# ai-ladder

Always use the lowest level that does the job. Move up a level only when there is proof
that the lower level is not good enough.

## The levels

| Level | What it is | Move up to it only when |
|---|---|---|
| L0 | No AI: rules, filters, SQL, search, sorting | always try this first |
| L1 | One LLM call that returns structured data (JSON) | rules cannot handle the language, unclear wording or judgement |
| L2 | RAG: first look up your own data, then make one LLM call | the answer depends on your own data, documents or records |
| L3 | Tool calling: the LLM can run your functions | it must get live data or take an action |
| L4 | One agent: the LLM plans and makes several tool calls | the steps cannot be known in advance |
| L5 | Fine-tune or shrink (distil) a small model | tests (evals) show L1 to L3 fail, or cost or speed at scale demands it |
| L6 | Train your own ML model | you have labeled data and a clear target that prompting cannot reach |

Systems with several agents are not a level. They need a written exception from
`scope-guard`, with proof.

Classic machine learning (scikit-learn, gradient boosting) often does better than an LLM
at predicting numbers, ranking, or sorting table data into labels. If the input is a table
and the output is a number or a label, consider a small classic model (L6) before L1. That
is "training", but it is cheap.

## Steps

1. **Describe the job in one sentence:** the input, the output, and who sees the output.
2. **Try L0 on paper.** Write the rule or query that would do it. If it handles most
   cases, ship L0 and stop.
3. **Pick the lowest level** that could likely work. Write why each lower level fails.
4. **Decide what a wrong answer costs.** What happens when the AI is wrong? If a wrong
   answer could hurt someone, lose money, or do something that cannot be undone, a person
   must confirm before it happens.
5. **Plan the test now** (pass it to `llm-eval`): 10 to 30 real examples with the expected
   answers and a passing score. No test, no moving up.
6. **Write it down** in `DECISIONS.md`: the level chosen, the lower level that was turned
   down, and the sign that would mean moving up (for example: "move to L2 if more than 20%
   of test answers need facts from our catalog").

## Default setup for each level (matches stack-decider)

- L1: run on the server, ask for structured output with a schema, check the JSON, set a
  time limit and retry once.
- L2: pgvector in the existing Postgres database; split documents by meaning (headings,
  paragraphs); store where each piece came from and show those sources in the answer.
- L3: few tools with narrow inputs; read-only tools first; tools that change data need the
  user to confirm.
- L4: a maximum number of steps, a maximum cost per run, and a full log of every step.
- L5 and L6: use `trl-training` or a classic ML notebook; run the model as one small
  Python service.

## Open source helpers

- `trl-training` (Hugging Face): does the training, only at L5 or L6.

This skill adds: the decision of how much AI is needed, proven by an eval at each step.

## Output

A short block for the user:

```
AI level: L1 (one LLM call, JSON output)
Rejected: L0 because <reason>
Wrong-output cost: low / medium / high -> <how we limit the harm>
Eval: <n> examples, pass if <threshold>
Climb when: <signal>
```

Then continue to `scope-guard`.
