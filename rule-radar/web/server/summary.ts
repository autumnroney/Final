// server/summary.ts: prompt (versioned) + Claude Messages API call for /api/summary. NODE-ONLY.
// Plain fetch through server/upstream.ts (ADR 0005: no SDK). Prompt history: team/workspace/09-ai/prompt.md.

import { fetchUpstream, UpstreamError } from "./upstream";

/** Part of the summary cache key: bump whenever the prompt or request parameters change. */
export const PROMPT_VERSION = "v1";
export const MAX_SIDE_CHARS = 40_000;
export const MAX_TOKENS = 1024;
export const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";

export interface PromptInput {
  citation: string;
  heading: string;
  fromDate: string | null;
  toDate: string;
  oldText: string;
  newText: string;
}

/** v1: the prototype's SUMMARY_PROMPT, plus explicit new/removed-section notes. */
export function buildPrompt(p: PromptInput): string {
  let note = "";
  if (p.fromDate === null || p.oldText === "") note = "The section did not exist in the earlier version, so the old version is empty: describe what the new section does.\n";
  else if (p.newText === "") note = "The section was removed, so the new version is empty: describe what was removed.\n";
  const oldDate = p.fromDate ?? "(before it existed)";
  return `You explain changes to US federal regulations to small business owners and students.

Below are two versions of ${p.citation} ("${p.heading}"): the text in force on ${oldDate} and on ${p.toDate}.
${note}
In 2 to 4 short sentences of plain English, say what changed, who is most affected, and anything someone should do about it.
Do not give legal advice and do not invent details that are not in the text.

<old_version>
${p.oldText}
</old_version>

<new_version>
${p.newText}
</new_version>`;
}

export type ClaudeOutcome =
  | { ok: true; summary: string; model: string }
  | { ok: false; reason: "refusal" | "empty" | "api_error" | "timeout" };

interface ClaudeBody {
  model?: string;
  stop_reason?: string | null;
  content?: { type: string; text?: string }[];
}

/** One Messages API call. Never throws for Claude-side problems; the key is sent only as a header. */
export async function callClaude(prompt: string, s: { apiKey: string; model: string; timeoutMs: number }): Promise<ClaudeOutcome> {
  let res;
  try {
    res = await fetchUpstream(ANTHROPIC_URL, {
      method: "POST",
      timeoutMs: s.timeoutMs,
      retries: 0,
      headers: {
        "x-api-key": s.apiKey,
        "anthropic-version": "2023-06-01",
        // Server-side refusal fallback: a policy refusal is retried on another model inside the same call.
        "anthropic-beta": "server-side-fallback-2026-07-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: s.model,
        max_tokens: MAX_TOKENS,
        output_config: { effort: "low" },
        fallbacks: "default",
        messages: [{ role: "user", content: prompt }],
      }),
    });
  } catch (err) {
    if (err instanceof UpstreamError && err.kind === "timeout") return { ok: false, reason: "timeout" };
    return { ok: false, reason: "api_error" };
  }
  if (res.status !== 200) return { ok: false, reason: "api_error" };

  let body: ClaudeBody;
  try { body = JSON.parse(res.text) as ClaudeBody; } catch { return { ok: false, reason: "api_error" }; }
  if (body.stop_reason === "refusal") return { ok: false, reason: "refusal" };
  const summary = (body.content ?? [])
    .filter((b) => b.type === "text" && typeof b.text === "string")
    .map((b) => b.text)
    .join("")
    .trim();
  if (!summary) return { ok: false, reason: "empty" };
  return { ok: true, summary, model: body.model ?? s.model };
}
