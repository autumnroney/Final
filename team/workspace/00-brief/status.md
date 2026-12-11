# Status: Rule Radar first draft

**State:** First draft built and pushed to main (2026-12-11). Ready to publish on Netlify.

| Area | Owner | Status |
|---|---|---|
| Brief | Atlas | done |
| Product brief, demo script | Sloane | done |
| Presets, glossary, disclaimers | Cora | done |
| Journey, flows, states, copy | Maya | done |
| Glass design system | Lumen | done |
| Architecture, contracts, ADRs | Archer | done |
| netlify.toml, deploy guide | Skye | done |
| Data layer + 5 functions + tests | Quinn | done (102 tests pass) |
| Summary function (off by default) | Sage | done |
| React UI | Remy | done (first pass) |
| War Room tab (talk to agents from the site) | Atlas | done: needs setup, see 06-netlify/warroom-setup.md |
| QA (a11y, e2e vs real functions) | Vera | not run yet: first thing next round |

Publish: see `team/workspace/06-netlify/deploy-guide.md`.

## Known gaps for round 2
- Phone redline sheet does not trap focus yet (switch to shadcn Sheet).
- Not built: agency filter, theme toggle, first-run hint, slow-loading messages, motion, expand hidden paragraphs.
- Token clash: `text-reading` is both a color and a font size (Lumen to rename).
- `CHANGE_LABELS` in shared/presets.ts vs microcopy.md wording.
- Unverified live: Federal Register agency slugs, eCFR field names, Netlify limits (summary timeout 7 s).
- `@netlify/vite-plugin` removed (TS 7 crash): use `netlify dev` for local functions.
