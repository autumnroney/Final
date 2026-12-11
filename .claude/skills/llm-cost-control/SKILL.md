---
name: llm-cost-control
description: "Keeps Rule Radar's Claude spending small and predictable: caching, input size caps, low effort, rate limits, a spending kill switch, and cost estimates for approval. Use when planning, building or reviewing the summary feature."
---

# LLM cost control

## Levers (in order)
1. **Cache** every summary forever (`summary-caching`).
2. **Send only what's needed:** the one section's old and new text; cap total input (e.g. 60k characters) and refuse larger with a friendly message.
3. **Low effort** (`output_config.effort: "low"`) and a short requested output.
4. **Rate limit** `/api/summary` per IP (e.g. 10/hour) using Blobs counters.
5. **Kill switch:** `SUMMARIES_ENABLED=false` env var disables the button and endpoint.
6. **Budget alert:** set spend limits in the Claude Console.

## Estimate before enabling
Expected summaries × (input tokens + output tokens) × current prices (link the Claude pricing page, date checked). Put it in `team/workspace/05-architecture/budgets.md` and ask Atlas for approval.
