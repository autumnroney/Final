# Rule Radar component inventory (first draft)

Owner: Lumen · 2026-12-11 · Styling rules: `design-system.md` · Tokens: `tokens.css`
Rule: theme shadcn through variables and variants; don't fork component logic. No paid components.

## 1. shadcn/ui (copied into `src/components/ui/`, MIT)
Install everything at once:
```
npx shadcn@latest add button badge card input sheet switch skeleton tooltip select sonner toggle-group
```
(Standard shadcn CLI usage. The live docs were unreachable on 2026-12-11, so the command is **not verified** live today.) Rule Radar does not need `dialog`; `sheet` covers the phone and tablet redline.

| Component | Where | Variants to add (via cva, no logic changes) | States | A11y notes |
|---|---|---|---|---|
| **Button** | retry, links-as-buttons, theme toggle, "show N unchanged" | keep `default` (primary), `outline`, `ghost`, `link`; add `glass` = `glass-subtle text-foreground hover:bg-accent` | default · hover (`duration-fast`) · focus (2px ring) · active (`scale-[0.98]`) · disabled (`opacity-50`, `cursor-not-allowed`) · loading (Loader2 spin icon + `aria-busy`) | Sizes: `h-11 md:h-10` default, `size-11 md:size-10` for icon. Icon-only needs `aria-label`. |
| **Badge** | card meta, deadlines, stats | add `added` (bg-added-bg text-added border-added-border + Plus), `removed` (bg-removed-bg text-removed border-removed-border + Minus), `warning` (bg-warning-bg text-warning border-warning-border + AlarmClock), `proposed` (outline + MessageSquare); keep `secondary`, `outline` | static | Text 12px/500 `rounded-sm`. Icon plus text; never a colored dot alone. |
| **Card** | panels, feed card, proposed card | add `variant`: `glass` (`.glass rounded-2xl`), `item` (`.surface-card rounded-lg`), `reading` (`.reading-surface`) | item: default · hover · selected (`bg-selected border-l-[3px] border-l-primary`) · focus | A clickable card is a `<button>` or `<a>` inside the card, not a div with onClick. |
| **Input** | optional topic search | none; set `bg-solid/80 border-input h-11 md:h-10` | default · hover · focus · disabled · invalid (`aria-invalid` → `border-destructive`) | Visible label or `aria-label`; Search icon `aria-hidden`. |
| **Sheet** | redline on < lg | `side="bottom"` full-height on phones (`h-dvh rounded-t-3xl`), `side="right"` on md (`w-[min(760px,92vw)]`); content `glass-strong`, overlay `bg-scrim` | closed · opening (`duration-slow ease-glass`) · open · closing (`ease-in`) | Focus moves to the sheet title; Esc and the Back button close it; focus returns to the card. |
| **Switch** | "Show only changes" | none | off · on · focus · disabled | Has a visible `<Label>`; off-state border uses `--input` (≥ 3:1). |
| **Skeleton** | feed, proposed, redline loading | override fill to `bg-foreground/10` | pulse (stops under reduced motion) | Wrap the region in `aria-busy="true"` + a visually hidden "Loading…" |
| **Tooltip** | icon buttons, truncated citations | keep shadcn's inverted style (`bg-foreground text-background`) | hidden · shown (`duration-fast`) | Supplement only; never the only place important info lives. |
| **Select** | From / To version dates | content gets `glass-strong rounded-lg`; trigger `h-11 md:h-10 bg-solid/80 border-input`; items `tabular` | closed · open · item highlighted (`bg-accent`) · disabled · focus | Visible labels "From" and "To". |
| **Sonner (toast)** | transient errors, "Copied link" | `toastOptions.classNames.toast = "glass-strong rounded-lg text-foreground"` | enter (`duration-base`) · exit | The shadcn wrapper imports `next-themes`. In Vite, swap in our own theme hook (not verified against the current wrapper source). |
| **ToggleGroup** | topic chips (single select) | item: `rounded-full surface-card h-11 md:h-10 px-4`; `data-[state=on]:bg-primary data-[state=on]:text-primary-foreground` + Check icon | default · hover · on · focus · disabled | Radix gives roving focus with arrow keys; `aria-label="Topics"` on the group. |

