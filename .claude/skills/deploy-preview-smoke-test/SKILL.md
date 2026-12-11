---
name: deploy-preview-smoke-test
description: "Smoke-tests every Rule Radar Netlify deploy preview against live data: pages load, functions respond, a real redline renders, no console errors, basic Lighthouse scores. Use after each deploy preview and before approving production."
---

# Deploy preview smoke test

## Steps (on the preview URL)
1. Home loads; no console errors.
2. `GET /api/search?q=tips` returns 200 JSON with items (live data).
3. Click a preset → feed renders real cards.
4. Open a known section (e.g. 26 CFR § 1.224-1) → redline renders with stats.
5. Coming soon renders or shows its empty state.
6. Summary (if enabled): one call, then the second identical call is a cache hit.
7. Lighthouse (mobile): performance, accessibility, best practices; compare with `performance-budget`.
8. Security headers present (from `netlify.toml`).

## Output
Pass/fail table appended to `team/workspace/10-qa/test-report.md` with the preview URL and date. Production deploy needs a pass.
