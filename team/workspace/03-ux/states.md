# States per view

Owner: Maya · Date: 2026-12-11 · Copy in `[keys]` is defined verbatim in `microcopy.md`.

## Global rules
- **Skeleton timing:** show the skeleton immediately on request start, but fade it in over 150 ms after a 150 ms delay, so cached responses (< 300 ms) don't flash. Skeletons are shaped like the result.
- **Slow:** if a request takes > 5 s, add the "slow" line under the skeleton. No timeout UI before 20 s; at 20 s abort and show the error state.
- **Errors:** never show raw status codes or URLs to users (prototype did). Log details to the console only. Every error has a Try again button that re-runs the same request.
- **Refresh keeps content:** when results already exist (new dates, Try again after a later success, new search), keep the old content visible at 50% opacity with `aria-busy="true"` and a small inline spinner in the panel header; swap when new data arrives. Exception: a new topic or search clears the redline to idle (a stale redline next to a new feed would mislead).
- **Panels are independent:** feed, redline and Coming soon each have their own state; one failing never blanks another.
- **Screen readers:** one polite live region per panel. Announce `[feed.count]`, `[redline.stats.sr]`, `[cs.count]`, and error titles. Don't announce skeletons; set `aria-busy` on the panel.
- **Offline:** if `navigator.onLine` is false when a request fails, use `[error.offline]` as the error body.

## Controls (chips + search)
| State | What shows |
|---|---|
| Idle | 6 chips unselected; query empty with `[search.placeholder]`; Changed since = today minus 1 year; Agency = `[search.agency.any]` |
| Chip selected | Chip pressed (`aria-pressed=true`); query filled with preset query; Agency set if the preset has exactly one agency, else "Any agency"; `[topics.about]` line appears |
| Loading | Controls stay usable; Find changes keeps its label (no spinner on the button; the feed shows progress) |
| Validation | Empty query on submit → `[search.emptyQuery]` under the field (`aria-describedby`, red text + icon). Bad date → `[search.sinceInvalid]` |

## Feed: What changed
| State | Visual | Copy |
|---|---|---|
| Idle | Glass panel with a small illustration-free message | `[feed.idle.title]` / `[feed.idle.body]` |
| Loading | 5 skeleton cards (heading bar 60%, citation bar 35%, agency bar 45%, tag pill) | sr: `[feed.loading]` |
| Slow (> 5 s) | Skeletons + line above them | `[feed.slow]` |
| Success | Count line, jump link (only if Coming soon has ≥ 1 open), cards; first 6 cards stagger in | `[feed.count]`, `[feed.source]`, `[feed.jumpToComingSoon]` |
| Partial (total_count > 100) | Success + note above cards | `[feed.partial]` |
| Empty | Message + action button | `[feed.empty.title]`, `[feed.empty.body]`, `[feed.empty.action]` (hidden if since = Jan 3, 2017; then show `[feed.empty.bodyAtMin]`) |
| Error | Message + Try again | `[feed.error.title]`, `[feed.error.body]`, `[action.retry]` |

## Redline
| State | Visual | Copy |
|---|---|---|
| Idle (desktop only; on phones the sheet isn't open) | Panel with legend example: a red struck word and a green underlined word | `[redline.idle.title]`, `[redline.idle.body]` |
| Loading versions | Section header (from card data, shown at once) + 2 select-shaped skeletons + 6 paragraph skeleton lines | sr: `[redline.loadingVersions]` |
| Loading text (after versions, or after date change) | First time: stats skeleton + paragraph skeletons. Date change: old diff dimmed + inline spinner | sr: `[redline.loadingText]` |
| Slow (> 5 s) | Line above skeleton | `[redline.slow]` |
| Success | Stats, toggle, diff, official link, disclaimer, (summary button if on) | `[redline.stats.*]`, `[redline.toggle]`, `[redline.officialLink]`, `[disclaimer.redline]` |
| Success, first time | + dismissible hint above the diff | `[redline.hint.*]` |
| Success, only changes on | Unchanged paragraphs collapse into one marker per run | `[redline.collapsed]` |
| Partial: new section | Banner above diff; From = "Before it existed"; all green | `[redline.newSection]` |
| Partial: removed section | Banner; all red | `[redline.removedSection]` |
| Empty: identical wording | Message replaces stats; toggle and summary hidden; diff still shown below (plain) | `[redline.identical]` |
| Empty: appendix | Message + official link; no pickers | `[redline.appendix]` |
| Empty: no versions | Message + official link | `[redline.noVersions]` |
| Error: versions | Message + Try again; header and official link stay | `[redline.error.title]`, `[redline.error.versions]` |
| Error: text | Message + Try again; pickers stay so the user can pick other dates | `[redline.error.title]`, `[redline.error.text]` |

## Summary (only when `SUMMARIES_ENABLED=true`)
| State | Copy |
|---|---|
| Disabled (default) | Nothing rendered. No button, no "summaries are off" text |
| Idle | `[summary.button]` (secondary button, end of redline) |
| Loading | Button replaced by a card with 3 shimmer lines + `[summary.loading]` |
| Success | `[summary.heading]` + `[summary.badge]` + text + `[disclaimer.aiSummary]` |
| Error | `[summary.error]` + `[action.retry]` |
| Hidden | Identical wording, appendix, no versions |

## Coming soon
| State | Visual | Copy |
|---|---|---|
| Idle (no chip, no agency) | Message | `[cs.idle]` |
| Loading | 3 skeleton rows (badge square + 3 bars) | sr: `[cs.loading]` |
| Slow (> 5 s) | Line above skeletons | `[cs.slow]` |
| Success | Disclaimer at top, count, cards (soonest closing first) | `[cs.heading]`, `[cs.source]`, `[disclaimer.proposedRule]`, `[cs.count]` |
| Empty | Message | `[cs.empty.title]`, `[cs.empty.body]` |
| Error | Message + Try again | `[cs.error.title]`, `[cs.error.body]`, `[action.retry]` |

## Copy citation (button)
| State | Copy |
|---|---|
| Idle | `[copy.label]` |
| Success (2 s) | `[copy.done]` |
| Error (clipboard blocked) | `[copy.error]` (4 s), citation text gets selected so Ctrl/Cmd+C works |

## Footer
| State | Copy |
|---|---|
| Always | `[footer.disclaimer]`, `[footer.sources]` |
| Freshness known | + `[footer.freshness]` |
| Freshness unknown | Freshness line hidden (never show a guess) |
