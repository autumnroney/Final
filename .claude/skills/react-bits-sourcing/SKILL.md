---
name: react-bits-sourcing
description: "Selects React Bits (reactbits.dev) animated components for Rule Radar (backgrounds, text effects, animated cards, counters), choosing the TypeScript + Tailwind variant and checking performance and reduced motion. Use when the design calls for animation or ambient effects."
---

# React Bits sourcing

React Bits (https://reactbits.dev): free, open-source animated React components (200+), installable with a CLI command; each comes in JS/TS and CSS/Tailwind variants. A paid Pro tier exists.

## Steps
1. Take candidate ideas from Maya's micro-interaction specs (`03-ux/micro-interactions.md`).
2. For each, pick the **TS + Tailwind** variant.
3. Evaluate: GPU cost on a mid-range phone (avoid heavy WebGL on data screens), reduced-motion behavior (add one if missing), whether it can be paused, visual fit with glass.
4. Record in `component-inventory.md`: component · URL · variant · install command from the site · free/Pro · performance notes.

## Likely picks
An ambient background behind the glass (static fallback image or gradient), a count-up number for word stats, a gentle text reveal for summaries, an animated list entrance.
