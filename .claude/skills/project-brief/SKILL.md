---
name: project-brief
description: "Creates and maintains Rule Radar's single source of truth: the project brief (goal, users, scope, constraints) and the running status file. Use at the start of any new request and whenever scope or status changes."
---

# Project brief

Keep two files current. Every agent reads them before working.

## `team/workspace/00-brief/project-brief.md`
Create it if missing, using this outline:

```markdown
# Rule Radar: project brief
## Goal            (one sentence: what the proof of concept must show)
## Users           (primary persona, one line; link to Sloane's brief when it exists)
## In scope        (bullets)
## Out of scope    (bullets: say no explicitly)
## Constraints     Netlify only · React + Tailwind + shadcn/ui · glassmorphism style · free, keyless gov APIs (eCFR, Federal Register) · not legal advice
## Key decisions   (link to team/workspace/05-architecture/decisions/)
## Open questions  (who must answer each)
```

Seed it from `rule-radar/README.md`, `rule-radar/build-plan.md` and `rule-radar/agent-roster.md`.

## `team/workspace/00-brief/status.md`
```markdown
# Status (updated YYYY-MM-DD)
| Task | Agent | State (todo / doing / review / done / blocked) | Output |
## Waiting on the user
## Recent changes
```

## Rules
- Update the brief only when the user agrees to a change in goal, scope or constraints; note the date and reason under "Key decisions".
- Update status after every handback.
- Keep both files short enough to read in one minute.
