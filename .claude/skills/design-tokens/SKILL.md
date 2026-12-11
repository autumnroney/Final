---
name: design-tokens
description: "Defines Rule Radar's design tokens (color, surfaces, blur, opacity, radius, spacing, shadow, typography, motion) as one JSON source mapped to CSS variables and the Tailwind theme. Use when creating the design system, or whenever code needs a style value."
---

# Design tokens

## Source of truth: `team/workspace/04-ui/tokens.json`
```json
{
  "color": { "bg": {...}, "text": {"primary": "...", "muted": "..."}, "accent": "...", "added": "...", "added-bg": "...", "removed": "...", "removed-bg": "...", "warning": "..." },
  "surface": { "glass": "rgb(255 255 255 / 0.62)", "glass-strong": "...", "solid": "..." },
  "blur": { "sm": "8px", "md": "16px", "lg": "24px" },
  "radius": { "sm": "8px", "md": "12px", "lg": "20px", "pill": "999px" },
  "space": { "1": "4px", "2": "8px", "3": "12px", "4": "16px", "6": "24px", "8": "32px" },
  "shadow": { "glass": "0 8px 32px rgb(0 0 0 / 0.12)" },
  "font": { "ui": "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", "reading": "..." },
  "motion": { "fast": "120ms", "base": "220ms", "slow": "360ms", "ease-out": "cubic-bezier(0.2, 0, 0, 1)" }
}
```
Light and dark values for every color and surface.

## Mapping
- Expose as CSS variables (`--color-text-primary`, `--surface-glass`, `--blur-md`…).
- Map into Tailwind's theme (Tailwind v4: `@theme` in CSS; v3: `tailwind.config`) and shadcn/ui's variables (`--background`, `--foreground`, `--primary`, `--radius`…), see `shadcn-ui-theming`.

## Rules
Components never use raw hex or pixel values; only tokens. Change a token, not a component.
