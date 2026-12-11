// POST /api/summary: plain-English summary of one section change (api-contracts.md section 7). Off by default.
import type { Config, Context } from "@netlify/functions";
import { isISODate } from "../../shared/dates";
import type { ISODate, SummaryRequest, SummaryResponse } from "../../shared/types";
import { validatePart, validateSection, validateTitle } from "../../shared/validate";
import { cacheKey, openStore } from "../../server/cache";
import { summariesEnabled, summarySettings } from "../../server/env";
import { errorResponse, guardMethod, json, logEvent, withErrors } from "../../server/http";
import { loadSection, loadVersions } from "../../server/loaders";
import { checkDailyCap, checkIp } from "../../server/ratelimit";
import { buildPrompt, callClaude, MAX_SIDE_CHARS, PROMPT_VERSION } from "../../server/summary";

const MAX_BODY = 2048;

function parseBody(raw: unknown): { ok: true; value: SummaryRequest } | { ok: false; message: string } {
  if (typeof raw !== "object" || raw === null) return { ok: false, message: "body must be a JSON object" };
  const b = raw as Record<string, unknown>;
  const title = validateTitle(typeof b.title === "number" ? b.title : null);
  if (!title.ok) return title;
  const part = validatePart(typeof b.part === "string" ? b.part : null);
  if (!part.ok) return part;
  const section = validateSection(typeof b.section === "string" ? b.section : null);
  if (!section.ok) return section;
  if (!isISODate(b.toDate)) return { ok: false, message: "toDate must be a date in YYYY-MM-DD format" };
  const fromDate: ISODate | null = b.fromDate === null ? null : isISODate(b.fromDate) ? b.fromDate : "";
  if (fromDate === "") return { ok: false, message: "fromDate must be a date or null" };
  if (fromDate !== null && !(fromDate < b.toDate)) return { ok: false, message: "fromDate must be before toDate" };
  return { ok: true, value: { title: title.value, part: part.value, section: section.value, fromDate, toDate: b.toDate } };
}

const handle = (ip: string) => withErrors("summary", async (req) => {
  // 1. Kill switch first.
  if (!summariesEnabled()) return errorResponse("summaries_disabled", undefined, { req });
  const bad = guardMethod(req, ["POST"]);
  if (bad) return bad;

  // 2. Validate body.
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return errorResponse("bad_request", "Content-Type must be application/json", { req });
  }
  const text = await req.text();
  if (text.length > MAX_BODY) return errorResponse("payload_too_large", undefined, { req });
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return errorResponse("bad_request", "body must be JSON", { req }); }
  const parsed = parseBody(raw);
  if (!parsed.ok) return errorResponse("bad_request", parsed.message, { req });
  const r = parsed.value;
  const s = summarySettings();
  const citation = `${r.title} CFR § ${r.section}`;

  // Per-IP limit (backup for config.rateLimit).
  const ipRetry = await checkIp(ip);
  if (ipRetry !== null) return errorResponse("rate_limited", undefined, { retryAfterSeconds: ipRetry, req });

  // 3. Dates must be real version dates.
  const { body: v } = await loadVersions(r.title, r.section);
  const dates = new Set(v.versions.map((x) => x.date));
  if (!dates.has(r.toDate) || (r.fromDate !== null && !dates.has(r.fromDate))) {
    return errorResponse("bad_request", "dates must be version dates of this section", { req });
  }

  // 4. Summary cache.
  const store = openStore("summaries");
  const key = cacheKey("summary", `${s.model}|${PROMPT_VERSION}|${r.title}|${r.part}|${r.section}|${r.fromDate ?? "none"}|${r.toDate}`);
  const hit = (await store.get(key).catch(() => null)) as { summary: string; model: string } | null;
  if (hit && typeof hit.summary === "string") {
    const res: SummaryResponse = { summary: hit.summary, model: hit.model, cached: true, citation, fromDate: r.fromDate, toDate: r.toDate };
    return json(res, { req });
  }

  // 5. Texts, loaded server-side.
  const newSec = (await loadSection({ title: r.title, part: r.part, section: r.section, date: r.toDate })).body;
  const oldParas = r.fromDate === null ? [] : (await loadSection({ title: r.title, part: r.part, section: r.section, date: r.fromDate })).body.paragraphs;
  if (!newSec.found && oldParas.length === 0) return errorResponse("not_found", "No text found for this section.", { req });
  const oldText = oldParas.join("\n\n");
  const newText = newSec.paragraphs.join("\n\n");
  if (oldText === newText) return errorResponse("bad_request", "no wording change to summarize", { req });

  // 6. Size cap.
  if (oldText.length > MAX_SIDE_CHARS || newText.length > MAX_SIDE_CHARS) {
    return errorResponse("payload_too_large", "section too long to summarize", { req });
  }

  // 7. Daily cap of new Claude calls.
  const dayRetry = await checkDailyCap(s.dailyCap);
  if (dayRetry !== null) return errorResponse("rate_limited", "Today's summary limit was reached. Try again tomorrow.", { retryAfterSeconds: dayRetry, req });

  // 8. Claude.
  const started = Date.now();
  const heading = newSec.paragraphs[0] ?? oldParas[0] ?? "";
  const out = await callClaude(buildPrompt({ citation, heading, fromDate: r.fromDate, toDate: r.toDate, oldText, newText }), s);
  logEvent("summary", { claude: out.ok ? "ok" : out.reason, ms: Date.now() - started });
  if (!out.ok) {
    const msg = out.reason === "refusal" ? "The AI declined to summarize this change. Read the redline above instead." : undefined;
    return errorResponse("summary_failed", msg, { req });
  }

  // 9. Cache forever and return.
  await store.set(key, { summary: out.summary, model: out.model, createdAt: new Date().toISOString() }).catch(() => {});
  const res: SummaryResponse = { summary: out.summary, model: out.model, cached: false, citation, fromDate: r.fromDate, toDate: r.toDate };
  return json(res, { req });
});

export default async (req: Request, context: Context): Promise<Response> => handle(context?.ip || "unknown")(req);

export const config: Config = {
  path: "/api/summary",
  method: "POST",
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
