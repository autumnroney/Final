---
name: skill-authoring
description: "Writes and improves Agent Skills (SKILL.md folders) for the Rule Radar team following Claude's skill best practices: precise third-person descriptions, concise bodies under 500 lines, progressive disclosure and checkable outputs. Use when creating, splitting or fixing a skill."
---

# Skill authoring

Sources: Claude Code skills docs (code.claude.com/docs/en/skills) and Agent Skills best practices (platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices).

## Layout
`.claude/skills/<name>/SKILL.md` (+ optional `reference.md`, `examples.md`, `scripts/`), referenced one level deep from SKILL.md.

## Frontmatter
```yaml
---
name: kebab-case-name      # ≤ 64 chars, lowercase letters, numbers, hyphens
description: Third-person. What it does AND when to use it. Specific keywords. ≤ 1024 chars.
---
```

## Body
- Assume Claude is smart: include only project-specific knowledge, decisions, steps, formats and checks.
- Concrete: file paths, templates, examples, "done when".
- Under 500 lines; move long references into separate files with a table of contents.
- Match freedom to fragility: exact commands for fragile steps, guidance for judgment work.
- No time-sensitive claims without "verify at <link>"; forward slashes in paths.

## After writing
Add it to the right agents' `skills:` lists, test it on 3 realistic tasks (`agent-evals`), and update `rule-radar/agent-roster.md` if the roster changed.
