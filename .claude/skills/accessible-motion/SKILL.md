---
name: accessible-motion
description: "Makes Rule Radar's motion and micro-interactions accessible: reduced-motion fallbacks, no flashing, keyboard and screen reader parity, and pausable effects. Use when specifying, building or testing any animation."
---

# Accessible motion

## Requirements
- Honor `prefers-reduced-motion: reduce`: replace movement with instant changes or simple opacity fades; stop decorative backgrounds.
- No content flashes more than 3 times per second (WCAG 2.3.1).
- Anything that moves or animates for more than 5 seconds can be paused (WCAG 2.2.2).
- Every pointer interaction has a keyboard equivalent with a visible focus state.
- State changes conveyed by motion are also conveyed by text or ARIA (e.g. aria-live "12 changes found").
- Don't rely on color alone for added/removed: use `<ins>`/`<del>` semantics, underline/strike, and labels.

## Implementation notes (for Remy)
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```
In React, read the media query (or the animation library's reduced-motion hook) and skip motion-only components.

## Test (for Vera)
Run key flows with reduced motion emulated; everything still works and communicates.
