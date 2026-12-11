# Rule Radar: budgets (performance, cost, Netlify limits)

Owner: Archer · Date: 2026-12-11
**Verification status:** `docs.netlify.com`, `www.netlify.com` could not be reached from this session (blocked by the session's network allowlist). Every Netlify number below is marked **verify current numbers**; Skye (or anyone with access) fills the "Verified value" column with the link and date. The only Netlify figures seen today came from a web-search summary of the Functions configuration docs page and are still unverified.

## 1. Performance budget (mid-range phone, 4G; measured on deploy previews by Vera with Lighthouse)

| Metric | Budget | Notes |
|---|---|---|
| JS on first load | ≤ 200 KB gzipped | Lazy-load: summary panel, any React Bits/animated background, Redline view |
| CSS | ≤ 50 KB gzipped | Tailwind purged build |
| Fonts | ≤ 2 files, self-hosted, `font-display: swap` | No font CDN (CSP is `font-src 'self'`) |
| Largest Contentful Paint | ≤ 2.5 s | |
| Interaction to Next Paint | ≤ 200 ms | Watch the diff on long sections (ADR 0004: Web Worker if missed) |
| Cumulative Layout Shift | ≤ 0.1 | Skeletons sized like the real cards |
| Feed shown, warm cache | ≤ 1 s from click | Blobs/CDN hit |
| Feed, cold (eCFR call) | skeleton < 100 ms; data typically 1 to 5 s | Upstream timeout 8 s |
| Redline, both sides cached | ≤ 500 ms from date change | |

### API response size budget (gzipped on the wire, typical)
| Endpoint | Budget |
|---|---|
| `/api/search` (≤ 100 items) | ≤ 30 KB |
| `/api/versions` | ≤ 10 KB |
| `/api/section` | ≤ 100 KB (hard cap: upstream body 3 MB → 413) |
| `/api/proposed` (≤ 50 items) | ≤ 40 KB |

### Glass and motion budget
- ≤ 2 stacked `backdrop-filter` layers visible at once; none per card in scrolling lists (one panel-level blur instead).
- Animate only `transform` and `opacity`.
- Ambient/animated backgrounds pause when the tab is hidden and are off under `prefers-reduced-motion`.

Enforcement: Remy runs a bundle analysis whenever a dependency is added; Vera runs Lighthouse on each deploy preview and records numbers here.

## 2. Netlify limits that shape the design (verify current numbers)

| Limit | Design assumption | Seen today (unverified) | Verified value (link + date) |
|---|---|---|---|
| Synchronous function execution time | Design to fit **10 s** (worst case): upstream timeout 8 s, one upstream call per GET | Not found in search results | verify current numbers: docs.netlify.com/build/functions/overview/ |
| Request/response payload (buffered) | Our responses ≤ ~1 MB; POST body ≤ 2 KB | 6 MB (search summary of Functions configuration docs) | verify current numbers: docs.netlify.com/build/functions/configuration/ |
| Scheduled function time | Not used in first draft | 30 s (same source) | verify current numbers |
| Background function time | Not used | 15 min (same source) | verify current numbers |
| Function memory | Section parsing ≤ 3 MB input | | verify current numbers |
| Blobs: object size, key length, store count | Objects ≤ ~1 MB; keys = prefix + 64-char hash | | verify current numbers: docs.netlify.com Blobs page |
| Function rate limiting (`config.rateLimit`) | 5 req / 60 s per IP on `/api/summary`; fallback in code if not on the plan | | verify availability on the user's plan |
| CDN caching of function responses (`Netlify-CDN-Cache-Control`) | 1 h for fresh GETs | | verify header name and behaviour |

**Summary timing rule:** Claude timeout = (verified sync function limit) − 3 s. If the limit is only 10 s, Sage must keep the call short (small `max_tokens`, low effort) or summaries will often time out; record the measured p95 here.

## 3. Cost and allowance budget (no prices quoted from memory)

| Item | Free allowance / price (link, date checked) | Expected PoC usage | Risk |
|---|---|---|---|
| Netlify plan: bandwidth, function invocations/compute, build minutes, Blobs storage/ops (pricing model may be credit-based; verify) | verify current numbers: https://www.netlify.com/pricing/ (not reachable 2026-12-11) | ~50 visits/day × ~10 function calls ≈ 15,000 invocations/month (fewer with CDN hits); bandwidth < 1 GB/month; ~30 builds/month × a few minutes | Low. Check what happens on the free plan when an allowance is exceeded (site paused vs. overage charges) |
| Claude API (summaries) | verify: https://www.anthropic.com/pricing and the Claude docs pricing page | Off by default = $0. If on: ≤ `SUMMARY_DAILY_CAP` (100) new calls/day; each ≈ up to ~20k input tokens (2 × 40,000 chars max, typical far less) + ≤ 1,024 output tokens | Medium when on: cost scales with model choice. Default model (Opus-class) is the expensive option; a smaller model is the obvious lever. Needs user approval via Atlas |
| eCFR API | Free, no key: https://www.ecfr.gov/developers/documentation/api/v1 | Mostly cache hits; ≤ a few hundred calls/day | Politeness: 24 h cache, no loops over titles |
| Federal Register API | Free, no key: https://www.federalregister.gov/developers/documentation/api/v1 | ≤ 1 call per agency set per day (date-keyed cache) | Politeness |
| 21st.dev / React Bits paid items | Not allowed (brief). Free items only, licenses in `team/workspace/04-ui/component-inventory.md` | $0 | Any Pro item → stop, Atlas asks the user |
| npm dependencies | Open-source only (MIT/ISC/Apache expected; confirm in inventory) | $0 | |

Rules: caching is the main cost control (government data 24 h, summaries forever per version pair). Anything with a new recurring cost (turning on summaries, a paid Netlify plan) goes through Atlas's approval gate. Nothing in the default deploy costs money.
