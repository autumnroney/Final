---
name: cost-and-limits-budget
description: "Tracks Rule Radar's running costs and platform limits: Netlify plan usage (function invocations, bandwidth, Blobs), Claude API spend for summaries, and paid component licenses. Use when planning features, before enabling paid features, and when reviewing usage."
---

# Cost and limits budget

## Track in `team/workspace/05-architecture/budgets.md`
| Item | Free allowance / price (link + date checked) | Expected PoC usage | Risk |
|---|---|---|---|
| Netlify plan: bandwidth, function invocations, build minutes, Blobs | check netlify.com/pricing | | |
| Claude API (summaries) | check the Claude pricing page | ~N summaries × tokens | |
| 21st.dev / React Bits paid items | from component inventory | | |
| Government APIs | free, no key | | rate politeness |

## Rules
- Never quote prices from memory; link the page and date.
- Caching is the main cost control (government data 24h; summaries forever per version pair).
- Anything with a new recurring cost goes through Atlas's approval gate.
