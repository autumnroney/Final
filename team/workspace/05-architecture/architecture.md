# Rule Radar: architecture (first draft)

Owner: Archer (Solution Architect) · Date: 2026-12-11 · Status: ready to build
Related: [api-contracts.md](api-contracts.md) · [budgets.md](budgets.md) · [security-review.md](security-review.md) · [decisions/](decisions/)

## 1. The shape in one picture

```
Browser: React SPA (Vite build, static files on Netlify CDN)
   │  same-origin fetch /api/*          (diff runs here, in shared/diff.ts)
   ▼
Netlify Functions (TypeScript, Functions v2, one file per endpoint)
   ├─ GET  /api/search    → www.ecfr.gov/api/search/v1/results            ┐
   ├─ GET  /api/versions  → www.ecfr.gov/api/versioner/v1/versions/...    │ Netlify Blobs cache,
   ├─ GET  /api/section   → www.ecfr.gov/api/versioner/v1/full/... (XML → paragraphs on server)
   ├─ GET  /api/proposed  → www.federalregister.gov/api/v1/documents.json ┘ 24h, stale-on-error
   ├─ GET  /api/config    → reads env vars only (no upstream)
   └─ POST /api/summary   → loads section text itself (via the cache), then api.anthropic.com
                            OFF unless SUMMARIES_ENABLED=true and ANTHROPIC_API_KEY set;
                            results cached forever in Blobs; rate limited
Later (design only, out of scope): scheduled function for nightly "what changed" on saved topics.
```

Nothing else: no database, no other host, no paid service. Only three outbound hosts exist in the whole system: `www.ecfr.gov`, `www.federalregister.gov`, `api.anthropic.com` (the last only when summaries are on).

## 2. Mapping from the prototype

| Prototype (`rule-radar/app/`) | New (`rule-radar/web/`) | Change |
|---|---|---|
| `server.py` generic proxy `/api/ecfr/*`, `/api/fr/*` | Six purpose-built functions | No generic proxy any more. Each function builds its one upstream URL from validated params. Smaller attack surface, smaller responses. |
| Disk cache `.cache/`, 24h | Netlify Blobs, 24h, plus stale-on-error | See ADR 0003. |
| `groupResults()` in `app.js` | `shared/ecfr.ts`, run in `/api/search` | Browser receives one item per section, already sorted. |
| `xmlToParagraphs()` in `diff.js` (DOMParser) | `server/xml.ts` (htmlparser2), run in `/api/section` | Browser never parses XML. See ADR 0006. |
| `diffParagraphs()` in `diff.js` | `shared/diff.ts` (TypeScript port, same algorithm) | Still in the browser. See ADR 0004. |
| `summarize()` in `server.py`, client sends text | `/api/summary`, client sends only ids and dates | Server fetches the text itself. See ADR 0005 and security review. |
| Federal Register filter/sort in `app.js` | `shared/fr.ts`, run in `/api/proposed` | Days-left still computed in the browser (cached data must not carry a stale countdown). |
| `PRESETS`, `AGENCY_NAMES`, `CHANGE_LABELS` in `app.js` | `shared/presets.ts` | Cora verifies the presets; Quinn owns the file. |
| `tests/fixtures/*` | `tests/fixtures/` (copied, then extended) | Same recorded responses. |

## 3. Folder layout (`rule-radar/web/`)

