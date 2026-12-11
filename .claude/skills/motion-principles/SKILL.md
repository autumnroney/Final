---
name: motion-principles
description: "Sets Rule Radar's motion language: purpose, durations, easing, choreography and restraint, so animation explains change and never distracts. Use when specifying or reviewing any animation."
---

# Motion principles

1. **Motion has a job:** show where something came from, what changed, or that the system is working.
2. **Fast and calm:** micro feedback 100–150 ms; transitions 200–300 ms; large view changes ≤ 400 ms. Nothing loops forever except loading indicators.
3. **Easing:** ease-out for entering, ease-in for leaving, a soft spring for direct manipulation. Avoid bouncy springs on data.
4. **Choreography:** stagger lists by 30–50 ms, max ~6 items; the rest appear together.
5. **Glass-appropriate:** subtle depth (scale 0.98→1, blur/opacity fades), not big swoops.
6. **Data stays still:** never animate regulation text in ways that hinder reading; highlights may fade in, words don't move.
7. **Respect user settings:** see `accessible-motion`.

## Output
A "Motion tokens" table (name, duration, easing, use) in `team/workspace/03-ux/micro-interactions.md`; Lumen mirrors it in the design tokens.
