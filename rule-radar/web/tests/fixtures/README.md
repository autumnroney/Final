# Test fixtures

Recorded or synthetic upstream responses used by `tests/unit` and `tests/functions`.
The build machine cannot reach ecfr.gov or federalregister.gov, so nothing here was re-recorded for
`rule-radar/web/`. Replace synthetic items with live recordings when a networked session is available
(see `team/workspace/07-data/notes.md`).

| File | Source | Real or synthetic | Covers |
|---|---|---|---|
| `search.json` | copied from `rule-radar/app/tests/fixtures/` (eCFR `GET /api/search/v1/results`) | Shape from a real response (trimmed to 3 rows, date unknown, recorded by the prototype author). Uses `headings`, not `hierarchy_headings`. | Version grouping (two rows for § 1.224-1), appendix with `section: null` |
| `versions.json` | copied (eCFR `GET /api/versioner/v1/versions/title-26.json?section=1.224-1`) | Real shape. Includes the placeholder name `§ 1.224-1   xxx` | Versions mapping, ascending sort |
| `fr.json` | copied (Federal Register `GET /api/v1/documents.json`) | Row 1 real shape; row 2 ("Old closed rule", `example.invalid` URL) is **synthetic** | Open-for-comment filter, agency name, URL check |
| `old.xml` | copied (eCFR `GET /api/versioner/v1/full/2026-04-13/title-26.xml?part=1&section=1.224-1`) | **Synthetic text** in the real XML structure | Paragraph extraction, redline |
| `new.xml` | copied (same, date 2026-06-12) | **Synthetic text** in the real XML structure | Paragraph extraction, redline ($20,000 → $25,000) |
| `synthetic-section-table.xml` | written by Quinn, 2026-12-11 | **Synthetic** | Entities, whitespace, `GPOTABLE`/`ROW` cells, no descent into `NOTE`, `FP` inside a non-kept wrapper, empty `P` skipped |
| `synthetic-search-headings-variants.json` | written by Quinn, 2026-12-11 | **Synthetic** | `hierarchy_headings` only, mixed `headings` + `hierarchy_headings`, HTML in headings, unsafe `url`, `starts_on: null`, removed section, row without title (dropped), `total_count > 100` |
| `synthetic-fr-mixed.json` | written by Quinn, 2026-12-11 | **Synthetic** | Sort by close date then newest publication, closes-today kept, missing close date dropped, non-FR URL → `null`, blank abstract → `null`, empty agency names dropped |

Rules: keep files small, no personal data, name invented data `synthetic-*`.
