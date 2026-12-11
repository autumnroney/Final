---
name: topic-to-agency-mapping
description: "Builds and checks Rule Radar's topic presets: for each everyday topic, the search phrase, eCFR agency slugs, Federal Register agency slugs, and relevant CFR titles/parts. Use when adding, changing or verifying a preset."
---

# Topic to agency mapping

## Output format: `team/workspace/02-regulations/topic-presets.json`
```json
[{
  "id": "tips",
  "label": "Restaurants & tipped workers",
  "query": "tips",
  "ecfrAgencies": ["internal-revenue-service", "wage-and-hour-division"],
  "frAgencies": ["internal-revenue-service", "wage-and-hour-division"],
  "cfrRefs": ["26 CFR part 1", "29 CFR part 531"],
  "why": "Tip income tax rules (IRS) and tip credit / tipped wage rules (DOL)."
}]
```

## Known-good eCFR slugs (verified 2026-12-11)
internal-revenue-service (26 CFR ch. I) · wage-and-hour-division (29 CFR ch. V) · food-and-drug-administration (21 CFR ch. I) · federal-aviation-administration (14 CFR ch. I) · national-credit-union-administration (12 CFR ch. VII) · securities-and-exchange-commission (17 CFR ch. II) · consumer-financial-protection-bureau (12 CFR ch. X).

## Steps
1. Start from the prototype's six presets (`rule-radar/app/static/app.js`).
2. For each topic, confirm the agencies and their CFR chapters via the eCFR agencies endpoint (`/api/admin/v1/agencies.json`), see the `ecfr-api` skill.
3. Federal Register slugs are usually the same words but come from a different list; confirm each via the Federal Register agencies endpoint.
4. Test each preset's query: it should return relevant results without dozens of unrelated hits. Narrow the phrase if not.
5. Write a one-line "why" a non-expert understands.
