# Rule Radar: security review (design level)

Owner: Archer · Date: 2026-12-11 · Scope: first draft as designed in [architecture.md](architecture.md) and [api-contracts.md](api-contracts.md)
Use as a build checklist: every "Must" item is a release requirement. Vera verifies before Atlas asks the user to publish.

## 1. Threat summary
Public, anonymous, read-only app. No accounts, no personal data. Assets worth protecting: the Anthropic API key and the money it can spend; Netlify plan allowance; the reputation of the site (no XSS, no open proxy); politeness toward the government APIs.

## 2. Checklist

| # | Area | Requirement | Severity if missed | Owner |
|---|---|---|---|---|
| S1 | Secrets | `ANTHROPIC_API_KEY` only in Netlify env vars, read only inside `server/` code. Never in the repo, client bundle, logs, error messages or `/api/config`. No `VITE_` prefix on any secret. Build check: search `dist/` for `sk-ant` and `ANTHROPIC` and fail if found. `.env*` in `.gitignore`. | High | Skye (env, build check), Sage (code) |
| S2 | No open proxy / SSRF | No generic pass-through. Each function builds one fixed URL in `shared/ecfr.ts` / `shared/fr.ts`; user input fills only validated params via `URLSearchParams`/`encodeURIComponent`. `server/upstream.ts` rejects any host other than `www.ecfr.gov`, `www.federalregister.gov`, `api.anthropic.com`, requires `https:`, and re-checks the host of the final URL after redirects. | High | Quinn |
| S3 | Input validation | Every param validated per api-contracts.md section 1 (types, lengths, character allowlists, real dates, ranges, max 5 agencies). Invalid → `400 bad_request`; nothing invalid reaches upstream or a cache key. POST body ≤ 2 KB, `Content-Type: application/json` required. | High | Quinn (shared/validate.ts), Sage (summary body) |
| S4 | Summary abuse and cost | Off by default (ADR 0005). Server loads the text itself; client sends only ids and version dates, which must match real versions. Per-IP limit 5/min (Netlify `rateLimit` or Blobs fallback), daily cap of new calls (`SUMMARY_DAILY_CAP`, default 100), 40,000-char cap per side, `max_tokens` ≤ 1024, timeout, results cached forever. Cache hits are served before the daily cap is charged. | High | Sage (logic), Skye (rateLimit config, env) |
| S5 | XSS | All API data and regulation text rendered as React text nodes. `dangerouslySetInnerHTML` is forbidden (lint rule `react/no-danger` as error). Summary text rendered as text split on blank lines. Upstream `excerpt` HTML is dropped server-side. | High | Remy |
| S6 | Unsafe links | Only server-validated URLs are rendered as `href`: `Change.url` must start with `https://www.ecfr.gov/`, `ProposedRule.url` with `https://www.federalregister.gov/` (else `null`, no link). External links use `target="_blank" rel="noopener noreferrer"`. | Medium | Quinn (mapping), Remy (render) |
| S7 | Security headers | Set in root `netlify.toml` `[[headers]] for = "/*"` (section 3). Function responses also send `X-Content-Type-Options: nosniff` and correct `Content-Type` from `server/http.ts`. | Medium | Skye |
| S8 | Error leakage | Errors use the fixed `{ error: { code, message } }` shape; no stack traces, upstream bodies, env names or key fragments. Log only endpoint, code, upstream status and duration. | Medium | Quinn, Sage |
| S9 | Cache integrity | Only validated, mapped, successful responses are cached; keys are hashes of normalized validated params plus a version prefix; errors never cached. | Medium | Quinn |
| S10 | Resource abuse on GET endpoints | Upstream timeout 8 s, body cap 3 MB, CDN + Blobs caching, max 5 agencies, q ≤ 100 chars, `per_page` fixed server-side. | Low | Quinn |
| S11 | Prompt injection via regulation text | Low impact: no tools, output is plain text shown with a "not legal advice" note. Prompt wraps texts in tags and tells the model to use only the text. | Low | Sage |
| S12 | Dependencies and copied components | Lockfile committed; `npm audit --omit=dev` with no high/critical issues at release; every component copied from 21st.dev/React Bits reviewed (no remote scripts, no `eval`, no `dangerouslySetInnerHTML`, license recorded). | Medium | Remy, Vera |
| S13 | Privacy | No accounts, cookies, analytics or third-party requests from the browser in the first draft (CSP enforces `connect-src 'self'`). No raw IPs stored; the rate-limit fallback stores only a salted daily hash. | Low | Remy, Sage |
| S14 | Not legal advice | Disclaimer in the footer and on every summary; link to the official ecfr.gov text on every section. | Low (product/legal) | Remy, Wren (copy) |

## 3. Required headers (`netlify.toml`, `for = "/*"`)

```
Content-Security-Policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests"
X-Content-Type-Options = "nosniff"
Referrer-Policy = "strict-origin-when-cross-origin"
Permissions-Policy = "camera=(), microphone=(), geolocation=(), interest-cohort=()"
X-Frame-Options = "DENY"
```
Notes:
- `style-src 'unsafe-inline'` is a deliberate PoC allowance (some UI components inject `<style>` tags); scripts stay strict. Remove it if the build works without it.
- If a component needs WebGL/canvas, that works under this policy; if one needs a remote asset, self-host it instead of loosening the CSP.
- Netlify deploy-preview tooling (the preview drawer) may be blocked by this CSP; that is acceptable.
- Vite dev server is not affected (headers apply to deploys only).

## 4. Release verification (Vera)
1. `grep -r "sk-ant\|ANTHROPIC" rule-radar/web/dist` returns nothing.
2. With no env vars: `/api/config` → `{"summaries":false}`; `POST /api/summary` → `503 summaries_disabled`.
3. Bad inputs return `400` JSON: `q=<script>`, `title=0`, `title=51`, `section=../../x`, `date=2017-01-02`, `since=2099-01-01`, six `agency` values.
4. Response headers on `/` include the CSP and the others in section 3; `/api/search` returns `X-Content-Type-Options: nosniff`.
5. Search code: no `dangerouslySetInnerHTML`, no `fetch(` outside `src/lib/api.ts` and `server/upstream.ts`.
6. `npm audit --omit=dev`: no high/critical.
