---
name: ecfr-api
description: "Reference for the eCFR API (search, versioner and admin services): endpoints, parameters, response fields, point-in-time behavior and gotchas, verified with live calls. Use whenever reading CFR data, building presets, writing data code, or testing against eCFR."
---

# eCFR API

Base URL `https://www.ecfr.gov` · Docs https://www.ecfr.gov/developers/documentation/api/v1 · Free, no key. Cache responses (data updates about daily). Full notes: `rule-radar/api-research.md`.

## Search: `GET /api/search/v1/results`
Params: `query` (required), `agency_slugs[]` (repeat), `date` (as of YYYY-MM-DD), `last_modified_after|before|on_or_after|on_or_before`, `order` (`relevance`, `newest_first`, `oldest_first`, `hierarchy`, `citations`), `per_page` (≤100), `page`.
Result fields: `label` ("§ 1.224-1"), `heading`, `excerpt`, `type` ("Section"/"Appendix"), `hierarchy` {title, chapter, part, section, appendix…}, `headings`, `hierarchy_headings`, `starts_on`, `ends_on` (null = current), `change_types` (e.g. `effective`, `cross_reference`, `effective_cross_reference`, `initial`), `removed`, `reserved`, `url`. Top level: `total_count`, `total_pages`.
**Gotcha:** one row per *version*: group by title + section (see `version-grouping`). Cannot page past 10,000 results.
Also: `/count`, `/summary`, `/counts/daily`, `/counts/titles`, `/counts/hierarchy`, `/suggestions`.

## Versions: `GET /api/versioner/v1/versions/title-{title}.json?section=1.224-1` (or `part=`)
Returns `content_versions[]`: `date`, `amendment_date`, `issue_date`, `identifier`, `name`, `part`, `substantive`, `removed`, `subpart`, `title`, `type`; plus `meta.latest_issue_date`. Filter by `identifier` (a `part=` query returns every section).

## Text: `GET /api/versioner/v1/full/{date}/title-{title}.xml?part={part}&section={section}`
XML like `<DIV8 N="48.105" TYPE="SECTION"><HEAD>§ 48.105 …</HEAD><P>(a) <I>…</I> …</P>…<CITA>[…]</CITA></DIV8>`. Text lives in HEAD, P, FP, CITA, NOTE; tables use GPOTABLE/ROW. 404 when the section didn't exist on that date. Send an Accept-Encoding that allows compression for big requests; always narrow with part/section.

## Other
`/api/versioner/v1/titles.json` (latest dates per title) · `/structure/{date}/title-{t}.json` · `/ancestry/{date}/title-{t}.json` · `/api/admin/v1/agencies.json` (slugs + CFR chapters) · `/api/admin/v1/corrections.json`.

## Gotchas
- Point-in-time coverage starts **2017-01-03**; dates after a title's latest issue date fail.
- The server sometimes returns 503; retry with backoff (see `polite-api-usage`).
- Some versions have placeholder headings (e.g. "xxx") before final text; show the API's text, don't "fix" it.
