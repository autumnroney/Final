---
name: claude-api-in-netlify-function
description: "Calls the Claude API from a Rule Radar Netlify Function with the official TypeScript SDK (Claude Opus 5.5, low effort, server-side refusal fallback), handling refusals, errors and timeouts, with the key kept server-side. Use when building or changing the summary endpoint."
---

# Claude API in a Netlify Function

Based on the Claude docs (platform.claude.com/docs). Re-check model IDs and parameters there before shipping.

## Install
`npm install @anthropic-ai/sdk @netlify/functions`

## Function sketch: `netlify/functions/summary.mts`
```ts
import Anthropic from "@anthropic-ai/sdk";
import type { Config } from "@netlify/functions";

const client = new Anthropic({ apiKey: Netlify.env.get("ANTHROPIC_API_KEY") });

export default async (req: Request) => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  const input = await req.json();            // validate: citation, dates, old/new text, size caps
  // 1) cache lookup (summary-caching)  2) build prompt (summary-prompt-design)
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages: [{ role: "user", content: buildPrompt(input) }],
    });
    if (response.stop_reason === "refusal") return Response.json({ error: { code: "declined", message: "Claude declined to summarize this change." } }, { status: 422 });
    const summary = response.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
    // 3) save to cache
    return Response.json({ summary, model: response.model });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return Response.json({ error: { code: "rate_limited", message: "Try again in a minute." } }, { status: 429 });
    if (err instanceof Anthropic.APIConnectionError) return Response.json({ error: { code: "unreachable", message: "Couldn't reach Claude." } }, { status: 502 });
    if (err instanceof Anthropic.APIError) return Response.json({ error: { code: "api_error", message: `Claude API error ${err.status}` } }, { status: 502 });
    throw err;
  }
};

export const config: Config = { path: "/api/summary" };
```

## Notes
- Model: `claude-opus-5-5` (current default). Its thinking can't be turned off; `effort: "low"` keeps summaries fast and cheap. `fallbacks: "default"` reroutes a policy refusal to another model inside the same call.
- Never send the key to the browser; never log it.
- Watch `function-limits`: if summaries risk the timeout, stream (`client.beta.messages.stream(...)`) or move to a background function + Blobs.
- The Python version in `rule-radar/app/server.py` is a working reference for the prompt and error handling.
