# 0001: Frontend stack is React + Vite + TypeScript + Tailwind + shadcn/ui, built to static files
Date: 2026-12-11 · Status: accepted

## Context
The brief fixes React + Vite + TypeScript + Tailwind + shadcn/ui and a frosted-glass look. The component sources the team wants (21st.dev, React Bits) ship React + Tailwind components, and 21st.dev builds on shadcn. The prototype (`rule-radar/app/static/`) is plain JS with hand-written HTML strings. No page needs server rendering or SEO for the proof of concept.

## Decision
- React + Vite + TypeScript + Tailwind CSS + shadcn/ui; `vite build` produces static files in `rule-radar/web/dist/` served by the Netlify CDN.
- `@netlify/vite-plugin` in dev to emulate Functions and Blobs locally.
- No router (one page; state in the query string) and no data-fetching library (a small hook with `AbortController`).
- Approved runtime dependencies: `react`, `react-dom`, shadcn/ui's own dependencies (Radix primitives, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`). Server-only: `@netlify/functions` (types), `@netlify/blobs`, `htmlparser2` (ADR 0006). Dev: `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `typescript`, `vitest`, `@playwright/test`, `@netlify/vite-plugin`.
- At most one animation library (e.g. Motion for React), only if Remy needs it for micro-interactions specified by the UI spec.

## Alternatives
- **Next.js:** server features and heavier runtime we do not need; more Netlify adapter surface.
- **Plain JS (port the prototype as-is):** cannot use the React component libraries as intended.
- **Astro + React islands:** good fit, but one more concept for a single-page app.

## Consequences
- Easy: use shadcn/21st.dev/React Bits components directly; one language (TypeScript) across app, functions and shared lib.
- Harder: client bundle must be watched (budget 200 KB gzipped JS, see budgets.md); heavy visual components must be lazy-loaded.
- Follow-ups: any new dependency needs a reason in a new ADR; licenses recorded in `team/workspace/04-ui/component-inventory.md`. Revisit if SEO or server rendering becomes a requirement.
