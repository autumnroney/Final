---
name: tailwind-and-design-tokens
description: "Wires Rule Radar's design tokens into Tailwind CSS and CSS variables (light/dark), and creates the glass utility classes the components use. Use when setting up styling or when tokens change."
---

# Tailwind and design tokens

## Steps
1. Install Tailwind for Vite (current docs: https://tailwindcss.com/docs/installation; Tailwind v4 uses the `@tailwindcss/vite` plugin and `@import "tailwindcss";`).
2. Generate CSS variables from `team/workspace/04-ui/tokens.json` into `src/styles/globals.css` (`:root` and `.dark`).
3. Expose them to Tailwind (v4: `@theme { --color-accent: var(--accent); ... }`; v3: `theme.extend` in config).
4. Add glass utilities:
```css
@utility glass {
  background: var(--surface-glass);
  -webkit-backdrop-filter: blur(var(--blur-md)) saturate(160%);
  backdrop-filter: blur(var(--blur-md)) saturate(160%);
  border: 1px solid var(--border-glass);
  box-shadow: var(--shadow-glass);
}
@media (prefers-reduced-transparency: reduce) { .glass { background: var(--surface-solid); backdrop-filter: none; } }
@media (prefers-contrast: more) { .glass { background: var(--surface-solid); } }
```
(`@utility` is Tailwind v4 syntax; in v3 use `@layer components`.)

## Rules
No raw colors or sizes in components; only token-backed classes.
