---
name: react-bits-and-21st-interaction-patterns
description: "Finds ready-made animated patterns on React Bits (reactbits.dev) and 21st.dev that fit a Rule Radar micro-interaction spec, before anything custom is designed or built. Use when writing micro-interaction specs and when Remy implements them."
---

# React Bits and 21st.dev interaction patterns

## The sources
- **React Bits** (https://reactbits.dev): free, open-source animated React components: text effects, backgrounds, animated cards, micro-interactions. Install with a single CLI command for Vite/Next.js and others; variants in JS or TS, styled with CSS or Tailwind. Has paid "Pro" extras.
- **21st.dev** (https://21st.dev): a large library of React + Tailwind components, templates and shadcn themes by design engineers, installable with one command. Has paid plans.

## Steps
1. For each micro-interaction spec, search both sites for 2–3 candidates (e.g. "animated counter" for the word-count, "shimmer" for loading, "glass card" for feed cards).
2. Judge each: fits the motion principles? Subtle enough for data? Supports reduced motion? Accessible (keyboard, focus, roles)? Free or paid? Weight (heavy WebGL backgrounds are a no on phones)?
3. Record the pick in the spec's "Source idea" line with its URL; mark Pro items for `component-licensing-check`.
4. If nothing fits, specify custom motion simply (CSS transitions first).

## Good fits for Rule Radar
Count-up numbers, text reveal for the summary, subtle animated gradient or aurora background behind glass (paused under reduced motion), staggered list entrance, toggles, toasts.

## Avoid
Cursor trails, heavy 3D/WebGL on data screens, splash effects, anything that moves regulation text while reading.
