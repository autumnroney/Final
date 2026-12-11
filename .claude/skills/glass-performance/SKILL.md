---
name: glass-performance
description: "Keeps Rule Radar's glass effects fast: limiting backdrop-filter layers and areas, avoiding blur on scrolling lists, GPU-friendly animation, and testing on mid-range phones. Use when building glass UI or investigating jank."
---

# Glass performance

## Rules
- `backdrop-filter` is expensive in proportion to blurred area and layer count: blur panels, not every card.
- ≤ 2 overlapping blurred layers visible at once.
- Never animate blur radius; animate opacity/transform of a pre-blurred layer instead.
- Avoid blur inside long scrolling lists; give cards a translucent fill without their own blur.
- Pause ambient animated backgrounds when off-screen or when the tab is hidden (`document.visibilityState`).
- Prefer static gradients or a small image for the background on low-power devices.

## Check
Chrome DevTools Performance panel (CPU 4× slowdown), Lighthouse on the deploy preview; scrolling the feed should stay smooth. Record results in `team/workspace/08-frontend/build-notes.md`.
