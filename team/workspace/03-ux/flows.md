# Flows, information architecture and wireframes

Owner: Maya · Date: 2026-12-11 · Copy keys in `[brackets]` are defined in `microcopy.md`; states in `states.md`; motion in `micro-interactions.md`.

## 1. Jobs
| # | Job story | Served by | Success looks like |
|---|---|---|---|
| J1 | When I hear a rule might have changed, I want to see what changed for my type of business, so I can decide if I need to do anything. | Topic chips, search, feed | Dana finds § 1.224-1 in the feed without typing |
| J2 | When I see a change, I want the exact words added and removed, so I can trust it without reading the whole rule. | Redline | She can read one added phrase aloud |
| J3 | When a change is proposed, I want to know how long I have to comment, so I can speak up before it's final. | Coming soon | She can say "N days left" and find the comment link |
| J4 | When I'm short on time, I want a plain-English explanation, so I don't need a lawyer for the gist. | Summary (off by default) | Only when `SUMMARIES_ENABLED=true` |
| J5 | When I want a professional's view, I want to pass along exactly which rule I mean. | Copy citation, official link, URL | Her accountant gets "26 CFR § 1.224-1" |

No screen without a job. Agency filter and "Changed since" serve J1 for the analyst persona; they stay but are secondary (collapsed on phones).

## 2. Information architecture
One page, four regions. No routes, no modals except the phone redline sheet.

| Region | Type | Contains |
|---|---|---|
| Header | Static | Logo, `[app.title]`, `[app.tagline]`, theme toggle |
| Controls | Static | `[topics.heading]`, 6 chips, topic "about" line, search row (query, Changed since, Agency, Find changes) |
| What changed | Panel (left column ≥ lg) | Count, partial note, jump link to Coming soon, cards |
| Redline | Panel (right column ≥ lg, sticky); **full-screen bottom Sheet < lg** | Section header, official link, Copy citation, From/To, stats, toggle, diff, redline disclaimer, summary |
| Coming soon | Panel (full width under both) | Proposed-rule disclaimer, cards sorted by closing date (soonest first) |
| Footer | Static | `[footer.disclaimer]`, sources, freshness |

Breakpoint `lg` = 1024 px (Lumen owns exact values).

### Card hierarchy (feed)
1. Heading ("Qualified tips"): largest text; it's what Dana recognizes.
2. Citation ("26 CFR § 1.224-1"): small, monospace-ish, muted.
3. Agency (one line, truncated with full name in `title`).
4. Date: `[card.changed]` "Changed Jun 12, 2026".
5. Tags: `[tag.*]`.

