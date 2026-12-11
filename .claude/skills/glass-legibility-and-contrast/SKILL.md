---
name: glass-legibility-and-contrast
description: "Keeps text on Rule Radar's glass surfaces readable: WCAG AA contrast, solid fallbacks for reduced-transparency and high-contrast settings, and rules for long text. Use when choosing colors or opacities, and when reviewing or testing glass UI."
---

# Glass legibility and contrast

## Targets
- Body text ≥ 4.5:1, large text and UI components ≥ 3:1 (WCAG 2.2 AA), measured against the **worst case** background that can show through the glass, not the average.

## Techniques
- Raise fill opacity or add a subtle tint behind text areas.
- Blur enough that the background is shapes, not detail.
- Add a solid "reading surface" for paragraphs (the redline).
- Avoid thin font weights on glass; use 450–500+.

## User settings
```css
@media (prefers-reduced-transparency: reduce) { .glass { background: var(--surface-solid); backdrop-filter: none; } }
@media (prefers-contrast: more) { .glass { background: var(--surface-solid); border-color: var(--border-strong); } }
```
(`prefers-reduced-transparency` isn't supported in every browser yet; the `prefers-contrast` rule and adequate default opacity are the safety net.) Also ensure Windows forced-colors mode (`forced-colors: active`) still shows borders and focus.

## Check
Screenshot each screen over the busiest background state in light and dark; check contrast with a tool; Vera automates it (`accessibility-audit`).
