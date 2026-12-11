---
name: approval-gates
description: "Lists the actions Rule Radar's orchestrator must get explicit user approval for (deploys, git pushes, spending, paid components, scope changes) and how to ask. Use before any of those actions and whenever an agent's handback proposes one."
---

# Approval gates

## Always ask the user first
| Action | Ask like this |
|---|---|
| Deploy to production on Netlify | "Skye is ready to deploy <what> to production. Deploy now?" |
| Commit or push to GitHub | "Commit and push <summary> to <branch>?" |
| Spend money (Claude API calls beyond a quick test, paid Netlify features) | State the expected cost range. |
| Use a paid / "Pro" component from 21st.dev or React Bits | Name it, the price if known, and the free alternative. |
| Change agreed scope, persona or stack | State what changes and the trade-off. |
| Delete files or data | Name exactly what. |

## Doesn't need approval
Writing plans and specs in `team/workspace/`, writing code locally, running tests, deploy previews (non-production) if the user has already linked the site.

## How to ask
- One action per question, in plain words, naming the target ("Deploy the redline feature to rulerader.netlify.app?").
- Put the question last in your message, in its own paragraph.
- Approval for one action doesn't carry over to the next one.
- Record the answer in `team/workspace/00-brief/status.md`.
