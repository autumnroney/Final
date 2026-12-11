---
name: deploy-workflow
description: "Runs Rule Radar's Netlify workflow: linking the site, local development, draft deploy previews, production deploys after approval, and rollback. Use when running locally, previewing, shipping or undoing a deploy."
---

# Deploy workflow

## One-time setup (user runs, or agent with approval)
1. `npm install -g netlify-cli` (or `npx netlify`) → `netlify login`.
2. In the app folder: `netlify init` (new site, can connect the GitHub repo for automatic deploys) or `netlify link` (existing site).

## Daily
- Local: `npm run dev` with `@netlify/vite-plugin`, or `netlify dev`.
- Preview: push a branch (deploy preview per pull request if Git is connected) or `netlify deploy` (draft URL).
- Vera runs `deploy-preview-smoke-test` on the preview URL.
- **Production:** only after the user approves (Atlas's gate): merge to the production branch, or `netlify deploy --prod`.

## Rollback
Netlify keeps every deploy: in the UI, Deploys → pick a good deploy → "Publish deploy". Note it in `team/workspace/06-netlify/deploy-log.md`.

## Log each deploy
Date · commit · preview/prod URL · who approved · test result.
