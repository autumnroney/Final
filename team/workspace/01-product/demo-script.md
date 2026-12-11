# Rule Radar: 2-minute demo script

Owner: Sloane · Date: 2026-12-11 · Persona: Dana, small restaurant + food-truck owner (see `brief.md`)
Example: **26 CFR § 1.224-1 "Qualified tips"** (IRS), in force since 2026-06-12. **Cora must confirm the citation, dates and version history before the demo.**

## Before you start (5 minutes before)
1. Open the deployed site once and click through the whole script to **warm the Netlify Blobs cache**.
2. Leave "Changed since" at its default (one year back). That covers 2026-06-12.
3. Have screenshots of each step open in a second tab (feed, redline, coming soon). If an API is slow or down, switch to them and say so.
4. Light mode for projectors; one dark-mode flip at the close if time allows.

## Script

| Time | Step | On screen (click) | Say | In-scope feature |
|---|---|---|---|---|
| 0:00–0:15 | **Hook** | Home page, frosted-glass hero, six topic chips | "Dana runs a taco place and a food truck. Her servers keep asking about 'no tax on tips'. The rule is on a government website, if you know it's called 26 CFR 1.224-1. She doesn't." | UI |
| 0:15–0:30 | **Pick a topic** | Click **Restaurants & tipped workers** (1 click) | "No citation, no search syntax. One tap on what her business is." | Topic presets |
| 0:30–0:50 | **What changed** | Feed loads: one card per section, agency and date. Point at **§ 1.224-1 Qualified tips · Internal Revenue Service · since Jun 12, 2026** | "These are federal rules for her topic that changed in the last year. This one is new from the IRS: qualified tips." | "What changed" feed |
| 0:50–1:30 | **The redline** (moment of value) | Click the card (click 2). Redline opens: removed words in red strike-through, added words in green. Toggle "Show only changes" | "This is the actual wording, word by word. Not a headline, not a 40-page PDF. Here is what's new." Read one added phrase aloud. Point at the "Not legal advice; official text on ecfr.gov" link. | Redline |
| 1:30–1:45 | **Plain English** (only if summaries are on) | Click "Explain this change" | "A short summary, generated from these two versions, with the same legal-advice warning." **If summaries are off (the default), skip this step** and say: "There's an optional plain-English summary we can switch on later." | Summary (off by default) |
| 1:45–2:00 | **Coming soon** | Scroll to **Coming soon**: proposed rules from the IRS and Wage and Hour Division, each with "**N days left** to comment" and a comment link | "And this is what's not final yet. Dana can still have her say, and she knows exactly how long she has." | Coming soon |
| 2:00–2:10 | **Close** | Stay on the page | "Three clicks from 'I heard something changed' to 'here's the sentence'. Next: saved watchlists and alerts, so Dana doesn't have to remember to check." | (Later scope) |

Click count to the moment of value: **2** (chip, card). Target in `brief.md`: ≤ 3 clicks, ≤ 30 s.

## Redline: two possible cases (Cora decides which is true)
- **Case A, the section has an earlier version** (the prototype's recorded fixture shows versions starting 2026-04-13 and 2026-06-12; not verified against live data). Default the comparison to the version before 2026-06-12 vs 2026-06-12. Red and green both show. Best demo.
- **Case B, the section is brand new** (one version only). The redline compares "Before it existed" with now, so everything is green. Change the line to: "Everything in green is brand new. A year ago, this rule didn't exist." Still a strong moment; just less "red vs green."

## Fallbacks
| Problem | What to do |
|---|---|
| eCFR or Federal Register API slow or down | Cached responses should serve. If not, switch to the screenshot tab: "Live government data; here's what it showed this morning." |
| § 1.224-1 not in the feed | Type "tip" in the search, or open the section directly from its card link. Ask Quinn/Cora to adjust the preset query before demo day. |
| No proposed rules open for comment for these agencies | Say "Nothing open right now for these agencies"; click **Food safety & labels** (FDA) as a backup. Cora to pick a confirmed open example the day before. |
| Summary call fails or is slow | Skip step 5; it's optional. |

## Do not say
- Anything about what the rule means for Dana's or her staff's taxes. We show the text; her accountant interprets it.
- Invented numbers ("saves 10 hours a month"). We have no data for that.
