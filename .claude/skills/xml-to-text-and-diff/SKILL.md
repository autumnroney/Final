---
name: xml-to-text-and-diff
description: "Converts eCFR section XML into clean paragraphs and computes Rule Radar's two-pass redline (paragraph match, then word diff inside edited paragraphs) with added/removed word counts. Use when building or changing the diff logic."
---

# XML to text and diff

## Extract paragraphs
Parse the section XML (DOMParser in the browser; a small XML parser in Node). Walk the tree and keep text from `HEAD`, `P`, `FP`, `CITA`, `NOTE`, `AUTH`, `SOURCE`; for tables join each `ROW`'s cells with " | ". Collapse whitespace. A 404 (section didn't exist on that date) = empty list.

## Diff (reference: `rule-radar/app/static/diff.js`, tested)
1. LCS over paragraphs (exact match).
2. Runs of deleted + inserted paragraphs are paired in order; a pair with word-overlap similarity ≥ 0.35 becomes "edited" and gets a word-level LCS diff (tokens = words and whitespace); otherwise "removed" + "added".
3. Guard: if a word diff would exceed ~4M cells, fall back to whole-paragraph removed/added.
4. Stats: words added, words removed, edited paragraph count.

## Output type
```ts
type Block = { kind: "same" | "added" | "removed"; text: string } | { kind: "edited"; parts: { t: "same" | "ins" | "del"; text: string }[] };
```

## Tests to keep
$20,000 → $25,000 edit shows as del/ins inside one paragraph; a new section (no old text) is all "added"; identical text gives no changes.
