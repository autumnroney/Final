# /api/summary notes (Sage, 2026-12-11, first draft)

- Files: `rule-radar/web/server/summary.ts` (prompt v1 + Claude call), `server/ratelimit.ts` (Blobs counters), `server/env.ts` (added `summarySettings()`), `netlify/functions/summary.ts`, `tests/functions/summary.test.ts` (3 tests: disabled 503; success + cache hit; refusal 502).
- Off unless `SUMMARIES_ENABLED=true` and `ANTHROPIC_API_KEY` set. Optional env: `ANTHROPIC_MODEL` (default `claude-opus-5-5`), `SUMMARY_DAILY_CAP` (100), `SUMMARY_TIMEOUT_MS` (7000).
- Claude call: plain `fetch` via `fetchUpstream` (allowlisted host), `anthropic-version: 2023-06-01`, `anthropic-beta: server-side-fallback-2026-07-01`, `fallbacks: "default"`, `output_config.effort: "low"`, `max_tokens: 1024`, no retries. Refusal / empty / error / timeout -> 502 `summary_failed`, not cached.
- Cache: `summaries` store, key `summary:v1:sha256(model|PROMPT_VERSION|title|part|section|fromDate|toDate)`, no expiry.
- Rate limits: Netlify `config.rateLimit` 5/60 s per IP + Blobs backup counter (approximate, fails open) + daily cap.
- NOT verified live (time box): current Netlify sync function time limit, `config.rateLimit` availability on plan, and the Claude request fields above against current docs. Do this before enabling.
- No evals run yet (costs money; needs approval). Prompt history: see prompt.md.
