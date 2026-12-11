# Rule Radar: product brief (first draft PoC)

Owner: Sloane · Date: 2026-12-11 · Inputs: `00-brief/project-brief.md`, `rule-radar/README.md`, `rule-radar/build-plan.md`, prototype in `rule-radar/app/`

## One line
For a small restaurant owner, Rule Radar turns "some federal rule changed" into "here are the exact sentences that changed, and here is what's coming next", in three clicks, free.

## Persona & problem

### Primary persona: Dana Reyes, owner of a 12-seat taco restaurant with a food truck on weekends
- **Role:** owner-operator. Runs payroll through a payroll app, does the books on Sunday nights, has an outside accountant she sees once or twice a year.
- **Team:** about 8 staff, most of them tipped (servers, truck counter staff). *(Assumption: illustrative, not from research.)*
- **What she knows about regulations:** very little. Knows "the IRS," "the Department of Labor" and "the health inspector." Has never heard of the eCFR or the Federal Register and would not know what "26 CFR" means.
- **Devices:** phone first (between services, in the truck); laptop on Sunday nights for admin. The PoC demo is on a laptop, but every screen must work on a phone.
- **Goals:**
  1. Know which rule changes actually touch her business, without reading legal text cover to cover.
  2. Answer her staff correctly when they ask "is the no-tax-on-tips thing real, and does it apply to me?"
  3. Not get surprised by a new rule she could have commented on.
- **Frustrations:**
  - News stories say "a rule changed" but never show the wording; law-firm alerts are written for lawyers.
  - Government sites are complete but assume you already know the title, part and section number.
  - Every "compliance" product she finds is priced and pitched for companies with a compliance team.
- **Quote (in her voice):** "Don't send me a 40-page PDF. Just show me what's different from last year, and whether I need to call my accountant."

