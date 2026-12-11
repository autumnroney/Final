---
name: 21st-dev-and-react-bits-integration
description: "Installs the 21st.dev and React Bits components Lumen selected into Rule Radar, adapts them to design tokens, adds reduced-motion handling, and reviews the copied code. Use when a spec references a 21st.dev or React Bits component."
---

# 21st.dev and React Bits integration

## Steps
1. Read the entry in `team/workspace/04-ui/component-inventory.md` (URL, variant, license). Paid/Pro items need Atlas's approval first.
2. Install with the command shown on the component's page (21st.dev components typically install through the shadcn CLI with a registry URL; React Bits offers a CLI per component, choose the **TS + Tailwind** variant). Or copy the source if the page offers it.
3. Review the copied code: no tracking, no remote scripts, no `dangerouslySetInnerHTML`, reasonable dependencies.
4. Replace hard-coded colors, radii and durations with tokens.
5. Add reduced-motion handling (static fallback) and pause-when-hidden for ambient effects.
6. Check keyboard and screen reader behavior; fix or wrap as needed.
7. Note the source URL and license in a comment at the top of the file and in build notes.
