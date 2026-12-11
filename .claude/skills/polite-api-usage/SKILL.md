---
name: polite-api-usage
description: "Rules for calling the free government APIs (eCFR, Federal Register) responsibly and reliably from Rule Radar: caching, request pacing, retries with backoff, timeouts, a clear User-Agent and serving stale data on failure. Use in any code that calls these APIs."
---

# Polite API usage

## Rules
- **Cache** every successful response for 24h (`netlify-blobs-cache`); never cache errors.
- **Narrow requests:** single sections, small `per_page`, `fields[]` on the Federal Register.
- **Identify yourself:** `User-Agent: RuleRadar/0.1 (proof of concept)`; no personal data in headers.
- **Timeouts:** abort upstream fetches before the function limit (e.g. 8s).
- **Retries:** on 429/502/503/504 only, max 2 retries, exponential backoff with jitter (e.g. 300ms, 900ms). Respect `Retry-After`.
- **Pacing:** batch/scheduled jobs wait between calls (~1 request/second).
- **Degrade gracefully:** serve stale cache on failure and say so in the response.

## Helper sketch
```ts
async function fetchWithRetry(url: string, tries = 3): Promise<Response> {
  for (let i = 0; ; i++) {
    const res = await fetch(url, { headers: { "User-Agent": "RuleRadar/0.1" }, signal: AbortSignal.timeout(8000) });
    if (res.ok || ![429, 502, 503, 504].includes(res.status) || i >= tries - 1) return res;
    await new Promise(r => setTimeout(r, 300 * 3 ** i + Math.random() * 200));
  }
}
```
