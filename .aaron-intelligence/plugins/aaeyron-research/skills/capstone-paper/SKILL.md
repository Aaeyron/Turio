---
name: capstone-paper
description: Plans and writes a BSIT capstone or thesis paper (title proposal, Chapters 1 to 5, appendices, defense) that matches the system actually built, with every cited fact researched and checked through scite. Use when the user works on a capstone or thesis, a title proposal, statement of the problem, methodology, system design, testing, evaluation, results, conclusions, or a defense.
---

# capstone-paper

A BSIT capstone has two parts: a working system and a paper that explains it. The paper
must describe the real system, and every fact it cites must come from research done
through **scite**. Write it in plain words that the team can explain and defend.

## Before writing

1. **The school's template wins.** Ask for the department's format, citation style,
   chapter titles and page rules. Use `references/chapters.md` only when there is none.
2. **Read the project:** `DECISIONS.md`, `SPEC.md`, the README and the code. Objectives,
   scope, features, tools and methods in the paper must match what was really built.
   If the paper and the system disagree, tell the user. Never describe a feature,
   test or method that does not exist.
3. **Check scite** the same way as `literature-review` Step 0. All research for this
   paper goes through scite; official sources (laws, standards, government statistics,
   the client's own records) are used only for facts scite does not cover.

## The parts, in order

Details for each part are in `references/chapters.md`; the title stage is in
`references/title-proposal.md`.

1. **Title proposal:** 3 title options, each checked with scite for similar studies and
   a real gap, then `feasibility-check` for time, skills and budget.
2. **Chapter 1, the problem:** background facts found with `search_literature` and
   checked with `check_claim`; one general problem with specific questions that Chapter 4
   answers in order; measurable objectives; scope and limitations taken from
   `DECISIONS.md` (including its "Later" list).
3. **Chapter 2, RRL:** run the `literature-review` skill. Do not write Chapter 2 without it.
4. **Chapter 3, methodology:** research design; the development method actually used;
   requirements; system design diagrams; testing plan; respondents, instruments and
   statistics. For each method and instrument, find its original source with scite and
   cite it.
5. **Chapter 4, results and discussion:** one section per specific question, with real
   test results and survey data, then compared with the RRL. Use
   `get_citation_statements` on the studies you compare with, so you report what they
   really found.
6. **Chapter 5:** summary of findings, one conclusion per specific question, and
   recommendations that follow from the findings and the "Later" list.
7. **Appendices:** the items the school requires (list in `references/chapters.md`).
8. **Defense:** see below.

## Evaluation (common in BSIT)

- Software quality: ISO/IEC 25010. Ask which edition the school uses (2011 or 2023).
- Usability: System Usability Scale (SUS).
- Acceptance: Technology Acceptance Model (TAM).
- Testing evidence: unit, integration, system and user acceptance tests (UAT).
- AI features: the `llm-eval` results.

Results must come from real respondents and real test runs. **Never make up survey
answers, scores, respondents, test cases or results.** If data is missing, leave clear
placeholders like `[weighted mean from survey]` and list the data still needed.

## Writing

Every chapter follows the `plain-writing` skill. Run its checker on each chapter file and
fix every flagged item before handing it over. Keep standard terms (ISO/IEC 25010,
quasi-experimental, t-test) and words quoted from sources as they are.

## Defense preparation

From the finished paper, list 15 to 25 likely panel questions: scope, why this method,
sample size, how the system was tested, security and data privacy, AI accuracy,
limitations, cost, and future work. Give each a short answer in plain words that points
to the page, table, figure or scite-checked source that supports it.

## Honesty rules

- Cite only sources found and checked through scite (or official sources, labeled).
- Never invent a source, quote, statistic, respondent, test result or feature.
- Write about the method the team really used, even if it was not the one planned.
- The team must understand every sentence. Offer drafts and explanations, and remind
  them once to follow the school's rules on AI use.
- Respondent data follows the Data Privacy Act of 2012: consent forms, no names in the
  paper, and safe storage.

## Open source helpers

- `statistical-analysis` (K-Dense): choosing and running the test for Chapter 4.
- `peer-review` (K-Dense): a critique of the full draft before the defense.
- `viability-check` (this repo): the problem, related systems and significance for a title.
- `privacy-check` (this repo): ethical considerations and the respondents' consent form.

This skill adds: the BSIT chapter format, ISO/IEC 25010, SUS and TAM, and a paper that
matches the system that was really built.

## Output

```
Template: <school template / default>
scite: connected / not connected (user chose to continue: yes/no)
Matches the system: yes / gaps: <list>
Parts drafted: <list>
Cited facts checked with scite: <n of n>; official sources used: <list>
Instruments and their sources: <list>
Data still needed: <list>
Wording check: clean / <items left>
Panel questions prepared: <n>
Saved: <file names>
```

Save chapters as `paper/chapter-1.md` to `paper/chapter-5.md`, and the proposal as
`paper/title-proposal.md`, unless the user uses another format.
