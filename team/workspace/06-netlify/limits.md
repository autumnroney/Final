# Netlify limits that matter for Rule Radar

Owner: Skye · Checked: 2026-12-11

## How these were checked
- `docs.netlify.com`, `www.netlify.com` and `open-api.netlify.com` are **blocked** from this machine (DNS/proxy refusal). They must be allowed in the session network settings before anyone can verify against the live docs.
- **Source A (secondary, current):** Netlify's own agent-context skills on GitHub, fetched today: `github.com/netlify/context-and-tools`, files `skills/netlify-functions/SKILL.md`, `skills/netlify-config/SKILL.md`, `skills/netlify-blobs/SKILL.md`. Netlify generates these from its docs, but they aren't the docs.
- **Source B:** web-search summaries of docs.netlify.com pages (not opened directly).
- **Memory:** clearly labeled. Treat as unverified.

Status labels: **Secondary-verified** = Source A (and B where noted) agree · **Not verified** = memory or a single search snippet.

## 1. Functions

| Limit | Value | Status | What it means for us |
|---|---|---|---|
| Synchronous function execution time | **60 s** | Secondary-verified (A; B's config page agrees). B notes one older overview page saying 30 s, and very old pages say 10 s. | Our design (8 s upstream timeout, one upstream call per GET) fits easily. The summary function has room for a Claude call; Sage can set the Claude timeout to about 50 s, but should still aim for under 15 s for UX. |
| Scheduled function execution time | **30 s** | Secondary-verified (A, B) | Not used in the first draft. A future nightly job must be split per topic. Runs only on published deploys. |
| Background function execution time | **15 min** | Secondary-verified (A, B) | Not used. |
| Buffered request/response payload | **6 MB** | Secondary-verified (A, B) | Our responses are under ~1 MB. The 3 MB upstream cap in `server/upstream.ts` is safely below this. |
| Streamed response | 20 MB, 60 s | Secondary-verified (A) | Not used. |
| Background function payload | 256 KB | Secondary-verified (A) | Not used. |
| Memory | 1024 MB default (configurable 1024 to 4096) | Secondary-verified (B) | Default is plenty. Do not set `memory`; billing scales with it. |
| Default region | `cmh` (US East, Ohio) | Secondary-verified (A, B) | Good: close to ecfr.gov and federalregister.gov. Changing it needs Pro. Leave it. |
| Environment variables, total size for functions | about **4 KB** combined | Secondary-verified (A) | Our 4 variables are tiny. |
| Env var key / value length | 255 chars / 5,000 chars | Secondary-verified (A) | Fine. |
| Env vars in `netlify.toml` | reach the **build only**, not functions | Secondary-verified (A) | `SUMMARIES_ENABLED` and `ANTHROPIC_API_KEY` must be set in the UI, never in the toml. |
| `[[headers]]` in netlify.toml | apply to **static files only**, not function responses | Secondary-verified (A) | Functions must set `X-Content-Type-Options`, `Content-Type` and `Cache-Control` in code (`server/http.ts`). |
| Function `config.rateLimit` | Available as a config option (`windowSize`, `windowLimit`, `aggregateBy: "ip"`) | Option exists (A). **Plan availability not verified.** | Sage uses it on `/api/summary`, keeping the Blobs fallback in case it isn't on the free plan. |
| Function `config.path` vs static files | Function wins unless `preferStatic: true` | Secondary-verified (A, B) | Our `/api/*` paths have no static files anyway. |
| Function `config.path` vs `[[redirects]]` `/*` rewrite | Function wins | **Not verified** (memory; B was inconclusive) | Test locally and on the first deploy (`/api/config` must return JSON). Fix if wrong: delete the redirect. |
| Proxy redirect timeout | 26 s | Secondary-verified (A) | Not used (we have no proxy redirects). |

## 2. Netlify Blobs

| Limit | Value | Status | What it means for us |
|---|---|---|---|
| Max object size | 5 GB | Secondary-verified (A, B) | Our objects are under 1 MB. |
| Max key length | 600 bytes | Secondary-verified (A, B) | Our keys (prefix + 64-char hash) are under 100 bytes. |
| Max store name length | 64 bytes | Secondary-verified (A, B) | `ecfr`, `federal-register`, `summaries` are fine. |
| Consistency | Eventual by default; strong consistency available per store/request | From memory, **not verified** | Fine for a cache. The daily summary counter isn't atomic (already noted by Archer). |
| Scope | `getStore()` is site-wide and shared by production and Deploy Previews | From memory, **not verified** | Previews and production share the cache. Keep the version prefix in keys so a preview with a new data shape doesn't poison production. |
| Setup on deploy | Works in functions with no credentials or config | Secondary-verified (A) | Zero UI setup, as required. |

## 3. Build and deploy

| Item | Value | Status | Notes |
|---|---|---|---|
| Config discovery | package dir, then base dir, then repo root | Secondary-verified (A) | Only one `netlify.toml`, at the root. Never add one in `rule-radar/web/`. |
| Paths in `[build]` | relative to `base` | Secondary-verified (A) | `publish = "dist"` means `rule-radar/web/dist`. |
| `netlify.toml` vs UI | toml wins on conflict | Secondary-verified (A) | |
| Node version | set by `NODE_VERSION` | Secondary-verified (A) | Pinned to `22` (LTS, maintenance until about April 2027, from memory). Node 24 is the current active LTS; moving to it later is a one-line change. |
| devDependencies installed during build | yes, unless `NODE_ENV=production` is set | From memory, **not verified** | Don't set `NODE_ENV` in the toml or UI. Vite and TypeScript are devDependencies. |
| Build time limit | 15 min default (free) | From memory, **not verified** | Our build should take 1 to 2 minutes. |
| Secret scanning | Fails the build if a secret env value appears in build output | Secondary-verified (A) | Extra safety net for S1 once `ANTHROPIC_API_KEY` is marked secret. |
| Env var scopes (Functions only, etc.) | Pro/Enterprise; otherwise all scopes | Secondary-verified (A) | On free, the key also reaches builds. That's harmless because no build code reads it, and secret scanning guards the output. |
| Deploy previews from forks of public repos | Sensitive variables are withheld | Secondary-verified (A) | Summaries are simply off in those previews. That's fine. |

## 4. Plan allowances and cost (free plan)

**Nothing here is verified.** The pricing pages are blocked. These numbers are **from memory**, so check https://www.netlify.com/pricing before relying on them.

- Netlify moved new accounts to **credit-based** plans in 2025. From memory, the Free plan includes about **300 credits/month**. Usage draws credits roughly as follows: production deploys (about 15 credits each), bandwidth (about 10 credits per GB), web requests, and function compute.
- From memory, when a free account runs out of credits, **projects pause until the next month** rather than incurring charges. No surprise bill, but the site goes offline.
- **Practical effect, if these numbers are right:** about 20 production deploys a month would use the whole free allowance before any traffic. Every push to `main` is a production deploy. Recommendation: batch changes, and use Deploy Previews (pull requests) for iteration. From memory, previews don't cost deploy credits; verify this.
- Older (legacy) accounts may still be on the previous model (from memory: 100 GB bandwidth, 300 build minutes, 125k function invocations per month).
- The user should check **Team settings, then Billing/Usage** after the first week.

## 5. To do once docs are reachable
1. Open https://docs.netlify.com/build/functions/overview.md, `.../functions/configuration.md`, `.../data-and-storage/netlify-blobs.md`, `.../start/core-concepts/request-chain.md` and https://www.netlify.com/pricing. Change "Secondary-verified" to "Verified (link, date)".
2. Copy the confirmed numbers into the "Verified value" column of `team/workspace/05-architecture/budgets.md` (Archer's file).
