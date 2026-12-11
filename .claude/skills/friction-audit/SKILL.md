---
name: friction-audit
description: "Finds and removes friction in Rule Radar's flows: extra clicks, dead ends, confusing labels, slow moments and unclear states, with prioritized fixes. Use on wireframes before build and on the built app before demo."
---

# Friction audit

## Walk each core flow and log
| Step | Friction type (extra step · dead end · unclear label · waiting · surprise · accessibility) | Severity (high/med/low) | Fix | Owner |

## Heuristics
Nielsen's 10 usability heuristics (visibility of status, match with real world, user control, consistency, error prevention, recognition over recall, flexibility, minimalist design, error recovery, help).

## Rules
- Count clicks and seconds to the moment of value; target ≤ 3 clicks.
- Every wait over ~1 second needs feedback (skeleton or progress).
- Fix high severity before demo; log the rest.

## Output
`team/workspace/03-ux/reviews/friction-audit-<date>.md`.
