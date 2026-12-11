---
name: fixture-recording
description: "Records real eCFR and Federal Register responses as test fixtures for Rule Radar, labels them with source and date, and keeps synthetic test data clearly marked. Use when adding tests, when APIs change, or when building offline demos."
---

# Fixture recording

## Steps
1. Call the real endpoint (through the app's functions or directly) for a known case (e.g. 26 CFR § 1.224-1 versions; IRS proposed rules).
2. Save the exact response to `tests/fixtures/<source>-<what>.json|xml`.
3. Add a sidecar note or a `fixtures/README.md` row: source URL, date recorded, what it covers.
4. If you must invent data (e.g. text for a version you can't fetch), name it `synthetic-*` and say so in the README.
5. Re-record when `live-api-contract-checks` detects a change.

## Starting set
Existing fixtures in `rule-radar/app/tests/fixtures/` (versions.json and fr.json shapes are real; old.xml/new.xml text is synthetic). Replace the synthetic text with real recordings once the network allows.

## Rules
Keep fixtures small (trim lists to a few items). No personal data.
