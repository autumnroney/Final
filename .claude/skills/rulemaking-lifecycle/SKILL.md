---
name: rulemaking-lifecycle
description: "Explains the federal rulemaking process (advance notice, proposed rule, comment period, final rule, effective date, corrections) and maps each stage to Rule Radar's features. Use when designing the 'Coming soon' panel, labeling document types, or explaining dates to users."
---

# Rulemaking lifecycle

## Stages
1. **Advance notice of proposed rulemaking (ANPRM)**, optional: agency asks for early input.
2. **Proposed rule (NPRM)**, Federal Register type `PRORULE`: proposed text plus a **comment period** (`comments_close_on`). The public can comment, usually through Regulations.gov.
3. **Final rule**, type `RULE`: published in the Federal Register with an **effective date**; the CFR text changes on that date. Variants: interim final rules, direct final rules.
4. **Codification**: the eCFR shows the new text from the effective date (versions have `date` / `starts_on`).
5. **Corrections**: fixes to errors, also published; the eCFR has a corrections endpoint.

Other Federal Register types: `NOTICE` (not rules), `PRESDOCU` (presidential documents such as executive orders).

## Mapping to Rule Radar
| Stage | Where it appears |
|---|---|
| Proposed rule open for comment | "Coming soon" panel, sorted by `comments_close_on` |
| Final rule published, not yet effective | Optional "Taking effect soon" (Federal Register `effective_on` in the future) |
| Text changed | "What changed" feed + redline (eCFR versions) |

## Wording rules
- "Proposed" rules are not law; say "proposed" every time.
- "Effective" is when text changes in the CFR; "published" is when it appeared in the Federal Register. Never mix them up.
- Show dates as the documents give them; don't compute legal deadlines beyond "comments close on <date>".
