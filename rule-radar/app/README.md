# Rule Radar prototype

A working prototype of the idea in [`../README.md`](../README.md): pick a topic, see which federal rules changed, read a word-by-word redline of each change, and see proposed rules that are still open for public comment.

![Rule Radar screenshot (test data)](screenshot.png)

*Screenshot from the automated test, which uses recorded API responses. The redline text in it is sample text, not the real regulation.*

## Run it

You need Python 3.9 or newer. Nothing else is required.

```bash
cd rule-radar/app
```

```bash
python3 server.py
```

Then open http://localhost:8000 in your browser.

### Optional: plain-English summaries with Claude

The "Explain this change in plain English" button appears once the Anthropic SDK is installed and you are signed in:

```bash
pip install anthropic
```

```bash
ant auth login   # or set ANTHROPIC_API_KEY
```

Restart `server.py` afterwards. Summaries use Claude Opus 5.5 at low effort and are cached in memory, so each change is only summarized once per server run. Each summary is a paid API call.

## What it does

| Feature | How it works |
|---|---|
| **Topic presets** | Six one-click topics (tipped workers, food safety, drones, credit unions, investing, consumer credit). Each is a search phrase plus agency filters. |
| **What changed feed** | eCFR search with `last_modified_after` and `agency_slugs[]`. The API returns one row per version, so the app groups them into one card per section. |
| **Redline** | Gets every version date of the section from the versioner API, downloads the section text on two dates, and shows a word-level diff (green = added, red = removed). You can pick any two dates back to 2017. |
| **Plain-English summary** | Optional. The server sends both versions to Claude and shows a 2–4 sentence summary. |
| **Coming soon** | Federal Register proposed rules from the same agencies whose comment period hasn't closed, sorted by deadline, with a days-left countdown. |

## How it's built

```
app/
├── server.py          # Python standard library only: serves the page, proxies + caches the APIs, optional Claude call
├── static/
│   ├── index.html
│   ├── styles.css
│   ├── app.js         # UI: presets, feed, redline, upcoming rules
│   └── diff.js        # paragraph + word diff, eCFR XML → paragraphs
└── tests/
    ├── e2e.mjs        # Playwright test of the full flow
    └── fixtures/      # recorded API responses
```

**Why a small server instead of calling the APIs from the browser?**
1. **Caching.** Responses are saved in `.cache/` for 24 hours. Both sources update about once a day, so this keeps the app polite to the public servers and makes repeat visits instant.
2. **No CORS surprises.** The browser only talks to `localhost`.
3. **Keeps the Claude key off the page.** The summary call happens on the server.

The proxy only forwards to the eCFR search, versioner and admin APIs and the Federal Register documents API; any other path is refused.

## Test

The test runs the whole UI in a headless browser using recorded API responses, so it works offline.

```bash
python3 server.py 8765
```

In a second terminal (needs Node and Playwright):

```bash
node tests/e2e.mjs
```

It checks the search filters, the grouping, the redline (added, removed and edited text), the summary button, the "show only changes" toggle, appendix handling, and that closed comment periods are hidden.

## Limits and next steps

- **Not run against the live APIs yet.** The build machine could not reach ecfr.gov or federalregister.gov, so the app was tested with recorded responses. The response formats come from real API calls made on 2026-12-11. Run it on your own computer to try live data, and report anything that breaks.
- Redlines work for numbered sections. Appendices show a link to ecfr.gov instead.
- The feed shows the newest 100 matches per search.
- Next ideas from the build plan: saved watchlists with email alerts, and a "Regulatory Pulse" chart of changes per agency over time.

Not legal advice: always check the official text on ecfr.gov.
