# Rule Radar: agent and skill roster

The roles and skills needed to build a simple Rule Radar proof of concept on **Netlify only**. You talk to the Orchestrator; it calls the other agents.

**Built:** all 12 agents are in `.claude/agents/` and all 89 skills in `.claude/skills/`. Each agent has a knowledge folder in `team/<agent>/knowledge/`. See [`team/README.md`](../team/README.md) to start talking to Atlas.

| Agent | Name | File |
|---|---|---|
| Orchestrator | Atlas | `orchestrator` |
| Product / business strategist | Sloane | `product-strategist` |
| Federal regulations expert | Cora | `regulations-expert` |
| UX / customer journey expert | Maya | `ux-journey-designer` |
| UI / visual design expert | Lumen | `ui-glass-designer` |
| Solution architect | Archer | `solution-architect` |
| Netlify platform expert | Skye | `netlify-engineer` |
| Government data engineer | Quinn | `gov-data-engineer` |
| Frontend engineer | Remy | `frontend-engineer` |
| AI / Claude engineer | Sage | `ai-engineer` |
| QA / test agent | Vera | `qa-engineer` |
| Meta agent | Mason | `meta-agent` |

## Decisions that shape the roster

- **Netlify only.** The prototype in [`app/`](app/README.md) uses a small Python server, and Netlify doesn't run one. That server's jobs move to **Netlify Functions**: calling eCFR and the Federal Register, caching results, and holding the Claude key. The cache moves to **Netlify Blobs**.
- **React + Tailwind front end.** The UI and UX agents draw on [21st.dev](https://21st.dev) (React and Tailwind components, templates and shadcn themes) and [React Bits](https://reactbits.dev) (free animated React components for text, backgrounds, cards and micro-interactions, in JS or TS with CSS or Tailwind). Both are React, so the front end becomes **React (Vite) + Tailwind + shadcn/ui**, deployed to Netlify as a static build. The prototype's redline logic (`app/static/diff.js`) carries over.
- **Look and feel.** Glassmorphism in the style Apple made popular: frosted translucent panels, soft depth, subtle motion. It's inspiration only: no Apple logos, icons or other assets, and no SF Pro font files (they aren't licensed for websites). The `system-ui` font stack already shows Apple's system font on Apple devices.

## Roster at a glance

| # | Agent | Core or later | One-line job |
|---|---|---|---|
| 1 | Orchestrator | Core | The one agent you talk to; plans, routes, and asks for approvals |
| 2 | Product / business strategist | Core | Who it's for, what the PoC must prove, the demo |
| 3 | Federal regulations expert | Core | Makes the regulatory content correct and safe |
| 4 | UX / customer journey expert | Core | Journeys, flows, and micro-interactions |
| 5 | UI / visual design expert (glassmorphism) | Core | The visual system and component choices |
| 6 | Solution architect | Core | Netlify-only architecture, contracts, security |
| 7 | Netlify platform expert | Core | Functions, Blobs, config, deploys |
| 8 | Government data and integration engineer | Core | eCFR and Federal Register data, diffing |
| 9 | Frontend engineer | Core | Builds the React app from the UX and UI specs |
| 10 | AI / Claude engineer | Add when needed | Plain-English summaries |
| 11 | QA / test agent | Add when needed | Automated and accessibility testing |
| 12 | Meta agent | Add when needed | Builds and improves the agents and skills |

---

## 1. Orchestrator

The only agent you talk to. It turns your requests into tasks, calls the right agents in the right order, and stops for your approval at key points.

- `project-brief`: keeps the goal, scope and current status in one place.
- `task-routing`: turns a request into tasks and picks the agent for each.
- `handoff-contracts`: defines what each agent receives and must hand back, so their work fits together.
- `approval-gates`: stops and asks before deploying, spending money, adding a paid component, or changing scope.
- `progress-reporting`: short updates on what's done, blocked, and next.

## 2. Product / business strategist

Decides who the PoC is for and what it must prove.

- `persona-and-problem`: who it's for (e.g. a restaurant owner) and the one job it does.
- `mvp-scoping`: cuts features down to the smallest demo that still impresses.
- `success-metrics`: defines what "the PoC works" means.
- `competitive-scan`: how compliance tools and law-firm alert services do this today.
- `demo-script`: the 2-minute walkthrough.

## 3. Federal regulations expert

Makes sure the regulatory content is correct, clearly cited, and never reads as legal advice.

- `cfr-structure-and-citation`: titles, chapters, parts, sections, appendices, and how to cite them.
- `rulemaking-lifecycle`: proposed rule → final rule → effective date, plus comment periods (drives "Coming soon").
- `topic-to-agency-mapping`: builds the topic presets (which agencies and CFR parts cover each topic).
- `legal-disclaimer-guardrails`: keeps the app informational, never legal advice.
- `summary-accuracy-review`: checks plain-English summaries against the official text.
- `plain-language-review`: reviews the wording of on-screen regulatory terms with the UX expert.

