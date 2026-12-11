---
name: live-api-contract-checks
description: "Runs small scheduled or on-demand checks against the live eCFR and Federal Register APIs to detect response-format changes that would break Rule Radar, and triggers fixture updates. Use before demos, weekly, and when data looks wrong."
---

# Live API contract checks

## Checks (each a tiny request)
- eCFR search `query=tips&per_page=1`: has `results[0].hierarchy.title`, `starts_on`, `change_types`, `label`.
- eCFR versions for `title-26` section `1.224-1`: has `content_versions[].date`, `identifier`, `part`.
- eCFR section XML for a known date: root `DIV8`, has `HEAD` and `P`.
- Federal Register `documents.json` with `fields[]=comments_close_on`: field present in results.

## Rules
- Validate shapes, not values (data changes daily).
- On failure: file `team/workspace/10-qa/bugs.md` entry, tell Quinn to re-record fixtures and update types.
- Be polite: a handful of requests, never in a loop.
