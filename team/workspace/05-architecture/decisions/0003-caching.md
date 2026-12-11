# 0003: Cache government data in Netlify Blobs for 24 hours, serve stale on error; cache summaries forever
Date: 2026-12-11 · Status: accepted

## Context
eCFR and the Federal Register update about once a day, ask clients to be polite, and eCFR sometimes returns 503 or is slow. Every function invocation and every Claude call costs plan allowance or money. The prototype used a 24-hour disk cache with no stale fallback.

## Decision
- **Layer 1, Netlify Blobs (`server/cache.ts`).** Store per data type: `ecfr-cache` (search, versions, section) and `fr-cache` (proposed). Entry = `{ body: <mapped contract JSON without meta>, fetchedAt: ISO string }`. Key = `<endpoint>:v1:<sha256 of normalized params>` (exact inputs in api-contracts.md).
  - Age < 24 h → return it (`stale: false`), no upstream call.
  - Age ≥ 24 h or missing → call upstream. Success → write entry, return `stale: false`. Failure (network, timeout, 429, 5xx, unparseable) → if any entry exists, return it with `stale: true`; else `502 upstream_unavailable` / `504 upstream_timeout`.
  - Only successful, mapped responses are stored. Upstream 404s that the contract defines as "empty" (`/api/section` → `found: false`) are stored too. Errors are never stored.
  - Entries are never deleted, so a stale copy is always available after the first success.
- **Layer 2, HTTP caching.** Fresh GET responses: `Cache-Control: public, max-age=300` (browser) and `Netlify-CDN-Cache-Control: public, max-age=3600` (CDN; verify header with current Netlify docs). Stale responses and errors: `no-store`.
- **Summaries:** store `summaries`, key includes model and prompt version plus title/part/section/fromDate/toDate; no expiry. Changing the prompt bumps `PROMPT_VERSION`.
- Blobs reads use the default (eventual) consistency; a duplicate upstream fetch on a race is acceptable.

## Alternatives
- **CDN cache only:** no stale-on-error and no control over eviction.
- **Browser localStorage cache:** per user, does not reduce load on the government APIs.
- **Longer TTL for past-dated section text:** that text is nearly immutable, but eCFR corrections exist; one uniform 24 h rule is simpler. Revisit if function usage matters.

## Consequences
- Easy: repeat views are fast and cheap; eCFR outages degrade to "saved data" instead of errors.
- Harder: users can see data up to ~25 h old (24 h Blobs + 1 h CDN), shown via `meta.fetchedAt`; Blobs storage grows slowly without cleanup (fine for a PoC).
- Follow-ups: Quinn implements `cached(key, ttl, loader)` once and all GET functions use it; tests cover fresh, expired+success, expired+failure (stale), and missing+failure.
