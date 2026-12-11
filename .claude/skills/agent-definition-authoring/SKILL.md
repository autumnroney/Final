---
name: agent-definition-authoring
description: "Writes and edits Claude Code subagent definitions (.claude/agents/*.md) for the Rule Radar team using the documented frontmatter fields, personas, knowledge-folder rules and handback format. Use when creating, changing or fixing an agent."
---

# Agent definition authoring

Source: Claude Code subagents docs (code.claude.com/docs/en/sub-agents). Re-check fields there before large changes.

## File format: `.claude/agents/<slug>.md`
```markdown
---
name: <slug>                 # required; lowercase with hyphens
description: "<who, what, when to use>"   # required; Claude uses it to decide delegation
tools: Read, Write, Edit, Glob, Grep      # omit to inherit all; Agent(a, b) only matters for the main-thread agent
model: inherit               # or sonnet / opus / haiku / a full model ID
color: blue                  # red, blue, green, yellow, purple, orange, pink, cyan
skills:                      # preloaded skill content (full text injected at start)
  - some-skill
---
<system prompt: identity, personality, mission, knowledge-folder rule, inputs, outputs, how you work, handback format>
```
Other documented fields include `disallowedTools`, `permissionMode`, `maxTurns`, `memory`, `effort`, `isolation`, `initialPrompt`, `hooks`, `mcpServers`.

## Team conventions
- Every agent: a human name and personality, mission, "read `team/<slug>/knowledge/` and `team/shared/knowledge/` first", outputs under `team/workspace/NN-area/`, never deploy/commit/spend, the 4-part handback.
- Specialists don't get the `Agent` tool (only Atlas delegates).
- Least privilege: planners get no Bash; builders do.
- Adding an agent: create its file, its `team/<slug>/knowledge/README.md`, add it to Atlas's `tools: Agent(...)` list and roster table, to `task-routing`, and to `team/README.md`.
