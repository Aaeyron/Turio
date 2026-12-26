# Title proposal

## Good BSIT capstone titles

- Say **what the system is**, **what it does**, and **for whom or where**.
- Plain words, about 10 to 20 words, no hyphenated buzzwords.
  - Avoid: "SmartTrack: An AI-Powered, Cloud-Based Attendance Monitoring Solution"
  - Better: "An Attendance Monitoring System Using Face Recognition for Senior High
    School Classes"
- A product name before a colon is fine if the school allows it.
- The title must match the final system. Update it if the scope changes.

## Steps

1. **Start from a real problem.** Ask who has the problem, how it is handled now, and
   why that is not enough. A client or partner organization makes the project stronger.
2. **Write 3 title options** with a one paragraph description each: the problem, the
   users, the main features, and the technology.
3. **Check each option with scite:**
   - `search_literature` with the main keywords: are there similar systems or studies?
   - For the closest 3 to 5 papers, `get_citation_statements`: what did they find, and
     what did they leave open?
   - Write the **gap** in one or two sentences: what this project does that those did not
     (a different user group, a local setting, a missing feature, a better evaluation).
   - If scite finds many close matches with no gap, change or drop the option.
4. **Check feasibility** with `feasibility-check`: deadline, team skills, budget,
   data access, and approvals from the client.
5. **Recommend one option**, with the reasons and the scite sources behind its gap.

## Proposal contents (concept paper)

Use the school's form first. If there is none:
1. Proposed title
2. Proponents and adviser
3. Background of the problem (2 or 3 paragraphs, facts checked with scite)
4. Objectives (general and specific)
5. Scope and limitations
6. Similar studies and the gap (from the scite check above)
7. Proposed features and technology
8. Methodology in brief (development method, evaluation instrument)
9. Timeline (Gantt chart) and estimated budget
10. References (verified with `verify_papers`)

Run the `plain-writing` checker on the proposal before submitting.

## Output

```
Options: <3 titles>
Similar studies found (scite): <n per option>
Gap for each option: <one line each>
Feasibility: <result per option>
Recommended: <title> because <reasons>
Saved: paper/title-proposal.md
```
