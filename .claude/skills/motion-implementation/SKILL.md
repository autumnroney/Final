---
name: motion-implementation
description: "Implements Rule Radar's specified micro-interactions in React with CSS transitions or one animation library (e.g. Motion for React), using motion tokens and reduced-motion fallbacks. Use when building any animation from Maya's specs."
---

# Motion implementation

## Tooling
- CSS transitions/keyframes for simple state changes (hover, press, fade).
- One animation library for layout and presence animations if needed: Motion for React (`npm install motion`, import from `motion/react`), with Archer's approval in a decision record.

## Rules
- Use motion tokens (durations, easing) from `tokens.json`; never ad-hoc numbers.
- Animate `transform` and `opacity` only.
- Respect reduced motion: CSS media query + the library's reduced-motion hook (Motion: `useReducedMotion()` or `<MotionConfig reducedMotion="user">`).
- Each animation maps to a spec in `team/workspace/03-ux/micro-interactions.md`; link it in a comment.

## Key builds
Chip press · staggered feed entrance (≤6 items) · card → redline transition (sheet on phones) · count-up stats · "show only changes" collapse · summary text reveal · copied toast.