Not a shadcn component, but needed: **redline text** is plain `<p>` with `<ins>`/`<del>` inside `.reading-surface.redline`, styled entirely by `tokens.css`.

## 2. Effects: React Bits (max 2, both free; 21st.dev not used)
Both are optional polish. The app must look finished without them. **Build order: ship without them, then add CountUp, then Aurora last if time allows.**

| # | Component | Source / variant | Install (pattern from the React Bits README; exact names **not verified**) | Use | Performance and a11y |
|---|---|---|---|---|---|
| 1 | **CountUp** | https://github.com/DavidHDev/react-bits/tree/main/src/ts-tailwind/TextAnimations/CountUp · TS + Tailwind | `npx shadcn@latest add @react-bits/CountUp-TS-TW` or `npx jsrepo@latest add https://reactbits.dev/r/CountUp-TS-TW` | "+N / −N words" in the redline stats bar, once per redline load | Needs the `motion` package. Props: `duration={0.6} trigger="load" easing="easeOut"`. Built-in reduced motion jumps to the final value (verified in source). Set `aria-hidden` on the animated span and put the final number in a visually hidden span so screen readers don't hear counting. Don't re-animate on the "show only changes" toggle. |
| 2 | **Aurora** | https://github.com/DavidHDev/react-bits/tree/main/src/ts-tailwind/Backgrounds/Aurora · TS + Tailwind | `npx shadcn@latest add @react-bits/Aurora-TS-TW` or `npx jsrepo@latest add https://reactbits.dev/r/Aurora-TS-TW` | Optional moving layer **on top of** `.app-backdrop` (static gradient stays as base and fallback) | WebGL2, no npm dependencies (verified in source). It pauses off-screen and when the tab is hidden, and freezes under reduced motion (verified). It renders nothing without WebGL2, so the static gradient shows. Settings: `colorStops` = the three `--rr-bg-stop-*` hexes for the current theme, `lightMode` in light, `speed={0.3} amplitude={0.6} opacity={0.5} mouseInteraction={false} intro={false} dpr={1}`. Lazy-load with `React.lazy` after first paint; render only at ≥ lg. Also skip it under `prefers-reduced-transparency`/`prefers-contrast: more`. **Vera must re-check contrast with it on**, because brighter colors behind glass invalidate the contrast table. |

If `reactbits.dev` or the shadcn registry can't be reached from the build machine, copy the `.tsx` source from the GitHub paths above (the license allows use in our app).

**21st.dev:** not used. The site was unreachable from this session (DNS blocked), so no component, license or price could be verified. The shadcn primitives above cover every need.

## 3. Licenses (checked 2026-12-11)
| Item | Source | License | Free / paid | Attribution | Verified how |
|---|---|---|---|---|---|
| shadcn/ui | github.com/shadcn-ui/ui | MIT | free | keep notice in source | LICENSE.md on GitHub |
| Radix primitives (under shadcn) | github.com/radix-ui/primitives | MIT | free | none in UI | **not verified** today (well known) |
| Sonner | github.com/emilkowalski/sonner | MIT | free | none in UI | LICENSE.md on GitHub |
| lucide-react | github.com/lucide-icons/lucide | ISC (Feather-derived icons MIT) | free | none in UI | LICENSE on GitHub |
| React Bits (CountUp, Aurora) | github.com/DavidHDev/react-bits | **MIT + Commons Clause v1.0** | free tier; a paid **Pro** tier exists (not used) | none required in UI | LICENSE.md and README on GitHub |
| motion (CountUp dependency) | github.com/motiondivision/motion | MIT | free | none | **not verified** today |
| System fonts (Charter, Georgia, Segoe UI, Roboto, system-ui) | installed on device | n/a, nothing shipped | free | none | n/a |
| 21st.dev | 21st.dev | n/a | n/a | n/a | **not verified**: unreachable |

**React Bits license note for Atlas and the user:** Commons Clause is not a standard open-source license. It allows use inside apps, including commercial ones. It forbids selling, sublicensing or redistributing the components themselves, or selling their exports on their own. A free Rule Radar PoC that uses two components in-app fits these terms. But it is not plain MIT, so the user should know before Remy installs them. If the user wants only standard open-source licenses, drop both pieces: CountUp becomes a plain number, and Aurora becomes the static gradient that is already in place.
