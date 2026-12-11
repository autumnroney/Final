// server/upstream.ts: the ONLY place functions call external hosts (security review S2, S10).
// Host allowlist, HTTPS only, one shared 8 s deadline (including retries), 3 MB body cap,
// polite User-Agent, final-URL host re-check after redirects, small retry on 429/502/503/504.

export const ALLOWED_HOSTS: ReadonlySet<string> = new Set([
  "www.ecfr.gov",
  "www.federalregister.gov",
  "api.anthropic.com",
  "api.github.com", // War Room only: creates/reads issues in the owner's repo
]);
export const UPSTREAM_TIMEOUT_MS = 8_000;
export const MAX_BODY_BYTES = 3 * 1024 * 1024;
export const USER_AGENT = "RuleRadar/0.1 (proof of concept)";
const RETRY_STATUSES = new Set([429, 502, 503, 504]);

/**
 * - timeout: deadline passed (-> 504 upstream_timeout, or stale)
 * - unavailable: network error, 4xx/5xx other than 404, bad host after redirect, unparseable body (-> 502, or stale)
 * - too_large: body over the cap (-> 413, never stale)
 * - not_found: thrown by endpoint logic when an upstream 404 means "no such thing" (-> 404, never stale)
 */
export type UpstreamErrorKind = "timeout" | "unavailable" | "too_large" | "not_found";

export class UpstreamError extends Error {
  readonly kind: UpstreamErrorKind;
  readonly status?: number;
  constructor(kind: UpstreamErrorKind, message: string, status?: number) {
    super(message);
    this.name = "UpstreamError";
    this.kind = kind;
    this.status = status;
  }
  /** Failures for which a stale cached copy may be served. */
  get staleEligible(): boolean {
    return this.kind === "timeout" || this.kind === "unavailable";
  }
}

export interface UpstreamResult {
  /** 2xx or 404 (other statuses throw) */
  status: number;
  text: string;
  url: string;
}

export interface FetchUpstreamOptions {
  accept?: string;
  timeoutMs?: number;
  maxBytes?: number;
  /** extra attempts after the first, on 429/502/503/504 only */
  retries?: number;
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string;
}

function assertAllowed(raw: string): URL {
  const u = new URL(raw);
  if (u.protocol !== "https:" || !ALLOWED_HOSTS.has(u.hostname) || u.port !== "" || u.username || u.password) {
    // A programming error (URLs are built from fixed origins), so this is not an UpstreamError.
    throw new Error("fetchUpstream: URL not on the allowlist");
  }
  return u;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(t); reject(signal.reason); }, { once: true });
  });

async function readCapped(res: Response, maxBytes: number): Promise<string> {
  const declared = Number(res.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    await res.body?.cancel().catch(() => {});
    throw new UpstreamError("too_large", "upstream body over cap", res.status);
  }
  if (!res.body) return "";
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let size = 0;
  let out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new UpstreamError("too_large", "upstream body over cap", res.status);
    }
    out += decoder.decode(value, { stream: true });
  }
  return out + decoder.decode();
}

function retryDelayMs(res: Response, attempt: number): number | null {
  const ra = res.headers.get("retry-after");
  if (ra !== null) {
    const secs = Number(ra);
    if (!Number.isFinite(secs) || secs < 0 || secs > 2) return null; // too long for a sync function: give up
    return secs * 1000;
  }
  return 300 * 3 ** attempt + Math.random() * 200;
}

export async function fetchUpstream(url: string, opts: FetchUpstreamOptions = {}): Promise<UpstreamResult> {
  assertAllowed(url);
  const timeoutMs = opts.timeoutMs ?? UPSTREAM_TIMEOUT_MS;
  const maxBytes = opts.maxBytes ?? MAX_BODY_BYTES;
  const retries = opts.retries ?? 1;
  const deadline = Date.now() + timeoutMs;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new UpstreamError("timeout", "upstream timeout")), timeoutMs);
  const timedOut = () => controller.signal.aborted;

  try {
    for (let attempt = 0; ; attempt++) {
      let res: Response;
      try {
        res = await fetch(url, {
          method: opts.method ?? "GET",
          headers: {
            "User-Agent": USER_AGENT,
            "Accept-Encoding": "gzip",
            Accept: opts.accept ?? "application/json",
            ...(opts.headers ?? {}),
          },
          body: opts.body,
          redirect: "follow",
          signal: controller.signal,
        });
      } catch {
        if (timedOut()) throw new UpstreamError("timeout", "upstream timeout");
        throw new UpstreamError("unavailable", "upstream network error");
      }

      // After redirects the final host must still be allowed.
      if (res.url) {
        let finalHost = "";
        try { finalHost = new URL(res.url).hostname; } catch { /* treat as bad */ }
        if (!ALLOWED_HOSTS.has(finalHost) || !res.url.startsWith("https:")) {
          await res.body?.cancel().catch(() => {});
          throw new UpstreamError("unavailable", "upstream redirected off the allowlist", res.status);
        }
      }

      if (res.ok || res.status === 404) {
        try {
          const text = await readCapped(res, maxBytes);
          return { status: res.status, text, url: res.url || url };
        } catch (err) {
          if (err instanceof UpstreamError) throw err;
          if (timedOut()) throw new UpstreamError("timeout", "upstream timeout");
          throw new UpstreamError("unavailable", "upstream body read failed", res.status);
        }
      }

      await res.body?.cancel().catch(() => {});
      if (RETRY_STATUSES.has(res.status) && attempt < retries) {
        const delay = retryDelayMs(res, attempt);
        // Only retry if a further attempt still has a realistic chance inside the deadline.
        if (delay !== null && Date.now() + delay + 1_000 < deadline) {
          try { await sleep(delay, controller.signal); } catch { throw new UpstreamError("timeout", "upstream timeout"); }
          continue;
        }
      }
      throw new UpstreamError("unavailable", `upstream status ${res.status}`, res.status);
    }
  } finally {
    clearTimeout(timer);
  }
}

/** Parse upstream JSON; a parse failure counts as "unavailable" (stale-on-error path). */
export function parseUpstreamJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new UpstreamError("unavailable", "upstream JSON unparseable");
  }
}
