---
name: plain-writing
description: Writes and checks research text in plain, natural words that do not read as AI-generated, avoiding fancy terms, hyphenated compound words and dashes unless they are the standard term or come from the source. Use when writing or revising any part of a research paper, thesis, capstone, RRL, abstract or defense script, or when the user says the text sounds like AI.
---

# plain-writing

Research text should sound like a careful student wrote it: clear, simple and exact.
Readers, advisers and AI detectors notice the same habits: big words, hyphenated
compound words, dashes, and filler phrases. Avoid them.

## The rules

1. **Common words.** Use the plain word: "use", not "utilize" or "leverage"; "show",
   not "underscore"; "important", not "crucial" or "pivotal". The full list with plain
   choices is in `references/word-list.md`.
2. **No hyphenated compound words.** Rewrite them:
   - "AI-powered app" → "app that uses AI"
   - "user-friendly interface" → "interface that is easy to use"
   - "real-time updates" → "updates in real time"
   - "web-based system" → "web system" or "system that runs in a web browser"
   - "high-quality data" → "good quality data"
3. **No dashes as punctuation.** No em dashes (—), no en dashes (–) between words, and
   no " - " between words. Use a period, a comma, or parentheses. Number ranges in
   references (pages 10–20) are fine.
4. **No filler.** Remove "It is important to note that", "In today's digital age",
   "plays a crucial role", "a wide range of", "in order to". Start with the fact.
5. **Short sentences.** Mostly 15 to 25 words; never more than 35. One idea per sentence.
6. **Exact, not grand.** Say what was done and found, with numbers: "Respondents rated
   usability 4.32 (Very Good)" instead of "Users found the system highly effective."
7. **Natural rhythm.** Do not start every paragraph the same way. Do not always list
   three things. Do not end paragraphs with a summary sentence that repeats them.
8. **Formal but human.** Use the voice the school asks for (usually "the researchers" or
   "the proponents"). No slang, no rhetorical questions, no exclamation marks.

## When the rule does not apply

Keep a term exactly as it is when:
- **it is the standard term** in the field: ISO/IEC 25010, Input-Process-Output,
  quasi-experimental, cross-sectional, t-test, p-value, e-commerce, human-computer
  interaction, two-factor authentication. The checker already allows the common ones.
- **it comes from the source**: a direct quote in quotation marks (with page or paragraph
  number), a paper or book title, a law or standard name, or a term the cited author
  defines. Keep the source's exact words and spelling.
- **it is a name**: people (Santos-Reyes), products and places (Wi-Fi, COVID-19).

Add any other standard or source term to `research/allowed-terms.txt`, one per line,
with a comment line saying where it comes from:
```
# from Davis (1989), Technology Acceptance Model
perceived ease of use
```

## Check every draft

Run the checker on each file before handing it over:
```
python <this skill's folder>/scripts/check_writing.py paper/chapter-1.md --allow-file research/allowed-terms.txt
```
It skips quotes, citations, links, code and the reference list. Fix every flagged item,
or add it to `research/allowed-terms.txt` only if it is standard or from a source. Run
it again until it reports "No wording problems found." If you cannot run scripts, go
through `references/word-list.md` by hand.

## Open source helpers

None needed: no open source skill checks for wording that reads as AI written. The
checker script in `scripts/` is this skill's own work.

## Output

```
Files checked: <list>
Flagged: <n> -> fixed <n>, kept as standard or source terms <n> (<list>)
Checker result: No wording problems found / <remaining items and why>
```
