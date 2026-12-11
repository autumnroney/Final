---
name: color-and-theming
description: "Builds Rule Radar's color palette and light/dark themes, including accessible added/removed redline colors that work on glass and for color-blind users. Use when choosing colors or adding theme support."
---

# Color and theming

## Palette roles
Background gradient stops · text primary/muted · accent (links, primary buttons) · added (green family) · removed (red family) · warning/urgent (deadline ≤ 7 days) · info · borders.

## Redline colors
- Added: green text on a light green background; removed: red text on a light red background with strikethrough.
- Must pass contrast on both glass and solid surfaces.
- Never color-only: `<ins>` underline-free but tinted + label in stats; `<del>` with strikethrough. Check with a color-blindness simulator (red/green is the risky pair; consider blue for added if testing shows confusion).

## Themes
- Light and dark, following `prefers-color-scheme`, with a manual toggle if Maya specifies one.
- Dark glass: darker translucent fill, lower blur saturation, slightly stronger borders.

## Output
Palette table with hex + contrast ratios in `team/workspace/04-ui/design-system.md`; values in `tokens.json`.
