---
name: summary-caching
description: "Caches Rule Radar's Claude summaries in Netlify Blobs keyed by section, date pair and prompt version, so each change is summarized once and costs nothing after. Use when building the summary endpoint or changing the prompt."
---

# Summary caching

## Key
`sha256(title | section | fromDate | toDate | PROMPT_VERSION | model)`; never cache by raw client text alone.

## Flow
1. Validate request → compute key → `getStore("summaries").get(key, { type: "json" })`.
2. Hit → return it (`cached: true`).
3. Miss → (preferably) fetch the old/new text server-side from eCFR via the cached data helpers, so clients can't make you summarize arbitrary text → call Claude → `setJSON(key, { summary, model, createdAt })`.
4. Don't cache errors or refusals.

## Notes
- No expiry: regulation text at two fixed dates never changes. Bump `PROMPT_VERSION` to regenerate.
- Optional: pre-generate summaries for demo sections in a scheduled job (cost-approved first).