```
<repo root>/
├── netlify.toml                  # THE ONLY netlify.toml. base = "rule-radar/web" (requirement for Skye, section 6)
└── rule-radar/
    ├── app/                      # old prototype, unchanged, reference only
    └── web/
        ├── package.json          # scripts: dev, build, typecheck, test, test:e2e
        ├── package-lock.json     # committed; Netlify installs from it
        ├── index.html
        ├── vite.config.ts        # react(), tailwindcss(), netlify() plugins; alias @ → src, @shared → shared
        ├── tsconfig.json         # app (src/ + shared/)
        ├── tsconfig.functions.json  # netlify/functions/ + server/ + shared/ (Node types, no DOM lib)
        ├── components.json       # shadcn/ui config
        ├── README.md             # how to run, env vars, how to turn summaries on
        ├── public/               # favicon, self-hosted font files (no font CDN)
        ├── src/                  # React app (Remy)
        │   ├── main.tsx
        │   ├── App.tsx
        │   ├── index.css         # Tailwind + glass design tokens (from Iris's UI spec)
        │   ├── components/ui/    # shadcn/ui generated primitives
        │   ├── components/       # feature components (names suggested; Remy decides)
        │   │                     #   TopicChips, SearchBar, ChangeFeed, ChangeCard, SectionDetail,
        │   │                     #   VersionPicker, Redline, SummaryPanel, ProposedList, ProposedCard,
        │   │                     #   StateMessage (loading/empty/error/stale), Disclaimer
        │   ├── lib/api.ts        # typed fetch client, one function per endpoint (only place that calls fetch)
        │   ├── lib/url-state.ts  # read/write app state in the query string
        │   ├── lib/format.ts     # fmtDate, daysUntil
        │   └── lib/utils.ts      # shadcn cn()
        ├── shared/               # ISOMORPHIC: imported by app AND functions. No DOM, no node: imports.
        │   ├── types.ts          # the contract (copied from api-contracts.md section 9)
        │   ├── diff.ts           # diffParagraphs (port of app/static/diff.js minus xmlToParagraphs)
        │   ├── validate.ts       # param validators used by functions (and by the client form, optionally)
        │   ├── dates.ts          # todayISO() in America/New_York, addDays, isISODate
        │   ├── ecfr.ts           # eCFR URL builders + mappers (groupResults, toVersion)
        │   ├── fr.ts             # Federal Register URL builder + mapper
        │   └── presets.ts        # Preset[], AGENCY_NAMES, CHANGE_LABELS
        ├── server/               # NODE-ONLY helpers for functions (outside netlify/functions so Netlify
        │   │                     # does not treat them as functions)
        │   ├── http.ts           # json(), error(), method guard, standard headers
        │   ├── upstream.ts       # fetchUpstream(): host allowlist, timeout, size cap, User-Agent
        │   ├── cache.ts          # cached(): Blobs get/set, 24h freshness, stale-on-error
        │   ├── xml.ts            # sectionXmlToParagraphs() with htmlparser2
        │   ├── env.ts            # summariesEnabled(), model name, caps
        │   ├── summary.ts        # Claude call + prompt (prompt text owned by Sage)
        │   └── ratelimit.ts      # daily global cap (+ per-IP fallback if Netlify rateLimit unavailable)
        ├── netlify/functions/    # one file per endpoint, Functions v2 (export default + export const config.path)
        │   ├── search.ts  versions.ts  section.ts  proposed.ts  config.ts  summary.ts
        └── tests/
            ├── fixtures/         # recorded upstream responses (copy of app/tests/fixtures + more)
            ├── unit/             # vitest: diff, xml, groupResults, validators, dates
            ├── functions/        # vitest: call each handler with a stubbed fetch + in-memory Blobs
            └── e2e/              # Playwright: client against contract-shaped JSON via page.route('/api/**')
```

Import rules:
- `src/` may import `shared/` (alias `@shared/...`). `src/` must never import `server/` or `netlify/`.
- `netlify/functions/` and `server/` import `shared/` with **relative paths** (e.g. `../../shared/types`) so the function bundler needs no alias config.
- `shared/` imports nothing outside `shared/` and has no runtime dependencies.

## 4. Runtime flows

**Page load.** `GET /api/config` (decides whether the summary button exists). Read state from the URL (`lib/url-state.ts`); if a topic or query is present, run the search flow.

**Pick a topic or search.** In parallel: `GET /api/search?q=&since=&agency=...` and, if at least one agency is selected, `GET /api/proposed?agency=...`. Each panel has its own loading / empty / error / stale state. Skeletons show immediately.

**Open a card.** If `canRedline` is false (appendix etc.), show the "open on ecfr.gov" message and stop. Otherwise `GET /api/versions?title=&section=`. Default comparison: second-newest → newest version; if only one version exists, "Before it existed" → newest.

