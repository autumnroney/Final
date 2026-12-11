# 07-data notes (Quinn, 2026-12-11)

## Done
- `rule-radar/web/` scaffold: Vite 8 + React 19 + TypeScript 7 + Tailwind v4 (`@tailwindcss/vite`), aliases `@/` -> src and `@shared/` -> shared (tsconfig + vite), `components.json` for shadcn, placeholder `App.tsx`.
- `shared/`: types.ts (contract section 9, verbatim), validate, dates, ecfr (groupResults/mapSearch/mapVersions), fr (mapProposed/filterOpen), presets (from Cora's JSON in `shared/data/`), diff.
- `server/`: http, upstream (allowlist, 8 s deadline, 3 MB cap, 1 retry on 429/5xx), cache (Blobs 24 h + stale-on-error; in-memory fallback when no Blobs context), xml (htmlparser2), env (`summariesEnabled()`), loaders (cached loaders; Sage must reuse `loadVersions`/`loadSection` for /api/summary).
- Functions: search, versions, section, proposed, config (`netlify/functions/`, v2 format, `config.path`).
- 99 vitest tests (unit + handlers with fetch stubbed); fixtures + README in `tests/fixtures/` (synthetic ones labelled).

## headings vs hierarchy_headings
The fixture uses `headings`; research notes (live call) say `hierarchy_headings`. The mapper reads each field (`chapter`, `part`) from `headings` first, then `hierarchy_headings`, and strips any HTML tags. **Unverified:** whether the live API sends both, and whether one of them holds labels ("Chapter I") rather than names. Re-record `search.json` when the network allows.

## Gotchas
- Preset JSON shape is `ecfrAgencies`/`frAgencies`/`cfrRefs`/`why`, not the contract's `agencies`. `PresetDetail` keeps all of them; `agencies` = `ecfrAgencies`. The UI should use `frAgencies` for /api/proposed.
- The default `since` (today - 365) moves every day, which changes the search cache key. A stale fallback only exists for requests with an explicit `since`. To fix this, the client should send `since` explicitly, or we add a "latest" pointer like proposed has.
- XML port quirk (same as prototype): adjacent tags join with no space ("Note:Inner text"); table column headers (BOXHD/CHED) are dropped.
- `@netlify/functions` 7.0.0 exports `SYNCHRONOUS_FUNCTION_TIMEOUT = 30` (s). budgets.md assumes 10 s. Skye should verify this in the docs.
- `@netlify/vite-plugin` 3.2.0 crashes vite config load with TypeScript 7, so I removed it. Local functions: `netlify dev` from repo root (Skye).
- Proposed "latest" pointer stores a full copy of the entry, not a key reference.

## Unverified (no network to ecfr.gov / federalregister.gov)
Live response shapes; whether undici decompresses with our explicit `Accept-Encoding: gzip`; Blobs key charset with `:`; CDN header name.
Not written yet due to the deadline: `data-shapes.md`, `gotchas.md` (content above), `src/lib/api.ts` (Remy's per contract).
