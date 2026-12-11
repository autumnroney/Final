# Rule Radar: agent and skill roster

The roles and skills needed to build a simple Rule Radar proof of concept on **Netlify only**. You talk to the Orchestrator; it calls the other agents.

## What Netlify-only changes

The prototype in [`app/`](app/README.md) uses a small Python server, and Netlify doesn't run one. That server's jobs move to **Netlify Functions**: calling eCFR and the Federal Register, caching results, and holding the Claude key. The cache moves to **Netlify Blobs**. The web page and redline code (`app/static/`) carry over as they are.

## Core roster (7 agents)

### 1. Orchestrator (the only agent you talk to)
- `project-brief`: keeps the goal, scope and current status in one place.
- `task-routing`: turns a request into tasks and picks the agent for each.
- `handoff-contracts`: defines what each agent receives and must hand back.
- `approval-gates`: stops and asks before deploying, spending money, or changing scope.
- `progress-reporting`: short updates on what's done, blocked, and next.

### 2. Product / business strategist
- `persona-and-problem`: who it's for (e.g. a restaurant owner) and the one job it does.
- `mvp-scoping`: cuts features down to the smallest demo that still impresses.
- `success-metrics`: defines what "the PoC works" means.
- `competitive-scan`: how compliance tools and law-firm alert services do this today.
- `demo-script`: the 2-minute walkthrough.

### 3. Federal regulations expert
- `cfr-structure-and-citation`: titles, chapters, parts, sections, appendices, and how to cite them.
- `rulemaking-lifecycle`: proposed rule → final rule → effective date, plus comment periods (drives "Coming soon").
- `topic-to-agency-mapping`: builds the topic presets (which agencies and CFR parts cover each topic).
- `legal-disclaimer-guardrails`: keeps the app informational, never legal advice.
- `summary-accuracy-review`: checks plain-English summaries against the official text.

### 4. Solution architect
- `netlify-reference-architecture`: static site, Functions, Blobs, scheduled functions; no other services.
- `api-contract-design`: the endpoints the page calls on your own functions.
- `security-review`: Claude key server-side only, proxy limited to the two government APIs, rate limiting.
- `cost-and-limits-budget`: Netlify free-tier limits and Claude spend.
- `decision-records`: each major choice and why.

### 5. Netlify platform expert
- `netlify-config`: `netlify.toml`, redirects, build settings.
- `netlify-functions`: TypeScript functions that call eCFR and the Federal Register.
- `netlify-blobs-cache`: 24-hour cache for government data and Claude summaries.
- `netlify-scheduled-functions`: nightly "what changed" checks, for alerts later.
- `env-and-secrets`: where the Claude key lives.
- `deploy-workflow`: `netlify dev`, deploy previews, production deploys, rollback.
- `function-limits`: function timeouts are short (seconds) and eCFR is sometimes slow; plan for it. Check Netlify's current limits.

### 6. Government data and integration engineer
- `ecfr-api`: search, versioner and admin endpoints; coverage starts 2017-01-03; known gotchas.
- `federal-register-api`: proposed rules, comment deadlines, choosing returned fields.
- `version-grouping`: search returns one row per version; merge into one card per section.
- `xml-to-text-and-diff`: eCFR XML → paragraphs → word-level redline.
- `polite-api-usage`: caching, retries, handling eCFR's occasional 503 errors.
- `fixture-recording`: saves real API responses so tests run offline.

### 7. Frontend / UX engineer
- `vanilla-js-ui` (or a framework, if the architect picks one)
- `redline-diff-ui`
- `plain-language-copy`
- `accessibility-wcag`
- `responsive-layout`
- `loading-and-error-states`

## Add when needed

### 8. AI / Claude engineer
Only if the PoC includes "Explain this change". Otherwise agent 6 absorbs it.
- `claude-api-in-netlify-function`: JS SDK, called from a Netlify Function, refusal handling.
- `summary-prompt-design`
- `summary-caching`: summaries stored in Netlify Blobs.
- `llm-cost-control`
- `summary-evals`: built with the regulations expert.

### 9. QA / test agent
- `playwright-e2e-with-fixtures`: reuse `app/tests/e2e.mjs`.
- `live-api-contract-checks`: catches eCFR or Federal Register changing response formats.
- `deploy-preview-smoke-test`
- `accessibility-audit`

### 10. Meta agent
Builds and improves the other agents and skills; doesn't work on the app itself.
- `agent-definition-authoring`
- `skill-authoring`: the SKILL.md format.
- `agent-evals`: checks whether each agent does its job well.
- `retrospective-and-prompt-tuning`

## How they work together

1. **Plan:** Product → Regulations expert → Architect.
2. **Build:** Data engineer → Netlify expert → Frontend, with the AI engineer alongside.
3. **Check:** QA → Regulations expert (accuracy).
4. **Ship:** Netlify expert deploys after you approve.

The Orchestrator runs these steps in order and stops at each approval gate.

## Shared skills

Write these once and attach them to every agent that needs them:

| Skill | Used by |
|---|---|
| `ecfr-api` | Data engineer, Regulations expert, QA |
| `federal-register-api` | Data engineer, Regulations expert, QA |
| `netlify-reference-architecture` | Architect, Netlify expert, Orchestrator |
| `legal-disclaimer-guardrails` | Regulations expert, Frontend, AI engineer |
