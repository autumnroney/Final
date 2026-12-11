---
name: netlify-reference-architecture
description: "Describes Rule Radar's target Netlify-only architecture: a static React build, Netlify Functions as an API proxy and Claude caller, Netlify Blobs as cache, and scheduled functions for later alerts. Use when designing, explaining or changing the system."
---

# Netlify reference architecture

```
Browser (React SPA, static on Netlify CDN)
   │  fetch /api/*
   ▼
Netlify Functions (TypeScript, netlify/functions/)
   ├─ /api/search      → eCFR search          ┐
   ├─ /api/versions    → eCFR versioner        ├─ cached in Netlify Blobs (24h)
   ├─ /api/section     → eCFR section XML      │
   ├─ /api/proposed    → Federal Register      ┘
   └─ /api/summary     → Claude API (optional; key in env var; summaries cached in Blobs)
Scheduled function (later): nightly "what changed" check for saved topics
```

## Why this shape
- **Only Netlify:** static hosting + Functions + Blobs cover everything; no other services.
- **Proxy functions:** cache (politeness and speed), allowlist only the two government APIs, keep the Claude key off the browser, smooth over eCFR's occasional 503s.
- **Diff in the browser:** the diff runs client-side on two text versions (reuses `rule-radar/app/static/diff.js`), keeping functions short.
- **Mapping from the prototype:** `rule-radar/app/server.py`'s proxy/cache/summary → Functions + Blobs; `static/` → React components.

## Constraints to respect
Function timeouts are short (see `function-limits`); keep each function to one upstream call where possible. Blobs is a key/value store, not a database.
