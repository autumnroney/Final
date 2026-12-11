# Frontend first draft (Remy, 2026-12-11)

Built in `rule-radar/web/src/`: `App.tsx` (header, topic chips, search + "Changed since", layout, URL state),
`features/Feed.tsx`, `features/Redline.tsx` (versions, From/To, switch, stats, ins/del, copy citation, eCFR link,
disclaimer, summary), `features/ComingSoon.tsx`, `features/ui.tsx` (Button/Badge/Skeleton/ErrorBox), `copy/en.ts`
(microcopy.md strings), `lib/api.ts` (§8 client), `lib/useAsync.ts` (abortable fetch + retry), `lib/url.ts`
(query-string state: topic, q, since, agency, section=title:section, from, to, only). Styles: `src/styles/tokens.css`
+ `tailwind-theme.css` copied from 04-ui, imported after tailwindcss.

`npm run build` passes. Playwright smoke run with page.route mocks (API-shaped, hand-written; the tests/fixtures are
upstream-shaped): chips → feed → redline (3 ins / 2 del) → summary → coming-soon badges, no console errors.
Screenshots: `screenshot.png` (desktop), `screenshot-phone.png` (sheet).

## Deviations (first draft, speed over polish)
- shadcn CLI not run; hand-written minimal primitives with plain elements + Tailwind. Native `<select>`, a
  `role="switch"` button, and a fixed bottom panel + scrim instead of a Radix Sheet: **no focus trap / focus restore yet**
  (Esc and scrim close it). Swap in shadcn Sheet/Select/Switch/ToggleGroup/Sonner next.
- Not built yet: agency select, phone "More filters" disclosure, theme toggle, first-run redline hint,
  slow (>5 s) messages, skeleton delay, collapsed-run expand, abstract Show more, motion (stagger/count-up),
  jump-to-coming-soon link, new/removed-section banners.
- `/api/config` field is `summaries` (types.ts), not `summariesEnabled` as the task said; code uses `summaries`.
- Tailwind class `text-reading` collides (color `--color-reading` and size `--text-reading`) and paints text in the
  surface color; avoided by relying on `.reading-surface`. Lumen should rename one token.
- `.app-backdrop` must be its own fixed element (it is now), not a wrapper.
- `en.tag.*` labels from microcopy.md are used instead of `CHANGE_LABELS` in shared/presets.ts (they differ).
