---
name: handoff-contracts
description: "Defines exactly what each Rule Radar agent receives and must hand back, and writes complete delegation messages for subagents that start with no memory. Use every time Atlas calls an agent, and when checking a handback."
---

# Handoff contracts

Subagents start fresh: they cannot see this conversation. Every delegation must stand on its own.

## Delegation message template
```
Task: <one sentence>
Why: <how it serves the project goal>
Read first: team/<agent>/knowledge/, team/shared/knowledge/, team/workspace/00-brief/project-brief.md, <input files>
Produce: <exact output paths>
Done when: <checkable criteria>
Constraints: Netlify only; React + Tailwind + shadcn/ui; not legal advice; <task-specific>
Out of scope: <what not to touch>
```

## Standard contracts
| From → To | Handed over (path under team/workspace/) |
|---|---|
| Sloane → Maya, Archer | `01-product/brief.md`: persona, problem, scope, success metrics |
| Cora → Maya, Quinn, Remy | `02-regulations/topic-presets.json`, `glossary.md`, `disclaimers.md` |
| Maya → Lumen, Remy | `03-ux/journey-map.md`, `flows.md`, `wireframes.md`, `microcopy.md`, `micro-interactions.md`, `states.md` |
| Lumen → Remy | `04-ui/design-system.md`, `tokens.json`, `component-inventory.md`, `screens.md` |
| Archer → Skye, Quinn, Remy, Sage | `05-architecture/architecture.md`, `api-contracts.md`, `budgets.md`, `decisions/` |
| Quinn → Remy, Skye | `07-data/data-shapes.md` + data modules + fixtures |
| Remy, Skye, Sage → Vera | running app + `08-frontend/build-notes.md` |
| Vera → Atlas | `10-qa/test-report.md`, `bugs.md` |

## Checking a handback
- Every promised file exists and is non-trivial.
- "Done when" criteria are met; deviations are explained.
- Open questions are routed: to the user (via Atlas) or to the named agent.
If it fails, send it back once with the specific gap.
