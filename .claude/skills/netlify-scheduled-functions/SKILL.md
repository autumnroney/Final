---
name: netlify-scheduled-functions
description: "Builds scheduled Netlify Functions for Rule Radar (e.g. a nightly check of saved topics for new changes, or cache warming before demos) using the config schedule field. Use when a job must run on a timer."
---

# Scheduled functions

## Format
```ts
import type { Config } from "@netlify/functions";

export default async () => {
  // e.g. warm the cache for each preset topic, or record new changes
  return new Response("ok");
};

export const config: Config = { schedule: "@daily" }; // or a cron string like "0 6 * * *" (UTC)
```

## Uses for Rule Radar
- **Cache warming** before demos (call each preset's search through the cached helper).
- **Change detection** (later): compare today's results per topic with yesterday's, store new items in Blobs for alerts.

## Rules
- Scheduled functions have their own, short execution limit; check `function-limits` and keep each run small (split work across topics or runs).
- They run only on published deploys, not deploy previews; test the handler logic locally by calling it directly.
- Be polite: space out upstream calls.
