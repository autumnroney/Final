---
name: accessibility-audit
description: "Audits Rule Radar for WCAG 2.2 AA: automated axe checks in Playwright, contrast on glass surfaces over worst-case backgrounds, keyboard-only and screen reader passes. Use before demos and deploys, and after UI changes."
---

# Accessibility audit

## Automated
`npm install -D @axe-core/playwright`, then in tests:
```ts
import AxeBuilder from "@axe-core/playwright";
const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
expect(results.violations).toEqual([]);
```
Run on: home, feed, redline, coming soon, summary, mobile sheet; light and dark.

## Manual
- Keyboard-only through every flow (focus visible on glass, no traps, sheet focus restore).
- Screen reader smoke test (VoiceOver/NVDA): announcements for results and summary; ins/del understandable.
- Contrast on glass over the busiest background state (axe can miss translucent layers).
- Zoom to 200% and 320px width: no loss of content.
- Settings: reduced motion, increased contrast, reduced transparency (where supported).

## Output
Findings in `team/workspace/10-qa/test-report.md` (accessibility section) with WCAG criterion and severity.
