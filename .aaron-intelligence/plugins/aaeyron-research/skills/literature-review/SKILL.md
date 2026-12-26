---
name: literature-review
description: Deep research on academic papers and a Review of Related Literature (RRL) built on scite (scite.ai), with every source and claim checked through Smart Citations. Use when the user asks for related literature or studies, an RRL, sources or citations for a paper, thesis or BSIT capstone, a research gap, or whether studies support or contradict a claim.
---

# literature-review

All research in this skill is based on **scite**. scite shows how later studies cite a
paper (**supporting**, **contrasting** or **mentioning**: its Smart Citations), and it
checks references for retractions, wrong DOIs and predatory journals. Every source and
every claim goes through it.

## Step 0: Make sure scite is connected

Look for the scite tools (names like `search_literature`, `get_citation_statements`,
`check_claim`, `verify_papers`). Tool names can change; use whatever scite tools are
available.

- **Connected:** continue.
- **Not connected:** stop and show the user how to connect it
  (`references/rrl-guide.md`, "Connect scite"; it needs a scite paid plan or free trial).
  Continue without scite **only if the user says so**. Then mark every source
  "not checked with scite" and tell the user to check them in scite before submitting.

## Step 1: Set the research questions

Write 2 to 4 research questions from the topic (for a capstone, from the statement of
the problem). List keywords, synonyms and related terms, including local terms (for
example the Philippine name of an agency or program).

## Step 2: Deep search with scite

Write the search plan in `research/search-log.md` first (template in
`references/rrl-guide.md`). Then, for each question:

1. **Search:** `search_literature` with each keyword set. Usually the last 5 to 10 years;
   older only for original theories and models. Include local (Philippine) and foreign
   studies.
2. **Screen:** read titles, abstracts and the excerpts scite returns. Keep what answers a
   question. Log the counts: found, duplicates, screened, kept.
3. **Follow the citations (snowballing):** for the 3 to 5 most relevant papers, use
   `citation_graph` or `get_citation_statements` to find the papers they cite and the
   newer papers that cite them. Screen those the same way.
4. **Read:** `read_fulltext` or `get_pdf_link` for every paper you will quote or take a
   number from. Otherwise read at least the abstract and the citation statements.
5. **Keep a collection:** if available, save kept papers with `create_collection` so the
   team can open them in scite.

Repeat until new searches return mostly papers you already have.

## Step 3: Check each source

For each kept paper, record from scite:
- Smart Citation counts: supporting, contrasting, mentioning,
- retractions, corrections or editorial notices,
- the journal or venue, and whether it is peer reviewed.

Drop retracted and predatory sources. When a finding has contrasting citations, read
those statements and report both sides.

## Step 4: Synthesis matrix

Fill `research/synthesis-matrix.md` (template in `references/rrl-guide.md`): author and
year, purpose, method and sample, key findings, scite counts, notices, theme, and how it
relates to the study.

## Step 5: Synthesize by theme

Group the matrix by theme, not by paper. For each theme: what studies agree on (with
their citations), where they disagree and why, and what is still missing. The missing
parts become the **research gap** the study fills. Check the main claims of each theme
with `check_claim`.

## Step 6: Write

Write `research/rrl.md` in the school's structure (default: the Philippine format in
`references/rrl-guide.md`), in APA 7th edition unless the school says otherwise.
Paraphrase in plain words and cite. Quote only with a page or paragraph number.
Follow the `plain-writing` skill, and run its checker on the file.

## Step 7: Verify before handing over

1. `verify_papers` on the full reference list (in batches of up to 20).
2. `check_claim` on every sentence that states a fact from a source.
3. Every in-text citation has one reference entry, and every entry is cited.
4. `bibliography` to export the list (APA, BibTeX or RIS); then check capitals, italics
   and DOI links by hand.

## Open source helpers

- `citation-management` (K-Dense): exact details (authors, year, DOI) for sources scite
  does not index, such as books and local theses. It never replaces scite's check.

This skill adds: the scite based search and checks, the PH RRL format and the synthesis.

## Honesty rules (never break these)

- Never invent a paper, author, year, DOI, quote, page number or finding. If scite finds
  no source for a claim, say so and remove the claim.
- Cite only what you have read through scite (abstract and citation statements at
  least; full text for quotes and numbers).
- Report contrasting evidence; never hide studies that disagree.
- Remind the user once to follow the school's rules on AI use, and to read the key
  papers themselves. They must understand and defend every source.

## Output

```
scite: connected / not connected (user chose to continue: yes/no)
Questions: <list>
Search: <n> searches, found <n> -> kept <n> (snowballing added <n>)
Checked with scite: <n of n>; retracted or predatory removed: <n>; with contrasting citations: <n>
Themes: <list>
Research gap: <one or two sentences>
Claims checked: <n>; references verified: <n of n>; problems fixed: <list or none>
Wording check: clean / <items left>
Saved: research/search-log.md, research/synthesis-matrix.md, research/rrl.md
```
