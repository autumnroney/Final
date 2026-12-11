// /api/warroom: GitHub stubbed, no real calls.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Context } from "@netlify/functions";
import warroomFn from "../../netlify/functions/warroom";
import { setStoreFactory } from "../../server/cache";
import { cleanPageUrl, issueBody } from "../../server/warroom";
import { body, jsonRes, stubFetch, useMemoryStores } from "../helpers";

const ctx = { ip: "203.0.113.7" } as Context;
const PW = "correct-horse-battery";
const make = (method: string, path = "/api/warroom", b?: unknown, key: string | null = PW) =>
  new Request(`https://rule-radar.example${path}`, {
    method,
    headers: { ...(key ? { "x-warroom-key": key } : {}), ...(b ? { "content-type": "application/json" } : {}) },
    body: b ? JSON.stringify(b) : undefined,
  });

const issue = (n: number, extra: Record<string, unknown> = {}) => ({
  number: n, title: `[War Room → Atlas] hi`, state: "open", html_url: `https://github.com/o/r/issues/${n}`,
  created_at: "2026-12-11T12:00:00Z", comments: 0, labels: [{ name: "warroom" }], body: "@claude ...\n> hi", ...extra,
});

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  useMemoryStores();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  setStoreFactory(null);
});
const enable = () => { vi.stubEnv("WARROOM_PASSWORD", PW); vi.stubEnv("WARROOM_GITHUB_TOKEN", "ghp_test"); vi.stubEnv("WARROOM_REPO", "o/r"); };

describe("/api/warroom", () => {
  it("is disabled (503) without env vars and makes no calls", async () => {
    const { calls } = stubFetch(() => jsonRes([]));
    const res = await warroomFn(make("GET"), ctx);
    expect(res.status).toBe(503);
    expect((await body(res)).error.code).toBe("warroom_disabled");
    expect(calls).toHaveLength(0);
  });

  it("rejects a wrong or missing password with 401 and never calls GitHub", async () => {
    enable();
    const { calls } = stubFetch(() => jsonRes([]));
    expect((await warroomFn(make("GET", "/api/warroom", undefined, "nope"), ctx)).status).toBe(401);
    expect((await warroomFn(make("GET", "/api/warroom", undefined, null), ctx)).status).toBe(401);
    expect(calls).toHaveLength(0);
  });

  it("locks an IP out after 10 wrong passwords", async () => {
    enable();
    stubFetch(() => jsonRes([]));
    for (let i = 0; i < 10; i++) await warroomFn(make("GET", "/api/warroom", undefined, "bad"), ctx);
    const res = await warroomFn(make("GET"), ctx); // even the right password
    expect(res.status).toBe(429);
  });

  it("lists War Room issues (PRs filtered out)", async () => {
    enable();
    const { calls } = stubFetch(() => jsonRes([issue(3), issue(4, { pull_request: {} })]));
    const res = await warroomFn(make("GET"), ctx);
    expect(res.status).toBe(200);
    const b = await body(res);
    expect(b.items.map((i: { number: number }) => i.number)).toEqual([3]);
    expect(calls[0].url.pathname).toBe("/repos/o/r/issues");
    expect(calls[0].url.searchParams.get("labels")).toBe("warroom");
    expect((calls[0].init?.headers as Record<string, string>).Authorization).toBe("Bearer ghp_test");
  });

  it("creates an issue with the warroom label and an @claude prompt for the chosen agent", async () => {
    enable();
    const { calls } = stubFetch(() => jsonRes(issue(9)));
    const res = await warroomFn(make("POST", "/api/warroom", { agent: "ui-glass-designer", message: "Make the cards less blue", pageUrl: "https://evil.example/?topic=tips" }), ctx);
    expect(res.status).toBe(201);
    expect((await body(res)).item.number).toBe(9);
    const sent = JSON.parse(String(calls[0].init?.body));
    expect(sent.labels).toEqual(["warroom"]);
    expect(sent.title).toContain("Lumen");
    expect(sent.body.startsWith("@claude")).toBe(true);
    expect(sent.body).toContain("subagent_type `ui-glass-designer`");
    expect(sent.body).toContain("> Make the cards less blue");
    expect(sent.body).not.toContain("evil.example"); // page URL is reduced to path + query
    expect(sent.body).not.toContain("ghp_test");
  });

  it("adds a follow-up comment on an existing War Room issue", async () => {
    enable();
    const { calls } = stubFetch((url, init) => {
      if (url.pathname.endsWith("/comments") && init?.method === "POST") return jsonRes({}, 201);
      if (url.pathname.endsWith("/comments")) return jsonRes([]);
      return jsonRes(issue(5));
    });
    const res = await warroomFn(make("POST", "/api/warroom", { agent: "orchestrator", message: "Also the footer", issue: 5 }), ctx);
    expect(res.status).toBe(201);
    const post = calls.find((c) => c.init?.method === "POST")!;
    expect(post.url.pathname).toBe("/repos/o/r/issues/5/comments");
    expect(JSON.parse(String(post.init?.body)).body).toMatch(/^@claude Follow-up/);
  });

  it("refuses follow-ups on issues that are not War Room issues", async () => {
    enable();
    stubFetch((url) => (url.pathname.endsWith("/comments") ? jsonRes([]) : jsonRes(issue(6, { labels: [] }))));
    const res = await warroomFn(make("POST", "/api/warroom", { agent: "orchestrator", message: "x", issue: 6 }), ctx);
    expect(res.status).toBe(404);
  });

  it("validates agent and message", async () => {
    enable();
    stubFetch(() => jsonRes(issue(1)));
    expect((await warroomFn(make("POST", "/api/warroom", { agent: "hacker", message: "x" }), ctx)).status).toBe(400);
    expect((await warroomFn(make("POST", "/api/warroom", { agent: "orchestrator", message: "  " }), ctx)).status).toBe(400);
    expect((await warroomFn(make("POST", "/api/warroom", { agent: "orchestrator", message: "x".repeat(4001) }), ctx)).status).toBe(413);
  });

  it("returns a thread with comments", async () => {
    enable();
    stubFetch((url) => url.pathname.endsWith("/comments")
      ? jsonRes([{ user: { login: "claude[bot]" }, body: "Done: PR #12", created_at: "2026-12-11T12:05:00Z", html_url: "https://github.com/o/r/issues/5#c1" }])
      : jsonRes(issue(5)));
    const b = await body(await warroomFn(make("GET", "/api/warroom?issue=5"), ctx));
    expect(b.comments[0]).toMatchObject({ author: "claude[bot]", body: "Done: PR #12" });
  });
});

describe("warroom helpers", () => {
  it("cleanPageUrl keeps only path and query", () => {
    expect(cleanPageUrl("https://x.example/a?b=1#h")).toBe("/a?b=1");
    expect(cleanPageUrl(42)).toBe("");
  });
  it("issueBody tells Atlas to answer questions without changing files", () => {
    expect(issueBody("orchestrator", "why is this blue?", "/", "https://site")).toContain("change no files");
  });
});
