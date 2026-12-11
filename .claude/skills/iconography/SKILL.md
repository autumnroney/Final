---
name: iconography
description: "Chooses and governs Rule Radar's icon set (one open-source library, e.g. Lucide as used by shadcn/ui), sizes, stroke and usage rules. Use when an icon is needed anywhere in the UI."
---

# Iconography

## Choice
Use **Lucide** (open-source, the default for shadcn/ui) for everything. Don't mix sets. No Apple SF Symbols (licensed for Apple platforms only).

## Rules
- Sizes: 16px inline, 20px controls, 24px headers. Stroke width consistent (1.5–2).
- Icons support labels; they don't replace them, except universally clear ones (close, search) which still get `aria-label`.
- Decorative icons get `aria-hidden="true"`.
- Suggested mapping: search → Search, date → Calendar, agency → Landmark, added → Plus, removed → Minus, proposed → MessageSquare, deadline → Clock, external link → ExternalLink, summary → Sparkles (only for AI).

## Output
Icon table in `team/workspace/04-ui/component-inventory.md`.
