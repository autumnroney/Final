// server/warroom.ts: owner-only War Room → GitHub issues → Claude Code GitHub Action. NODE-ONLY.
// Off unless WARROOM_PASSWORD and WARROOM_GITHUB_TOKEN are set in Netlify env vars.
// The token never leaves the server; the password is compared in constant time.

import { createHash, timingSafeEqual } from "node:crypto";
import { findAgent } from "../shared/agents";
import type { WarRoomComment, WarRoomItem } from "../shared/types";
import { fetchUpstream, parseUpstreamJson, UpstreamError } from "./upstream";

type Env = Record<string, string | undefined>;
const defaultEnv = (): Env => (typeof process !== "undefined" ? process.env : {});

export const LABEL = "warroom";
export const DEFAULT_REPO = "autumnroney/Final";
export const MAX_MESSAGE = 4000;
const GH = "https://api.github.com";

export interface WarRoomSettings { password: string; token: string; repo: string }

export function warroomSettings(env: Env = defaultEnv()): WarRoomSettings | null {
  const password = (env.WARROOM_PASSWORD ?? "").trim();
  const token = (env.WARROOM_GITHUB_TOKEN ?? "").trim();
  const repo = (env.WARROOM_REPO ?? "").trim() || DEFAULT_REPO;
  if (password.length < 8 || !token || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return null;
  return { password, token, repo };
}

export const warroomEnabled = (env: Env = defaultEnv()) => warroomSettings(env) !== null;

const digest = (s: string) => createHash("sha256").update(s, "utf8").digest();
export function passwordOk(given: string | null, expected: string): boolean {
  if (!given) return false;
  return timingSafeEqual(digest(given), digest(expected));
}

/** Keep the page URL to our own path + query; never echo arbitrary hosts into the issue. */
export function cleanPageUrl(raw: unknown): string {
  if (typeof raw !== "string" || raw.length > 1000) return "";
  try {
    const u = new URL(raw, "https://site.invalid");
    return `${u.pathname}${u.search}`;
  } catch {
    return "";
  }
}

export function issueTitle(agentName: string, message: string): string {
  const first = message.replace(/\s+/g, " ").trim().slice(0, 70);
  return `[War Room → ${agentName}] ${first}${message.trim().length > 70 ? "…" : ""}`;
}

/** The issue body is the prompt the Claude Code GitHub Action receives (it starts with @claude). */
export function issueBody(agentSlug: string, message: string, pageUrl: string, siteUrl: string): string {
  const agent = findAgent(agentSlug)!;
  const where = pageUrl ? `${siteUrl.replace(/\/$/, "")}${pageUrl}` : "(not given)";
  return [
    `@claude War Room request from the site owner, for **${agent.name}** (${agent.role}, \`${agent.slug}\`).`,
    "",
    `**Page:** ${where}`,
    "",
    "**Request:**",
    "",
    message.trim().split("\n").map((l) => `> ${l}`).join("\n"),
    "",
    "---",
    "Instructions for Claude:",
    `- Act as Atlas (\`.claude/agents/orchestrator.md\`) and follow the team rules in \`CLAUDE.md\`.`,
    agent.slug === "orchestrator"
      ? "- Decide which specialist should handle this and delegate with the Agent tool (subagent_type = their slug)."
      : `- Delegate this to ${agent.name} with the Agent tool (subagent_type \`${agent.slug}\`); bring in others only if needed.`,
    "- If the owner is asking a question or wants to discuss, just answer on this issue in plain English; change no files.",
    "- If they want something fixed or changed: the app is in `rule-radar/web/`. Keep the change small and focused on the request.",
    "- Run `npm ci`, `npm test` and `npm run build` in `rule-radar/web/` before committing; all must pass.",
    "- Commit to a new branch and open a pull request (or give the create-PR link). Never push to main, never merge, never deploy.",
    "- Reply on this issue in plain English: what changed, the PR link, and anything the owner needs to decide.",
    "- If the request is unclear or would change scope, cost money, or touch secrets, ask on this issue instead of guessing.",
  ].join("\n");
}

export function followUpBody(agentSlug: string, message: string): string {
  const agent = findAgent(agentSlug)!;
  return `@claude Follow-up from the site owner for **${agent.name}** (\`${agent.slug}\`):\n\n${message.trim().split("\n").map((l) => `> ${l}`).join("\n")}\n\nSame rules as the original request: answer questions directly; for changes keep them small, tests and build must pass, pull request only, never main.`;
}

// ---------- GitHub REST calls (via the shared upstream allowlist) ----------

function ghHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

async function gh(s: WarRoomSettings, path: string, init: { method?: "GET" | "POST"; body?: unknown } = {}): Promise<unknown> {
  const res = await fetchUpstream(`${GH}/repos/${s.repo}${path}`, {
    method: init.method ?? "GET",
    accept: "application/vnd.github+json",
    headers: ghHeaders(s.token),
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    retries: 0,
  });
  if (res.status === 404) throw new UpstreamError("not_found", "github 404", 404);
  return parseUpstreamJson(res.text);
}

interface GhIssue { number: number; title: string; state: string; html_url: string; created_at: string; comments: number; body?: string | null; pull_request?: unknown }
interface GhComment { user?: { login?: string } | null; body?: string | null; created_at: string; html_url: string }

export const toItem = (i: GhIssue): WarRoomItem => ({
  number: i.number,
  title: i.title,
  state: i.state === "closed" ? "closed" : "open",
  url: i.html_url,
  createdAt: i.created_at,
  comments: i.comments,
});

export async function listRequests(s: WarRoomSettings): Promise<WarRoomItem[]> {
  const data = (await gh(s, `/issues?labels=${LABEL}&state=all&per_page=20&sort=created&direction=desc`)) as GhIssue[];
  return data.filter((i) => !i.pull_request).map(toItem);
}

export async function getThread(s: WarRoomSettings, n: number): Promise<{ item: WarRoomItem; body: string; comments: WarRoomComment[] }> {
  const issue = (await gh(s, `/issues/${n}`)) as GhIssue & { labels?: { name?: string }[] };
  if (!issue.labels?.some((l) => l.name === LABEL)) throw new UpstreamError("not_found", "not a war room issue", 404);
  const comments = (await gh(s, `/issues/${n}/comments?per_page=50`)) as GhComment[];
  return {
    item: toItem(issue),
    body: issue.body ?? "",
    comments: comments.map((c) => ({ author: c.user?.login ?? "unknown", body: c.body ?? "", createdAt: c.created_at, url: c.html_url })),
  };
}

export async function createRequest(s: WarRoomSettings, agentSlug: string, message: string, pageUrl: string, siteUrl: string): Promise<WarRoomItem> {
  const agent = findAgent(agentSlug)!;
  const issue = (await gh(s, "/issues", {
    method: "POST",
    body: { title: issueTitle(agent.name, message), body: issueBody(agentSlug, message, pageUrl, siteUrl), labels: [LABEL] },
  })) as GhIssue;
  return toItem(issue);
}

export async function addFollowUp(s: WarRoomSettings, n: number, agentSlug: string, message: string): Promise<WarRoomItem> {
  const thread = await getThread(s, n); // also checks it is a War Room issue
  await gh(s, `/issues/${n}/comments`, { method: "POST", body: { body: followUpBody(agentSlug, message) } });
  return thread.item;
}
