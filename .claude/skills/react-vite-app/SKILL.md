---
name: react-vite-app
description: "Sets up and structures Rule Radar's React + Vite + TypeScript app: folders, routing/state for feed, redline and coming-soon views, data hooks against the API contracts, and shareable URL state. Use when creating the app or adding a view."
---

# React + Vite app

## Setup
```bash
npm create vite@latest rule-radar-web -- --template react-ts
```
Then add Tailwind (`tailwind-and-design-tokens`), shadcn/ui (`shadcn-ui-components`), and `@netlify/vite-plugin` for local Functions/Blobs.

## Structure
```
src/
  app/            App.tsx, routes/state
  features/
    topics/       TopicChips, presets (from Cora's topic-presets.json)
    feed/         Feed, ChangeCard, useChanges()
    redline/      Redline, DateCompare, useSectionVersions(), useSectionText()
    upcoming/     ProposedRules, useProposedRules()
    summary/      ExplainButton, useSummary()
  lib/            api.ts (typed fetchers per api-contracts.md), diff.ts (ported), format.ts
  components/ui/  shadcn components (+ 21st.dev / React Bits additions)
  styles/         globals.css (tokens, glass utilities)
```

## State
- URL is the source of truth for shareable state: `?topic=&q=&since=&agency=&section=&from=&to=` (from Maya's IA).
- Server data via small hooks with abort on change (or TanStack Query if Archer approves the dependency).

## Rules
Build exactly the screens in Lumen's `screens.md` and Maya's flows; log deviations in `team/workspace/08-frontend/build-notes.md`.
