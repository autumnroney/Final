---
name: version-grouping
description: "Turns eCFR search results (one row per version) into one item per section, keeping the newest version's fields and the union of change types, sorted newest first. Use when building the 'what changed' feed data."
---

# Version grouping

The eCFR search returns a row for each version of a section that matches, so the same section can appear several times.

## Algorithm
1. Key = `${hierarchy.title}|${hierarchy.section ?? hierarchy.appendix ?? label}`.
2. For each key keep the row with the latest `starts_on`; merge `change_types` from all rows into a set.
3. Sort groups by `starts_on` descending.
4. Map to the contract's `Change` type (see `api-contract-design`).

## Reference implementation
`groupResults()` in `rule-radar/app/static/app.js` (tested). Port to TypeScript in the data module and add unit tests:
- two versions of one section → one item with merged change types,
- appendix (no section) → keyed by appendix,
- removed section → `removed: true` kept.

## Note
`total_count` from the API counts versions, not sections; label it honestly ("N matches").
