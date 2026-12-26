#!/usr/bin/env python3
"""Check research writing for wording that reads as AI-generated.

  python check_writing.py paper/chapter-1.md research/rrl.md
  python check_writing.py --allow "user-centered" --allow-file research/allowed-terms.txt FILE...
  python check_writing.py --self-test

Flags: hyphenated compound words (unless they are standard terms), em dashes and dashes
used as punctuation, overused "AI words" and filler phrases, and very long sentences.
Skips: text inside quotation marks (direct quotes from a source), in-text citations,
URLs and DOIs, code blocks, tables of numbers, and everything under a References or
Bibliography heading. Exit code 1 if anything is flagged.
"""
import argparse
import re
import sys
from pathlib import Path

# Hyphenated terms that are the accepted standard spelling in research or IT writing.
STANDARD_TERMS = {
    "quasi-experimental", "cross-sectional", "semi-structured", "open-ended",
    "close-ended", "closed-ended", "one-way", "two-way", "one-tailed", "two-tailed",
    "t-test", "p-value", "z-score", "chi-square", "f-test", "k-means", "k-nearest",
    "pre-test", "post-test", "self-efficacy", "self-report", "x-axis", "y-axis",
    "e-commerce", "e-learning", "e-government", "e-wallet", "e-mail",
    "client-server", "peer-to-peer", "end-to-end", "two-factor", "multi-factor",
    "role-based", "human-computer", "user-centered", "human-centered", "human-centred",
    "co-author", "co-authors", "non-functional", "re-test", "test-retest",
}

# Plain rewrites for common hyphenated words.
HYPHEN_FIXES = {
    "ai-powered": "that uses AI", "ai-driven": "that uses AI", "ai-based": "that uses AI",
    "user-friendly": "easy to use", "real-time": "in real time", "web-based": "web system, runs in a browser",
    "cloud-based": "in the cloud", "mobile-based": "mobile", "high-quality": "good quality",
    "low-cost": "low cost", "data-driven": "based on data", "well-designed": "designed well",
    "up-to-date": "current", "long-term": "over a long time", "short-term": "for now",
    "decision-making": "making decisions", "time-consuming": "takes a long time",
    "cost-effective": "costs less", "state-of-the-art": "latest", "cutting-edge": "new, latest",
    "fast-paced": "fast", "ever-evolving": "changing", "easy-to-use": "easy to use",
}

# Overused words, with plainer choices. Keys are regex stems matched as whole words.
AI_WORDS = {
    r"delv(e|es|ed|ing)": "look at, study",
    r"leverag(e|es|ed|ing)": "use",
    r"utiliz(e|es|ed|ing|ation)": "use",
    r"utilis(e|es|ed|ing|ation)": "use",
    r"robust": "strong, reliable",
    r"seamless(ly)?": "smooth, easy",
    r"comprehensive": "complete, full",
    r"crucial": "important",
    r"pivotal": "important, key",
    r"paramount": "most important",
    r"furthermore": "also",
    r"moreover": "also",
    r"additionally": "also",
    r"notably": "(remove, or say why it matters)",
    r"landscape": "field, situation",
    r"realm": "area, field",
    r"tapestry": "(remove)",
    r"underscor(e|es|ed|ing)": "show",
    r"foster(s|ed|ing)?": "build, support",
    r"streamlin(e|es|ed|ing)": "simplify, speed up",
    r"cutting edge": "new, latest",
    r"state of the art": "latest, current best",
    r"game changer": "(say what changed)",
    r"holistic(ally)?": "complete, whole",
    r"multifaceted": "with many parts",
    r"intricate": "detailed, complex",
    r"navigat(e|es|ed|ing)": "go through, handle",
    r"embark(s|ed|ing)?": "start",
    r"unlock(s|ed|ing)?": "allow, open",
    r"harness(es|ed|ing)?": "use",
    r"elevat(e|es|ed|ing)": "improve, raise",
    r"empower(s|ed|ing)?": "help, let",
    r"revolutioniz(e|es|ed|ing)": "change",
    r"transformative": "big, major",
    r"synerg(y|ies|istic)": "(say how they work together)",
    r"paradigm": "model, approach",
    r"meticulous(ly)?": "careful",
    r"commendable": "good",
    r"invaluable": "very useful",
    r"plethora": "many",
    r"myriad": "many",
    r"bolster(s|ed|ing)?": "support, strengthen",
    r"showcas(e|es|ed|ing)": "show",
    r"endeavou?r(s)?": "effort, project",
    r"facilitat(e|es|ed|ing)": "help, allow",
    r"optimal": "best",
    r"vital": "important",
    r"nuanced?": "detailed, subtle",
    r"intricacies": "details",
    r"ever evolving": "changing",
    r"in conclusion": "(start with the conclusion itself)",
    r"in summary": "(start with the summary itself)",
}

AI_PHRASES = {
    r"in today'?s (digital|modern|fast paced|technological) (age|world|era)": "(remove; start with the fact)",
    r"it is (important|worth|essential) to (note|mention|highlight)": "(remove; just state it)",
    r"it should be noted": "(remove; just state it)",
    r"plays? an? (crucial|vital|key|pivotal|important) role": "is important for, helps",
    r"a testament to": "shows",
    r"in the realm of": "in",
    r"a wide (range|array|variety) of": "many",
    r"serves as a": "is a",
    r"not only\b.{1,80}\bbut also": "(split into two simple statements)",
    r"in order to": "to",
    r"due to the fact that": "because",
    r"at the end of the day": "(remove)",
    r"when it comes to": "for, in",
    r"with the advent of": "since, with",
    r"the (ever )?growing (need|demand|importance)": "the need",
    r"this (study|paper|research) aims to bridge the gap": "this study addresses",
}

