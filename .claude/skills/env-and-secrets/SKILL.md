---
name: env-and-secrets
description: "Manages Rule Radar's environment variables and secrets on Netlify (the Claude API key, feature flags), how functions read them, and how to set them safely with the CLI or UI. Use when adding a secret or config value."
---

# Environment variables and secrets

## Variables
| Name | Secret? | Used by | Notes |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | yes | summary function | only if summaries are on |
| `SUMMARIES_ENABLED` | no | summary function, app config endpoint | "true"/"false" |
| `CACHE_TTL_HOURS` | no | data functions | default 24 |

## Reading in functions
`Netlify.env.get("ANTHROPIC_API_KEY")` (or `process.env.ANTHROPIC_API_KEY`). Never expose secrets through Vite: only variables prefixed `VITE_` reach the browser, so never prefix a secret with `VITE_`.

## Setting
- CLI: `netlify env:set ANTHROPIC_API_KEY <value>` (prompted by the user; never typed by an agent into logs or files), list with `netlify env:list`.
- Or the Netlify UI: Site configuration → Environment variables; mark secrets as secret and scope to Functions.
- Local: the Vite plugin / `netlify dev` pull site env vars after `netlify link`.

## Rules
Never commit `.env` files with secrets (add to `.gitignore`). The user enters the key; agents only reference its name.
