---
name: micro-interaction-design
description: "Designs each Rule Radar micro-interaction as trigger, rules, feedback, and loops/modes (Dan Saffer's model), with timing, states and accessibility notes. Use for any interactive moment: selecting topics, loading, revealing redline changes, countdowns, copying links."
---

# Micro-interaction design

## Spec template (one per interaction), in `team/workspace/03-ux/micro-interactions.md`
```
### <name>, e.g. "Topic chip select"
Purpose:      why it exists (what it communicates)
Trigger:      user (tap/click/keyboard) or system (data arrived)
Rules:        what happens, in order
Feedback:     visual / motion / text / haptic (on supported devices); duration and easing
Loops/modes:  repeats, changes over time, first-time vs later
States:       idle · hover · focus · pressed · loading · success · error · disabled
Reduced motion: what replaces the motion
Source idea:  React Bits / 21st.dev component, or custom
```

## Rule Radar's key micro-interactions
1. Topic chip select (pressed state, feed transition).
2. Feed loading → results (skeletons → staggered card entrance).
3. Card selected → redline opens (shared-element or slide/sheet on phones).
4. Redline reveal (changes highlight in sequence; "+20 / −4 words" counts up).
5. "Show only changes" toggle (unchanged text collapses smoothly).
6. Date compare change (diff updates without jarring reflow).
7. Summary loading ("Asking Claude…" with a calm shimmer) → summary appears.
8. Comment countdown (days-left badge; urgent color at ≤7 days).
9. Copy share link (button → "Copied" confirmation).

## Rules
- Every micro-interaction communicates something; no decoration-only motion.
- Feedback within 100 ms of input; most transitions 150–300 ms.
- Pair with `motion-principles` and `accessible-motion`.
