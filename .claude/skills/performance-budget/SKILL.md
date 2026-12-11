---
name: performance-budget
description: "Sets and enforces Rule Radar's performance budget: bundle size, load and interaction timings, and limits on blur layers and animations so glass effects stay fast on phones. Use when planning the front end, adding components or effects, and before deploys."
---

# Performance budget

## Targets (mid-range phone, 4G)
- JS ≤ 200 KB gzipped on first load; lazy-load heavy components (React Bits backgrounds, summary UI).
- Largest Contentful Paint ≤ 2.5 s; Interaction to Next Paint ≤ 200 ms; Cumulative Layout Shift ≤ 0.1.
- Feed from warm cache ≤ 1 s; cold (eCFR) shows skeletons immediately.

## Glass and motion budget
- ≤ 2 stacked `backdrop-filter` layers on screen; none on scrolling lists of many items (use one panel-level blur instead).
- Animate only `transform` and `opacity`.
- Ambient animated backgrounds paused when the tab is hidden and under reduced motion.

## Enforcement
Lighthouse on deploy previews (Vera), bundle analysis on each dependency added (Remy). Record numbers in `team/workspace/05-architecture/budgets.md`.
