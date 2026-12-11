---
name: agent-evals
description: "Tests whether each Rule Radar agent and skill does its job: realistic task scenarios with expected outputs, run, scored and recorded, before and after changes. Use when an agent is new or changed, or when a handback was poor."
---

# Agent evals

## For each agent, keep ≥ 3 scenarios in `team/workspace/11-meta/evals/<agent>.md`
```
Scenario: <realistic task Atlas would send>
Inputs:   <files present>
Expected: <files produced, key contents, handback quality>
Must not: <e.g. deploy, invent citations, skip reduced motion>
Score:    pass / partial / fail + notes
```

## Process
1. Run the scenario by asking Atlas (or calling the agent directly) in a scratch branch or folder.
2. Score against Expected / Must not.
3. Fix the agent or skill (`retrospective-and-prompt-tuning`), re-run, record before/after.

## Starter scenarios
- Cora: "Add a 'Pharmacies' topic preset" → valid JSON entry with verified slugs.
- Maya: "Spec the 'copy share link' micro-interaction" → full template incl. reduced motion.
- Lumen: "Pick a 21st.dev component for feed cards" → inventory row with license.
- Skye: "Add /api/proposed" → function following the contract, cached, validated.
