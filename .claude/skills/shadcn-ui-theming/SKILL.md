---
name: shadcn-ui-theming
description: "Adapts shadcn/ui components to Rule Radar's glass design tokens by mapping tokens onto shadcn's CSS variables and adding glass variants. Use when setting up the component theme or adding a shadcn component."
---

# shadcn/ui theming

shadcn/ui components are copied into the project (not a dependency) and styled with Tailwind + CSS variables, so they can be themed fully.

## Steps
1. Map tokens to shadcn variables in the global CSS: `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--primary`, `--primary-foreground`, `--secondary`, `--muted`, `--muted-foreground`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius` (light and `.dark`).
2. Add glass variants (e.g. `Card variant="glass"`, `Sheet` with glass overlay) using `backdrop-blur` + translucent backgrounds from tokens.
3. Keep focus rings strong and visible over glass (`--ring` with offset).
4. Document each customized component in `component-inventory.md` with its states.

## Rule
Theme through variables and variants; don't fork component logic.
