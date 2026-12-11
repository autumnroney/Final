# Build plan

Tech suggestion: a single-page web app (HTML + JavaScript, or React) with a tiny backend (Node or Python) for caching and the LLM call. Everything except the summary works straight from the browser.

## Step 1: Search box (day 1)
- Text input → call `/api/search/v1/results` → list results with label, heading, excerpt, and `starts_on`.
- Add `/api/search/v1/suggestions` for autocomplete.

## Step 2: "What changed" feed (day 2)
- Add a date picker ("changes since...") → pass `last_modified_after`.
- Group results by agency (`hierarchy_headings.chapter`) and show `change_types` as colored tags.
- Add 4–5 presets, each a saved query + agency list:
  - Restaurant / tipped workers: `tip`, `food service`, agencies: IRS, Wage and Hour Division, FDA
  - Credit union: agency `national-credit-union-administration`
  - Drones: `unmanned aircraft`, agency `federal-aviation-administration`
  - Investing / securities: agency `securities-and-exchange-commission`

## Step 3: Redline diff (days 3–4)
- For a selected section, call `/api/versioner/v1/versions/title-{t}.json?section=...` to get its version dates.
- Fetch text at the two dates with `/api/versioner/v1/full/{date}/title-{t}.xml?section=...`.
- Strip XML to paragraphs; diff with a library such as `diff` (npm) or Python's `difflib`.
- Render side by side: red strike-through for removed, green for added.

## Step 4: Plain-English summary (day 5)
- Backend endpoint: send old + new text to the Claude API with a prompt like *"Explain what changed in 2–3 sentences for a small business owner. Say who is affected and when it takes effect. Don't give legal advice."*
- Cache by `section + date pair` so each change is summarized once.
- Show a "Not legal advice; read the official text" note with a link to the ecfr.gov URL.

## Step 5: Coming soon panel (day 6)
- For each preset's agencies, call the Federal Register API for `PRORULE` documents, sorted by newest.
- Show title, agency, and a countdown to `comments_close_on`.

## Step 6 (stretch): Regulatory Pulse dashboard
- Use `/api/search/v1/counts/daily` with a broad query per agency to chart changes per month, 2017 → today.
- Line chart per agency; annotate administration changes. Good fit for an econ / data analytics write-up.

## Caching and politeness
- Cache every API response (localStorage in the browser, or a JSON/SQLite cache on the server) for 24 hours; the data updates once a day.
- Space out requests; never loop over all 50 titles on page load.

## Demo script (2 minutes)
1. Pick "Restaurant / tipped workers".
2. Feed shows the new IRS "Qualified tips" section (26 CFR § 1.224-1, effective 2026-06-12).
3. Click it → redline diff + "What this means for you" summary.
4. Scroll to "Coming soon" → proposed rules with comment deadlines.
5. Flip to Regulatory Pulse → chart of rule changes per agency since 2017.
