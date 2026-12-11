---
name: progress-reporting
description: "Writes short, honest progress updates for the user about Rule Radar's team: what's done, what's in progress, what's blocked, and what needs the user. Use after each phase, after important handbacks, and whenever the user asks for status."
---

# Progress reporting

## Update format
```
**Done:** <1–3 bullets, naming the agent: "Cora built the topic presets (6 topics)">
**In progress:** <who is on what>
**Blocked / needs you:** <decision or approval, phrased as a question>
**Next:** <the next step>
```

## Rules
- Lead with what the user can see or use. Give file paths for anything they might open.
- Say plainly what was verified and how ("Vera's 14 tests pass", "not yet tested on a real phone").
- No jargon; if a term is needed, explain it in a few words.
- Keep routine updates under 120 words; only expand for decisions.
- Mirror the update into `team/workspace/00-brief/status.md`.
