# eCFR API research notes

Base URL: `https://www.ecfr.gov`  ·  Docs: https://www.ecfr.gov/developers/documentation/api/v1  ·  No key, no sign-up. Be polite: cache results and don't send rapid-fire requests.

## The three services

### 1. Search Service (find rules and changes)

| Endpoint | What it does |
|---|---|
| `GET /api/search/v1/results?query=...` | Full-text search of headings and text. Filters: `date` (as of a past date), `agency_slugs[]`, `last_modified_after`, `last_modified_before`, `order` (`relevance`, `newest_first`, ...), `per_page` (max 100), `page`. |
| `GET /api/search/v1/count` | Just the number of hits. |
| `GET /api/search/v1/counts/daily` | Hit counts by date: the basis for a "changes over time" chart. |
| `GET /api/search/v1/counts/titles` | Hit counts by CFR title. |
| `GET /api/search/v1/counts/hierarchy` | Hit counts by title / chapter / part. |
| `GET /api/search/v1/suggestions` | Autocomplete suggestions for a search box. |

**Each search result includes** (verified with a live call on 2026-12-11): `label` (e.g. `§ 1.224-1`), `heading`, `excerpt`, `hierarchy` (title, chapter, part, section), `hierarchy_headings`, `starts_on`, `ends_on` (null if still current), `change_types` (e.g. `effective`, `cross_reference`, `effective_cross_reference`), `removed`, `url`.

Example from that test: searching `tip credit` with `last_modified_after=2025-01-01` returned 90 results, including the new IRS section **26 CFR § 1.224-1 "Qualified tips"** (in force from 2026-06-12): the "no tax on tips" deduction. That is exactly the kind of change a restaurant worker or owner would want flagged.

### 2. Versioner Service (read rule text on any date)

| Endpoint | What it does |
|---|---|
| `GET /api/versioner/v1/titles.json` | All 50 titles with latest amended and issue dates. |
| `GET /api/versioner/v1/versions/title-{title}.json` | Every version of every section in a title, with dates: tells you *when* things changed. Filter with `part=`, `section=`. |
| `GET /api/versioner/v1/full/{date}/title-{title}.xml?part=...&section=...` | The actual text (XML) of a section on a given date. **This plus two dates = a diff.** Send an `Accept-Encoding` that allows gzip. |
| `GET /api/versioner/v1/structure/{date}/title-{title}.json` | Table of contents tree for a title. |
| `GET /api/versioner/v1/ancestry/{date}/title-{title}.json` | Breadcrumb path from a section up to its title. |

Point-in-time coverage starts **2017-01-03**.

### 3. Admin Service (metadata)

| Endpoint | What it does |
|---|---|
| `GET /api/admin/v1/agencies.json` | Every agency, its slug (for `agency_slugs`), and which CFR chapters it owns. |
| `GET /api/admin/v1/corrections.json` | All published corrections (errors fixed in the text). |
| `GET /api/admin/v1/corrections/title/{title}.json` | Corrections for one title. |

## Companion API: Federal Register

https://www.federalregister.gov/developers/documentation/api/v1, also free and keyless. eCFR shows rules **in force**; the Federal Register shows rules **on the way** (proposed rules, final rules not yet effective, notices, executive orders).

Useful call: `GET https://www.federalregister.gov/api/v1/documents.json?conditions[type][]=PRORULE&conditions[agencies][]=internal-revenue-service&order=newest` returns proposed rules with `comments_close_on`, `title`, `abstract`, and `html_url`.

## Sample requests to try first

```
https://www.ecfr.gov/api/search/v1/results?query=tip%20credit&last_modified_after=2025-01-01&per_page=5
https://www.ecfr.gov/api/versioner/v1/versions/title-26.json?section=1.224-1
https://www.ecfr.gov/api/versioner/v1/full/2026-12-01/title-26.xml?section=1.224-1
https://www.ecfr.gov/api/admin/v1/agencies.json
```

## Gotchas

- Dates before 2017-01-03, or after a title's latest issue date, return not found. Read `titles.json` first to know the latest valid date per title.
- Full XML for a whole title is huge. Always narrow with `part=` or `section=`.
- Search can't page past 10,000 results; narrow by agency or date.
- Section text comes back as XML. Strip tags (or keep `<P>` paragraphs) before diffing.
