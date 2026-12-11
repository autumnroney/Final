---
name: netlify-blobs-cache
description: "Implements Rule Radar's caching with Netlify Blobs: store names, keys, 24-hour TTL via metadata, reading and writing JSON, and cache-busting. Use when adding caching to any function or debugging stale data."
---

# Netlify Blobs cache

Netlify Blobs is a key/value store available to Functions (package `@netlify/blobs`). Check the current API at https://docs.netlify.com/build/data-and-storage/netlify-blobs/ before relying on details below.

## Pattern
```ts
import { getStore } from "@netlify/blobs";

const DAY = 24 * 60 * 60 * 1000;

export async function cached<T>(storeName: string, key: string, load: () => Promise<T>, ttlMs = DAY): Promise<T> {
  const store = getStore(storeName);
  const hit = await store.getWithMetadata(key, { type: "json" });
  if (hit && Date.now() - Number(hit.metadata?.savedAt ?? 0) < ttlMs) return hit.data as T;
  const fresh = await load();
  await store.setJSON(key, fresh, { metadata: { savedAt: Date.now() } });
  return fresh;
}
```

## Stores and keys
| Store | Key | TTL |
|---|---|---|
| `ecfr` | hash of normalized upstream URL | 24h |
| `federal-register` | hash of normalized upstream URL | 24h |
| `summaries` | hash of (title, section, fromDate, toDate, prompt version) | never expires (bump prompt version to refresh) |

## Rules
- Never cache error responses.
- Normalize URLs before hashing (sorted params) so equivalent requests share a key.
- Serve stale data if the upstream fails and a cached copy exists (mark it stale in the response).
