---
name: summary-evals
description: "Builds and runs a small evaluation set for Rule Radar's plain-English summaries (real section changes with reference facts) and scores accuracy with Cora's rubric before any prompt or model change ships. Use when creating the summary feature or changing its prompt or model."
---

# Summary evals

## Build the set (start with 8–12 cases)
Each case: citation, from/to dates, old text, new text (recorded fixtures), and **reference facts** Cora writes (the 1–3 things a correct summary must say) plus **forbidden claims** (things it must not say).
Include: a number change, a new requirement, a removed exemption, a brand-new section, a removed section, a wording-only change, a long technical section.

## Score
Per summary, Cora's rubric (`summary-accuracy-review`): faithful, complete, correct direction, dates, tone, plain. Pass/Minor/Fail. Automate the factual checks with an LLM grader if helpful, but Cora spot-checks.

## Rules
- Run before every prompt/model change; keep results in `team/workspace/09-ai/evals/results-<date>.md`.
- Ship only if no Fails and the pass rate is at least as good as before.
- Running evals costs money: get approval for the number of runs.