LONG_SENTENCE = 35  # words

HEADING_REF = re.compile(r"^\s*#{1,6}\s*(references|bibliography|literature cited|works cited)\b", re.I)
HEADING = re.compile(r"^\s*#{1,6}\s")
QUOTE = re.compile(r"\"[^\"]*\"|“[^”]*”|‘[^’]*’")
CITATION = re.compile(r"\([^()]*\b(1[89]|20)\d{2}[a-z]?\b[^()]*\)")
URL = re.compile(r"https?://\S+|doi:\S+|\b10\.\d{4,}/\S+")
INLINE_CODE = re.compile(r"`[^`]*`")
HYPHEN_WORD = re.compile(r"\b[A-Za-z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)+\b")


def clean(line):
    """Remove the parts that must not be judged: quotes, citations, links, code."""
    for rx in (INLINE_CODE, URL, QUOTE, CITATION):
        line = rx.sub(" ", line)
    return line


def check_hyphens(text, allowed):
    out = []
    for m in HYPHEN_WORD.finditer(text):
        w = m.group(0)
        parts = w.split("-")
        if w.lower() in allowed:
            continue
        if any(ch.isdigit() for ch in w):            # COVID-19, ISO-25010, H-1
            continue
        if all(p[:1].isupper() for p in parts):      # names and proper terms: Santos-Reyes, Wi-Fi
            continue
        out.append((w, HYPHEN_FIXES.get(w.lower(), "rewrite without the hyphen (for example 'app that uses AI', not 'AI-powered app')")))
    return out


def check_dashes(text):
    out = []
    if "—" in text:
        out.append(("em dash", "use a period, comma or parentheses"))
    for m in re.finditer(r"(?<!\d)\s*–\s*(?!\d)", text):
        out.append(("en dash", "only for number ranges; use a comma or period"))
    if re.search(r"\w\s+-{1,2}\s+\w", text):
        out.append(("spaced hyphen", "use a comma or period"))
    return out


def check_words(text):
    out = []
    low = text.lower().replace("-", " ")
    for stem, alt in AI_WORDS.items():
        for m in re.finditer(r"\b" + stem + r"\b", low):
            out.append((m.group(0), alt))
    for pat, alt in AI_PHRASES.items():
        for m in re.finditer(pat, low):
            out.append((m.group(0), alt))
    return out


def check_sentences(text):
    out = []
    for s in re.split(r"(?<=[.!?])\s+", text):
        n = len(s.split())
        if n > LONG_SENTENCE:
            out.append((" ".join(s.split()[:8]) + " ...", f"{n} words: split into shorter sentences"))
    return out


def check_text(text, allowed):
    findings = []
    in_code = in_refs = False
    for no, raw in enumerate(text.splitlines(), 1):
        if raw.strip().startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            continue
        if HEADING_REF.match(raw):
            in_refs = True
            continue
        if in_refs and HEADING.match(raw):
            in_refs = False
        if in_refs or raw.lstrip().startswith(">"):   # reference list, block quotes
            continue
        line = clean(raw)
        for kind, items in (("hyphen", check_hyphens(line, allowed)), ("dash", check_dashes(line)),
                            ("wording", check_words(line)), ("long", check_sentences(line))):
            for found, fix in items:
                if found.lower() in allowed:      # a standard term or a term from the source
                    continue
                findings.append((no, kind, found, fix))
    return findings


def self_test():
    cases = [
        ("The AI-powered system is user-friendly.", 2, "hyphen words"),
        ("We used a quasi-experimental design and a t-test.", 0, "standard terms"),
        ("Santos-Reyes (2021) studied Wi-Fi use during COVID-19.", 0, "names, digits"),
        ("As one study put it, \"a state-of-the-art, AI-driven tool\" (Cruz, 2020).", 0, "quoted source"),
        ("The app is fast — and cheap.", 1, "em dash"),
        ("Pages 10–20 were read.", 0, "number range"),
        ("This study will delve into the landscape of e-learning.", 2, "AI words"),
        ("It is important to note that the app works.", 1, "filler phrase"),
        ("## References\nCruz, A. (2020). An AI-driven tool. *J*, 1(2), 3–4.", 0, "reference list"),
        ("In order to test it, we ran it.", 1, "phrase"),
    ]
    ok = True
    for text, want, name in cases:
        got = len(check_text(text, STANDARD_TERMS))
        if got != want:
            ok = False
            print(f"FAIL {name}: expected {want}, got {got}: {check_text(text, STANDARD_TERMS)}")
    print("self-test passed" if ok else "self-test FAILED")
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="*")
    ap.add_argument("--allow", action="append", default=[], help="extra allowed hyphenated term (repeatable)")
    ap.add_argument("--allow-file", help="file with one allowed term per line (for terms from your sources)")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if a.self_test:
        return self_test()
    if not a.files:
        ap.error("give at least one file")
    allowed = set(STANDARD_TERMS) | {t.lower() for t in a.allow}
    if a.allow_file and Path(a.allow_file).exists():
        allowed |= {l.strip().lower() for l in Path(a.allow_file).read_text(encoding="utf-8").splitlines()
                    if l.strip() and not l.startswith("#")}
    total = 0
    for f in a.files:
        for no, kind, found, fix in check_text(Path(f).read_text(encoding="utf-8"), allowed):
            print(f"{f}:{no}: [{kind}] {found!r} -> {fix}")
            total += 1
    print(f"\n{total} item(s) to fix" if total else "No wording problems found.")
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
