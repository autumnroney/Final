# Dana's journey (first draft PoC)

Owner: Maya · Date: 2026-12-11 · Persona: Dana Reyes (`01-product/brief.md`) · Moment of value: the § 1.224-1 redline

## Dana's evening (the story we design for)
Sunday, 9:40 pm. Dana has finished payroll on her laptop. Earlier, a server asked her: "Is the no-tax-on-tips thing real?" She has seen headlines but no actual wording. A friend sent her a Rule Radar link. She opens it, sees "Restaurants & tipped workers", clicks it, and sees a short list of IRS and Labor Department sections. One says **Qualified tips**. She clicks it and sees the actual sentences, with new words in green. "Oh, that's the actual rule." Below the list, a proposed rule has "12 days left" to comment. She copies the citation to send to her accountant and closes the laptop. That took under a minute, and she didn't have to type anything.

## Today vs with Rule Radar
| | Today, without Rule Radar | With Rule Radar |
|---|---|---|
| Find the rule | Google, news headlines, law-firm alerts; needs the citation already | One topic chip |
| See the wording | 40-page PDF or ecfr.gov, built for experts | Redline: added in green, removed in red |
| Know what's coming | Doesn't know proposed rules exist | "Coming soon" with days left to comment |
| Feeling | Lost, a bit anxious, gives up | Oriented, "I can send this to my accountant" |

## Journey table
Feeling scale: 1 (stressed) to 5 (confident). Low points (2 or below) have a design answer.

| Stage | Doing | Thinking / feeling | Touchpoints | Pain points | Design answer | Micro-interactions |
|---|---|---|---|---|---|---|
| 1. Discover | Hears about "no tax on tips" from a server; gets a link | "Is this real? Does it touch me?" (2) | Word of mouth, shared link | Headlines never show wording | Shared links open the exact view (URL state, `flows.md` IA) | none |
| 2. First visit | Lands, reads the heading | "What is this, and is it for me?" (3) | Header, tagline, 6 chips | Jargon fear (CFR, eCFR) | Plain tagline; chips named by business, not by citation; no sign-up | none |
| 3. Pick a topic | Clicks "Restaurants & tipped workers" | "Let's see." (3) | Topic chips | Not sure which chip fits | Chip "about" line (Cora's `why`) appears after selection | Chip select |
| 4. Scan what changed | Reads the cards | "Which one matters?" (3, drops to 2 if slow) | Feed cards, skeletons | Waiting on slow government APIs; citations look scary | Skeletons at once; heading is the biggest text on the card, citation small | Card hover/press |
| 5. Open a redline (**moment of value**) | Clicks "Qualified tips" | "Oh, that's the actual rule, and I can see what's new." (5) | Redline panel (desktop), sheet (phone) | Long legal text; red and green unclear | "Show only changes"; first-time "What's a redline?" hint; +/− word counts | Redline open, show-only-changes toggle |
| 6. Understand | Reads changed sentences; maybe "Explain this change" (only if summaries are on) | "Do I need to call my accountant?" (3) | Stats, glossary popovers, official link | Wants interpretation we must not give | Disclaimers verbatim; official eCFR link; glossary popovers | none |
| 7. Act | Copies citation for her accountant; checks Coming soon | "I can still weigh in on that one." (4) | Copy citation, Coming soon cards, Federal Register link | Doesn't know how much time she has | Days-left badge, "Comments close on <date>" | Copy citation, days-left badge |
| 8. Return | Out of scope (no accounts, watchlists or alerts) | "Will I remember to check?" (2) | Browser bookmark, shared URL | No alerts yet | PoC: URL keeps topic and section, so a bookmark works. Later: watchlists and alerts | none |

## Metrics (aligned with Sloane's success metrics 1, 7, 8)
| Metric | Definition | Target (PoC) | How |
|---|---|---|---|
| Time to first insight | Landing → § 1.224-1 redline shown | ≤ 3 clicks, < 30 s (design path is 2 clicks: chip, card) | Timed walk-through with Vera |
| Task success | "Find out what changed about tips" done unaided | ≥ 4 of 5 | Moderated sessions (`usability-testing`) |
| Redline open rate | Sessions that open ≥ 1 redline / sessions that load a feed | ≥ 60% | Only if Archer approves cookie-less counting; otherwise observe in tests |
| Comment intent | Clicks on a Federal Register link / sessions that see Coming soon | ≥ 2 of 5 in tests | Same sessions |
