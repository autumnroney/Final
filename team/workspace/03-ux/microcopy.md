# Microcopy

Owner: Maya · Date: 2026-12-11 · Voice: a calm, knowledgeable friend. Sentence case. Numerals. Dates as "Jun 12, 2026" (`en-US`, `month: "short"`). `{braces}` are variables. Strings marked **VERBATIM** come from Cora (`02-regulations/`) and must not be edited.

Suggested file for Remy: `src/copy/en.ts` exporting these keys.

## App shell
| Key | Where | Text | Notes |
|---|---|---|---|
| `app.title` | Header h1, `<title>` | Rule Radar | |
| `app.tagline` | Under title | See what changed in the federal rules that affect you. | ≤ 60 chars |
| `app.skipLink` | First focusable | Skip to what changed | Visible on focus |
| `theme.toDark` / `theme.toLight` | Theme toggle `aria-label` + tooltip | Switch to dark mode / Switch to light mode | Icon-only button |
| `action.retry` | All error states | Try again | |
| `error.offline` | Any error body when offline | You seem to be offline. Check your connection, then try again. | Replaces the panel's error body |

## Topics and search
| Key | Where | Text | Notes |
|---|---|---|---|
| `topics.heading` | Above chips | Start with a topic | |
| `topics.groupLabel` | `role="group"` `aria-label` | Topics | |
| `chip.tips` | Chip | Restaurants & tipped workers | From `topic-presets.json` `label` |
| `chip.food` | Chip | Food safety & labels | |
| `chip.drones` | Chip | Drones | |
| `chip.cu` | Chip | Credit unions | |
| `chip.invest` | Chip | Investing & advisers | |
| `chip.consumer` | Chip | Consumer credit | |
| `topics.about` | Line under chips after selection | About this topic: {why} | `{why}` = preset `why`, **VERBATIM** from Cora. Also the chip's `title` tooltip |
| `search.label` | Query field label | Or search the rules | |
| `search.placeholder` | Query field | e.g. tip, food allergen, unmanned aircraft | |
| `search.since.label` | Date field label | Changed since | Default: today minus 1 year; min 2017-01-03; max today |
| `search.since.tip` | Info popover next to label | Show sections whose wording changed on or after this date. History goes back to Jan 3, 2017. | |
| `search.agency.label` | Select label | Agency | Glossary popover: `glossary.agency` |
| `search.agency.any` | First option | Any agency | |
| `agency.internal-revenue-service` | Select option | Internal Revenue Service (IRS) | |
| `agency.wage-and-hour-division` | Select option | Wage and Hour Division (Labor Department) | |
| `agency.food-and-drug-administration` | Select option | Food and Drug Administration (FDA) | |
| `agency.federal-aviation-administration` | Select option | Federal Aviation Administration (FAA) | |
| `agency.national-credit-union-administration` | Select option | National Credit Union Administration (NCUA) | |
| `agency.securities-and-exchange-commission` | Select option | Securities and Exchange Commission (SEC) | |
| `agency.consumer-financial-protection-bureau` | Select option | Consumer Financial Protection Bureau (CFPB) | |
| `search.submit` | Button | Find changes | |
| `search.emptyQuery` | Inline error | Type a word to search, or pick a topic above. | |
| `search.sinceInvalid` | Inline error | Pick a date between Jan 3, 2017 and today. | |
| `filters.more` / `filters.fewer` | Phone disclosure | More filters / Fewer filters | Shows "Changed since" + "Agency" |

## Feed: What changed
| Key | Where | Text | Notes |
|---|---|---|---|
| `feed.heading` | Panel h2 | What changed | |
| `feed.source` | Under heading, muted | From the eCFR | |
| `feed.idle.title` | Idle | Pick a topic to see what changed | |
| `feed.idle.body` | Idle | Each card is one section of the federal rules whose wording changed in the last year. | |
| `feed.loading` | sr only | Searching the eCFR… | |
| `feed.slow` | > 5 s | Still searching. Government sites can be slow, so this may take a few more seconds. | |
| `feed.count` | Header, live region | {n} section changed since {date} / {n} sections changed since {date} | Plural by n |
| `feed.partial` | Note above cards | Showing sections from the newest 100 of {total} matches. Pick a later date or a narrower search to see fewer. | |
| `feed.jumpToComingSoon` | Link under count | {n} proposed rule open for comment ↓ / {n} proposed rules open for comment ↓ | Only if n ≥ 1 |
| `feed.empty.title` | Empty | No changes since {date} | |
| `feed.empty.body` | Empty | Nothing matching this search changed after that date. Try an earlier date or a broader search. | |
| `feed.empty.action` | Empty button | Look back 1 more year | Sets since −1 year (not before Jan 3, 2017) and re-runs |
| `feed.empty.bodyAtMin` | Empty, since at minimum | Nothing matching this search changed since Jan 3, 2017. Try another word or topic. | Action hidden |
| `feed.error.title` | Error | The eCFR is busy right now | |
| `feed.error.body` | Error | We couldn't load the changes. Try again in a minute. | |
| `card.changed` | Card date | Changed {date} | `{date}` = newest version's start date |
| `card.aria` | Card button `aria-label` | {heading}, {citation}, {agency}, changed {date}. Show the redline. | |
| `card.citation` | Card | {title} CFR {label} | e.g. "26 CFR § 1.224-1" |
| `tag.new` | Tag (change type `initial`) | New section | |
| `tag.textChanged` | Tag (`effective`) | Wording changed | |
| `tag.crossRef` | Tag (`cross_reference`) | Cross-reference | Popover: `glossary.crossReference` |
| `tag.textAndCrossRef` | Tag (`effective_cross_reference`) | Wording + cross-reference | |
| `tag.removed` | Tag (`removed`) | Removed | |

