# Rule Radar design system (first draft)

Owner: Lumen · 2026-12-11 · Files: `tokens.json` (source), `tokens.css` (CSS variables, glass classes, fallbacks), `tailwind-theme.css` (Tailwind v4 mapping), `components.md` (inventory).
UX input: `03-ux/` was empty when this was written. Where Maya's flows differ, her flows decide behavior and this file decides appearance.

## 1. Principles
1. **Glass frames, solid content.** Frosted glass goes on panels and controls. The regulation text sits on a solid page.
2. **Calm content, decorated edges.** Color and depth live in the background and panel frames. Inside panels, use whitespace and font weight before adding color or boxes.
3. **Never color-only.** Every meaning has a second cue (strikethrough, bar, icon, label, `aria-*`).
4. **Restraint.** Use one accent color (blue). The only other colors are the two redline colors and one warning color.
5. **Inspired by Apple, not copied.** No Apple fonts, icons, images or wallpapers. System font stack and Lucide icons only.

## 2. The look: layers (back to front)
| Layer | What | Token / class |
|---|---|---|
| 0 Ambient | Fixed soft gradient: three blurred color blobs (indigo, sky, pink in light; indigo, cyan, violet in dark) over a pale or ink base. Static by default. | `.app-backdrop` (`--rr-backdrop`) |
| 1 Panels | Controls bar, "What changed" feed, redline frame, "Coming soon" | `.glass` + `rounded-2xl` |
| 2 Controls and cards | Chips, inputs, feed cards, proposed cards, sticky stats bar | Chips and cards use `.surface-card` (translucent, **no blur**). Sticky stats bar uses `.glass-strong`. |
| 3 Overlays | Sheet (phone redline), Select menu, Tooltip, Toast | `.glass-strong` with a `--rr-overlay-scrim` scrim behind sheets |

Glass surface recipe (all values in tokens): translucent fill · `backdrop-filter: blur() saturate()` with `-webkit-` prefix · 1px light "lit edge" border · large soft shadow with a 0.5px outer hairline and a 1px inner top highlight.

| Level | Light fill | Dark fill | Blur / saturate (light, dark) | Use |
|---|---|---|---|---|
| `.glass-subtle` | white 55% | slate-900 45% | 12px / 160%, 130% | footer bar, small floating controls |
| `.glass` | white 72% | slate-900 60% | 20px / 170%, 140% | all main panels |
| `.glass-strong` | white 85% | slate-900 78% | 28px / 180%, 150% | sheets, menus, toasts, sticky stats bar |

## 3. When to use glass, and when not to
**Use glass for:** page panels, the header (≥ lg only), overlays, menus, toasts, and the sticky stats bar.

**Do not use glass (no `backdrop-filter`) for:**
- the **redline body** or any paragraph text longer than about 3 lines. Use `.reading-surface` (solid).
- **items in scrolling lists** (feed cards, proposed cards). Use `.surface-card` (translucent, unblurred) inside a glass panel.
- skeletons, badges, or anything repeated more than about 10 times on screen (GPU cost).

**Stacking:** at most **two** blurred layers overlap anywhere (panel plus sheet, or panel plus sticky bar).

**No text directly on the backdrop.** Every piece of text sits on a surface (glass, card or solid). In dark mode, muted text on the raw violet blob measures only about 4.3:1, which fails body-text contrast. The footer therefore sits in a `.glass-subtle` bar.

**Fallbacks** (all in `tokens.css`):
| Condition | Result |
|---|---|
| No `backdrop-filter` support | glass fill becomes 96% opaque |
| `prefers-reduced-transparency: reduce` | glass and cards become solid, blur off |
| `prefers-contrast: more` | solid surfaces, `--rr-border-strong` edges, no shadows; muted text darkens (light) or lightens (dark); input borders strengthen |
| `forced-colors: active` | backdrop hidden; surfaces use `Canvas`/`CanvasText` with 1px borders; `<ins>` gets an underline, `<del>` keeps its strikethrough; focus outline is kept |
| `prefers-reduced-motion: reduce` | duration tokens become 0ms; a global safety net stops CSS animations; the ambient background is static |