## 4. UX / customer journey expert (new)

Owns how the product feels to use, from the first visit to coming back for updates. Focuses on the customer journey, the overall customer experience, and micro-interactions. Hands specs to the UI expert and the frontend engineer.

**Customer journey and experience**
- `persona-journey-mapping`: maps each persona's journey (discover → pick a topic → scan changes → read a redline → understand it → act or comment → come back), with goals, feelings and pain points at each step.
- `jobs-to-be-done`: frames each screen around the job the user hired it for ("tell me what changed that affects my business").
- `user-flow-design`: task flows and screen-to-screen navigation for the core paths.
- `information-architecture`: what goes where and how it's labeled (topics, feed, redline, coming soon).
- `onboarding-and-first-run`: the first 30 seconds: topic picker, empty states, and showing value immediately.
- `content-design-and-microcopy`: button labels, helper text, error messages, and plain-language explanations of regulatory terms.
- `trust-and-credibility-cues`: citations, "last updated" dates, links to the official source, and clear disclaimers.
- `friction-audit`: finds and removes extra clicks, dead ends, and confusing moments.
- `usability-testing`: lightweight test scripts and task-success checks with 3–5 people.
- `cx-metrics`: time to first insight, task success rate, return visits.

**Micro-interactions**
- `micro-interaction-design`: designs each micro-interaction as trigger → rules → feedback → loops and modes (e.g. selecting a topic, a redline revealing changes, a comment deadline counting down).
- `motion-principles`: purpose, timing, and easing; motion explains change and never just decorates.
- `feedback-and-state-design`: loading, empty, success, error and partial states for every view, including skeleton screens while eCFR is slow.
- `react-bits-and-21st-interaction-patterns`: picks existing animated patterns from React Bits and 21st.dev that fit a micro-interaction spec before anything custom is built.
- `accessible-motion`: respects reduced-motion settings, keeps every interaction usable by keyboard and screen reader, and keeps motion free of flashes or anything disorienting.

## 5. UI / visual design expert, glassmorphism (new)

Owns the visual system: the frosted-glass look, typography, color, and which components to use. Works from the UX expert's flows and hands a design system to the frontend engineer.

