// shared/agents.ts: the Rule Radar agent team (.claude/agents/*.md), for the War Room picker.
// Keep in sync with team/README.md. Used by the browser and by server/warroom.ts (slug allowlist).

export interface Agent {
  slug: string;
  name: string;
  role: string;
  /** what to send this agent */
  hint: string;
}

export const AGENTS: readonly Agent[] = [
  { slug: "orchestrator", name: "Atlas", role: "Orchestrator", hint: "Not sure who? Atlas routes it to the right person." },
  { slug: "ui-glass-designer", name: "Lumen", role: "UI / glass design", hint: "Colors, glass look, spacing, typography, dark mode." },
  { slug: "ux-journey-designer", name: "Maya", role: "UX / customer journey", hint: "Confusing flows, wording, empty and error states, animations." },
  { slug: "frontend-engineer", name: "Remy", role: "Frontend engineer", hint: "Buttons that don't work, layout bugs, phone view." },
  { slug: "gov-data-engineer", name: "Quinn", role: "Government data", hint: "Wrong or missing rules, bad redlines, eCFR / Federal Register data." },
  { slug: "regulations-expert", name: "Cora", role: "Regulations expert", hint: "Topics, citations, disclaimers, plain-English accuracy." },
  { slug: "netlify-engineer", name: "Skye", role: "Netlify platform", hint: "Deploys, functions, caching, environment variables." },
  { slug: "ai-engineer", name: "Sage", role: "AI summaries", hint: "The \"In plain English\" summaries." },
  { slug: "qa-engineer", name: "Vera", role: "QA / testing", hint: "Something broke: reproduce it and add a test." },
  { slug: "solution-architect", name: "Archer", role: "Architecture", hint: "Bigger technical changes, security, performance." },
  { slug: "product-strategist", name: "Sloane", role: "Product strategy", hint: "Scope, priorities, who the app is for." },
  { slug: "meta-agent", name: "Mason", role: "Team builder", hint: "Improve an agent or skill itself." },
];

export const findAgent = (slug: string): Agent | undefined => AGENTS.find((a) => a.slug === slug);