## 4. Color
One accent (blue), two redline families (green = added, red = removed) and one warning (amber). "Destructive" red is for errors only and never marks removed text. All values are in `tokens.json`.

### Contrast (WCAG 2.2 AA; computed by hand with the WCAG relative-luminance formula; Vera to re-verify with a tool)
"Worst glass" means the glass fill composited over the strongest backdrop color behind it. In light mode that is indigo-200 #C7D2FE, which composites to about #EFF2FF under `.glass`. In dark mode it is the brightest dark blob, which composites to about #1D204D under `.glass`.

| Pair | Light | Ratio | Dark | Ratio | Needs |
|---|---|---|---|---|---|
| Text on solid | #0F172A on #FFFFFF | 17.9 | #F1F5F9 on #0F172A | 16.3 | 4.5 |
| Text on worst `.glass` | #0F172A | 16.0 | #F1F5F9 | 14.1 | 4.5 |
| Text on worst `.glass-subtle` | #0F172A | 15.0 | #F1F5F9 | 13.1 | 4.5 |
| Muted on solid | #475569 on #FFFFFF | 7.6 | #94A3B8 on #0F172A | 7.0 | 4.5 |
| Muted on worst `.glass` | #475569 | 6.8 | #94A3B8 | 6.0 | 4.5 |
| Muted on worst `.glass-subtle` | #475569 | 6.4 | #94A3B8 | 5.6 | 4.5 |
| Accent text/link on solid | #1D4ED8 on #FFFFFF | 6.7 | #60A5FA on #0F172A | 7.0 | 4.5 |
| Accent text on worst `.glass` | #1D4ED8 | 6.0 | #60A5FA | 6.1 | 4.5 |
| Accent text on worst `.glass-subtle` | #1D4ED8 | 5.7 | #60A5FA | 5.6 | 4.5 |
| Primary button label | #FFFFFF on #1D4ED8 | 6.7 | #0B1120 on #60A5FA | 7.4 | 4.5 |
| **Added** text on added bg | #166534 on #DCFCE7 | 6.5 | #86EFAC on #052E16 | 10.6 | 4.5 |
| Added bar vs added bg | #15803D on #DCFCE7 | 4.6 | #4ADE80 on #052E16 | > 8 | 3.0 |
| **Removed** text on removed bg | #991B1B on #FEE2E2 | 6.8 | #FCA5A5 on #450A0A | 8.5 | 4.5 |
| Warning badge | #92400E on #FEF3C7 | 6.4 | #FCD34D on #451A03 | 10.4 | 4.5 |
| Destructive button | #FFFFFF on #B91C1C | 6.5 | #0B1120 on #F87171 | 6.8 | 4.5 |
| Input border vs worst glass | #7C8AA0 | 3.1 | #64748B | 3.2 | 3.0 |
| Focus ring vs worst glass | #1D4ED8 | 6.0 | #93C5FD | 8.5 | 3.0 |

