---
name: component-licensing-check
description: "Checks the license and price of every third-party component, font, icon and asset in Rule Radar (21st.dev, React Bits, shadcn/ui, fonts) and flags paid or restricted items for approval. Use before adding any external component or asset."
---

# Component licensing check

## For each item, record
Name · source URL · license (MIT, Apache-2.0, OFL, custom…) · free or paid tier · attribution required? · date checked.

## Rules
- Free + permissive (MIT/Apache/OFL): OK; note attribution if required.
- Paid / Pro tier, or "free for personal use only": stop; send to Atlas for the user's approval with the free alternative.
- No Apple fonts, icons (SF Symbols) or imagery.
- Check the actual page or repository license; don't assume from the site's general description.

## Output
"Licenses" table in `team/workspace/04-ui/component-inventory.md`; Archer mirrors costs in `budgets.md`.
