# BSIT capstone chapters: the common default

Many Philippine BSIT capstones use this five chapter format. Always follow the school's
or adviser's template first; this is only the fallback. Every cited fact is found and
checked with scite (see the `literature-review` skill). Facts from laws, standards,
government statistics or the client's records cite those official sources directly.

## Front matter
Title page, approval sheet, abstract (150 to 250 words: problem, method, main results,
conclusion), acknowledgment, table of contents, lists of tables and figures.

## Chapter 1: The Problem and Its Background
1. **Introduction:** the situation and why it matters. Each fact is cited and checked
   with `check_claim`.
2. **Background of the study:** the client or users, and how the work is done now.
   Describe the current process (a short flowchart helps).
3. **Statement of the problem:** one general problem, then 3 to 5 specific questions.
   Each is answered in Chapter 4 and concluded in Chapter 5. In BSIT papers they usually
   cover: the problems with the current process, the features needed, how the system
   was developed and tested, and how users rate it (for example with ISO/IEC 25010).
4. **Objectives:** one general objective, and specific objectives that are measurable.
   Each specific question has a matching objective.
5. **Scope and limitations:** the users and their roles, the features (modules), the
   platform, the place and the time, and what the system does not do. Take it from
   `DECISIONS.md` and the spec.
6. **Significance of the study:** who benefits and how (the client, users, the school,
   future researchers).
7. **Definition of terms:** conceptual (from a source) and operational (how this study
   uses the term). Plain words; cite the source of each conceptual definition.

## Chapter 2: Review of Related Literature and Studies
Made with the `literature-review` skill: foreign and local literature, foreign and
local studies, synthesis and research gap, theoretical framework, and conceptual
framework (an Input-Process-Output diagram is common).

## Chapter 3: Methodology
1. **Research design:** usually descriptive and developmental (building a system and
   describing its evaluation), or quasi-experimental when comparing before and after.
   Cite a methods source found with scite.
2. **Development method:** the one really used: Agile (Scrum sprints), iterative
   prototyping, Rapid Application Development, or waterfall. Describe what happened in
   each phase, with dates. Cite the method's source.
3. **Requirements:** functional requirements (what the system does, per user role) and
   non-functional requirements (speed, security, availability, devices supported).
   Say how they were gathered: interviews, observation, surveys, documents.
4. **System design:** the diagrams the school expects, usually:
   - context diagram and data flow diagrams (level 0 and 1),
   - use case diagram (actors and what each can do),
   - entity relationship diagram (ERD) and the data dictionary,
   - system architecture (front end, back end, database, outside services, AI parts),
   - flowcharts or activity diagrams for the main processes,
   - screen designs (from `ui-ux-design`).
5. **Tools and technology:** hardware and software used, with versions. Take them
   from `DECISIONS.md`; do not list tools that were not used.
6. **Testing:** unit, integration and system tests (with the test cases in an appendix),
   then user acceptance testing (UAT) with the client.
7. **Respondents and sampling:** who (IT experts and end users are common), how many,
   and how they were chosen (purposive, random, stratified). If Slovin's formula is
   used, n = N / (1 + N·e²); some panels question it, so explain the sample size.
8. **Research instruments:** the survey and tests below, with their original sources
   found through scite.
9. **Data gathering procedure:** step by step, with permission letters and consent forms.
10. **Statistical treatment:** the formulas used (below).
11. **Ethical considerations:** consent, privacy under the Data Privacy Act of 2012, and
    how data is stored and deleted.

## Chapter 4: Results and Discussion
One section per specific question, in order:
- the current process problems found,
- the system that was built: modules and screens with short descriptions,
- the test results (pass and fail counts, issues fixed),
- the evaluation results: a table per ISO/IEC 25010 characteristic or SUS, with the
  mean, standard deviation and interpretation,
- discussion: how the results compare with the related studies. Check what those
  studies found with `get_citation_statements` before comparing.

## Chapter 5: Summary, Conclusions and Recommendations
- **Summary of findings:** one short paragraph per specific question, with the key numbers.
- **Conclusions:** the answer to each question in plain words, without repeating all the
  numbers.
- **Recommendations:** for the client, the users and future researchers, based on the
  findings and the "Later" list in `DECISIONS.md`.

## Appendices (common)
Letters of permission and consent forms, the survey questionnaire, interview guide, test
cases and results, the user manual, Gantt chart, budget or cost, sample source code
(only if required), the proofreader's or grammarian's certificate, the similarity
(plagiarism) check result, and the curriculum vitae of each member.

## Instruments
Find and cite the original source of each with scite.

**ISO/IEC 25010 (software product quality).**
- 2011 edition, 8 characteristics: functional suitability, performance efficiency,
  compatibility, usability, reliability, security, maintainability, portability.
- 2023 edition, 9 characteristics: functional suitability, performance efficiency,
  compatibility, interaction capability (was usability), reliability, security,
  maintainability, flexibility (was portability), safety.
- Use the edition the school asks for. Usually rated on a 5 point Likert scale by IT
  experts and end users. Cite the ISO standard itself as an official source.
- Evidence for each characteristic from the Aaron Intelligence checks (use their Output
  blocks in Chapter 3 or 4, alongside the survey):

| Characteristic | Evidence from |
|---|---|
| Functional suitability | `output-auditor`, tests |
| Performance efficiency | `performance-optimization` measurements |
| Compatibility | `ui-ux-design` checklist part 9 (browsers, devices) |
| Usability / interaction capability | `ui-ux-design` review, SUS |
| Reliability | `reliability-check` |
| Security | `security-and-hardening`, `ship-check`, `privacy-check` |
| Maintainability | `sustainability-check` (upkeep and maintainability) |
| Portability / flexibility | `reliability-check` (moving out plan) |
| Safety (2023) | `llm-feature-safety` for AI features, `privacy-check` |

**System Usability Scale (SUS).** 10 statements, 1 to 5 scale. Score: for odd items
subtract 1; for even items subtract the answer from 5; add them and multiply by 2.5
(0 to 100). About 68 is average; above that is better than average. Find Brooke's
original SUS paper and later validation studies with scite.

**Technology Acceptance Model (TAM).** Perceived usefulness, perceived ease of use,
attitude and intention to use, on a Likert scale. Find Davis's original TAM paper with
scite, and keep its construct names exactly as written.

**AI features.** Report the `llm-eval` test set: number of cases, pass rate, and the
threshold set before testing.

## Statistics
- **Weighted mean:** x̄ = Σ(f·w) / N, where f is how many chose an answer, w its weight,
  and N the number of respondents.
- **Common 5 point interpretation:**

  | Range | Interpretation |
  |---|---|
  | 4.21 to 5.00 | Strongly agree / Excellent |
  | 3.41 to 4.20 | Agree / Very good |
  | 2.61 to 3.40 | Neutral / Good |
  | 1.81 to 2.60 | Disagree / Fair |
  | 1.00 to 1.80 | Strongly disagree / Poor |

- **Standard deviation** next to each mean, to show how much answers varied.
- **Percentage:** P = (f / N) × 100 for profile questions.
- **Comparing two groups or before and after:** a t-test (or Mann-Whitney or Wilcoxon if
  the data is not normal). Ask the adviser or the school's statistician which test is
  expected.
