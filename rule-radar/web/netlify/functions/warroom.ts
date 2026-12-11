// /api/warroom: owner-only War Room. Talk to the agent team; requests become GitHub issues that the
// Claude Code GitHub Action (.github/workflows/warroom.yml) picks up. Off unless env vars are set.
//   GET  /api/warroom             -> recent requests
//   GET  /api/warroom?issue=N     -> one conversation (request + agent replies)
//   POST /api/warroom {agent, message, pageUrl?, issue?} -> new request, or follow-up on issue N
// Auth: header "X-WarRoom-Key" must equal WARROOM_PASSWORD. Failed attempts are rate limited per IP.
import type { Config, Context } from "@netlify/functions";
import { findAgent } from "../../shared/agents";
import type { WarRoomListResponse, WarRoomPostResponse, WarRoomThreadResponse } from "../../shared/types";
import { openStore, sha256Hex } from "../../server/cache";
import { errorResponse, guardMethod, json, logEvent, withErrors } from "../../server/http";
import {
  MAX_MESSAGE, addFollowUp, cleanPageUrl, createRequest, getThread, listRequests, passwordOk, warroomSettings,
} from "../../server/warroom";

const FAIL_LIMIT = 10; // wrong passwords per IP per hour
const POST_LIMIT = 30; // requests per IP per hour (each one can start a paid Claude run)

async function bump(kind: string, ip: string): Promise<number> {
  const hour = Math.floor(Date.now() / 3_600_000);
  const key = `${kind}:${sha256Hex(`${ip}|${hour}|warroom`)}`;
  const kv = openStore("warroom-limits");
  try {
    const n = (Number(await kv.get(key)) || 0) + 1;
    await kv.set(key, n);
    return n;
  } catch {
    return 0;
  }
}

async function peek(kind: string, ip: string): Promise<number> {
  const hour = Math.floor(Date.now() / 3_600_000);
  try {
    return Number(await openStore("warroom-limits").get(`${kind}:${sha256Hex(`${ip}|${hour}|warroom`)}`)) || 0;
  } catch {
    return 0;
  }
}

const handle = (ip: string, siteUrl: string) => withErrors("warroom", async (req) => {
  const s = warroomSettings();
  if (!s) return errorResponse("warroom_disabled", undefined, { req });
  const bad = guardMethod(req, ["GET", "POST"]);
  if (bad) return bad;

  if ((await peek("fail", ip)) >= FAIL_LIMIT) return errorResponse("rate_limited", "Too many wrong passwords. Try again in an hour.", { req, retryAfterSeconds: 3600 });
  if (!passwordOk(req.headers.get("x-warroom-key"), s.password)) {
    await bump("fail", ip);
    logEvent("warroom", { code: "unauthorized" });
    return errorResponse("unauthorized", undefined, { req });
  }

  const url = new URL(req.url);
  if (req.method === "GET" || req.method === "HEAD") {
    const issueRaw = url.searchParams.get("issue");
    if (issueRaw !== null) {
      const n = Number(issueRaw);
      if (!Number.isInteger(n) || n < 1) return errorResponse("bad_request", "issue must be a positive number", { req });
      const body: WarRoomThreadResponse = await getThread(s, n);
      return json(body, { req });
    }
    const body: WarRoomListResponse = { items: await listRequests(s) };
    return json(body, { req });
  }

  // POST
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return errorResponse("bad_request", "Content-Type must be application/json", { req });
  }
  const raw = await req.text();
  if (raw.length > MAX_MESSAGE * 2) return errorResponse("payload_too_large", undefined, { req });
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw) as Record<string, unknown>; } catch { return errorResponse("bad_request", "body must be JSON", { req }); }
  const agent = typeof b.agent === "string" ? b.agent : "";
  const message = typeof b.message === "string" ? b.message.trim() : "";
  if (!findAgent(agent)) return errorResponse("bad_request", "unknown agent", { req });
  if (!message) return errorResponse("bad_request", "message is empty", { req });
  if (message.length > MAX_MESSAGE) return errorResponse("payload_too_large", `Keep messages under ${MAX_MESSAGE} characters.`, { req });
  if ((await bump("post", ip)) > POST_LIMIT) return errorResponse("rate_limited", "That's a lot of requests this hour. Try again later.", { req, retryAfterSeconds: 3600 });

  let res: WarRoomPostResponse;
  if (b.issue !== undefined && b.issue !== null) {
    const n = Number(b.issue);
    if (!Number.isInteger(n) || n < 1) return errorResponse("bad_request", "issue must be a positive number", { req });
    res = { item: await addFollowUp(s, n, agent, message) };
  } else {
    res = { item: await createRequest(s, agent, message, cleanPageUrl(b.pageUrl), siteUrl) };
  }
  logEvent("warroom", { code: "posted", issue: res.item.number, agent });
  return json(res, { status: 201, req });
});

export default async (req: Request, context: Context): Promise<Response> => {
  const siteUrl = (typeof process !== "undefined" && process.env.URL) || new URL(req.url).origin;
  return handle(context?.ip ?? "unknown", siteUrl)(req);
};

export const config: Config = { path: "/api/warroom" };