Notes: amber-700 (#B45309) reached only 4.51:1 on amber-100, too close to the limit, so the warning text uses amber-800. Light-mode blue-600 dropped to 4.4:1 on subtle glass, so the light accent is blue-700. Decorative hairlines (`--border`) are below 3:1 on purpose. They never act as the only boundary of an interactive control; inputs use `--input`.

### Redline: never color-only
- **Added** (`<ins>`): green tint, green text, and a **2px bar under the text** (not an underline, so it can't be mistaken for a link).
- **Removed** (`<del>`): red tint, red text, and a **strikethrough**.
- Screen readers hear "[added: … end added]" and "[removed: … end removed]" from CSS-generated labels in `tokens.css`. Vera should confirm with VoiceOver and NVDA. If the labels are too noisy, Remy can replace them with visually hidden spans.
- Margin markers `+` / `−` (`.change-marker`) sit next to changed paragraphs. The stats bar shows "+N words added · −N words removed" with Plus/Minus icons. A legend sits above the text.
- If a color-blindness simulation shows deuteranopia confusion, swap the added color family to blue. The other cues already carry the meaning.

### Themes
Light and dark follow `prefers-color-scheme` by default (class `.dark` on `<html>`, set by a small theme provider with a "system" option). Add an optional manual toggle if Maya specifies one. Add a 3-line inline script in `index.html` that sets `.dark` before first paint to avoid a flash. Dark glass uses a darker fill, less saturation and slightly brighter edges.

## 5. Typography
- **UI:** system stack `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, …`. This shows each platform's own system font. No font files are shipped, and no Apple font is embedded.
- **Reading (regulation text):** `Charter, "Bitstream Charter", "Sitka Text", Cambria, Georgia, serif`. These are installed fonts only; nothing is downloaded. Charter was released freely by Bitstream.
- **Numbers:** `tabular-nums` for dates, counts, days left and citations (`<time>` and `.tabular` get it automatically).

| Role | Tailwind | Size / line height | Weight | Use |
|---|---|---|---|---|
| Display | `text-display` | 32 / 1.2 | 600, tracking -0.02em | App name on wide screens only |
| H1 | `text-h1` | 24 / 1.3 | 600 | Page title |
| H2 | `text-h2` | 20 / 1.35 | 600 | Panel titles ("What changed", "Coming soon"), redline citation |
| H3 | `text-h3` | 18 / 1.4 | 600 | Section title in the redline header, card titles in overlays |
| Body | `text-body` | 16 / 1.5 | 400 (500 for card headings) | UI text |
| Reading | `text-reading font-serif` | 17 / 1.7 | 400 | Redline body only |
| Small | `text-small` | 14 / 1.45 | 500 | Agency, dates, metadata, disclaimers |
| Caption | `text-caption` | 12 / 1.4 | 500 | Badge text and the legend only. **Never** for dates, deadlines or citations. |

Rules: the reading column is 68ch wide (about 60 to 75 characters). Body text is at least 16px on phones. Text on glass is never below weight 400, and small text on glass is 500. Citations are bold (600). Headings use sentence case. In the reading view, show the section heading (§ number + title) in the UI font at 600, then the body in the serif.

## 6. Spacing, radius, elevation
- Spacing uses Tailwind's default 4px scale. Layout gaps follow the 8px grid: panels use `p-4` on phones and `p-6` at md and up; the gap between panels is `gap-4` on phones and `gap-6` at lg. Inside a card, use `p-4` with `gap-1` between lines and `gap-3` between groups.
- Radius: panels `rounded-2xl` (20px) · cards, buttons, inputs `rounded-lg` (12px) · badges `rounded-sm` (8px) · chips `rounded-full` · phone sheet `rounded-t-3xl` (28px).
- Elevation: z tokens are backdrop -1 · content 1 · sticky 20 · overlay 40 · toast 50. Shadows come only from the glass tokens (`shadow-glass`, `shadow-glass-strong`). Cards have no shadow at rest and gain a hairline shadow on hover.

## 7. Motion
| Token | Value | Use |
|---|---|---|
| `--rr-duration-fast` | 120ms | hover, press, focus color changes |
| `--rr-duration-base` | 200ms | chip select, card select, switch, toast in |
| `--rr-duration-slow` | 320ms | sheet open/close, panel content fade-in |
| `--rr-ease-out` | cubic-bezier(0.2, 0, 0, 1) | entering and state changes (default) |
| `--rr-ease-in` | cubic-bezier(0.4, 0, 1, 1) | leaving (sheet close, toast out) |

In Tailwind, write these as `duration-(--rr-duration-base) ease-glass`. Animate opacity and transform only, never blur or layout. Data rows do not animate after they load. All motion is 0ms under reduced motion (handled in `tokens.css`).

## 8. Iconography (lucide-react only)
Sizes: 16px inline (`size-4`), 20px in controls (`size-5`), 24px in headers (`size-6`). Stroke width 1.75 everywhere (`strokeWidth={1.75}`). Icons sit next to labels and do not replace them. Icon-only buttons (close, theme toggle) get an `aria-label`, and decorative icons get `aria-hidden="true"`. Do not mix in other icon sets, and do not use SF Symbols.

| Meaning | Lucide icon | Meaning | Lucide icon |
|---|---|---|---|
| App mark | `Radar` | Added | `Plus` |
| Search | `Search` | Removed | `Minus` |
| Date / version | `Calendar` | Proposed rule | `MessageSquare` |
| Agency | `Landmark` | Deadline | `Clock` |
| External link (eCFR, comment) | `ExternalLink` | Urgent deadline | `AlarmClock` |
| AI summary (only when on) | `Sparkles` | Disclaimer / info | `Info` |
| Error | `TriangleAlert` | Retry | `RotateCw` |
| Back (phone sheet) | `ChevronLeft` | Close | `X` |
| Selected chip | `Check` | Theme | `Sun` / `Moon` / `Monitor` |
| Compare dates | `ArrowRight` (between From and To) | Empty state | `SearchX` |

Icon names were checked from memory against Lucide's set, not against the live site. Remy's TypeScript build will flag any renamed icon (for example, older versions call `TriangleAlert` `AlertTriangle`).

## 9. Layout by breakpoint
Content is capped at `max-w-content` (1400px) and centered, with page padding `px-4` / `md:px-6` / `xl:px-8`. Touch targets are at least 44px below md (`h-11`) and 40px at md and up (`md:h-10`).

| Breakpoint | Layout |
|---|---|
| < md (phones) | Single column. The header is not sticky. The controls panel has horizontally scrolling chips (`overflow-x-auto`, snap, edge fade). Below it are the feed panel, the Coming soon panel, and the footer. Tapping a card opens the redline in a full-screen `Sheet` (`side="bottom"`, `h-dvh`, `rounded-t-3xl`) with a "Back to changes" control. |
| md | Same order, with chips wrapping. The redline opens in a right-side `Sheet` with width `min(760px, 92vw)`. Coming soon cards use 2 columns. |
| ≥ lg | Sticky glass header (`.glass-subtle`, 64px). Controls panel at full width. Then a grid `grid-cols-[380px_1fr] gap-6`: the feed on the left, and the redline panel on the right, sticky at `top-[calc(var(--rr-header-height)+24px)]` with `max-h` equal to the viewport minus the header, and the reading surface scrolls inside it. Coming soon at full width below, 3 columns at xl. |

## 10. Screen recipes (annotated)
```
[App shell]
  <html class="(dark)">  body: bg-background text-foreground font-sans
  <div class="app-backdrop" aria-hidden="true">   (first child of body)
  header: ≥lg sticky top-0 z-[20] glass-subtle border-x-0 border-t-0; <lg plain, no surface
    Radar icon 24 + "Rule Radar" text-h3 600 · right: theme toggle (ghost icon button)
  footer: glass-subtle rounded-2xl p-4 text-small text-muted-foreground; disclaimers.footer (exact text)

[Controls panel]
  surface: glass · rounded-2xl · p-4 md:p-6
  label "Pick a topic" text-small 500 muted
  chips: ToggleGroup type="single", one chip per preset
    default: rounded-full h-11 md:h-10 px-4 surface-card text-body 500
    hover: bg-accent · duration-fast
    selected (data-state=on): bg-primary text-primary-foreground border-primary + Check icon 16
    focus: global 2px ring outline, offset 2
  optional search Input (if Maya keeps it): Search icon inside, h-11 md:h-10, bg-solid/80, border-input

[Feed panel "What changed"]
  surface: glass · rounded-2xl · p-4 md:p-6
  header: H2 + result count (text-small muted tabular) + sort/limit Select if specified
  list: <ul> gap-3, NOT blurred
  [Feed card]  <li><button> full-width text-left
    surface: surface-card · rounded-lg · p-4 · no shadow
    order: citation (text-small 600 tabular, "26 CFR § 1.224-1")
           → heading (text-body 500, line-clamp-2)
           → agency (Landmark 16 + text-small muted)
           → date (Calendar 16 + <time> text-small muted)
           → badges row (e.g. "2 versions", secondary)
    hover: bg-solid/90 + shadow-glass at 50% · duration-fast
    selected (aria-current="true"): bg-selected + border-l-[3px] border-l-primary (pad-left -2px to avoid shift)
    focus: global ring

[Redline panel]
  frame: glass · rounded-2xl · overflow-hidden · flex column
  header (p-4 md:p-6, on the glass):
    citation H2 600 · section title text-body 500 · agency text-small muted
    version row: Select "From" (Calendar) → ArrowRight → Select "To"; Switch "Show only changes"
  stats bar (sticky top-0 inside the scroll area, glass-strong, px-4 py-2, text-small 500 tabular):
    [+ Plus] "N words added" text-added · [− Minus] "N words removed" text-removed · dates
    numbers may use React Bits CountUp once on load (see components.md)
  legend: two inline samples <ins>added</ins> <del>removed</del>, text-caption
  optional AI summary (only if SUMMARIES_ENABLED): bg-selected rounded-lg p-4, Sparkles 16 label "Plain-English summary",
    text-body, then disclaimers.aiSummary text-small muted
  body: reading-surface redline · mx-4 md:mx-6 mb-4 · p-4 md:p-8 · overflow-y-auto
    paragraphs space-y-4; change-marker in a 24px left gutter (absolutely positioned at -28px from md up; inline on phones)
    "Show only changes": unchanged paragraphs collapse to a muted "… N unchanged paragraphs" row (ghost button to expand)
  footer (text-small muted, p-4 md:p-6): disclaimers.redline + link "26 CFR § 1.224-1" with ExternalLink 16 → ecfr.gov
  empty (no card selected, ≥lg): centered in the frame, text-body muted "Pick a change to see the exact wording" (copy: Maya), no illustration

[Coming soon panel]
  surface: glass · rounded-2xl · p-4 md:p-6
  header: H2 "Coming soon" + disclaimers.proposedRule (Info 16, text-small muted) directly under it
  grid: 1 col · md:2 · xl:3, gap-4
  [Proposed card] surface-card rounded-lg p-4 flex column gap-2
    deadline badge FIRST and strongest:
      > 7 days: secondary badge, Clock 16, "N days left" (tabular)
      ≤ 7 days: warning badge (bg-warning-bg text-warning border-warning-border), AlarmClock 16, "N days left"
      0 days: warning badge "Closes today"
    title text-body 500 line-clamp-2 · agency text-small muted
    abstract text-small muted line-clamp-3
    "Comments close on <date>" text-small (exact label from disclaimers.md)
    disclaimers.proposedRule text-caption muted
    links: "Read and comment" (ExternalLink) as outline Button size sm
    Never use the words "new law" or "changed" on these cards.

[Loading]  Skeletons with the exact card height (feed card 112px, proposed card 184px, redline 12 lines) so nothing shifts.
           Skeleton fill: bg-foreground/10 rounded-lg; pulse stops under reduced motion.
[Empty]    surface-card rounded-lg p-6 text-center: SearchX 24 muted + text-body + muted hint.
[Error]    surface-card rounded-lg p-6, border-destructive/40: TriangleAlert 20 text-destructive + message + outline Button "Try again" (RotateCw).
           Transient errors (for example, a failed refresh while data is still shown) → Sonner toast.
```

## 11. Setup notes for Remy
1. Copy `tokens.css` and `tailwind-theme.css` into `rule-radar/web/src/styles/`. Import them after `@import "tailwindcss";` in that order. Remove the `:root`/`.dark`/`@theme inline` blocks that `shadcn init` generates (ours replace them). Keep shadcn's `@layer base { * { border-color: var(--border) } }` line if it adds one, but **delete any `outline-ring/50`**.
2. Focus: in `components/ui/*`, replace `focus-visible:ring-ring/50` with `focus-visible:ring-ring` (a 50% ring can fall below 3:1 on glass), or remove the ring utilities and rely on the global `:focus-visible` outline. Keep `outline-none` off our controls.
3. Never use raw hex or px colors in components. If a token is missing, ask Lumen instead of hard-coding it.
4. `tailwind-theme.css` follows the shadcn Tailwind v4 format from memory (the live docs were unreachable). If `shadcn init` generates different radius math, keep our `--radius: 0.75rem` and our radius aliases.