(The IA skill orders citation first; I put the heading first because Dana can't read citations. The citation stays on the card for trust.)

### Proposed-rule card hierarchy
Days-left badge (left) → title (link) → agency · `[cs.card.published]` · `[cs.card.closes]` → abstract (3 lines, expandable) → `[cs.card.link]` → `[disclaimer.proposedRule]` (small).

### URL state (for Archer and Remy)
The page state lives in the query string so Back works and a link opens the same view:
`?topic=tips&q=tips&since=2025-12-11&agency=&section=26:1.224-1&from=2026-04-13&to=2026-06-12&only=1`
- `topic` set → chip selected and its query and agencies used; `q`/`agency` override and clear `topic`.
- `section` = `{title}:{section}`; opens the redline after the feed loads (even if the card isn't in the feed).
- `from` = `none` means "Before it existed".
- Use `replaceState` for From/To/toggle changes, `pushState` for topic, search and section open/close (so phone Back closes the sheet).
- Missing or invalid params are ignored silently (fall back to defaults).

## 3. Flows

### F1. First visit → topic → feed → redline (moment of value, 2 clicks)
```
[Landing: idle]
   --click chip "Restaurants & tipped workers"-->  [Feed: loading skeletons] + [Coming soon: loading]
        --results--> [Feed: success, N cards] ------click card "Qualified tips"-->
              desktop: [Redline panel: loading] --> [Redline: success, defaults = two newest versions]
              phone:   [Sheet slides up: loading] --> [Redline: success]
        --0 results--> [Feed: empty] --"Look back 1 more year"--> [Feed: loading]
        --error-->     [Feed: error] --"Try again"--> [Feed: loading]
   (Coming soon loads in parallel; its states are independent of the feed's)
```
Focus: after a chip click focus stays on the chip; the feed count is announced (`aria-live`). Opening a card moves focus to the redline heading (desktop) or the sheet's heading (phone).

### F2. Own search → filter → redline
```
[Any state] --type "tip"--> chip deselects as soon as the text no longer matches the chip's query
   --(optional) set Changed since / Agency--> --"Find changes" or Enter-->
   [Feed: loading] --> [Feed: success] --click card--> [Redline]
   empty query + submit --> inline [search.emptyQuery] under the field, focus stays in field
   invalid date        --> inline [search.sinceInvalid], no request
Coming soon: Agency chosen → loads for that agency; no agency and no chip → [cs.idle]
```

### F3. Redline → compare other dates
```
[Redline: success] --change From or To--> previous diff stays visible, dimmed + inline spinner
   --> [Redline: success, new dates]   (stats and toggle state kept)
Options that would make From ≥ To are disabled in each Select (error prevention).
"Before it existed" is always the first From option.
```

### F4. Redline → plain-English summary (only if `SUMMARIES_ENABLED=true`)
```
summaries off  --> no button, no mention (hidden)
summaries on   --> [summary.button] at the end of the redline
   --click--> [summary: loading] --> [summary: success + disclaimer.aiSummary]
                                \--> [summary: error] --"Try again"--> [summary: loading]
Wording identical --> no button.
Changing From/To clears an old summary and shows the button again.
```
The summary sits **below** the redline text because Cora's verbatim disclaimer says "the text above".

### F5. Coming soon → proposed rule → comment
```
[Coming soon: success] --read badge "12 days left"--> --click title or [cs.card.link]-->
   new tab: federalregister.gov document page (comment button is there)
Feed jump link [feed.jumpToComingSoon] --> smooth-scrolls to Coming soon and focuses its heading.
```

### F6. Edge paths
| Edge | Where | Path / result |
|---|---|---|
| No results | Feed | `[feed.empty.*]` + "Look back 1 more year" (hidden if Changed since is already Jan 3, 2017) |
| More than 100 matches | Feed | Cards shown + `[feed.partial]` note |
| eCFR slow (> 5 s) | Feed, redline | Skeleton stays; `[feed.slow]` / `[redline.slow]` line appears |
| eCFR down / 429 / 5xx | Feed, redline | Friendly error + Try again; previous content stays if there was any |
| Federal Register down | Coming soon | `[cs.error]` only in that panel; feed unaffected |
| Offline | Any request | `[error.offline]` replaces the error body |
| Appendix (no section number) | Redline | `[redline.appendix]` + official link; no date pickers |
| New section (1 version) | Redline | From = "Before it existed"; `[redline.newSection]` banner; all green |
| Removed section | Redline | To = removal version; `[redline.removedSection]` banner; all red |
| Identical wording | Redline | `[redline.identical]`; toggle and summary hidden |
| No version history | Redline | `[redline.noVersions]` + official link |
| User clicks another card while loading | Redline | Newer request wins; older response dropped (prototype's token pattern) |
| Shared link to a section not in the feed | Redline | Opens anyway; no card highlighted |
| Active chip clicked again | Controls | Nothing happens (no accidental empty feed) |

## 4. Wireframes (text)

### Desktop (≥ lg)
```
┌ Header ───────────────────────────────────────────────────────────────┐
│ ◎ Rule Radar                                             [◐ theme]    │
│ See what changed in the federal rules that affect you.                │
├ Controls (glass) ─────────────────────────────────────────────────────┤
│ Start with a topic                                                    │
│ (Restaurants & tipped workers) (Food safety & labels) (Drones) ...    │
│ About this topic: How tip income is taxed ... (after selection)       │
│ Or search the rules [ e.g. tip, food allergen…  ] Changed since [date]│
│                     Agency [Any agency ▾]          [ Find changes ]   │
├ What changed (5/12 cols) ───────┬ Redline (7/12 cols, sticky) ────────┤
│ What changed  12 sections changed│ Qualified tips                      │
│ since Dec 11, 2025               │ 26 CFR § 1.224-1 · IRS  [Copy cit.] │
│ ↓ 3 proposed rules open…         │ From [Apr 13, 2026 ▾] → To [Jun 12▾]│
│ ┌ card (selected) ─────────────┐ │ +20 words added  −4 words removed   │
│ │ Qualified tips               │ │ Apr 13, 2026 → Jun 12, 2026          │
│ │ 26 CFR § 1.224-1             │ │ [● Show only changes]                │
│ │ Internal Revenue Service     │ │ (first visit) What's a redline? [Got it]│
│ │ Changed Jun 12, 2026 [Wording changed]│ ┌ diff text ──────────────┐ │
│ └──────────────────────────────┘ │ │ ...<del>old</del> <ins>new</ins>│ │
│ ┌ card ┐ ...                      │ └─────────────────────────────────┘ │
│                                  │ Official text: 26 CFR § 1.224-1 ↗   │
│                                  │ Text from the eCFR, ... (disclaimer)│
│                                  │ [Explain this change] (if on)       │
├ Coming soon: proposed rules open for comment · From the Federal Register ┤
│ Proposed rules are not in effect and may change.                      │
│ ┌[12 days left]┐ Title (link)                                         │
│ │              │ Agency · Published … · Comments close on Jan 2, 2027 │
│ │              │ Abstract (3 lines) Show more                         │
│ │              │ Read and comment on federalregister.gov ↗            │
│ │              │ Proposed rules are not in effect and may change.     │
├ Footer ───────────────────────────────────────────────────────────────┤
│ Rule Radar is for information only and is not legal advice. Always ...│
│ Data from the eCFR and the Federal Register. eCFR data current as of …│
└───────────────────────────────────────────────────────────────────────┘
```
Primary action per region: chip (controls), card (feed), From/To + toggle (redline), comment link (Coming soon).

### Phone (< lg)
```
Header (logo, title, tagline, theme)
"Start with a topic"
Chips wrap onto 2–3 rows (all 6 visible above the fold; no horizontal scroll)
Search field + [Find changes]
[More filters ▾] → Changed since, Agency
What changed: count + jump link, cards full width
Coming soon: cards full width
Footer
Card tap → bottom Sheet, full height:
  ┌ [← Back to changes]      [Copy citation] ┐
  │ Qualified tips / 26 CFR § 1.224-1 / IRS  │
  │ From ▾  To ▾  (stacked)                  │
  │ stats · [Show only changes]              │
  │ diff (scrolls inside sheet)              │
  │ official link + disclaimer · summary     │
  └──────────────────────────────────────────┘
  Close by: Back button, Esc, swipe down, or browser Back.
```

### First run
- Nothing pre-selected. Feed idle state teaches (`[feed.idle.*]`); redline idle teaches the colors.
- "What's a redline?" hint shows the first time a redline renders; "Got it" hides it and remembers in `localStorage` (`rr.redlineHintDismissed=1`). No other storage, no cookies.
- Disclaimer in footer: visible, small, never collapsible.

### Trust cues (per screen)
| Cue | Feed | Redline | Coming soon | Footer |
|---|---|---|---|---|
| Citation on every item | yes | yes (+ copy) | document title + agency | |
| Official link | | `[redline.officialLink]` | title + `[cs.card.link]` | eCFR, FR links |
| Exact dates | `[card.changed]` | From/To + range line | published + closes | freshness |
| Source label | `[feed.source]` | `[disclaimer.redline]` | `[cs.source]` | `[footer.sources]` |
| Honest partial | `[feed.partial]` | minor/removed labels | | |
| AI label | | `[summary.badge]` + `[disclaimer.aiSummary]` | | |

## 5. Friction check (desk walk of F1)
| Step | Friction | Severity | Fix (in these specs) |
|---|---|---|---|
| Landing | Doesn't know where to start | med | `[topics.heading]` "Start with a topic"; chips first, search second |
| Feed wait | Slow eCFR | high | Skeleton ≤ 100 ms; slow line at 5 s |
| Card | Citations look scary | med | Heading first, citation muted |
| Redline | Long text | high | "Show only changes" toggle; collapsed-paragraph markers |
| Redline | Red/green meaning, color blindness | high | `<ins>`/`<del>` + underline/strike + first-run hint |
| Redline | From ≥ To error | low | Disable invalid options instead of erroring |
| Phone | Redline under a long feed | high | Sheet opens over the feed; Back closes it |
Clicks to value: 2 (chip, card).
