---
name: netlify-functions
description: "Writes Rule Radar's Netlify Functions in TypeScript using the modern handler format (Request in, Response out, config.path routes), including upstream fetches, validation, caching and JSON errors. Use when creating or changing any serverless endpoint."
---

# Netlify Functions

## Format (verified against Netlify docs, 2026-12)
`netlify/functions/<name>.mts` (or `<name>/index.mts`). Install types with `npm install @netlify/functions`.

```ts
import type { Config, Context } from "@netlify/functions";

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim();
  if (!q || q.length > 100) return Response.json({ error: { code: "bad_request", message: "q is required" } }, { status: 400 });

  const upstream = new URL("https://www.ecfr.gov/api/search/v1/results");
  upstream.searchParams.set("query", q);
  const res = await fetch(upstream, { headers: { "User-Agent": "RuleRadar/0.1" } });
  if (!res.ok) return Response.json({ error: { code: "upstream_unavailable", message: `eCFR ${res.status}` } }, { status: 502 });
  return Response.json(await res.json(), { headers: { "Cache-Control": "public, max-age=300" } });
};

export const config: Config = { path: "/api/search" };
```

## Rules
- One function per endpoint in `api-contracts.md`; shared helpers in `netlify/functions/_lib/` (or a `lib/` folder imported by functions).
- Validate inputs, call only allowlisted hosts, return the contract's JSON shapes.
- Wrap upstream calls with cache (`netlify-blobs-cache`) and retry (`polite-api-usage`).
- Keep each request under the function time limit (`function-limits`).
- Local testing: with Vite, `@netlify/vite-plugin` emulates Functions, Blobs and env vars in `npm run dev`; otherwise `netlify dev`. Logs: Netlify UI or `netlify logs`.