**Why her (and not the others):** her pain is concrete (tips, payroll, food rules), her stakes are personal (her staff's take-home pay), and the best verified example in our data, the IRS "Qualified tips" section, is literally about her business. That gives the sharpest demo.

### Secondary personas (served by the same screens, not designed for)
| Persona | What they take from the PoC |
|---|---|
| Finance / econ student | The feed and redline as a teaching example of how rules change. (Pulse charts are out of scope.) |
| Compliance analyst | Redline between any two dates; quick check before opening paid tools. |
| Citizen / journalist | "Coming soon" list with comment deadlines and a link to comment. |

### Problem statement
When **a federal rule that touches tips, wages or food changes**, **Dana** wants to **see exactly what changed and whether anything is still open for comment** so she can **tell her staff the right thing and decide whether to call her accountant**, but today **she has to know the CFR citation in advance, dig through government sites built for experts, or rely on headlines that never show the actual wording.**

### Moment of value
Dana clicks the "Restaurants & tipped workers" chip, opens the IRS **§ 1.224-1 "Qualified tips"** card, and sees the redline: the exact words that were added (green) and removed (red). Her reaction we design for: *"Oh, that's the actual rule, and I can see what's new."*

Second, smaller moment: in "Coming soon," a proposed rule from the same agencies with "**N days left** to comment."

## Scope
Matches `00-brief/project-brief.md` exactly. Nothing added.

### In scope (first draft)
| # | Item | Why it's in (maps to demo step) |
|---|---|---|
| 1 | Topic presets: the prototype's six topics (tipped workers, food safety, drones, credit unions, investing, consumer credit), verified by Cora | Dana can't type a CFR citation; one chip is her way in (demo step 2) |
| 2 | "What changed" feed from eCFR search, one card per section | Shows that rules changed, with agency and date (demo step 3) |
| 3 | Redline of any section between two version dates (word-level diff) | **The moment of value** (demo step 4) |
| 4 | "Coming soon": Federal Register proposed rules open for comment, with days-left countdown | Turns "too late" into "you can still weigh in" (demo step 6) |
| 5 | Plain-English summary with Claude: built, **off by default** (needs `SUMMARIES_ENABLED=true` and `ANTHROPIC_API_KEY` in Netlify) | Shown only if the user turns it on (demo step 5, optional) |
| 6 | Frosted-glass UI, light and dark, accessible, reduced-motion aware | Credibility and polish across every step |
| 7 | Netlify Functions as API proxy, Netlify Blobs caching | Makes every step fast and reliable on deploy |

Every screen shows "Not legal advice; check the official text on ecfr.gov" with a link to the section.

### Out of scope (first draft)
| Item | Reason |
|---|---|
| Accounts | Not needed to prove the redline idea; adds auth, privacy and cost. |
| Saved watchlists | Needs accounts or local persistence design; presets prove the concept. |
| Email alerts | Needs accounts, a sender and consent handling; not needed for the demo. |
| Scheduled jobs | Design only; nothing in the demo depends on background work. |
| Regulatory Pulse charts | Serves the student persona, not Dana; cut from the demo (build-plan step 5 dropped). |
| Paid components | Constraint: free components only. |

### Later (after the first draft, if the PoC lands)
Saved watchlists → email alerts on watched sections (with scheduled jobs) → summaries on by default (user decision on cost) → Regulatory Pulse charts for the student persona → "Explain this section" chat, corrections log (README stretch ideas).

## Success metrics
Targets are for the first draft. "Who" is the agent who checks it; Atlas routes.

| # | Kind | Metric | Target | How measured | Who |
|---|---|---|---|---|---|
| 1 | Demo | Home page to the § 1.224-1 redline | ≤ 3 clicks and ≤ 30 s for a first-time user | Timed walk-through of `demo-script.md` on the deployed site | Maya (with Vera) |
| 2 | Demo | Full demo script runs end to end | 2 min ± 15 s, no errors, on the Netlify deploy and on the fixture build | Rehearsal run, live and with fixtures | Sloane + Vera |
| 3 | Demo | Deploys by connecting the GitHub repo | Zero manual build settings in Netlify | Fresh Netlify site from repo (user does the connect) | Skye |
| 4 | Quality | Redline correctness | 5 of 5 sampled sections match the eCFR text for both dates (including § 1.224-1) | Side-by-side check against ecfr.gov "Compare Dates" | Cora |
| 5 | Quality | Accessibility | 0 serious or critical axe violations on home, feed, redline, coming soon; full keyboard path; reduced motion respected | axe scan + keyboard pass | Vera |
| 6 | Quality | Performance | Feed and redline load in < 3 s on a warm cache | Browser timing on the deploy, after one warm-up visit | Vera |
| 7 | Learning | Task success (if 3–5 real users try it) | ≥ 4 of 5 can find what changed in the tips rule and say it in their own words, unaided | Moderated session, task: "Find out what changed about tips" | Maya (`cx-metrics`) |
| 8 | Learning | Interest in "Coming soon" | ≥ 2 of 5 open a comment link or say they would | Same sessions | Maya |

Learning metrics are a signal, not a gate: five users is a sample, not a statistic.

## Assumptions and risks
- **Assumption:** Dana's details are illustrative, not from interviews. Replace with real notes if the user adds any to `team/product-strategist/knowledge/`.
- **Demo data (Cora to verify):** that § 1.224-1 shows up for the "tips" preset within the newest 100 results, and how many versions it has. The prototype's recorded fixture shows two versions (2026-04-13 and 2026-06-12), but the fixture text is sample text. If the section is brand new with one version, the redline is all green ("before it existed" vs now); the demo script handles both cases.
- **Accuracy of meaning:** the "qualified tips" deduction is claimed on the worker's return; Dana's interest is as the employer her staff ask. We must not tell her what the rule means for her taxes. Not legal advice, everywhere.
- **Real competitor:** ecfr.gov already has a Compare Dates redline (see `competitive-scan.md`). Our edge is discovery by topic for non-experts, not the diff itself.
