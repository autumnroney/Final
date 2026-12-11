# Micro-interactions (6)

Owner: Maya · Date: 2026-12-11 · Pairs with `states.md` and `microcopy.md`. Lumen mirrors the motion tokens in the design tokens.

## Motion tokens
| Token | Duration | Easing | Use |
|---|---|---|---|
| `motion.instant` | 100 ms | `ease-out` | Press feedback, icon swaps |
| `motion.quick` | 150 ms | `ease-out` | Hover, chip fill, switch thumb, skeleton fade-in delay |
| `motion.base` | 220 ms | `cubic-bezier(0.2, 0, 0, 1)` | Card entrance, panel crossfade |
| `motion.collapse` | 250 ms | `cubic-bezier(0.4, 0, 0.2, 1)` | Show-only-changes collapse/expand |
| `motion.sheet-in` / `motion.sheet-out` | 300 / 200 ms | `cubic-bezier(0.2, 0, 0, 1)` / `ease-in` | Phone redline sheet |
| `motion.highlight` | 300 ms (100 ms delay) | `ease-out` | Redline ins/del backgrounds fade in |
| `motion.count` | 500 ms | `ease-out` | Word-count stats |
| `stagger` | 40 ms, first 6 items only | n/a | Feed and Coming soon card entrance |

