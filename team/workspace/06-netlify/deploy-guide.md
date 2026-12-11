# Publish Rule Radar on Netlify: step by step

Owner: Skye (Netlify) · Date: 2026-12-11 · For: the user
Config file: `netlify.toml` at the repo root. It holds all build settings, so you don't need to type any.

> Netlify's own docs (docs.netlify.com) couldn't be reached from the build machine. Menu names below come from Netlify's current agent docs on GitHub plus memory. If a label looks slightly different on screen, pick the closest match.

---

## Before you start
- The draft code is pushed to the `main` branch of `autumnroney/Final` on GitHub (Atlas does this once you approve).
- You have a Netlify account. The free plan is enough. Sign up with GitHub to make step 3 easier.
- Cost: the default deploy uses **no paid services**. AI summaries are **off** and stay off until you turn them on (see Optional below).

## Publish (about 5 minutes)

1. Go to **app.netlify.com** and log in.
2. Click **Add new project** (older UI: **Add new site**), then **Import an existing project**.
3. Choose **GitHub**. If asked, authorize Netlify and grant access to the **autumnroney/Final** repository (granting access to just that one repo is fine).
4. Pick **autumnroney/Final** from the list.
5. **Branch to deploy:** `main`.
6. **Build settings:** leave every field as it is. Netlify reads them from `netlify.toml`. You should see (or the fields may be greyed out with a note that the config file sets them):
   | Setting | Value |
   |---|---|
   | Base directory | `rule-radar/web` |
   | Build command | `npm run build` |
   | Publish directory | `rule-radar/web/dist` |
   | Functions directory | `rule-radar/web/netlify/functions` |

   Don't set a "Package directory". Leave it empty.
7. **Environment variables:** skip. None are needed for the default deploy.
8. (Optional) Change the project name. This sets the address `https://<name>.netlify.app`.
9. Click **Deploy**. The first build takes a few minutes. When the deploy shows **Published**, open the link.

From now on, every push to `main` redeploys automatically. Each pull request gets its own **Deploy Preview** link, which doesn't affect the live site.

## Check it works (2 minutes)
Open these in your browser, replacing `<site>` with your address:

| Open | You should see |
|---|---|
| `https://<site>.netlify.app/` | The Rule Radar page |
| `https://<site>.netlify.app/api/config` | JSON text like `{"summaries":false}`, **not** the web page |
| `https://<site>.netlify.app/some-made-up-page` | The Rule Radar page (the SPA fallback) |

If `/api/config` shows the web page instead of JSON, see "If the deploy fails", item 5.

---

## Optional: turn on AI summaries (costs money)

Summaries send the changed regulation text to Anthropic's Claude API, which **bills your Anthropic account for every new summary**. Summaries are off by default. The app caches each summary forever and caps new ones per day (`SUMMARY_DAILY_CAP`, default 100). Atlas asks for your go-ahead before anyone suggests turning this on.

1. In Netlify, open your project, then **Project configuration** (older UI: **Site configuration**), then **Environment variables**, then **Add a variable**.
2. Add **`ANTHROPIC_API_KEY`**:
   - Value: your key from console.anthropic.com. Paste it only here, never in chat, the repo or a file.
   - Tick **Contains secret values** if offered.
   - **Scopes:** choose **Functions** only, if your plan shows scope options. Scopes are a Pro or Enterprise feature; on the free plan the variable gets all scopes, which is still safe because the app reads it only inside functions.
   - Same value for all deploy contexts is fine.
3. Add **`SUMMARIES_ENABLED`** with the value `true` (exactly, lowercase). Not secret. Scope **Functions** if offered.
4. Optional extras (defaults apply if you skip them):
   | Name | Default | What it does |
   |---|---|---|
   | `ANTHROPIC_MODEL` | `claude-opus-5-5` | A smaller model costs much less per summary |
   | `SUMMARY_DAILY_CAP` | `100` | Maximum new (uncached) summaries per UTC day |
5. **Redeploy.** Variable changes only apply to new deploys: go to **Deploys**, then **Trigger deploy**, then **Deploy project** (older UI: **Deploy site**).
6. Check: `https://<site>.netlify.app/api/config` now shows `{"summaries":true}`.

**To turn summaries off again:** set `SUMMARIES_ENABLED` to `false` (or delete it), then redeploy. To stop all spending immediately, also delete `ANTHROPIC_API_KEY` or revoke the key in the Anthropic console.

Never name a variable starting with `VITE_` if it holds anything secret. Vite copies those into the public JavaScript.

---

## If the deploy fails

Open **Deploys**, click the failed deploy and read the **Deploy log**. Most errors fall into one of these:

1. **"Base directory does not exist" or "package.json not found".** The code isn't on `main` yet, or the folder was renamed. Check that `rule-radar/web/package.json` exists on GitHub in the `main` branch.
2. **Error in "Building" (TypeScript or Vite).** It's a code problem, not a Netlify one. Copy the red lines from the log to Atlas.
3. **"Secrets scanning found secrets in build".** Netlify found a secret's value inside the built files. This is a safety stop. Don't disable scanning. Tell Atlas, who will find out how the value got into the code.
4. **Wrong Node version or `npm install` errors.** `netlify.toml` sets Node 22. If the log shows a different version, check **Environment variables** for a `NODE_VERSION` set in the UI and delete it (the file should decide).
5. **Site works but `/api/...` shows the web page or a 404.** Check the **Functions** tab: it should list `search`, `versions`, `section`, `proposed`, `config` and `summary`. If they're missing, the functions folder is empty or mis-named (tell Atlas). If they're listed but `/api/config` still returns HTML, tell Atlas (there is no redirect rule, so this would be a functions routing problem).
6. **Page is blank, and the browser console mentions "Content Security Policy".** Something in the app loads a script, font or style from another website, or uses an inline script. Tell Atlas. Don't loosen the CSP yourself.

## Roll back (undo a bad deploy)
Netlify keeps every deploy. Go to **Deploys**, click the last good one, then **Publish deploy**. The site switches back within seconds, without a rebuild. Auto-publishing pauses until you re-enable it on the Deploys page. Note the rollback in `team/workspace/06-netlify/deploy-log.md`.

## Running locally (for the team)
In `rule-radar/web/`: `npm install`, then `npm run dev`. `@netlify/vite-plugin` emulates Functions, Blobs and environment variables inside the Vite dev server. Security headers and the redirect apply only to real deploys. Alternative: `npx netlify dev` from the repo root. Local secrets go in an untracked `.env` file, never committed.

## Optional: War Room (talk to your agents from the site)
See `warroom-setup.md`: a GitHub token and a password in Netlify env vars, plus the Claude GitHub App and an `ANTHROPIC_API_KEY` repo secret.
