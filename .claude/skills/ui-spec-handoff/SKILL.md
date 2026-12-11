---
name: ui-spec-handoff
description: "Produces the UI handoff Remy builds from: annotated screen specs per breakpoint, component inventory with sources and states, tokens, and motion references. Use when the visual design for a screen or feature is ready to build."
---

# UI spec handoff

## Deliverables
1. `team/workspace/04-ui/screens.md`: per screen and breakpoint: regions, components (by inventory name), tokens used, spacing, states, and links to Maya's micro-interaction specs.
2. `team/workspace/04-ui/component-inventory.md`: component · source (shadcn/21st.dev/React Bits/custom) · install command · variants · states (default, hover, focus, active, disabled, loading, error) · a11y notes · license.
3. `team/workspace/04-ui/tokens.json`: final tokens.
4. `team/workspace/04-ui/design-system.md`: principles and rules.

## Annotation style
```
[Feed card / selected]
  surface: surface.glass-strong · radius.md · shadow.glass
  border-left: 3px accent
  text: citation font.ui 600 · heading body · agency caption muted
  motion: "Card selected" (03-ux/micro-interactions.md#card-selected)
```

## Done when
Remy can build each screen without asking a visual question.
