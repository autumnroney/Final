---
name: glassmorphism-design-system
description: "Defines Rule Radar's Apple-inspired frosted-glass visual language: translucent layered surfaces, background blur, light borders, soft shadows, depth rules, and when to use solid surfaces instead. Use when creating or applying the visual style."
---

# Glassmorphism design system

Inspiration only: the frosted, layered look Apple popularized. Never copy Apple assets, icons or fonts.

## Anatomy of a glass surface
- Background: translucent fill (light theme ~ white at 55–75% opacity; dark theme ~ near-black at 40–60%).
- `backdrop-filter: blur(16–24px) saturate(140–180%)` (add `-webkit-backdrop-filter` for Safari).
- Border: 1px hairline, light (white ~ 20–40% opacity) for a lit edge.
- Shadow: soft and large (e.g. `0 8px 32px rgb(0 0 0 / 0.12)`), plus optional inner highlight.
- Radius: generous (16–24px panels, 12px cards, full pills for chips).

## Layers (back to front)
0 Ambient background (soft gradient or slow React Bits aurora, paused under reduced motion) → 1 Glass panels (feed, redline, coming soon) → 2 Glass controls (chips, inputs) → 3 Overlays (sheets, toasts) with stronger blur.

## Rules
- Glass for **containers and controls**; **solid or near-solid** surfaces for long reading (the redline body).
- Max two glass layers stacked over each other (legibility and GPU cost).
- Something colorful must sit behind glass or it just looks grey: design the background on purpose.
- Every glass token has a solid fallback (see `glass-legibility-and-contrast`).

## Output
"Glass" section of `team/workspace/04-ui/design-system.md` with tokens in `tokens.json`.
