# 0004: The redline diff runs in the browser
Date: 2026-12-11 · Status: accepted

## Context
A redline needs the paragraphs of a section on two dates and a word-level diff. The prototype's `diff.js` (no dependencies, paragraph LCS then word LCS for similar paragraphs) works and is tested. Users switch the "From"/"To" dates often; each pair could be diffed on the server or in the browser.

## Decision
- Port `diffParagraphs` to `rule-radar/web/shared/diff.ts` (TypeScript, same algorithm, same 0.35 similarity threshold) and run it in the browser.
- The server only provides paragraphs per (section, date) via `/api/section` (ADR 0006). Each date's text is fetched and cached once and reused across any pair.
- Size guards: keep the prototype's word-level guard (4,000,000 token-pair cells) and add the same guard at paragraph level; either sets `coarse: true` in `DiffResult`.
- No diff library dependency.

## Alternatives
- **Diff in a function (`/api/diff?from=&to=`):** one response per pair (cache key space grows as n²), more function time per call, nothing gained for the PoC.
- **npm `diff` package:** fine, but the existing code is tested, small, and tuned for paragraphs.

## Consequences
- Easy: functions stay short (one upstream call each); switching dates only fetches the missing side; diff is unit-testable in `shared/`.
- Harder: very long sections may block the main thread; Interaction to Next Paint budget is 200 ms.
- Follow-ups: Vera measures INP on a long section (e.g. a large Title 26 section). If it misses budget, move `diffParagraphs` into a Web Worker (no API change).
