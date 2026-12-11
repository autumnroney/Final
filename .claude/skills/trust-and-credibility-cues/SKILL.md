---
name: trust-and-credibility-cues
description: "Designs the signals that make Rule Radar trustworthy: citations, source links, data freshness, clear dates, disclaimers and honest uncertainty. Use when designing any screen that shows regulatory data or AI output."
---

# Trust and credibility cues

## Include
- **Citation on every item** (26 CFR § 1.224-1) and a link to the official eCFR/Federal Register page.
- **Freshness:** "Data from eCFR, updated <date>" (from the API's latest issue date or cache time).
- **Exact dates** for "from" and "to" on every redline.
- **Source labels:** "From the Federal Register".
- **AI labels:** summaries are clearly marked as AI-generated, with the disclaimer.
- **Honest states:** say when data is partial ("showing the newest 100 matches") or unavailable.

## Avoid
Fake precision, unlabeled AI text, hidden disclaimers, decorative effects that look like ads.

## Output
A "Trust cues" checklist in `team/workspace/03-ux/wireframes.md`, referenced per screen.
