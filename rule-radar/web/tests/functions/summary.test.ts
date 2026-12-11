// /api/summary: fetch stubbed (eCFR fixtures + a fake Claude), no real API calls.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Context } from "@netlify/functions";
import summaryFn from "../../netlify/functions/summary";
import { setStoreFactory } from "../../server/cache";
import { body, fx, jsonRes, NOW, stubFetch, useMemoryStores, xmlRes } from "../helpers";

const ctx = { ip: "203.0.113.9" } as Context;
const post = (b: unknown) => new Request("https://rule-radar.example/api/summary", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b),
});
const req = { title: 26, part: "1", section: "1.224-1", fromDate: "2026-04-13", toDate: "2026-06-12" };

const router = (claude: unknown) => (url: URL) => {
  if (url.hostname === "api.anthropic.com") return jsonRes(claude);
  if (url.pathname === "/api/versioner/v1/versions/title-26.json") return jsonRes(fx("versions.json"));
  if (url.pathname === "/api/versioner/v1/full/2026-04-13/title-26.xml") return xmlRes(fx("old.xml"));
  if (url.pathname === "/api/versioner/v1/full/2026-06-12/title-26.xml") return xmlRes(fx("new.xml"));
  return new Response("", { status: 404 });
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  useMemoryStores();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  setStoreFactory(null);
});

const enable = () => { vi.stubEnv("SUMMARIES_ENABLED", "true"); vi.stubEnv("ANTHROPIC_API_KEY", "test-key"); };

describe("POST /api/summary", () => {
  it("returns 503 summaries_disabled when off, without any upstream call", async () => {
    vi.stubEnv("SUMMARIES_ENABLED", "");
    const { calls } = stubFetch(router({}));
    const res = await summaryFn(post(req), ctx);
    expect(res.status).toBe(503);
    expect((await body(res)).error.code).toBe("summaries_disabled");
    expect(calls).toHaveLength(0);
  });

  it("calls Claude once, returns the summary, then serves it from cache", async () => {
    enable();
    const { calls } = stubFetch(router({ model: "claude-opus-5-5", stop_reason: "end_turn", content: [{ type: "text", text: "Plain summary." }] }));
    const res = await summaryFn(post(req), ctx);
    expect(res.status).toBe(200);
    expect(await body(res)).toMatchObject({ summary: "Plain summary.", cached: false, citation: "26 CFR § 1.224-1" });
    const claude = calls.filter((c) => c.url.hostname === "api.anthropic.com");
    expect(claude).toHaveLength(1);
    const sent = JSON.parse(String(claude[0].init?.body));
    expect(sent).toMatchObject({ model: "claude-opus-5-5", max_tokens: 1024, output_config: { effort: "low" }, fallbacks: "default" });
    expect(sent.messages[0].content).toContain("<old_version>");

    const again = await body(await summaryFn(post(req), ctx));
    expect(again.cached).toBe(true);
    expect(calls.filter((c) => c.url.hostname === "api.anthropic.com")).toHaveLength(1);
  });

  it("maps a refusal to 502 summary_failed and does not cache it", async () => {
    enable();
    stubFetch(router({ model: "claude-opus-5-5", stop_reason: "refusal", content: [] }));
    const res = await summaryFn(post(req), ctx);
    expect(res.status).toBe(502);
    const b = await body(res);
    expect(b.error.code).toBe("summary_failed");
    expect(JSON.stringify(b)).not.toContain("test-key");
  });
});
