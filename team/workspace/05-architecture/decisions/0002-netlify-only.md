# 0002: Netlify only: static CDN + Functions v2 + Blobs, one function per endpoint
Date: 2026-12-11 · Status: accepted

## Context
The brief requires Netlify only and a deploy that works by connecting the GitHub repo. The prototype needs a server for three reasons: caching (politeness to eCFR/Federal Register), avoiding CORS surprises, and keeping the Claude key off the page. The app lives in a subfolder (`rule-radar/web/`) of a larger repo.

## Decision
- Static SPA on the Netlify CDN; API as Netlify Functions (v2 syntax: `export default async (req, context)` + `export const config = { path: "/api/..." }`), TypeScript, bundled with esbuild.
- **One function per endpoint** (`search`, `versions`, `section`, `proposed`, `config`, `summary`), each building its one upstream URL from validated parameters. No generic pass-through proxy like the prototype's `/api/ecfr/*`.
- Netlify Blobs as the only storage (cache, summary cache, counters).
- A single `netlify.toml` at the repo root with `base = "rule-radar/web"`, so connecting the repo needs no UI settings.
- Shared code in `rule-radar/web/shared/` (isomorphic) and `rule-radar/web/server/` (Node-only), kept outside `netlify/functions/` so they are not deployed as functions.

## Alternatives
- **Call government APIs straight from the browser:** no shared cache, CORS uncertain, nowhere to hold the Claude key.
- **Generic proxy function (port of `server.py`):** fewer files, but an open-ended path surface, raw upstream payloads (XML) to the client, and harder validation.
- **Edge Functions:** different runtime limits and APIs; no benefit for a once-a-day data source.
- **External DB/cache (Supabase, Redis, etc.):** violates "Netlify only"; Blobs is enough for key/value caching.

## Consequences
- Easy: deploy = connect repo; the three outbound hosts are fixed and auditable; contracts are typed end to end.
- Harder: function time limits are short (verify the current number), so each GET function makes at most one upstream call; Blobs is key/value only (no queries, no atomic counters).
- Follow-ups: Skye verifies `base`/`publish`/`functions` path resolution and that only the root `netlify.toml` is read. The scheduled "nightly what changed" job (out of scope) would be a scheduled function on the same stack.
