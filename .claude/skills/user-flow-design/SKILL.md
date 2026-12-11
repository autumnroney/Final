---
name: user-flow-design
description: "Designs Rule Radar's task flows and screen-to-screen navigation for the core paths, including error and edge paths, as text diagrams and wireframes. Use after journeys and jobs are defined, before UI design."
---

# User flow design

## Core flows to design
1. First visit → pick topic → feed → redline (the moment of value).
2. Search my own term → filter by agency/date → redline.
3. Redline → change dates (compare any two versions).
4. Redline → plain-English summary (if in scope).
5. Coming soon → open a proposed rule → comment link.
6. Edge paths: no results, API slow/down, section is an appendix, section is new or removed.

## Notation
```
[Home] --click topic chip--> [Feed: loading] --results--> [Feed] --click card--> [Redline]
                                            \--none--> [Empty state: try earlier date]
```

## Wireframes
For each screen, a text wireframe: regions top to bottom, key elements, primary action. Keep the redline the visual hero.

## Rules
- Primary path ≤ 3 clicks from landing to first redline.
- Every state from `feedback-and-state-design` appears somewhere in a flow.
- Desktop and phone variants where layout differs.

## Output
`team/workspace/03-ux/flows.md` and `team/workspace/03-ux/wireframes.md`.
