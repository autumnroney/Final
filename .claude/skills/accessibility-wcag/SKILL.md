---
name: accessibility-wcag
description: "Builds Rule Radar to WCAG 2.2 AA in code: semantic HTML, keyboard access, visible focus, ARIA only where needed, labels, live regions, contrast and touch targets. Use in every frontend task."
---

# Accessibility (WCAG 2.2 AA)

## Checklist
- Landmarks: `header`, `main`, `nav` (topics), `section` with headings, `footer`.
- Every control reachable and operable by keyboard; logical tab order; visible focus ring over glass (≥ 3:1 contrast).
- Topic chips as toggle buttons (`aria-pressed`); feed cards as buttons or links; sheets/dialogs trap focus and restore it on close.
- Form inputs have visible labels.
- Live regions announce results ("12 changes found") and summary arrival (`aria-live="polite"`).
- Redline: `<ins>`/`<del>` plus visually-hidden labels; never color alone.
- Text contrast per `glass-legibility-and-contrast`; target size ≥ 24×24 CSS px (prefer 44).
- Respect reduced motion/transparency/contrast settings.
- Page `lang`, meaningful `<title>`, alt text for informative images.

## Test
Keyboard-only pass on every flow, a screen reader smoke test (VoiceOver or NVDA), and automated axe checks (Vera).
