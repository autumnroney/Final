---
name: success-metrics
description: "Defines measurable success criteria for the Rule Radar proof of concept (what 'it works' means) for both the demo and real users. Use when writing the product brief and before declaring the PoC done."
---

# Success metrics

## Define three kinds
1. **Demo criteria** (pass/fail): e.g. "From the home page, a first-time user reaches a redline of a changed rule in under 3 clicks and 30 seconds."
2. **Quality criteria**: correctness (redline matches eCFR text for 5 sampled sections, checked by Cora), accessibility (no serious axe violations), performance (feed loads in under 3s on a warm cache).
3. **Learning metrics** (if real users try it): task success rate, time to first insight, % who open a redline, % who click a comment link. Coordinate with Maya's `cx-metrics`.

## Rules
- Each metric has a target, how it's measured, and who measures it.
- Prefer few, checkable metrics over many vague ones.

## Output
"Success metrics" section of `team/workspace/01-product/brief.md`.
