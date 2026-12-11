---
name: typography-system
description: "Sets Rule Radar's typography: system UI font stack (Apple's system font on Apple devices), a high-legibility reading face for regulation text, type scale, weights and line lengths. Use when defining or applying text styles."
---

# Typography system

## Fonts
- **UI:** `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. Shows Apple's system font on Apple devices without shipping any Apple font files (SF Pro isn't licensed for web embedding).
- **Reading (regulation text):** an open-license serif with good legibility (e.g. Source Serif 4 or Literata from Google Fonts), or Georgia as the no-download option. Confirm the license.
- **Numbers / citations:** tabular figures (`font-variant-numeric: tabular-nums`) for counts and dates.

## Scale (rem)
Display 2.0 · H1 1.5 · H2 1.25 · H3 1.125 · Body 1.0 · Small 0.875 · Caption 0.75. Line height 1.5 UI, 1.65 reading.

## Rules
- Reading column 60–75 characters wide.
- Minimum 16px body on phones; no weights below 400 on glass (prefer 450–500).
- Citations bold; headings sentence case.

## Output
"Typography" section of `team/workspace/04-ui/design-system.md` + font tokens.