## Redline
| Key | Where | Text | Notes |
|---|---|---|---|
| `redline.heading` | Panel h2 (idle), sr label | Redline | Glossary popover: `glossary.redline` |
| `redline.idle.title` | Idle (desktop) | Choose a section to see exactly what changed | |
| `redline.idle.body` | Idle | Removed words show in red with a line through them. Added words show in green, underlined. | Render the two example words with real `<del>`/`<ins>` styles |
| `redline.hint.title` | First-run hint | What's a redline? | |
| `redline.hint.body` | First-run hint | A view comparing two versions: removed words in red, added words in green. Removed words are also struck through; added words are underlined. | First sentence = glossary **VERBATIM** |
| `redline.hint.dismiss` | Hint button | Got it | Stores `rr.redlineHintDismissed=1` |
| `redline.loadingVersions` | sr only | Loading version history… | |
| `redline.loadingText` | sr only | Comparing the two versions… | |
| `redline.slow` | > 5 s | Still loading. The eCFR can be slow, so this may take a few more seconds. | |
| `redline.from.label` | Select label | From | Glossary popover on the pair: `glossary.version` |
| `redline.to.label` | Select label | To | |
| `redline.from.beforeExisted` | First From option | Before it existed | |
| `redline.version.option` | Select option | {date} | |
| `redline.version.minor` | Option suffix | (minor edit) | API `substantive: false`. Cora to confirm wording |
| `redline.version.removed` | Option suffix | (removed) | |
| `redline.versions.count` | Muted, after pickers | {n} version on record / {n} versions on record | |
| `redline.stats.added` | Stat pill | +{n} words added | 1 → "+1 word added" |
| `redline.stats.removed` | Stat pill | −{n} words removed | Use U+2212 minus. 1 → "−1 word removed" |
| `redline.stats.range` | Muted | {fromDate} → {toDate} | fromDate = "before it existed" when From is that option |
| `redline.stats.sr` | Live region | {added} words added and {removed} words removed between {fromDate} and {toDate}. | |
| `redline.toggle` | Switch label | Show only changes | |
| `redline.collapsed` | Marker when toggle on | {n} unchanged paragraph hidden / {n} unchanged paragraphs hidden | Clicking the marker expands that run only |
| `redline.officialLink` | Under diff | Official text: {citation} ↗ | Link text is the citation (Cora's rule); `https://www.ecfr.gov/current/title-{title}/section-{section}`; new tab |
| `redline.newSection` | Banner | This section is new. It first appeared on {date}, so all of its text shows as added. | |
| `redline.removedSection` | Banner | This section was removed on {date}, so all of its text shows as removed. | |
| `redline.identical` | Empty | The wording is the same on these two dates. The change may have been to a cross-reference or heading. Try earlier dates. | |
| `redline.appendix` | Empty | Redlines work for numbered sections. This is an appendix, so read it on ecfr.gov. | Use API `type` if not appendix: "This is a {type}…" |
| `redline.noVersions` | Empty | No version history is available for this section. You can still read it on ecfr.gov. | |
| `redline.error.title` | Error | The eCFR is busy right now | |
| `redline.error.versions` | Error | We couldn't load this section's history. Try again in a minute. | |
| `redline.error.text` | Error | We couldn't load the text for these dates. Try again, or pick other dates. | |
| `sheet.back` | Phone sheet top-left | Back to changes | Also `aria-label` of the sheet close |
| `copy.label` | Button | Copy citation | Copies `{citation}`, e.g. "26 CFR § 1.224-1" |
| `copy.done` | Button, 2 s | Copied | Also announced via live region |
| `copy.error` | Button, 4 s | Couldn't copy. Press Ctrl+C (or Cmd+C) to copy it. | Citation text is selected for them |

## Summary (only if `SUMMARIES_ENABLED=true`; otherwise none of these render)
| Key | Where | Text | Notes |
|---|---|---|---|
| `summary.button` | Button under the diff | Explain this change | |
| `summary.loading` | Loading card | Writing a plain-English summary… | |
| `summary.heading` | Card title | In plain English | |
| `summary.badge` | Pill next to title | AI-generated | |
| `summary.error` | Error | Couldn't write a summary right now. The redline above is unchanged and still shows the exact wording. | + `action.retry` |

## Coming soon
| Key | Where | Text | Notes |
|---|---|---|---|
| `cs.heading` | Panel h2 | Coming soon: proposed rules open for comment | Glossary popover: `glossary.proposedRule` |
| `cs.source` | Muted, beside heading | From the Federal Register | |
| `cs.idle` | Idle | Pick a topic or an agency to see proposed rules you can still comment on. | |
| `cs.loading` | sr only | Checking the Federal Register… | |
| `cs.slow` | > 5 s | Still checking. The Federal Register can be slow, so this may take a few more seconds. | |
| `cs.count` | Under heading, live region | {n} open for comment | |
| `cs.empty.title` | Empty | Nothing open for comment right now | |
| `cs.empty.body` | Empty | No proposed rules from these agencies are taking comments today. Check back later or try another topic. | |
| `cs.error.title` | Error | The Federal Register is busy right now | |
| `cs.error.body` | Error | We couldn't load proposed rules. Try again in a minute. | |
| `cs.card.daysLeft` | Badge | {n} days left | n ≥ 2 |
| `cs.card.daysLeftOne` | Badge | 1 day left | |
| `cs.card.closesToday` | Badge | Closes today | n = 0 |
| `cs.card.badgeSr` | Badge `aria-label` | {badge text} to comment. Comments close on {date}. | |
| `cs.card.published` | Meta | Published {date} | Glossary popover: `glossary.publishedDate` |
| `cs.card.closes` | Meta | Comments close on {date} | Cora's required label. Popover: `glossary.commentPeriod` |
| `cs.card.link` | Link | Read and comment on federalregister.gov ↗ | New tab; same URL as title link |
| `cs.card.more` / `cs.card.less` | Abstract toggle | Show more / Show less | Only if the abstract is over 3 lines |

## Disclaimers (all VERBATIM from `02-regulations/disclaimers.md`)
| Key | Where | Text |
|---|---|---|
| `disclaimer.footer` (= `footer.disclaimer`) | Footer, every page | Rule Radar is for information only and is not legal advice. Always check the official text. |
| `disclaimer.redline` | Directly under every diff, next to `redline.officialLink` | Text from the eCFR, a continuously updated online version of the Code of Federal Regulations. It is not the official legal edition. |
| `disclaimer.aiSummary` | Directly under every summary | AI-generated summary of the text above. It may be incomplete or wrong. Not legal advice. |
| `disclaimer.proposedRule` | Top of Coming soon and on each proposed-rule card | Proposed rules are not in effect and may change. |

## Footer
| Key | Text | Notes |
|---|---|---|
| `footer.sources` | Data from the eCFR and the Federal Register. | "eCFR" → https://www.ecfr.gov, "Federal Register" → https://www.federalregister.gov |
| `footer.freshness` | eCFR data current as of {date}. | Only if Archer/Quinn expose a real date; otherwise hidden |

## Glossary popovers (all VERBATIM from `02-regulations/glossary.md`)
Shown in a shadcn `Popover` opened by a small info icon button (works on tap and keyboard; hover-only tooltips fail on phones). Icon `aria-label`: "What does {term} mean?"

| Key | Attached to | Text |
|---|---|---|
| `glossary.cfr` | "CFR" in the first card citation (info icon by feed heading) | The rulebook of federal regulations, organized into 50 subject areas called titles. |
| `glossary.ecfr` | `redline.officialLink` | The online, continuously updated version of the CFR. It shows current text but is not the official legal edition. |
| `glossary.section` | Redline header citation | One numbered rule in the rulebook, such as 26 CFR § 1.224-1. |
| `glossary.agency` | `search.agency.label` | The federal office that writes and enforces a set of rules, such as the IRS or the FDA. |
| `glossary.federalRegister` | `cs.source` | The government's daily publication where agencies announce proposed rules, final rules and notices. |
| `glossary.proposedRule` | `cs.heading` | A change an agency wants to make and is asking the public about. It is not in effect and may change. |
| `glossary.commentPeriod` | `cs.card.closes` (first card only) | The time when anyone can send the agency feedback on a proposed rule. It ends on the "comments close" date. |
| `glossary.publishedDate` | `cs.card.published` (first card only) | The day a document appeared in the Federal Register. |
| `glossary.version` | From/To pickers | The wording of a section as it stood starting on a given date. |
| `glossary.redline` | `redline.heading` | A view comparing two versions: removed words in red, added words in green. |
| `glossary.crossReference` | `tag.crossRef` | A section that points to another rule. A cross-reference change can mean the pointer changed, not the rule's substance. |
