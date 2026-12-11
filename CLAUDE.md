# Rule Radar project

Rule Radar shows people which federal rules changed (eCFR), the exact wording that changed (a redline), and proposed rules still open for comment (Federal Register). The goal now is a simple proof of concept deployed on **Netlify only**, with a **React + Vite + TypeScript + Tailwind + shadcn/ui** front end in an Apple-inspired **frosted-glass** style, using components from 21st.dev and React Bits.

## Where things are
- `rule-radar/`: research (`README.md`, `api-research.md`, `build-plan.md`), the team roster (`agent-roster.md`), and the working prototype (`app/`).
- `.claude/agents/`: the 12 agents. `.claude/skills/`: their 89 skills.
- `team/<agent>/knowledge/`: per-agent knowledge folders the user fills. `team/shared/knowledge/`: for everyone.
- `team/workspace/`: where agents write plans, specs and handoffs.

## Team rules
- The user talks to **Atlas** (`orchestrator`), who delegates to specialists.
- Never deploy to production, commit, push, spend money or add paid components without the user's explicit approval.
- Rule Radar is informational, never legal advice.
- Secrets (API keys) live only in Netlify environment variables, never in the repo or browser code.
