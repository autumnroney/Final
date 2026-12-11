import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchUpstream, parseUpstreamJson, UpstreamError, USER_AGENT } from "../../server/upstream";
import { hang, jsonRes, stubFetch } from "../helpers";

const ECFR = "https://www.ecfr.gov/api/versioner/v1/versions/title-26.json?section=1.224-1";

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("fetchUpstream", () => {
  it("rejects hosts not on the allowlist and non-https", async () => {
    stubFetch(() => jsonRes({}));
    await expect(fetchUpstream("https://evil.example/x")).rejects.toThrow(/allowlist/);
    await expect(fetchUpstream("http://www.ecfr.gov/api")).rejects.toThrow(/allowlist/);
    await expect(fetchUpstream("https://www.ecfr.gov:8443/api")).rejects.toThrow(/allowlist/);
  });

  it("sends the polite User-Agent and returns 2xx bodies", async () => {
    const { calls } = stubFetch(() => jsonRes({ ok: 1 }));
    const r = await fetchUpstream(ECFR);
    expect(r.status).toBe(200);
    expect(JSON.parse(r.text)).toEqual({ ok: 1 });
    expect((calls[0].init!.headers as Record<string, string>)["User-Agent"]).toBe(USER_AGENT);
  });

  it("passes 404 through to the caller", async () => {
    stubFetch(() => new Response("nope", { status: 404 }));
    expect((await fetchUpstream(ECFR)).status).toBe(404);
  });

  it("retries once on 503 then succeeds", async () => {
    let n = 0;
    const { fn } = stubFetch(() => (n++ === 0 ? new Response("", { status: 503 }) : jsonRes({ ok: 1 })));
    const r = await fetchUpstream(ECFR);
    expect(r.status).toBe(200);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("does not retry other 4xx; maps them to unavailable", async () => {
    const { fn } = stubFetch(() => new Response("", { status: 400 }));
    await expect(fetchUpstream(ECFR)).rejects.toMatchObject({ kind: "unavailable", status: 400 });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("gives up after retries on repeated 503", async () => {
    const { fn } = stubFetch(() => new Response("", { status: 503 }));
    await expect(fetchUpstream(ECFR)).rejects.toMatchObject({ kind: "unavailable", status: 503 });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("does not retry when Retry-After is too long", async () => {
    const { fn } = stubFetch(() => new Response("", { status: 429, headers: { "retry-after": "60" } }));
    await expect(fetchUpstream(ECFR)).rejects.toMatchObject({ kind: "unavailable", status: 429 });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("network errors -> unavailable", async () => {
    stubFetch(() => { throw new TypeError("fetch failed"); });
    await expect(fetchUpstream(ECFR)).rejects.toMatchObject({ kind: "unavailable" });
  });

  it("times out at the deadline -> timeout", async () => {
    vi.useFakeTimers();
    stubFetch(hang);
    const p = fetchUpstream(ECFR);
    const assertion = expect(p).rejects.toMatchObject({ kind: "timeout" });
    await vi.advanceTimersByTimeAsync(8_000);
    await assertion;
  });

  it("enforces the body cap (declared and streamed)", async () => {
    stubFetch(() => new Response("x".repeat(10), { headers: { "content-length": "10" } }));
    await expect(fetchUpstream(ECFR, { maxBytes: 5 })).rejects.toMatchObject({ kind: "too_large" });
    stubFetch(() => new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode("x".repeat(10))); c.close(); } })));
    await expect(fetchUpstream(ECFR, { maxBytes: 5 })).rejects.toMatchObject({ kind: "too_large" });
  });

  it("rejects a redirect that ends off the allowlist", async () => {
    stubFetch(() => {
      const res = jsonRes({});
      Object.defineProperty(res, "url", { value: "https://evil.example/landing" });
      return res;
    });
    await expect(fetchUpstream(ECFR)).rejects.toMatchObject({ kind: "unavailable" });
  });

  it("parseUpstreamJson maps bad JSON to unavailable", () => {
    expect(() => parseUpstreamJson("<html>")).toThrow(UpstreamError);
  });
});
