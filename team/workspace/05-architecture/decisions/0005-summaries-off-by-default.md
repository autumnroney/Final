# 0005: Plain-English summaries are built but off by default
Date: 2026-12-11 · Status: accepted

## Context
Claude summaries are useful but each uncached call costs money, needs a secret API key, and creates an abuse target. The brief says: built, but OFF unless `SUMMARIES_ENABLED=true` and `ANTHROPIC_API_KEY` are set in Netlify. The prototype accepted section text from the browser, which would let anyone use the endpoint as a free general-purpose Claude proxy.

## Decision
- `summariesEnabled()` = `SUMMARIES_ENABLED === "true"` (exact string) **and** a non-empty `ANTHROPIC_API_KEY`. Default deploy has neither, so summaries are off.
- `GET /api/config` returns only `{ summaries: boolean }`. When false, the client shows no summary button (only a short "summaries are off" note, wording from UX).
- `POST /api/summary` returns `503 summaries_disabled` first thing when off.
- When on: the client sends only `{title, part, section, fromDate, toDate}`; the server checks the dates are real version dates, loads the text itself through the cache, caps size (40,000 chars per side), enforces per-IP rate limit (5/min) and a daily cap of new calls (`SUMMARY_DAILY_CAP`, default 100), caches results forever, and calls the Claude Messages API with `fetch` (no SDK dependency).
- Model from `ANTHROPIC_MODEL`, default `claude-opus-5-5` (matches the prototype). Sage owns prompt wording and verifies request parameters against current Claude docs.

## Alternatives
- **Leave summaries out of the first draft:** the brief asks for them built.
- **Client sends text (prototype):** open-ended cost and prompt abuse.
- **Pre-generate summaries in a scheduled job:** out of scope; more cost for changes nobody opens.

## Consequences
- Easy: zero cost and zero secrets on the default deploy; turning on is two env vars and a redeploy.
- Harder: the summary function can make up to three upstream calls (versions + two sections) before Claude; these are normally cache hits because the user just loaded them. It must fit the function time limit (verify).
- Follow-ups: the user decides whether and when to turn summaries on and which model (cost: see budgets.md). Atlas gates this as a recurring cost.
