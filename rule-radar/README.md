# Rule Radar: see what changed in the rules that affect you

**One-line pitch:** Pick the kind of business or topic you care about (a food truck, a credit union, a crypto startup, tipped workers), and Rule Radar shows you, in plain English, exactly which federal rules changed, what the old and new wording says side by side, and which new rules are coming next with their comment deadlines.

## Why this idea

The eCFR API has one feature most "regulation lookup" apps ignore: **point-in-time versions**. Every section of the Code of Federal Regulations can be read *as it stood on any date since January 3, 2017*, and every search result says when that version started and ended (`starts_on`, `ends_on`) and what kind of change it was (`change_types`). That makes it possible to build a "track changes" view of federal law, which is something people actually pay lawyers and compliance consultants to do.

A plain lookup tool or a rule-change alert is the obvious build. The interesting part is the **diff**: showing a small business owner the two sentences that changed instead of a link to a 40,000-word title.

## Who it's for

| User | What they get |
|---|---|
| Small business owner (restaurant, food truck, salon) | "3 rules that apply to you changed this quarter" with plain-English summaries |
| Finance / econ student | A dashboard of how fast each agency is adding or rewriting rules over time |
| Compliance analyst | Saved watchlists of CFR parts with redline diffs between any two dates |
| Citizen / journalist | Upcoming rules with comment deadlines, so they can weigh in before a rule is final |

## Core features (MVP)

1. **Watchlist by topic.** User picks a preset ("Restaurant", "Credit union", "Tipped workers", "Drones") or types a keyword. Each preset maps to a set of CFR titles and parts, plus a search query.
2. **What changed feed.** Uses the eCFR search API with `last_modified_after` to list sections that changed since the user's last visit, grouped by agency, with the change type.
3. **Redline diff.** For any changed section, fetch the text on the day before and the day after the change and show a side-by-side word diff (green = added, red = removed).
4. **Plain-English summary.** Send the old and new text to an LLM (Claude) and get a 2–3 sentence "what this means for you" summary. Cache it so each change is only summarized once.
5. **Coming soon panel.** Use the Federal Register API (same family, also free and keyless) to show *proposed* rules for the same agencies, with the comment deadline and a "Comment on Regulations.gov" link.

## Stretch features

- **Regulatory Pulse dashboard** (great for an econ / data analytics class): chart the number of sections changed per agency per month since 2017, using the search `counts/daily` and `counts/titles` endpoints. Answers questions like "Did regulation grow or shrink under each administration?"
- **Email or text alerts** when a watched part changes (a daily cron job comparing today's results to yesterday's).
- **"Explain this section" chat** grounded in the exact section text.
- **Corrections log**: the `corrections` endpoint shows typos and errors that were fixed in published rules, which is a fun "gotcha" feed.

## Why it's a strong project

- **Real, current data**, updated daily, no API key, no sign-up, and it works from the browser.
- **A clear "wow" moment**: the redline diff is visual and instantly understandable.
- **Easy to scope**: the MVP is one page with a search box and a diff view; everything else is add-on.
- **Shows several skills**: API calls, caching, text diffing, LLM summarization, and data visualization.

**Try it:** a working prototype is in [`app/`](app/README.md).

**Build team:** 12 Claude Code agents and 89 skills are ready; see [`../team/README.md`](../team/README.md) to start talking to Atlas, and [`agent-roster.md`](agent-roster.md) for the roster.

See [`api-research.md`](api-research.md) for the endpoints and what each returns, and [`build-plan.md`](build-plan.md) for a step-by-step build plan.
