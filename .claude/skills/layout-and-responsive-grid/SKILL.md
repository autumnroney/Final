---
name: layout-and-responsive-grid
description: "Defines Rule Radar's layouts for desktop, tablet and phone: grid, breakpoints, panel arrangement and how the redline adapts on small screens. Use when designing screens or reviewing responsiveness."
---

# Layout and responsive grid

## Breakpoints (match Tailwind defaults)
sm 640 · md 768 · lg 1024 · xl 1280.

## Layouts
- **≥ lg:** controls bar on top; two columns, feed (360–400px) + redline (fluid); Coming soon full width below.
- **md:** same, narrower feed; or feed full width with redline as a large side sheet.
- **< md (phones):** single column; topic chips scroll horizontally; tapping a card opens the redline as a full-screen glass sheet with a back control; Coming soon as its own section.

## Rules
- 8px spacing grid; content max width ~1400px.
- Touch targets ≥ 44×44px.
- Sticky controls only if they don't cover reading space on phones.

## Output
Layout specs per breakpoint in `team/workspace/04-ui/screens.md`.
