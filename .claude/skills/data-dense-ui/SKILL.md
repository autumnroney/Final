---
name: data-dense-ui
description: "Keeps Rule Radar's data-heavy views (change feed, redline, proposed rules) scannable and readable despite the decorative glass style. Use when designing lists, cards, tables or the redline."
---

# Data-dense UI

## Principles
- Decoration lives at the edges (background, panel frames); content areas stay calm and high-contrast.
- Clear scanning order inside cards: citation → heading → agency → date → tags.
- Consistent alignment; tabular numbers for dates and counts.
- Use whitespace and weight before boxes and colors to group.

## Patterns
- Feed cards: compact, 3–4 lines, selected state obvious (accent edge + tint).
- Redline: solid reading surface, generous line height, change markers in the margin, "show only changes" toggle, sticky stats bar (+added / −removed, dates).
- Proposed rules: deadline badge as the strongest element; abstract clamped to 3 lines.

## Anti-patterns
Glass behind long paragraphs, more than 3 accent colors, tiny muted text for important data, animation on data rows after they've loaded.
