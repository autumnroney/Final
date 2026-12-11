// server/http.ts: response helpers shared by every function (api-contracts.md section 1).
// JSON only, fixed error shape, standard caching headers, method guard. NODE-ONLY.

import type { ErrorCode, Meta } from "../shared/types";
import { UpstreamError } from "./upstream";

export const STATUS_FOR: Record<ErrorCode, number> = {
  bad_request: 400,
  not_found: 404,
  method_not_allowed: 405,
  payload_too_large: 413,
  rate_limited: 429,
  internal: 500,
  upstream_unavailable: 502,
  summary_failed: 502,
  summaries_disabled: 503,
  unauthorized: 401,
  warroom_disabled: 503,
  upstream_timeout: 504,
};

const DEFAULT_MESSAGE: Record<ErrorCode, string> = {
  bad_request: "The request is not valid.",
  not_found: "Not found.",
  method_not_allowed: "This method is not allowed here.",
  payload_too_large: "The data is too large.",
  rate_limited: "Too many requests. Try again later.",
  internal: "Something went wrong on our side.",
  upstream_unavailable: "The government data source is not responding right now.",
  summary_failed: "The summary could not be created.",
  summaries_disabled: "Plain-English summaries are turned off.",
  unauthorized: "Wrong or missing War Room password.",
  warroom_disabled: "The War Room is not set up on this site yet.",
  upstream_timeout: "The government data source took too long to answer.",
};

/** "fresh" = cacheable success; "no-store" = errors, stale data, config, summary. */
export type CachePolicy = "fresh" | "no-store";

function baseHeaders(policy: CachePolicy): Headers {
  const h = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  });
  if (policy === "fresh") {
    h.set("Cache-Control", "public, max-age=300");
    // Netlify-specific CDN cache header (header name/behaviour: verify with current Netlify docs).
    h.set("Netlify-CDN-Cache-Control", "public, max-age=3600");
  } else {
    h.set("Cache-Control", "no-store");
  }
  return h;
}

/** JSON response. HEAD requests get the same headers and no body. */
export function json(body: unknown, opts: { status?: number; policy?: CachePolicy; req?: Request; headers?: Record<string, string> } = {}): Response {
  const headers = baseHeaders(opts.policy ?? "no-store");
  for (const [k, v] of Object.entries(opts.headers ?? {})) headers.set(k, v);
  const isHead = opts.req?.method === "HEAD";
  return new Response(isHead ? null : JSON.stringify(body), { status: opts.status ?? 200, headers });
}

/** Successful GET with freshness metadata: cache policy follows meta.stale. */
export function success<T extends { meta: Meta }>(body: T, req?: Request): Response {
  return json(body, { status: 200, policy: body.meta.stale ? "no-store" : "fresh", req });
}

export function errorResponse(
  code: ErrorCode,
  message?: string,
  opts: { retryAfterSeconds?: number; headers?: Record<string, string>; req?: Request } = {},
): Response {
  const error: { code: ErrorCode; message: string; retryAfterSeconds?: number } = {
    code,
    message: message ?? DEFAULT_MESSAGE[code],
  };
  const headers = { ...(opts.headers ?? {}) };
  if (code === "rate_limited" && opts.retryAfterSeconds !== undefined) {
    error.retryAfterSeconds = opts.retryAfterSeconds;
    headers["Retry-After"] = String(opts.retryAfterSeconds);
  }
  return json({ error }, { status: STATUS_FOR[code], policy: "no-store", headers, req: opts.req });
}

/** Returns a 405 response if the method is not allowed, else null. GET implies HEAD. */
export function guardMethod(req: Request, allowed: readonly ("GET" | "POST")[]): Response | null {
  const methods = new Set<string>(allowed);
  if (methods.has("GET")) methods.add("HEAD");
  if (methods.has(req.method)) return null;
  return errorResponse("method_not_allowed", `Use ${[...methods].join(" or ")}.`, { headers: { Allow: [...methods].join(", ") } });
}

/** Map an upstream failure (after stale-on-error was tried) to the contract error. */
export function upstreamErrorResponse(err: UpstreamError, req?: Request): Response {
  switch (err.kind) {
    case "timeout":
      return errorResponse("upstream_timeout", undefined, { req });
    case "too_large":
      return errorResponse("payload_too_large", "The source returned more data than this app can handle.", { req });
    case "not_found":
      return errorResponse("not_found", "The source has no record of that.", { req });
    default:
      return errorResponse("upstream_unavailable", undefined, { req });
  }
}

/** Log one line without secrets, upstream bodies or user input (security review S8). */
export function logEvent(endpoint: string, fields: Record<string, string | number | boolean | undefined>): void {
  const parts = Object.entries(fields)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}=${v}`);
  console.log(`[rule-radar] ${endpoint} ${parts.join(" ")}`);
}

/**
 * Wrap a handler: any unexpected throw becomes 500 internal (generic message, no stack to the client).
 * Upstream errors that escape the cache layer become their contract error.
 */
export function withErrors(endpoint: string, handler: (req: Request) => Promise<Response>): (req: Request) => Promise<Response> {
  return async (req) => {
    const started = Date.now();
    try {
      const res = await handler(req);
      return res;
    } catch (err) {
      if (err instanceof UpstreamError) {
        logEvent(endpoint, { code: err.kind, upstreamStatus: err.status, ms: Date.now() - started });
        return upstreamErrorResponse(err, req);
      }
      logEvent(endpoint, { code: "internal", error: err instanceof Error ? err.name : "unknown", ms: Date.now() - started });
      return errorResponse("internal", undefined, { req });
    }
  };
}
