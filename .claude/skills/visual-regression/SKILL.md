---
name: visual-regression
description: "Catches unintended visual changes in Rule Radar with Playwright screenshot comparisons across key screens, breakpoints and light/dark themes, with masks for live data. Use after UI work is approved, then on every change."
---

# Visual regression

## Setup
Use `@playwright/test` with `expect(page).toHaveScreenshot()`:
```ts
await expect(page).toHaveScreenshot("redline-lg-light.png", { mask: [page.getByTestId("data-date")], maxDiffPixelRatio: 0.01 });
```

## Matrix
Screens (home, feed, redline, coming soon, mobile sheet) × breakpoints (390, 768, 1280) × themes (light, dark). Use fixtures (never live data) and reduced motion to keep shots stable.

## Rules
- Approve new baselines only after Lumen's visual QA.
- Glass/blur renders differently across browsers and machines: pin the browser and run baselines in CI or one consistent machine.
- A failed comparison is a question, not automatically a bug: attach the diff image to the report.
