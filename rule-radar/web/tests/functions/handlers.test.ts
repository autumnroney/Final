// Function handler tests: real handlers, fetch stubbed with fixtures, in-memory Blobs stand-in.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Context } from "@netlify/functions";
import configFn, { config as configCfg } from "../../netlify/functions/config";
import proposedFn, { config as proposedCfg } from "../../netlify/functions/proposed";
import searchFn, { config as searchCfg } from "../../netlify/functions/search";
import sectionFn, { config as sectionCfg } from "../../netlify/functions/section";
import versionsFn, { config as versionsCfg } from "../../netlify/functions/versions";
import { FRESH_MS, setStoreFactory } from "../../server/cache";
import type { ApiError, ProposedResponse, SearchResponse, SectionResponse, VersionsResponse } from "../../shared/types";
import { body, fx, hang, jsonRes, NOW, stubFetch, useMemoryStores, xmlRes } from "../helpers";

const ctx = {} as Context;
const get = (path: string, method = "GET") => new Request(`https://rule-radar.example${path}`, { method });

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

const ecfrRouter = (url: URL) => {
  if (url.pathname === "/api/search/v1/results") return jsonRes(fx("search.json"));
  if (url.pathname === "/api/versioner/v1/versions/title-26.json") return jsonRes(fx("versions.json"));
  if (url.pathname === "/api/versioner/v1/full/2026-04-13/title-26.xml") return xmlRes(fx("old.xml"));
  if (url.pathname === "/api/versioner/v1/full/2026-06-12/title-26.xml") return xmlRes(fx("new.xml"));
  return new Response("", { status: 404 });
};

function expectCommonHeaders(res: Response) {
  expect(res.headers.get("content-type")).toBe("application/json; charset=utf-8");
  expect(res.headers.get("x-content-type-options")).toBe("nosniff");
}

describe("routes", () => {
  it("each function declares its /api path", () => {
    expect([searchCfg, versionsCfg, sectionCfg, proposedCfg, configCfg].map((c) => (c as { path: string }).path))
      .toEqual(["/api/search", "/api/versions", "/api/section", "/api/proposed", "/api/config"]);
  });
});

