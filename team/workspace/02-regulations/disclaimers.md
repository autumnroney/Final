# Rule Radar disclaimers

Exact UI strings. Paste as written; do not shorten or reword without a review from Cora. Owner: Cora. Last reviewed 2026-12-11.

| Key | Where it appears | Exact text |
|---|---|---|
| `footer` | Footer of every page | Rule Radar is for information only and is not legal advice. Always check the official text. |
| `redline` | Directly under every redline/diff view, next to a link to the section's official eCFR page | Text from the eCFR, a continuously updated online version of the Code of Federal Regulations. It is not the official legal edition. |
| `aiSummary` | Directly under every AI-generated summary | AI-generated summary of the text above. It may be incomplete or wrong. Not legal advice. |
| `proposedRule` | At the top of the "Coming soon" panel and on each proposed-rule card | Proposed rules are not in effect and may change. |

## Placement rules
- `redline`: the eCFR link text should be the citation itself (for example "26 CFR § 1.224-1") pointing to `https://www.ecfr.gov/current/title-{title}/section-{section}`.
- `aiSummary`: show only when a summary is shown (summaries are off unless `SUMMARIES_ENABLED=true`).
- `proposedRule`: date label on cards is "Comments close on <date>". Never call a proposed rule "new law" or "changed".

## JSON (same strings, for import)
```json
{
  "footer": "Rule Radar is for information only and is not legal advice. Always check the official text.",
  "redline": "Text from the eCFR, a continuously updated online version of the Code of Federal Regulations. It is not the official legal edition.",
  "aiSummary": "AI-generated summary of the text above. It may be incomplete or wrong. Not legal advice.",
  "proposedRule": "Proposed rules are not in effect and may change."
}
```
