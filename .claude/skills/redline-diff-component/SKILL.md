---
name: redline-diff-component
description: "Builds Rule Radar's redline React component: renders diff blocks with ins/del semantics, stats, date comparison controls, 'show only changes', and accessible labeling on a solid reading surface. Use when building or changing the redline view."
---

# Redline diff component

## Props
```ts
type RedlineProps = { blocks: Block[]; stats: { added: number; removed: number }; fromLabel: string; toLabel: string; sourceUrl: string; };
```
(`Block` from the data module; see `xml-to-text-and-diff`.)

## Render
- Paragraphs as `<p>`; edited paragraphs mix text, `<ins>` and `<del>`; added/removed paragraphs get a margin marker + screen-reader text ("Added paragraph:").
- Stats bar: "+N words added · −N words removed · <from> → <to>", sticky at the top of the redline.
- "Show only changes" toggle hides `same` blocks (animated collapse per spec).
- Solid reading surface (not glass) with the reading font.
- Link to the official eCFR page and the eCFR disclaimer.
- Render all text as text (no HTML injection).

## Performance
Memoize the diff by (section, from, to); run large diffs in a Web Worker if they block the main thread over ~50ms.

## Reference
Behavior and tests in `rule-radar/app/static/app.js` (`showDiff`) and `tests/e2e.mjs`.
