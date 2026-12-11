---
name: task-routing
description: "Breaks a user request into tasks and assigns each to the right Rule Radar specialist agent in the right order, running independent tasks in parallel. Use whenever Atlas receives a request that needs specialist work."
---

# Task routing

## 1. Classify the request
| Request is about… | Owner |
|---|---|
| who it's for, scope, metrics, demo, competitors | `product-strategist` (Sloane) |
| CFR accuracy, citations, topic presets, disclaimers, summary accuracy | `regulations-expert` (Cora) |
| journeys, flows, wording, empty/error states, micro-interactions | `ux-journey-designer` (Maya) |
| look and feel, glass style, tokens, fonts, colors, component picks | `ui-glass-designer` (Lumen) |
| system design, API contracts, security, cost, performance | `solution-architect` (Archer) |
| netlify.toml, Functions, Blobs, scheduled jobs, secrets, deploys | `netlify-engineer` (Skye) |
| eCFR/Federal Register data, grouping, XML, diff, fixtures | `gov-data-engineer` (Quinn) |
| React app code, components, motion, accessibility in code | `frontend-engineer` (Remy) |
| Claude summaries: prompt, function, caching, cost, evals | `ai-engineer` (Sage) |
| tests: e2e, a11y, motion, visual, live API, deploy smoke | `qa-engineer` (Vera) |
| changing agents or skills | `meta-agent` (Mason) |

## 2. Order the work
Default phase order: **Plan** (Sloane → Cora → Maya → Lumen → Archer) → **Build** (Quinn → Skye → Remy, Sage alongside) → **Check** (Vera → Lumen → Maya → Cora) → **Ship** (Skye, after approval).

Dependency rules:
- Maya needs Sloane's persona; Lumen needs Maya's flows; Remy needs Lumen's tokens and Quinn's data shapes.
- Archer must approve the stack before any build task.
- Tasks with no dependency between them go out in the same turn (parallel Agent calls).

## 3. Size the tasks
One task = one agent, one clear output, finishable in one session. Split anything bigger.

## 4. Write the plan down
Add each task to `team/workspace/00-brief/status.md` before delegating, and show the user a short plan for anything with more than 3 tasks.
