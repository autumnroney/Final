---
name: shadcn-ui-components
description: "Installs and composes shadcn/ui components in Rule Radar (button, input, select, card, badge, sheet, toggle, toast, skeleton, tooltip) and applies glass variants from the theme. Use when adding standard UI controls."
---

# shadcn/ui components

## Setup
```bash
npx shadcn@latest init
npx shadcn@latest add button input select card badge sheet switch sonner skeleton tooltip
```
(Component names and CLI options change; check https://ui.shadcn.com/docs before running.)

## Usage rules
- Components land in `src/components/ui/`; they're our code: theme them via CSS variables (`shadcn-ui-theming`), add variants with `cva` (e.g. `variant: "glass"`).
- Keep Radix accessibility behavior intact (focus management, ARIA).
- Map to the inventory: chips → toggle-group or button variants; feed cards → card; mobile redline → sheet; "copied" → toast; loading → skeleton.
