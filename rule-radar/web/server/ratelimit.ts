// server/ratelimit.ts: approximate Blobs counters for /api/summary (ADR 0005, security S4). NODE-ONLY.
// Backup for Netlify's config.rateLimit. Uses openStore(), which falls back to memory without Blobs.
// Counters are read-then-write (not atomic): good enough for a cost guard, not exact.

import { openStore, sha256Hex } from "./cache";

const STORE = "summary-limits";
export const PER_IP_LIMIT = 5;
export const PER_IP_WINDOW_S = 60;

const utcDate = (now: number) => new Date(now).toISOString().slice(0, 10);
const secondsToUtcMidnight = (now: number) => {
  const d = new Date(now);
  return Math.max(1, Math.ceil((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) - now) / 1000));
};

async function bump(key: string): Promise<number> {
  const kv = openStore(STORE);
  try {
    const n = Number(await kv.get(key)) || 0;
    await kv.set(key, n + 1);
    return n + 1;
  } catch {
    return 0; // storage trouble: fail open (the daily cap and Console spend limit still apply)
  }
}

/** Per-IP: 5 per 60 s window. Returns retry seconds when over the limit, else null. */
export async function checkIp(ip: string, now = Date.now()): Promise<number | null> {
  const windowStart = Math.floor(now / 1000 / PER_IP_WINDOW_S) * PER_IP_WINDOW_S;
  const key = `ip:${sha256Hex(`${ip}|${windowStart}|rule-radar-summary`)}`;
  const n = await bump(key);
  return n > PER_IP_LIMIT ? Math.max(1, windowStart + PER_IP_WINDOW_S - Math.floor(now / 1000)) : null;
}

/** Daily cap of new Claude calls (UTC day). Counts this call. Returns retry seconds when over the cap. */
export async function checkDailyCap(cap: number, now = Date.now()): Promise<number | null> {
  const n = await bump(`daily:${utcDate(now)}`);
  return n > cap ? secondsToUtcMidnight(now) : null;
}