**Visual system**
- `glassmorphism-design-system`: frosted translucent surfaces (background blur, translucency, thin light borders, soft shadows, layered depth), and the rules for when to use glass and when to use solid surfaces.
- `glass-legibility-and-contrast`: keeps text over glass at WCAG AA contrast, adds solid fallbacks when the user turns on reduced-transparency or increased-contrast settings, and never puts long regulation text on busy glass.
- `design-tokens`: color, blur, opacity, radius, spacing, shadow and motion tokens as Tailwind theme values and CSS variables.
- `typography-system`: system font stack (Apple's system font on Apple devices), type scale, and a readable serif or high-legibility face for regulation text.
- `color-and-theming`: light and dark themes, and redline colors (added and removed) that stay readable on glass.
- `iconography`: one consistent open-source icon set (e.g. Lucide, which shadcn uses).
- `layout-and-responsive-grid`: desktop, tablet and phone layouts.
- `data-dense-ui`: keeps the change feed and redline scannable despite the decorative style.

**Component sourcing**
- `21st-dev-component-sourcing`: finds and evaluates 21st.dev components, templates and shadcn themes; checks quality, accessibility, and free vs. paid.
- `react-bits-sourcing`: picks React Bits components (backgrounds, text effects, animated cards) and chooses the TS + Tailwind variant.
- `shadcn-ui-theming`: adapts shadcn/ui components to the glass design tokens.
- `component-licensing-check`: confirms each component's license and flags paid "Pro" items to the Orchestrator before use.
- `ui-spec-handoff`: component inventory, states, and annotated screens the frontend engineer can build from.
- `visual-qa`: reviews built screens against the spec (spacing, blur, contrast, dark mode).

## 6. Solution architect

Designs the Netlify-only system and keeps it secure and within budget.

- `netlify-reference-architecture`: React static build, Functions, Blobs, scheduled functions; no other services.
- `frontend-stack-decision`: records the React (Vite) + Tailwind + shadcn/ui choice and why.
- `api-contract-design`: the endpoints the page calls on your own functions.
- `security-review`: Claude key server-side only, proxy limited to the two government APIs, rate limiting.
- `performance-budget`: bundle size and animation cost, so blur and motion don't slow down phones.
- `cost-and-limits-budget`: Netlify free-tier limits, Claude spend, and any paid components.
- `decision-records`: each major choice and why.

## 7. Netlify platform expert

Sets up and runs everything on Netlify.

- `netlify-config`: `netlify.toml`, redirects, and build settings for a Vite React app.
- `netlify-functions`: TypeScript functions that call eCFR and the Federal Register.
- `netlify-blobs-cache`: 24-hour cache for government data and Claude summaries.
- `netlify-scheduled-functions`: nightly "what changed" checks, for alerts later.
- `env-and-secrets`: where the Claude key lives.
- `deploy-workflow`: `netlify dev`, deploy previews, production deploys, rollback.
- `function-limits`: function timeouts are short (seconds) and eCFR is sometimes slow; plan for it. Check Netlify's current limits.

## 8. Government data and integration engineer

Gets the regulatory data and turns it into something the app can show.

- `ecfr-api`: search, versioner and admin endpoints; coverage starts 2017-01-03; known gotchas.
- `federal-register-api`: proposed rules, comment deadlines, choosing returned fields.
- `version-grouping`: search returns one row per version; merge into one card per section.
- `xml-to-text-and-diff`: eCFR XML → paragraphs → word-level redline (port `app/static/diff.js` to TypeScript).
- `polite-api-usage`: caching, retries, and handling eCFR's occasional 503 errors.
- `fixture-recording`: saves real API responses so tests run offline.

## 9. Frontend engineer

Builds the React app from the UX flows and the UI design system. (In the earlier roster this role also covered UX; UX and UI now have their own agents.)

- `react-vite-app`: app structure, routing, and state for the feed, redline and coming-soon views.
- `tailwind-and-design-tokens`: applies the UI expert's tokens through the Tailwind theme.
- `shadcn-ui-components`: installs and composes shadcn/ui components.
- `21st-dev-and-react-bits-integration`: installs chosen components with each site's install command and adapts them to the app.
- `motion-implementation`: builds the specified micro-interactions with CSS transitions or a React animation library, with reduced-motion fallbacks.
- `redline-diff-component`: the redline view (added, removed, edited) as a React component.
- `glass-performance`: limits stacked blur layers and expensive effects so the app stays fast on phones.
- `accessibility-wcag`: semantic HTML, focus order, ARIA, keyboard use.
- `loading-and-error-states`: implements the UX expert's state designs.

---

## 10. AI / Claude engineer (add when needed)

Only if the PoC includes "Explain this change". Otherwise agent 8 absorbs it.

- `claude-api-in-netlify-function`: JS SDK, called from a Netlify Function, refusal handling.
- `summary-prompt-design`.
- `summary-caching`: summaries stored in Netlify Blobs.
- `llm-cost-control`.
- `summary-evals`: built with the regulations expert.

## 11. QA / test agent (add when needed)

- `playwright-e2e-with-fixtures`: adapt `app/tests/e2e.mjs` to the React app.
- `live-api-contract-checks`: catches eCFR or Federal Register changing response formats.
- `deploy-preview-smoke-test`.
- `accessibility-audit`: automated checks plus contrast checks on glass surfaces.
- `motion-and-reduced-motion-tests`: checks that micro-interactions work with motion on and off.
- `visual-regression`: screenshot comparisons in light and dark themes.

## 12. Meta agent (add when needed)

Builds and improves the other agents and skills; doesn't work on the app itself.

- `agent-definition-authoring`.
- `skill-authoring`: the SKILL.md format.
- `agent-evals`: checks whether each agent does its job well.
- `retrospective-and-prompt-tuning`.

---

## How they work together

1. **Plan:** Product → Regulations expert → UX expert (journeys, flows, micro-interaction specs) → UI expert (visual system, component picks) → Architect.
2. **Build:** Data engineer → Netlify expert → Frontend engineer, with the AI engineer alongside.
3. **Check:** QA → UI expert (visual QA) → UX expert (journey and micro-interaction review) → Regulations expert (accuracy).
4. **Ship:** Netlify expert deploys after you approve.

The Orchestrator runs these steps in order and stops at each approval gate.

### Key handoffs

| From | To | What's handed over |
|---|---|---|
| Product | UX | Personas, the PoC's job, success metrics |
| Regulations expert | UX | Plain-language terms, required disclaimers, citation rules |
| UX | UI | Journey maps, user flows, wireframes, micro-interaction specs |
| UI | Frontend | Design tokens, component inventory (with 21st.dev / React Bits sources), annotated screens |
| Architect | Netlify expert, Data engineer, Frontend | API contracts, stack decisions, budgets |
| Data engineer | Frontend | Typed data shapes for the feed, versions, redline and proposed rules |

## Shared skills

Write these once and attach them to every agent that needs them:

| Skill | Used by |
|---|---|
| `ecfr-api` | Data engineer, Regulations expert, QA |
| `federal-register-api` | Data engineer, Regulations expert, QA |
| `netlify-reference-architecture` | Architect, Netlify expert, Orchestrator |
| `legal-disclaimer-guardrails` | Regulations expert, UX, Frontend, AI engineer |
| `design-tokens` | UI, Frontend, QA |
| `react-bits-and-21st-interaction-patterns` / `21st-dev-component-sourcing` / `react-bits-sourcing` | UX, UI, Frontend |
| `accessible-motion` | UX, Frontend, QA |
| `glass-legibility-and-contrast` | UI, Frontend, QA |
| `component-licensing-check` | UI, Architect, Orchestrator |
