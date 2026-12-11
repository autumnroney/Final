---
name: retrospective-and-prompt-tuning
description: "Runs short retrospectives on the Rule Radar team's work, finds root causes of bad handbacks or mistakes, and makes targeted edits to agent prompts and skills with a change log. Use after each phase, after a failed handback, or when the user reports an agent misbehaving."
---

# Retrospective and prompt tuning

## Retro (after each phase), in `team/workspace/11-meta/retros/<date>.md`
- What went well · what went wrong (with the handback or file) · root cause · change made · how we'll know it worked.

## Root cause types → fix
| Symptom | Likely cause | Fix |
|---|---|---|
| Agent did another role's work | vague mission/boundaries | sharpen "do only…" lines |
| Missing output file | contract unclear | update `handoff-contracts` + agent outputs |
| Wrong fact (API, limits) | stale skill content | update skill + "verify at" link |
| Ignored knowledge folder | instruction buried | move to top of agent prompt |
| Too verbose / off-voice | persona over-weighted | trim personality text |

## Rules
- Smallest change that fixes the cause; one change at a time; re-run the relevant eval.
- Never weaken safety rules (approval gates, no legal advice, secrets) to make a task pass.
- Log every change with date and reason.
