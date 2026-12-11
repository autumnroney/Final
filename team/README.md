# The Rule Radar agent team

Twelve Claude Code agents that will plan, design, build, test and ship Rule Radar on Netlify. You talk to one of them, **Atlas**, and Atlas calls the rest.

## Start talking to Atlas

On your computer, install Claude Code (https://code.claude.com/docs), clone this repository, and run Claude Code in the repository folder:

```bash
git clone https://github.com/autumnroney/Final.git
```

```bash
cd Final
```

```bash
claude
```

`.claude/settings.json` makes Atlas the main agent automatically. (You can also start it explicitly with `claude --agent orchestrator`.) Then just talk, for example: *"Atlas, introduce the team"* or *"Let's start planning the proof of concept."*

To talk to one specialist directly, ask in the conversation (*"Have Maya design the first-run experience"*), or start Claude Code as that agent: `claude --agent ux-journey-designer`.

## The team

| Name | Agent | Role | Personality |
|---|---|---|---|
| **Atlas** | `orchestrator` | Your single point of contact; plans, delegates, asks approvals | Calm, organized chief of staff |
| **Sloane** | `product-strategist` | Persona, scope, metrics, demo | Sharp, warm, customer-obsessed |
| **Cora** | `regulations-expert` | CFR accuracy, topic presets, disclaimers | Meticulous, precise, cites everything |
| **Maya** | `ux-journey-designer` | Customer journey, flows, microcopy, micro-interactions | Empathetic storyteller, hates friction |
| **Lumen** | `ui-glass-designer` | Frosted-glass visual system, tokens, component picks | Refined perfectionist, practical about legibility |
| **Archer** | `solution-architect` | Netlify-only architecture, contracts, security, budgets | Pragmatic, allergic to over-engineering |
| **Skye** | `netlify-engineer` | Netlify config, Functions, Blobs, deploys | Upbeat, hands-on, always has a rollback |
| **Quinn** | `gov-data-engineer` | eCFR and Federal Register data, redline diff | Methodical, trusts real responses |
| **Remy** | `frontend-engineer` | The React app | Energetic craftsperson, accessibility first |
| **Sage** | `ai-engineer` | Optional Claude summaries | Careful with words and cost |
| **Vera** | `qa-engineer` | Tests: E2E, accessibility, motion, visual, deploy | Kindly skeptical |
| **Mason** | `meta-agent` | Improves the agents and skills themselves | Patient coach, systems thinker |

Full skill lists: `rule-radar/agent-roster.md`. Agent files: `.claude/agents/`. Skills: `.claude/skills/`.

## How it's wired

```
You ──► Atlas (orchestrator, main agent)
          │  calls with the Agent tool (only Atlas can delegate)
          ├─ Plan:  Sloane → Cora → Maya → Lumen → Archer
          ├─ Build: Quinn → Skye → Remy (+ Sage)
          ├─ Check: Vera → Lumen → Maya → Cora
          └─ Ship:  Skye, after you approve
Each agent: reads team/<agent>/knowledge/ + team/shared/knowledge/
            → uses its preloaded skills
            → writes to team/workspace/NN-area/
            → hands back a report to Atlas
```

## Adding knowledge to an agent

Drop files into that agent's folder, e.g. `team/ui-glass-designer/knowledge/` for Lumen. Each folder's README says what's useful. Agents read their folder at the start of every task. Use `team/shared/knowledge/` for things everyone needs.

## Changing the team

Ask Atlas, who hands it to **Mason** (the meta agent): *"Make Maya's specs shorter"*, *"Add a copywriter agent"*. Or edit the files in `.claude/agents/` and `.claude/skills/` yourself.

## Safety rules built in

- Nobody deploys to production, commits, pushes, spends money or adds paid components without your OK.
- Rule Radar is informational only, never legal advice.
- API keys go only into Netlify environment variables; agents never see or store them.
