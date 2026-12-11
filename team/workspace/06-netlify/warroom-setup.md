# War Room setup: talk to your agents from the site

The **War Room** tab on the site lets you (and only you) talk to your agent team:
- Ask **Atlas** anything, and he brings in the right specialists, or pick one agent directly.
- Ask questions, and they answer in the page.
- Ask for a fix or change, and they edit the code, run the tests and build, and give you a pull request to approve.

Nothing goes live until you merge the pull request; Netlify then redeploys from `main` automatically.

## How it works

```
War Room tab ──► /api/warroom (Netlify Function, checks your password)
                    │  uses your GitHub token (server only, never in the browser)
                    ▼
             GitHub issue labelled "warroom", starting with @claude
                    │
                    ▼
   .github/workflows/warroom.yml ── Claude Code GitHub Action
        Atlas + .claude/agents/* ── answer, or change code ── tests + build ── branch + PR link
                    │
                    ▼
   Replies are posted on the issue ── the War Room tab shows them (checks every 20 s)
```

Each message starts one Claude run on GitHub Actions, typically 2–10 minutes.

## Setup: about 10 minutes, once

### 1. GitHub token (for the site to create issues)
GitHub → your avatar → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
- **Repository access:** Only select repositories → `autumnroney/Final`
- **Permissions → Repository permissions:** **Issues: Read and write** (Metadata: Read-only is added automatically). Nothing else.
- Expiration: your choice (90 days is sensible; the War Room stops working when it expires).
- Copy the token (starts with `github_pat_`).

### 2. Netlify environment variables
Netlify → your site → **Site configuration → Environment variables → Add a variable**:

| Key | Value | Notes |
|---|---|---|
| `WARROOM_PASSWORD` | a long password you choose (at least 8 characters) | Mark **Secret**. You type this in the War Room tab. |
| `WARROOM_GITHUB_TOKEN` | the token from step 1 | Mark **Secret**, scope **Functions**. |
| `WARROOM_REPO` | `autumnroney/Final` | Optional; this is the default. |

Then **Deploys → Trigger deploy → Deploy site** so the functions pick them up.

### 3. Let the agents run on GitHub
1. Install the **Claude GitHub App** on the repo: https://github.com/apps/claude → Install → Only select repositories → `autumnroney/Final`.
2. Add your Claude API key as a repo secret: GitHub repo → **Settings → Secrets and variables → Actions → New repository secret** → Name `ANTHROPIC_API_KEY`, value = your key from console.anthropic.com.
   (Alternative: run `/install-github-app` inside Claude Code in this repo; it does both steps.)
3. Make sure **Settings → Actions → General → Workflow permissions** allows "Read and write permissions".

### 4. Try it
Open your site → **War Room** tab → enter your password → pick **Atlas** → "Hi Atlas, who's on the team?" → Send.
Within a few minutes a reply appears. Then try a real one: "The topic buttons are too big on my phone. Make them smaller."
You'll get a reply with a pull request link. Open it, look at the change, and **Merge** if you like it.

## Costs and safety
- **Claude API:** every War Room message = one Claude run, billed to your Anthropic account. A question is cheap; a code change with several agents costs more. Set a monthly spend limit in the Anthropic Console.
- **GitHub Actions minutes:** free tier covers normal use; each run takes a few minutes.
- **Netlify:** merging a PR to `main` triggers a production deploy (counts against your plan's deploy credits).
- **Only you can post:** the password is checked on the server; 10 wrong tries locks that IP out for an hour; at most 30 messages per hour.
- **The GitHub token stays on Netlify:** it can only read/write issues on this one repo. It can't change code; only the Claude Action (which you control on GitHub) can, and only via branches and pull requests.
- **Agents never merge, push to main, or deploy.** You do that by merging the PR.

## If something goes wrong
| You see | Fix |
|---|---|
| "War Room is not set up yet" | Step 2 variables missing (or password under 8 characters). Redeploy after adding them. |
| "Wrong or missing War Room password" | Re-type it; it's case sensitive. |
| "The government data source is not responding right now" on send | GitHub rejected the token: expired, wrong repo, or missing Issues permission (step 1). |
| Message sent but no reply after 15 min | GitHub repo → **Actions** tab → "War Room" run → read the error. Usually the Claude app isn't installed or `ANTHROPIC_API_KEY` is missing (step 3). |
