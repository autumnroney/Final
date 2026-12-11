import { afterEach, describe, expect, it, vi } from "vitest";
import { cached, cacheKey, FRESH_MS, memoryStore, openStore, setStoreFactory } from "../../server/cache";
import { UpstreamError } from "../../server/upstream";
import { useMemoryStores } from "../helpers";

const T0 = Date.parse("2026-12-11T12:00:00.000Z");

afterEach(() => setStoreFactory(null));

describe("cached()", () => {
  it("missing -> loads, stores, returns fresh", async () => {
    const stores = useMemoryStores();
    const load = vi.fn(async () => ({ n: 1 }));
    const r = await cached({ store: "ecfr-cache", key: "k", load, now: () => T0 });
    expect(r).toEqual({ body: { n: 1 }, meta: { fetchedAt: "2026-12-11T12:00:00.000Z", stale: false } });
    expect(stores.get("ecfr-cache")!.data.get("k")).toEqual({ body: { n: 1 }, fetchedAt: "2026-12-11T12:00:00.000Z" });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("fresh (< 24h) -> no upstream call", async () => {
    useMemoryStores();
    await cached({ store: "s", key: "k", load: async () => 1, now: () => T0 });
    const load = vi.fn(async () => 2);
    const r = await cached({ store: "s", key: "k", load, now: () => T0 + FRESH_MS - 1 });
    expect(r.body).toBe(1);
    expect(r.meta.stale).toBe(false);
    expect(load).not.toHaveBeenCalled();
  });

  it("expired + success -> reloads and overwrites", async () => {
    useMemoryStores();
    await cached({ store: "s", key: "k", load: async () => 1, now: () => T0 });
    const r = await cached({ store: "s", key: "k", load: async () => 2, now: () => T0 + FRESH_MS });
    expect(r).toEqual({ body: 2, meta: { fetchedAt: new Date(T0 + FRESH_MS).toISOString(), stale: false } });
  });

  it("expired + upstream failure -> stale copy", async () => {
    useMemoryStores();
    await cached({ store: "s", key: "k", load: async () => 1, now: () => T0 });
    const r = await cached({ store: "s", key: "k", load: async () => { throw new UpstreamError("unavailable", "503", 503); }, now: () => T0 + 3 * FRESH_MS });
    expect(r).toEqual({ body: 1, meta: { fetchedAt: "2026-12-11T12:00:00.000Z", stale: true } });
  });

  it("missing + failure -> rethrows; errors are never stored", async () => {
    const stores = useMemoryStores();
    await expect(cached({ store: "s", key: "k", load: async () => { throw new UpstreamError("timeout", "t"); } })).rejects.toMatchObject({ kind: "timeout" });
    expect(stores.get("s")!.data.size).toBe(0);
  });

  it("non-stale-eligible failures (too_large, not_found, bugs) are rethrown even with a cached copy", async () => {
    useMemoryStores();
    await cached({ store: "s", key: "k", load: async () => 1, now: () => T0 });
    const later = () => T0 + 2 * FRESH_MS;
    await expect(cached({ store: "s", key: "k", load: async () => { throw new UpstreamError("not_found", "404", 404); }, now: later })).rejects.toMatchObject({ kind: "not_found" });
    await expect(cached({ store: "s", key: "k", load: async () => { throw new TypeError("bug"); }, now: later })).rejects.toThrow("bug");
  });

  it("uses fallback keys for stale and writes alsoWriteKeys", async () => {
    const stores = useMemoryStores();
    await cached({ store: "s", key: "day1", load: async () => "v1", alsoWriteKeys: ["latest"], now: () => T0 });
    expect(stores.get("s")!.data.has("latest")).toBe(true);
    const r = await cached({ store: "s", key: "day2", staleFallbackKeys: ["latest"], load: async () => { throw new UpstreamError("unavailable", "x"); }, now: () => T0 + FRESH_MS });
    expect(r).toEqual({ body: "v1", meta: { fetchedAt: "2026-12-11T12:00:00.000Z", stale: true } });
  });

  it("treats store read/write errors as a miss and keeps working", async () => {
    setStoreFactory(() => ({ get: async () => { throw new Error("blobs down"); }, set: async () => { throw new Error("blobs down"); } }));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await cached({ store: "s", key: "k", load: async () => 7 });
    expect(r.body).toBe(7);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("ignores malformed entries", async () => {
    const m = memoryStore();
    await m.set("k", { nope: true });
    setStoreFactory(() => m);
    expect((await cached({ store: "s", key: "k", load: async () => 1 })).body).toBe(1);
  });
});

describe("default store without a Blobs context", () => {
  it("falls back to memory and still caches", async () => {
    setStoreFactory(null);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const kv = openStore("test-no-context");
    await kv.set("a", { body: 1, fetchedAt: "2026-12-11T00:00:00.000Z" });
    expect(await kv.get("a")).toEqual({ body: 1, fetchedAt: "2026-12-11T00:00:00.000Z" });
    warn.mockRestore();
  });
});

describe("cacheKey", () => {
  it("is <endpoint>:v1:<sha256>", () => {
    expect(cacheKey("search", "tips|2025-12-11|")).toMatch(/^search:v1:[0-9a-f]{64}$/);
    expect(cacheKey("search", "a")).not.toBe(cacheKey("search", "b"));
  });
});