describe("GET /api/search", () => {
  it("returns grouped items and sends the right upstream query", async () => {
    const { calls } = stubFetch(ecfrRouter);
    const res = await searchFn(get("/api/search?q=tips&agency=wage-and-hour-division&agency=internal-revenue-service"), ctx);
    expect(res.status).toBe(200);
    expectCommonHeaders(res);
    expect(res.headers.get("cache-control")).toBe("public, max-age=300");
    expect(res.headers.get("netlify-cdn-cache-control")).toBe("public, max-age=3600");
    const b = await body<SearchResponse>(res);
    expect(b.query).toEqual({ q: "tips", since: "2025-12-11", agencies: ["internal-revenue-service", "wage-and-hour-division"] });
    expect(b.total).toBe(3);
    expect(b.truncated).toBe(false);
    expect(b.items.map((i) => i.id)).toEqual(["12:Appendix B to Part 701", "26:1.224-1"]);
    expect(b.meta).toEqual({ fetchedAt: NOW.toISOString(), stale: false });
    const up = calls[0].url;
    expect(up.searchParams.get("last_modified_after")).toBe("2025-12-11");
    expect(up.searchParams.getAll("agency_slugs[]")).toEqual(["internal-revenue-service", "wage-and-hour-division"]);
    expect(JSON.stringify(b)).not.toContain("excerpt");
  });

  it("serves the second identical request from cache (case-insensitive q)", async () => {
    const { fn } = stubFetch(ecfrRouter);
    await searchFn(get("/api/search?q=tips"), ctx);
    const res = await searchFn(get("/api/search?q=TIPS"), ctx);
    expect(fn).toHaveBeenCalledTimes(1);
    expect((await body<SearchResponse>(res)).query.q).toBe("TIPS");
  });

  it("rejects bad params with 400 and never calls upstream", async () => {
    const { fn } = stubFetch(ecfrRouter);
    const six = Array.from({ length: 6 }, (_, i) => `agency=a${i}`).join("&");
    for (const qs of ["", "q=%3Cscript%3E", "q=tips&since=2099-01-01", "q=tips&since=2016-01-01", `q=tips&${six}`]) {
      const res = await searchFn(get(`/api/search?${qs}`), ctx);
      expect(res.status, qs).toBe(400);
      expect(res.headers.get("cache-control")).toBe("no-store");
      expect((await body<ApiError>(res)).error.code).toBe("bad_request");
    }
    expect(fn).not.toHaveBeenCalled();
  });

  it("405 for POST with an Allow header; HEAD has no body", async () => {
    stubFetch(ecfrRouter);
    const res = await searchFn(get("/api/search?q=tips", "POST"), ctx);
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("GET, HEAD");
    const head = await searchFn(get("/api/search?q=tips", "HEAD"), ctx);
    expect(head.status).toBe(200);
    expect(await head.text()).toBe("");
  });

  it("upstream 503 with cache present -> stale copy, no-store", async () => {
    stubFetch(ecfrRouter);
    await searchFn(get("/api/search?q=tips&since=2026-01-01"), ctx);
    vi.setSystemTime(NOW.getTime() + FRESH_MS + 1000);
    stubFetch(() => new Response("", { status: 503 }));
    const res = await searchFn(get("/api/search?q=tips&since=2026-01-01"), ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const b = await body<SearchResponse>(res);
    expect(b.meta).toEqual({ fetchedAt: NOW.toISOString(), stale: true });
    expect(b.items).toHaveLength(2);
  });

  it("upstream 503 without cache -> 502 upstream_unavailable", async () => {
    stubFetch(() => new Response("<html>busy</html>", { status: 503 }));
    const res = await searchFn(get("/api/search?q=tips"), ctx);
    expect(res.status).toBe(502);
    const b = await body<ApiError>(res);
    expect(b.error.code).toBe("upstream_unavailable");
    expect(JSON.stringify(b)).not.toContain("busy"); // never leak upstream bodies
  });

  it("unparseable upstream JSON -> 502", async () => {
    stubFetch(() => new Response("<html>", { status: 200 }));
    expect((await searchFn(get("/api/search?q=tips"), ctx)).status).toBe(502);
  });

  it("upstream timeout without cache -> 504 upstream_timeout", async () => {
    vi.useRealTimers();
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    stubFetch(hang);
    const p = searchFn(get("/api/search?q=tips"), ctx);
    await vi.advanceTimersByTimeAsync(8_000);
    const res = await p;
    expect(res.status).toBe(504);
    expect((await body<ApiError>(res)).error.code).toBe("upstream_timeout");
  });
});

describe("GET /api/versions", () => {
  it("returns ascending versions for the section", async () => {
    const { calls } = stubFetch(ecfrRouter);
    const res = await versionsFn(get("/api/versions?title=26&section=1.224-1"), ctx);
    expect(res.status).toBe(200);
    const b = await body<VersionsResponse>(res);
    expect(b.title).toBe(26);
    expect(b.section).toBe("1.224-1");
    expect(b.versions.map((v) => v.date)).toEqual(["2026-04-13", "2026-06-12"]);
    expect(b.latestIssueDate).toBe("2026-06-12");
    expect(calls[0].url.searchParams.get("section")).toBe("1.224-1");
  });

  it("upstream 404 -> 404 not_found (not cached)", async () => {
    const { fn } = stubFetch(() => new Response("", { status: 404 }));
    const res = await versionsFn(get("/api/versions?title=26&section=1.999-9"), ctx);
    expect(res.status).toBe(404);
    expect((await body<ApiError>(res)).error.code).toBe("not_found");
    await versionsFn(get("/api/versions?title=26&section=1.999-9"), ctx);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("no matching identifiers -> 200 with []", async () => {
    stubFetch(() => jsonRes({ content_versions: [{ date: "2026-01-01", identifier: "1.1-1", part: "1" }], meta: {} }));
    const b = await body<VersionsResponse>(await versionsFn(get("/api/versions?title=26&section=1.224-1"), ctx));
    expect(b.versions).toEqual([]);
    expect(b.latestIssueDate).toBeNull();
  });

  it("rejects bad title/section", async () => {
    const { fn } = stubFetch(ecfrRouter);
    for (const qs of ["title=0&section=1.224-1", "title=51&section=1.224-1", "title=26&section=../../x", "title=26"]) {
      expect((await versionsFn(get(`/api/versions?${qs}`), ctx)).status, qs).toBe(400);
    }
    expect(fn).not.toHaveBeenCalled();
  });
});

describe("GET /api/section", () => {
  it("returns paragraphs extracted on the server", async () => {
    const { calls } = stubFetch(ecfrRouter);
    const res = await sectionFn(get("/api/section?title=26&part=1&section=1.224-1&date=2026-06-12"), ctx);
    expect(res.status).toBe(200);
    const b = await body<SectionResponse>(res);
    expect(b).toMatchObject({ title: 26, part: "1", section: "1.224-1", date: "2026-06-12", found: true });
    expect(b.paragraphs[2]).toBe("(b) Limitation. The deduction may not exceed $25,000 for any taxable year.");
    expect(calls[0].url.searchParams.get("part")).toBe("1");
  });

  it("upstream 404 -> found: false, cached like a success", async () => {
    const { fn } = stubFetch(ecfrRouter);
    const path = "/api/section?title=26&part=1&section=1.224-1&date=2020-01-02";
    const b = await body<SectionResponse>(await sectionFn(get(path), ctx));
    expect(b).toMatchObject({ found: false, paragraphs: [] });
    await sectionFn(get(path), ctx);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("HTML instead of XML -> 502", async () => {
    stubFetch(() => xmlRes("<html><body>Maintenance</body></html>"));
    expect((await sectionFn(get("/api/section?title=26&part=1&section=1.224-1&date=2026-06-12"), ctx)).status).toBe(502);
  });

  it("upstream body over 3 MB -> 413", async () => {
    stubFetch(() => new Response("x", { headers: { "content-length": String(4 * 1024 * 1024) } }));
    const res = await sectionFn(get("/api/section?title=26&part=1&section=1.224-1&date=2026-06-12"), ctx);
    expect(res.status).toBe(413);
    expect((await body<ApiError>(res)).error.code).toBe("payload_too_large");
  });

  it("rejects bad date / missing part", async () => {
    stubFetch(ecfrRouter);
    for (const qs of ["title=26&part=1&section=1.224-1&date=2017-01-02", "title=26&part=1&section=1.224-1&date=2026-02-30", "title=26&section=1.224-1&date=2026-06-12"]) {
      expect((await sectionFn(get(`/api/section?${qs}`), ctx)).status, qs).toBe(400);
    }
  });
});

describe("GET /api/proposed", () => {
  it("returns open proposed rules with asOf = today (New York)", async () => {
    const { calls } = stubFetch(() => jsonRes(fx("fr.json")));
    const res = await proposedFn(get("/api/proposed?agency=internal-revenue-service"), ctx);
    expect(res.status).toBe(200);
    const b = await body<ProposedResponse>(res);
    expect(b.asOf).toBe("2026-12-11");
    expect(b.agencies).toEqual(["internal-revenue-service"]);
    expect(b.items.map((d) => d.documentNumber)).toEqual(["2026-24839"]);
    expect(calls[0].url.host).toBe("www.federalregister.gov");
    expect(calls[0].url.searchParams.get("conditions[comment_date][gte]")).toBe("2026-12-11");
  });

  it("requires at least one agency", async () => {
    const { fn } = stubFetch(() => jsonRes(fx("fr.json")));
    const res = await proposedFn(get("/api/proposed"), ctx);
    expect(res.status).toBe(400);
    expect(fn).not.toHaveBeenCalled();
  });

  it("next day with upstream down -> yesterday's copy via the latest pointer, re-filtered", async () => {
    stubFetch(() => jsonRes(fx("synthetic-fr-mixed.json")));
    const first = await body<ProposedResponse>(await proposedFn(get("/api/proposed?agency=food-and-drug-administration"), ctx));
    expect(first.items.map((d) => d.documentNumber)).toContain("2026-30004"); // closes 2026-12-11

    vi.setSystemTime(new Date("2026-12-12T15:00:00.000Z"));
    stubFetch(() => new Response("", { status: 502 }));
    const res = await proposedFn(get("/api/proposed?agency=food-and-drug-administration"), ctx);
    expect(res.status).toBe(200);
    const b = await body<ProposedResponse>(res);
    expect(b.meta.stale).toBe(true);
    expect(b.asOf).toBe("2026-12-12");
    expect(b.items.map((d) => d.documentNumber)).not.toContain("2026-30004");
  });
});

describe("GET /api/config", () => {
  it("summaries off by default", async () => {
    vi.stubEnv("SUMMARIES_ENABLED", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const res = await configFn(get("/api/config"), ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await body(res)).toMatchObject({ summaries: false, warroom: false });
  });

  it("needs both SUMMARIES_ENABLED=true and a key; never reveals which is missing", async () => {
    vi.stubEnv("SUMMARIES_ENABLED", "true");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    expect(await body(await configFn(get("/api/config"), ctx))).toMatchObject({ summaries: false, warroom: false });
    vi.stubEnv("SUMMARIES_ENABLED", "TRUE");
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key-not-real");
    expect(await body(await configFn(get("/api/config"), ctx))).toMatchObject({ summaries: false, warroom: false });
    vi.stubEnv("SUMMARIES_ENABLED", "true");
    const res = await configFn(get("/api/config"), ctx);
    const text = await res.text();
    expect(JSON.parse(text)).toMatchObject({ summaries: true });
    expect(text).not.toContain("test-key");
  });

  it("405 on POST", async () => {
    expect((await configFn(get("/api/config", "POST"), ctx)).status).toBe(405);
  });
});
