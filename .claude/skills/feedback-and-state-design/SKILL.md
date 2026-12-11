---
name: feedback-and-state-design
description: "Designs every view state in Rule Radar (idle, loading, partial, empty, error, success, offline) including skeletons for slow government APIs. Use when specifying screens and before the frontend builds any data-driven view."
---

# Feedback and state design

## State matrix: fill one per view in `team/workspace/03-ux/states.md`
| View | Idle | Loading | Partial | Empty | Error | Success |
|---|---|---|---|---|---|---|
| Feed | "Pick a topic" | 5 skeleton cards | "Newest 100 of N" | "No changes since <date>, try an earlier date" | "eCFR is busy, try again" + Retry | cards |
| Redline | "Choose a section" | skeleton paragraphs | — | "Wording identical on these dates" | text failed + Retry | redline |
| Coming soon | hint | 3 skeletons | — | "Nothing open for comment" | soft error | cards |
| Summary | button | "Asking Claude…" | — | — | "Couldn't summarize" | summary |

## Rules
- Loading > 400 ms shows a skeleton shaped like the result.
- Errors never blame the user; always offer a next step.
- Keep previous content visible while refreshing.
- Announce state changes to screen readers (aria-live) for feed and redline.
