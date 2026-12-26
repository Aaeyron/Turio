# RRL guide: templates and setup

## Connect scite

scite needs a **paid plan or a free trial**. Usage is limited per month by plan.

- **Claude (web or desktop):** open the connectors directory, find **Scite**, select
  Connect, and sign in.
- **Claude Code:** add the scite server, then sign in when asked:
  ```
  claude mcp add --transport http scite https://api.scite.ai/mcp
  ```
  Run `/mcp` inside Claude Code to finish signing in.
- **Other assistants:** connect any MCP client to `https://api.scite.ai/mcp` (it signs
  in with OAuth). Setup steps: scite.ai/mcp and docs.scite.ai.

If a scite tool says the monthly allowance is used up, tell the user. Continue with web
search only if they agree, and mark those sources "not checked with scite".

## scite tools and when to use them

Names as of 2026; scite may rename or add tools, so use the ones you see.

| Tool | Use it to |
|---|---|
| `search_literature` | find papers by keywords; returns details, excerpts and Smart Citations |
| `get_citation_statements` | read what later studies say about one paper (supporting, contrasting, mentioning) |
| `citation_graph` | find the papers a paper cites and the newer papers that cite it |
| `read_fulltext` | read the body of a paper, page by page (when its license allows) |
| `get_pdf_link` | get an open access PDF link |
| `check_claim` | test up to 20 claims against what papers actually say |
| `verify_papers` | check up to 20 references: real, correct DOI, retracted, predatory |
| `bibliography` | export references as APA, BibTeX, RIS, EndNote or CSV |
| `bibliometrics`, `citation_dynamics` | see how much and how recently a paper is cited |
| `create_collection` | save the project's papers in scite for the team |

If a tool says the full text is not available (`contentDenied`), use the abstract and
citation statements, and do not quote or take numbers from the full text.

## What scite does not cover

scite covers scholarly papers. Some capstone facts come from other official sources:
laws (for example the Data Privacy Act of 2012), standards (ISO/IEC), government
statistics (PSA, DepEd, CHED) and the organization being studied. Use the official
source directly, cite it, and label it as an official source. Never use blogs or
AI-written sites as sources.

## Philippine RRL structure (common default)

Follow the school or adviser's template first. If there is none, use:

1. **Related Literature:** books, articles, official reports, laws and standards.
   - Foreign literature
   - Local (Philippine) literature
2. **Related Studies:** research papers, theses and journal studies.
   - Foreign studies
   - Local studies
3. **Synthesis:** how the sources connect, where they agree and disagree, and the gap
   this study fills.
4. **Theoretical framework:** the theory or model the study stands on (for example the
   Technology Acceptance Model, or ISO/IEC 25010 for software quality).
5. **Conceptual framework:** usually an Input-Process-Output (IPO) diagram of the study.
6. **Definition of terms** (if the school puts it in this chapter).

Within each part, group by theme. Each paragraph: the theme sentence, what two or more
sources found, how they compare, and why it matters for this study.

## Synthesis matrix

| # | Author (year) | Title | Purpose | Method / sample | Key findings | scite: supporting / contrasting / mentioning | Retraction or notice | Theme | How it relates to our study |
|---|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | none | | |

## Search log

```
Date: <date>
Question: <research question>
Tool: <scite search_literature, or citation_graph for snowballing from a paper>
Search string: <exact words and operators>
Filters: <years, language, type>
Results: <n>   Kept after title/abstract: <n>   Kept after full read: <n>
```

At the end, total the counts: found, duplicates removed, screened, excluded (with
reasons), included. This is the same idea as a PRISMA flow, in a simpler form.

## APA 7th edition quick examples

- Journal article:
  Author, A. A., & Author, B. B. (Year). Title of the article. *Journal Name, volume*(issue), pages. https://doi.org/xxxx
- In-text: (Santos & Reyes, 2023) or Santos and Reyes (2023) found that ...
- Three or more authors: (Cruz et al., 2022).
- Website or report: Organization. (Year, Month Day). *Title*. Site Name. URL

Use scite's `bibliography` tool to export the list, then check it by hand: capitals in
titles, italics, DOIs as links.

## Phrases for writing the synthesis

- Agreement: "Several studies found that ... (A, 2021; B, 2023)."
- Disagreement: "While A (2021) reported ..., B (2023) found the opposite, possibly because ..."
- Gap: "However, no study has yet examined ... in the context of ..."
- Link to this study: "This gap is addressed by the present study, which ..."
