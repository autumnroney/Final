---
name: frontend-stack-decision
description: "Records and defends Rule Radar's front-end stack: React with Vite, TypeScript, Tailwind CSS and shadcn/ui, chosen so 21st.dev and React Bits components work, deployed as a static build on Netlify. Use when the stack is questioned or a library is added."
---

# Frontend stack decision

## Decision
React + Vite + TypeScript + Tailwind CSS + shadcn/ui, built to static files and served by Netlify; `@netlify/vite-plugin` for local emulation of Functions and Blobs.

## Why
- 21st.dev and React Bits ship React + Tailwind components (21st.dev also uses shadcn), so React is required to use them as intended.
- Vite gives a fast dev server and a simple static build; no server rendering is needed for the PoC.
- shadcn/ui gives accessible primitives we own and can theme to glass.

## Alternatives considered
Next.js (heavier, server features not needed), plain JS (can't use the component libraries), Astro + React islands (good, but adds a concept for a small app).

## Guardrails
- Add a dependency only with a reason in a decision record.
- An animation library (e.g. Motion for React) is allowed if Remy needs it for specified micro-interactions; one only.
- Revisit if SEO or server rendering become requirements.

Write this as `team/workspace/05-architecture/decisions/0001-frontend-stack.md` (see `decision-records`).
