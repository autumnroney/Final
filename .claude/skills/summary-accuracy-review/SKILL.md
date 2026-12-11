---
name: summary-accuracy-review
description: "Reviews plain-English summaries of regulation changes against the official old and new text for accuracy, completeness and tone. Use when Sage produces summaries, when building summary evals, and before demoing summaries."
---

# Summary accuracy review

## For each summary, check
1. **Faithful:** every claim is supported by the old or new text. Flag any added fact (numbers, dates, who's affected) not in the text.
2. **Complete:** the most important change is mentioned (e.g. a dollar limit, a new requirement, a removed exemption).
3. **Correct direction:** added vs removed is not reversed.
4. **Dates:** uses effective/as-of dates correctly (see `rulemaking-lifecycle`).
5. **Tone:** informational; passes `legal-disclaimer-guardrails`.
6. **Plain:** a non-lawyer understands it (see `plain-language-review`).

## Scoring
Pass / Minor issue (fixable wording) / Fail (wrong or misleading). Any Fail blocks the summary from the demo.

## Output
`team/workspace/02-regulations/reviews/summary-review-<date>.md`: a table of section, verdict, issue, suggested fix. Give Sage the failure patterns so the prompt can improve.
