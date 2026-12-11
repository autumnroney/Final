---
name: decision-records
description: "Writes short architecture decision records (ADRs) for Rule Radar: context, decision, alternatives and consequences, one file per decision. Use whenever a significant technical or design choice is made or reversed."
---

# Decision records

## File: `team/workspace/05-architecture/decisions/NNNN-short-title.md`
```markdown
# NNNN: <decision>
Date: YYYY-MM-DD · Status: proposed | accepted | superseded by NNNN
## Context        what forces are at play
## Decision       what we chose
## Alternatives   what else, and why not
## Consequences   what gets easier/harder; follow-ups
```

## Rules
- One decision per file; number sequentially.
- Short (under a page). Link to the specs it affects.
- Superseding: new record, and mark the old one's status.
- Starter set: 0001 frontend stack, 0002 Netlify-only architecture, 0003 caching strategy, 0004 diff runs in the browser, 0005 summaries optional.
