---
name: visual-qa
description: "Reviews the built Rule Radar screens against the UI spec (spacing, tokens, glass, contrast, dark mode, responsiveness, motion feel) and files precise fix requests. Use after Remy builds a screen and before demos."
---

# Visual QA

## Check each screen at sm, md, lg, light and dark
- Tokens used (no raw colors), spacing on the 8px grid, radii and shadows match.
- Glass: blur and opacity correct; legible over the busiest background state; solid fallback under reduced transparency / high contrast.
- Typography: fonts, sizes, line length, weights.
- States: hover, focus (visible!), active, disabled, loading, empty, error.
- Motion: matches durations/easing; reduced motion respected.
- No layout shift when data loads.

## Report format: `team/workspace/04-ui/reviews/visual-qa-<date>.md`
| Screen / breakpoint / theme | Issue | Expected (spec ref) | Actual | Severity |

Ask Vera to turn recurring issues into visual regression tests.