**Reduced motion (global):** under `prefers-reduced-motion: reduce`, remove all translate/scale/height animation. Keep only opacity fades of ≤ 150 ms, or make changes instant. Number counters render the final value at once. Any decorative background (Lumen's call) is paused. Use the CSS block from the `accessible-motion` skill, plus a `useReducedMotion()` hook for JS-driven pieces (CountUp, stagger).

**Rule:** regulation text never moves. Only highlight colors fade; words don't slide, scale or type out.

## Source check
| Library | What I could verify (2026-12-11) |
|---|---|
| React Bits | reactbits.dev is blocked in this session, so I checked the GitHub repo `DavidHDev/react-bits` (`src/ts-tailwind/`). Confirmed to exist: `TextAnimations/CountUp`, `Animations/FadeContent`, `Animations/AnimatedContent`, `Components/AnimatedList`. Install: `npx shadcn@latest add @react-bits/<Name>-TS-TW`. **License per README: "MIT + Commons Clause"**, so it needs Archer's `component-licensing-check`. I haven't read the props or reduced-motion behavior: **not verified**. |
| 21st.dev | Found through search only, page not opened: Origin UI "copy button with tooltip" (shadcn Button + Tooltip, copy↔check icon swap, aria-label changes to "Copied"), https://21st.dev/community/components/originui/button/copy-button-with-tooltip. **Not verified.** Some 21st.dev registry installs need a 21st API key; copying the source by hand avoids that. |
| shadcn/ui | Toggle, Card, Sheet, Switch, Select, Skeleton, Popover, Button: standard, MIT. |

---

### 1. Topic chip select
Purpose: Confirm "this is your topic now" and signal the feed is updating.
Trigger: Click, tap, or Enter/Space on a chip.
Rules:
1. The chip becomes pressed at once (`aria-pressed=true`); the other chips unpress.
2. The query field and Agency fill in; `[topics.about]` fades in under the chips.
3. Feed and Coming soon go to loading (skeleton timing per `states.md`).
4. Clicking the already-active chip does nothing.
Feedback: press scale 1 → 0.97 → 1 (`motion.instant`); fill changes from glass to the accent tint, and a check icon slides in before the label (`motion.quick`). The about line fades in (`motion.base`).
Loops/modes: none. Same on first and later visits.
States: idle (glass, 1 px border) · hover (border brightens, `motion.quick`) · focus (2 px focus ring, offset 2 px) · pressed (scale) · selected (accent fill + check icon; the check icon means selection isn't shown by color alone) · disabled (not used).
Reduced motion: no scale or slide; the fill and the check icon appear instantly.
Source idea: shadcn `Toggle` (gives `aria-pressed`) in a `role="group"`. Custom CSS; no library needed.

### 2. Card hover, press and entrance (feed + Coming soon)
Purpose: Show cards are clickable, show which one is open, and make results arrive gently rather than flash.
Trigger: Pointer hover, press, keyboard focus, Enter; system: data arrived.
Rules:
1. Entrance: when results arrive, skeletons crossfade out and the first 6 cards fade up in sequence (40 ms stagger). Cards 7 and later appear with the 6th.
2. Hover/focus: the card lifts slightly. Press: it settles back. Click opens the redline (interaction 3).
3. Selected: the open card keeps a 2 px accent ring and `aria-current="true"` until another card is opened or the topic changes.
Feedback: entrance opacity 0 → 1 and translateY 8 px → 0 (`motion.base`); hover translateY −1 px, shadow +1 step, border brightens (`motion.quick`); press scale 0.99 (`motion.instant`).
Loops/modes: entrance only on a new result set, not on re-render or a Try-again of the same data.
States: idle · hover · focus (visible ring) · pressed · selected · loading (skeleton) · error/empty handled by the panel.
Reduced motion: entrance = opacity only, no stagger (all at once, 150 ms). No lift; the hover shows only the border change.
Source idea: React Bits `FadeContent` or `AnimatedContent` per card, wrapped in a 40 ms stagger (not verified). Don't use `AnimatedList`: it brings its own scroll container and keyboard handling, which clash with button cards. A plain CSS keyframe with `animation-delay: calc(var(--i) * 40ms)` is just as good and lighter. Lumen may pick React Bits `SpotlightCard` or `GlassSurface` for the look; the motion spec here still applies.

### 3. Redline open (panel on desktop, sheet on phone)
Purpose: Show "this is the rule you picked" and draw the eye to what changed. This is the moment of value.
Trigger: Click or Enter on a feed card; system: versions and text arrived.
Rules:
1. Desktop: the header (heading, citation, agency) appears at once from the card's data; skeletons fill the rest. Focus moves to the redline heading (`tabindex=-1`).
2. Phone: a bottom `Sheet` slides up to full height. Focus is trapped in the sheet. Back, Esc, swipe down or browser Back closes it and returns focus to the card.
3. When the text arrives, plain text renders first, then the `<ins>`/`<del>` highlight backgrounds fade in together. The stats count up from 0. The live region announces `[redline.stats.sr]`.
4. Changing From/To: the old diff dims to 50% opacity, the new diff replaces it, highlights fade in again, and the stats count from the old value to the new one. Scroll position resets to the top of the diff.
Feedback: desktop panel content crossfade (`motion.base`). Phone sheet in `motion.sheet-in`, out `motion.sheet-out`, with a 40% scrim. Highlights `motion.highlight`; counts `motion.count`.
Loops/modes: the first time a redline renders, the "What's a redline?" hint shows above the diff (dismissed once, remembered).
States: loading (skeleton) · success · partial banners · empty · error (see `states.md`).
Reduced motion: the sheet appears with a 150 ms opacity fade, no slide. Highlights show instantly. Counts show final numbers.
Source idea: shadcn `Sheet` (`side="bottom"`); override its default animation duration to the tokens. React Bits `CountUp` for the stats (not verified; reportedly depends on the `motion` package; if that's the only reason to add `motion`, a 15-line `requestAnimationFrame` counter is fine). Stats text must contain the final number for screen readers from the start (`aria-label` = final value), with the animated digits `aria-hidden`.

### 4. "Show only changes" toggle
Purpose: Let Dana skip the unchanged legal text and see only the edited sentences.
Trigger: Click or Space on the switch, or click its label.
Rules:
1. On: each run of unchanged paragraphs collapses into one marker, `[redline.collapsed]`. Edited, added and removed paragraphs stay.
2. Clicking a marker expands only that run.
3. Off: everything expands.
4. Keep the first visible changed paragraph in the same place on screen (scroll anchoring) so the text doesn't jump under the reader.
5. The setting persists while the user changes dates or opens other sections in the same session (and in the URL as `only=1`). Default: off on desktop, **on on phones** (long text in a sheet is the worst case).
Feedback: switch thumb slides (`motion.quick`); collapsing runs animate height + opacity (`motion.collapse`) via the CSS `grid-template-rows: 1fr → 0fr` technique; markers fade in.
Loops/modes: none.
States: off · on · focus (ring on the switch) · disabled (hidden when the wording is identical).
Reduced motion: collapse and expand are instant; the thumb moves instantly.
Source idea: shadcn `Switch` + custom CSS collapse. No library.

### 5. Days-left badge
Purpose: Make "how long can I still comment" readable at a glance, with urgency when it's close.
Trigger: System: Coming soon cards render.
Rules:
1. `n` = calendar days from today (user's local date) to `comments_close_on`. 0 → `[cs.card.closesToday]`, 1 → `[cs.card.daysLeftOne]`, else `[cs.card.daysLeft]`.
2. Tone: n ≥ 15 neutral glass; 8–14 calm accent; **≤ 7 urgent** (amber tint + clock icon); 0 = strongest urgent tone + clock icon.
3. Cards are sorted soonest-closing first, so urgent badges sit at the top.
4. The exact date is always next to it: `[cs.card.closes]`.
Feedback: the badge enters with its card (interaction 2). The number may count from 0 with `motion.count` only on first entrance. No pulse, glow loop or blinking (WCAG 2.2.2, and the motion principle "nothing loops").
Loops/modes: static after entrance. It doesn't update live at midnight (the next load does).
States: neutral · calm · urgent · closes today. Urgency is shown by the words and the clock icon, not by color alone.
Reduced motion: no count-up; final number at once.
Source idea: shadcn `Badge` + React Bits `CountUp` (same component as interaction 3, not verified) or static.

### 6. Copy citation
Purpose: Let Dana hand the exact rule to her accountant without retyping "26 CFR § 1.224-1".
Trigger: Click or Enter on `[copy.label]` in the redline header.
Rules:
1. Write `{citation}` (plain text) with `navigator.clipboard.writeText`.
2. Success: the icon swaps copy → check and the label changes to `[copy.done]` for 2 s, then reverts. Announce "Copied" in the live region.
3. Failure (clipboard blocked or insecure context): show `[copy.error]` for 4 s and select the citation text in the header so Ctrl/Cmd+C works.
4. Repeated clicks restart the 2 s timer; no toast stack.
Feedback: icon crossfade with scale 0.8 → 1 (`motion.instant`), label swap (`motion.quick`). The button keeps its width (min-width set) so the layout doesn't jump.
Loops/modes: none.
States: idle · hover · focus · pressed · success · error.
Reduced motion: icon and label swap instantly.
Source idea: 21st.dev Origin UI "copy button with tooltip" (shadcn Button + Tooltip). Found via search, not opened: **not verified**. Use it with a visible text label instead of icon-only (Dana won't recognize an icon alone).
