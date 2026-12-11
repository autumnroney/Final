---
name: cx-metrics
description: "Defines and tracks Rule Radar's customer-experience metrics (time to first insight, task success, redline open rate, comment-link clicks, return visits) and how to measure them privately. Use when setting success criteria or reviewing results."
---

# CX metrics

## Core metrics
| Metric | Definition | Target (PoC) |
|---|---|---|
| Time to first insight | Landing → first redline displayed | < 30 s |
| Task success | % of test tasks completed without help | ≥ 80% |
| Redline open rate | Sessions that open ≥1 redline / sessions that load a feed | ≥ 60% |
| Comment intent | Clicks on a proposed-rule link / sessions that see Coming soon | track |
| Return visits | Visitors returning within 14 days | track |

## Measurement
- In tests: observe and time (see `usability-testing`).
- In production: privacy-friendly, cookie-less counting only if Archer approves; no personal data. Netlify's built-in analytics or simple server-side counters in a Function are options; check with Archer and Skye.

## Output
Metrics section in `team/workspace/03-ux/journey-map.md`, aligned with Sloane's success metrics.
