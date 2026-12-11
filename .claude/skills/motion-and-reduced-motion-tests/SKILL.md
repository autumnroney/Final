---
name: motion-and-reduced-motion-tests
description: "Tests Rule Radar's micro-interactions with motion enabled and with reduced motion emulated, checking they work, communicate state, and don't block interaction. Use after motion is implemented or changed."
---

# Motion and reduced-motion tests

## In Playwright
```ts
await page.emulateMedia({ reducedMotion: "reduce" });
```
Run key flows twice (normal and reduced). Check:
- Interactions still complete and state is still communicated (text/ARIA, not only movement).
- Decorative/ambient animation is stopped under reduced motion.
- No element is unclickable during animation; no waiting on animations in tests (use state, not timeouts).
- Nothing flashes > 3 times per second.

## Manual feel check
Compare against Maya's specs (`03-ux/micro-interactions.md`): durations feel right, stagger capped, nothing distracts from reading.

## Output
Section in `team/workspace/10-qa/test-report.md`.