**Compare two versions.** For each side: if it is "Before it existed" or the version has `removed: true`, use `[]` without a request; otherwise `GET /api/section?title=&part=<version.part>&section=&date=<version.date>`. Both requests in parallel. Then `diffParagraphs(old, new)` in the browser and render. Cancel stale requests with `AbortController` whenever the selection changes (replaces the prototype's `detailToken`).

**Summary (only when `config.summaries` is true and the diff is not empty).** `POST /api/summary {title, part, section, fromDate, toDate}`. Show the result as plain text with the "AI summary, not legal advice" note.

**URL state** (shareable, no router library, no SPA redirect needed): `?topic=tips` or `?q=...&since=...&agency=...&agency=...`, plus `&sel=26:1.224-1&from=2026-04-13&to=2026-06-12` for the open section. Written with `history.replaceState`.

## 5. Key technical choices (details in ADRs)

| # | Choice | ADR |
|---|---|---|
| 1 | React + Vite + TypeScript + Tailwind + shadcn/ui, static build | [0001](decisions/0001-frontend-stack.md) |
| 2 | Netlify only: CDN + Functions v2 + Blobs | [0002](decisions/0002-netlify-only.md) |
| 3 | Blobs cache, 24h, stale-on-error; summaries cached forever | [0003](decisions/0003-caching.md) |
| 4 | Diff runs in the browser | [0004](decisions/0004-diff-in-browser.md) |
| 5 | Summaries built but off by default | [0005](decisions/0005-summaries-off-by-default.md) |
| 6 | eCFR XML parsed to paragraphs on the server (htmlparser2) | [0006](decisions/0006-paragraphs-on-server.md) |

No client data-fetching library (TanStack Query etc.) and no router: one small `useApi`-style hook with `AbortController` covers the PoC. Add either only with a new ADR.

## 6. Requirements for Skye (Netlify)

1. **One `netlify.toml`, at the repo root**, so the user publishes by connecting the GitHub repo with no UI build settings. Do not add a second `netlify.toml` inside `rule-radar/web/` (a config in the base directory can take precedence and cause confusion; verify current resolution rules).
2. Minimum content (Skye finalises; paths in `[build]` are relative to `base`; verify current behaviour):
   ```toml
   [build]
     base      = "rule-radar/web"
     command   = "npm run build"        # = typecheck + vite build
     publish   = "dist"
     functions = "netlify/functions"

   [build.environment]
     NODE_VERSION = "22"

   [functions]
     node_bundler = "esbuild"

   [[headers]]
     for = "/*"
     [headers.values]
       # exact values in security-review.md, section 3
   [[headers]]
     for = "/assets/*"
     [headers.values]
       Cache-Control = "public, max-age=31536000, immutable"
   ```
3. Function routes come from each function's `export const config = { path: "/api/..." }`; no `[[redirects]]` for the API and no SPA fallback rule (the app is one page; state is in the query string).
4. Environment variables (Netlify UI, scoped to Functions; none are needed for the default deploy):
   | Name | Default | Purpose |
   |---|---|---|
   | `SUMMARIES_ENABLED` | unset (off) | Must be exactly `true` to enable summaries |
   | `ANTHROPIC_API_KEY` | unset | Secret. Required with the above |
   | `ANTHROPIC_MODEL` | `claude-opus-5-5` (as prototype) | Sage/user may choose a cheaper model |
   | `SUMMARY_DAILY_CAP` | `100` | Max new (uncached) Claude calls per UTC day |
   No variable may start with `VITE_` unless it is safe to publish (Vite inlines `VITE_*` into the client bundle).
5. Local dev: `npm run dev` in `rule-radar/web/` runs Vite with `@netlify/vite-plugin`, which emulates Functions and Blobs. Verify the plugin finds the root `netlify.toml`; if not, document `netlify dev` from the repo root as the alternative.
6. Deploy succeeds with zero env vars set; the app works fully except summaries.

## 7. Testing without network (build machine cannot reach the government APIs)

- **Function tests** (`tests/functions/`): import each handler, stub `globalThis.fetch` to return files from `tests/fixtures/`, use an in-memory Blobs stand-in (or the Blobs local emulation), assert the contract JSON. Include: upstream 503 with cache present (stale), upstream 503 without cache (502 error), timeout, bad params, summaries disabled.
- **Unit tests** (`tests/unit/`): `diffParagraphs` (port the prototype's cases), `sectionXmlToParagraphs` against `old.xml`/`new.xml`, `groupResults` against `search.json`, all validators.
- **E2E** (`tests/e2e/`): Playwright serves contract-shaped JSON with `page.route('/api/**')`; no "fixtures mode" in production code.
- Fixture caveat: `search.json` uses `headings`; research notes say `hierarchy_headings`. Mappers must accept both (see contracts).

## 8. What breaks first (and the planned answer)

| Risk | Answer |
|---|---|
| eCFR 503s / slowness | Stale-on-error from Blobs; 8 s upstream timeout; clear "showing saved data from <time>" UI state |
| Function time limit (number unverified) | One upstream call per GET function; timeouts sized under the limit; summary is the only multi-call function and its section loads are usually cache hits |
| Huge sections freezing the page | Size guards in `diff.ts`; Web Worker is the follow-up if INP misses budget |
| Summary cost runaway | Off by default, server-side text, per-IP rate limit, daily cap, cache forever |
| Netlify free-plan usage | CDN caching of GET responses + Blobs; see budgets.md |
