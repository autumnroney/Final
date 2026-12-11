# Rule Radar: project brief

## Goal
Ship a first draft of the Rule Radar proof of concept that the user can publish on Netlify by connecting the GitHub repo, with no manual build settings.

## Users
Primary persona: to be defined by Sloane (default suggestion: a small restaurant / food-truck owner). Secondary: finance/econ students, compliance analysts, citizens.

## In scope (first draft)
- Topic presets (from the prototype's six topics, verified by Cora)
- "What changed" feed from the eCFR search API (grouped one card per section)
- Redline of any section between two version dates (word-level diff)
- "Coming soon": Federal Register proposed rules still open for comment, with a days-left countdown
- Plain-English summary with Claude: built, but OFF unless the env var SUMMARIES_ENABLED=true and ANTHROPIC_API_KEY are set in Netlify
- Frosted-glass UI (React + Vite + TypeScript + Tailwind + shadcn/ui), light and dark, accessible, reduced-motion aware
- Netlify Functions as the API proxy with Netlify Blobs caching

## Out of scope (first draft)
Accounts, saved watchlists, email alerts, scheduled jobs (design only), Regulatory Pulse charts, paid components.

## Constraints
Netlify only · React + Vite + TypeScript + Tailwind + shadcn/ui · glassmorphism (Apple-inspired, no Apple assets) · free, keyless government APIs · not legal advice · no paid 21st.dev / React Bits items · the build machine cannot reach ecfr.gov or federalregister.gov, so testing uses recorded fixtures.

## Where the code goes
`rule-radar/web/` (new app). Root `netlify.toml` points Netlify at it so connecting the repo just works. The old prototype in `rule-radar/app/` stays as reference.

## Key decisions
See `team/workspace/05-architecture/decisions/`.

## Open questions
- Persona (Sloane) · Turn on summaries later? (user)
