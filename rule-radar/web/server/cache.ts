// server/cache.ts: Netlify Blobs cache with a 24 h fresh window and stale-on-error (ADR 0003).
// NODE-ONLY. Degrades gracefully: if no Blobs context exists (unit tests, plain `vite` without the
// Netlify plugin), it falls back to an in-process memory store and logs one warning.

import { createHash } from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { Meta } from "../shared/types";
import { UpstreamError } from "./upstream";

export const FRESH_MS = 24 * 60 * 60 * 1000;

export type StoreName = "ecfr-cache" | "fr-cache" | (string & {});

/** Minimal key/value interface over Blobs (JSON values). */
export interface KV {
  get(key: string): Promise<unknown | null>;
  set(key: string, value: unknown): Promise<void>;
}

export interface CacheEntry<T> {
  body: T;
  fetchedAt: string;
}

// ---------- stores ----------

export function memoryStore(): KV & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>();
  return {
    data,
    async get(key) { return data.has(key) ? structuredClone(data.get(key)) : null; },
    async set(key, value) { data.set(key, structuredClone(value)); },
  };
}

const fallbackStores = new Map<string, KV>();
let warnedFallback = false;

function fallbackStore(name: string): KV {
  let s = fallbackStores.get(name);
  if (!s) { s = memoryStore(); fallbackStores.set(name, s); }
  return s;
}

const isMissingContext = (err: unknown) =>
  err instanceof Error && (err.name === "MissingBlobsEnvironmentError" || /environment|siteID|token/i.test(err.message));

/** Blobs-backed store; falls back to memory when there is no Blobs context. */
function blobsStore(name: string): KV {
  const open = (): KV | null => {
    try {
      const s = getStore(name);
      return {
        async get(key) { return (await s.get(key, { type: "json" })) ?? null; },
        async set(key, value) { await s.setJSON(key, value); },
      };
    } catch (err) {
      if (!isMissingContext(err)) throw err;
      if (!warnedFallback) {
        warnedFallback = true;
        console.warn("[rule-radar] cache: no Netlify Blobs context; using in-memory cache for this process");
      }
      return null;
    }
  };
  return {
    async get(key) {
      const s = open();
      return s ? s.get(key) : fallbackStore(name).get(key);
    },
    async set(key, value) {
      const s = open();
      return s ? s.set(key, value) : fallbackStore(name).set(key, value);
    },
  };
}

let storeFactory: (name: string) => KV = blobsStore;

/** Test hook: replace the store factory (pass null to restore Blobs). */
export function setStoreFactory(factory: ((name: string) => KV) | null): void {
  storeFactory = factory ?? blobsStore;
}

export function openStore(name: StoreName): KV {
  return storeFactory(name);
}

// ---------- keys ----------

export function sha256Hex(s: string): string {
  return createHash("sha256").update(s, "utf8").digest("hex");
}

/** `<endpoint>:v1:<sha256(normalized)>` (api-contracts.md section 1). */
export function cacheKey(endpoint: string, normalized: string): string {
  return `${endpoint}:v1:${sha256Hex(normalized)}`;
}

// ---------- cached() ----------

function asEntry<T>(v: unknown): CacheEntry<T> | null {
  if (typeof v !== "object" || v === null) return null;
  const e = v as { body?: unknown; fetchedAt?: unknown };
  if (typeof e.fetchedAt !== "string" || Number.isNaN(Date.parse(e.fetchedAt)) || e.body === undefined) return null;
  return e as CacheEntry<T>;
}

async function safeGet<T>(kv: KV, key: string): Promise<CacheEntry<T> | null> {
  try {
    return asEntry<T>(await kv.get(key));
  } catch (err) {
    console.warn(`[rule-radar] cache: read failed (${err instanceof Error ? err.name : "unknown"}); treating as miss`);
    return null;
  }
}

async function safeSet(kv: KV, key: string, entry: CacheEntry<unknown>): Promise<void> {
  try {
    await kv.set(key, entry);
  } catch (err) {
    console.warn(`[rule-radar] cache: write failed (${err instanceof Error ? err.name : "unknown"}); continuing`);
  }
}

export interface CachedOptions<T> {
  store: StoreName;
  key: string;
  /** fetch + map; throw UpstreamError on failure. Only its successful result is stored. */
  load: () => Promise<T>;
  ttlMs?: number;
  /** keys tried, in order, for a stale copy when `key` has none (e.g. proposed's "latest" pointer) */
  staleFallbackKeys?: string[];
  /** extra keys to write the same entry to on success (e.g. proposed's "latest" pointer) */
  alsoWriteKeys?: string[];
  now?: () => number;
}

/**
 * Fresh entry (< ttl) -> return it. Otherwise load: success -> store and return;
 * stale-eligible failure -> last good copy with `stale: true`; no copy -> rethrow.
 */
export async function cached<T>(opts: CachedOptions<T>): Promise<{ body: T; meta: Meta }> {
  const now = opts.now ?? Date.now;
  const ttl = opts.ttlMs ?? FRESH_MS;
  const kv = openStore(opts.store);

  const existing = await safeGet<T>(kv, opts.key);
  if (existing && now() - Date.parse(existing.fetchedAt) < ttl) {
    return { body: existing.body, meta: { fetchedAt: existing.fetchedAt, stale: false } };
  }

  try {
    const body = await opts.load();
    const entry: CacheEntry<T> = { body, fetchedAt: new Date(now()).toISOString() };
    await safeSet(kv, opts.key, entry);
    for (const k of opts.alsoWriteKeys ?? []) await safeSet(kv, k, entry);
    return { body, meta: { fetchedAt: entry.fetchedAt, stale: false } };
  } catch (err) {
    if (!(err instanceof UpstreamError) || !err.staleEligible) throw err;
    let stale = existing;
    for (const k of opts.staleFallbackKeys ?? []) {
      if (stale) break;
      stale = await safeGet<T>(kv, k);
    }
    if (stale) return { body: stale.body, meta: { fetchedAt: stale.fetchedAt, stale: true } };
    throw err;
  }
}
