---
name: 21st-dev-component-sourcing
description: "Finds, evaluates and selects components, templates and shadcn themes from 21st.dev for Rule Radar, checking fit with the glass design, accessibility, weight and free vs paid status. Use when choosing UI components."
---

# 21st.dev component sourcing

21st.dev (https://21st.dev) hosts thousands of React + Tailwind components, templates and shadcn themes by design engineers, installable with one command. Some content and features are paid.

## Steps
1. Start from the component inventory needs (chips, search input, select, cards, sheet, toast, badge, toggle, hero/background).
2. Search 21st.dev; shortlist 2–3 per need.
3. Evaluate each: matches glass tokens (or easy to theme)? Keyboard and screen-reader support (built on Radix/shadcn primitives is a plus)? Dependencies and bundle weight? Reduced-motion handling? License and free vs paid?
4. Record the pick in `team/workspace/04-ui/component-inventory.md`: need · component name · URL · install command shown on the page · license/price · notes on required theming.
5. Paid items go through `component-licensing-check` and Atlas's approval gate.

## Rule
Prefer plain shadcn/ui primitives for core controls; use 21st.dev for distinctive pieces (glass cards, hero, animated badges).
