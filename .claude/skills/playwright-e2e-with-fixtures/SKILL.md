---
name: playwright-e2e-with-fixtures
description: "Writes Playwright end-to-end tests for Rule Radar that mock the app's /api routes with recorded fixtures, covering the core flows, states and the redline. Use when building features, fixing bugs, or before deploys."
---

# Playwright E2E with fixtures

## Approach
Intercept the app's own API routes (`/api/search`, `/api/versions`, `/api/section`, `/api/proposed`, `/api/summary`) with `page.route()` and serve fixtures, so tests are fast, offline and deterministic. Reference: `rule-radar/app/tests/e2e.mjs` (11 passing checks for the prototype).

## Must-cover flows
1. Preset → feed shows grouped cards; filters sent correctly.
2. Card → redline with correct del/ins, stats, added/removed paragraphs.
3. Date compare change; "show only changes".
4. Appendix / no-version / error / empty states.
5. Coming soon filters closed comment periods and sorts by deadline.
6. Summary button (mocked) and its error state.
7. Mobile viewport: redline opens as a sheet and closes back.

## Rules
- Use roles and accessible names for selectors (`getByRole`), not CSS classes, so tests double as accessibility checks.
- Run with `--trace off` by default; turn traces on to debug a failure.
- Report results in `team/workspace/10-qa/test-report.md`.
