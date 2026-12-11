// Test helpers: fixture loading, a routed fetch stub, an in-memory Blobs stand-in.
import { readFileSync } from "node:fs";
import { vi } from "vitest";
import { memoryStore, setStoreFactory, type KV } from "../server/cache";

export const fx = (name: string): string => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");
export const fxJson = (name: string): unknown => JSON.parse(fx(name));

/** Frozen "now" used by function tests: 2026-12-11 10:00 in New York. */
export const NOW = new Date("2026-12-11T15:00:00.000Z");

export type Route = (url: URL, init?: RequestInit) => Response | Promise<Response>;

/** Stub global fetch; records every requested URL. */
export function stubFetch(route: Route) {
  const calls: { url: URL; init?: RequestInit }[] = [];
  const fn = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    calls.push({ url, init });
    return route(url, init);
  });
  vi.stubGlobal("fetch", fn);
  return { fn, calls };
}

/** A fetch that never answers until aborted (for timeout tests). */
export const hang: Route = (_url, init) =>
  new Promise<Response>((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")), { once: true });
  });

export const jsonRes = (body: string | unknown, status = 200) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
export const xmlRes = (body: string, status = 200) => new Response(body, { status, headers: { "content-type": "text/xml" } });

/** Fresh in-memory stores per test; returns them so tests can inspect or pre-seed. */
export function useMemoryStores(): Map<string, KV & { data: Map<string, unknown> }> {
  const stores = new Map<string, KV & { data: Map<string, unknown> }>();
  setStoreFactory((name) => {
    let s = stores.get(name);
    if (!s) { s = memoryStore(); stores.set(name, s); }
    return s;
  });
  return stores;
}

export async function body<T = any>(res: Response): Promise<T> {
  return (await res.json()) as T;
}
