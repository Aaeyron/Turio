---
name: llm-eval
description: Builds and runs a small evaluation set for an LLM or ML feature so quality is measured, not guessed. Use before shipping any AI feature, when changing a prompt, model or retrieval setup, when deciding whether to climb the AI ladder, or when the user asks if the AI is good enough or accurate.
---

# llm-eval

An AI feature that has never been tested (with an eval) is only a demo. The test results
are also the proof `ai-ladder` and `scope-guard` need before anything gets more complex.

## Build the test set

1. Collect **10 to 30 real or realistic inputs**. Mix:
   - normal cases (most of them),
   - unusual cases (empty, very long, another language, Taglish, typos),
   - attack cases (prompt injection, off-topic requests, requests the feature must refuse),
   - cases where the right answer is "I don't know" or "not in our data",
   - fairness pairs: the same case with a different name, gender or language; answers
     should be equally good.
2. For each one, write the **expected answer**, or the **criteria** a good answer meets.
3. Save them as `evals/<feature>.jsonl` in the project, one case per line:
   `{"id": "...", "input": ..., "expected": ..., "criteria": ["..."], "tags": ["edge"]}`

## Choose how to score

| Kind of output | How to score it |
|---|---|
| Label, number, JSON fields | exact match (or close enough) checked by code |
| Free text with known facts | code checks that the required facts are there, plus a scoring guide |
| Open-ended text | a scoring guide applied by a person, or by a model with a written guide that a person spot-checks |
| Search over your data (RAG) | did the right source show up in the top results? Does that source support the answer? |

Set the **passing score** before running (for example 90% of normal cases and 100% of
the cases that must be refused).

## Run it

Write a small script (`evals/run_eval.py` or `.ts`) that runs every case through the real
feature code, scores it, and prints a table and the overall pass rate. Save each run's
results with the prompt version and model name, so runs can be compared.

## Use the result

- Pass → write the score in `DECISIONS.md`; `ship-check` can go ahead.
- Fail → look at the failing cases. Fix in this order: the prompt and examples, then the
  input data, then the search over your data, then a bigger model. Only after all of these
  fail, suggest moving up a level on the AI ladder, using the failing cases as proof.
- Every bug report from real users becomes a new test case.

## Open source helpers

- `verification-before-completion` (superpowers): an AI feature is never done without
  its eval result.
- `observability-and-instrumentation` (addyosmani): log real answers to grow the test set.

This skill adds: the test set, the scoring and the pass mark for AI quality.

## Output

```
Eval: <feature>, <n> cases, pass rate <x>% (threshold <y>%) -> PASS/FAIL
Failures by tag: <counts>
Worst cases: <ids with one-line reason>
Next fix: <the smallest change to try>
```
