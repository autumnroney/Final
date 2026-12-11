---
name: federal-register-api
description: "Reference for the Federal Register API: searching proposed and final rules, comment deadlines, agency filters and field selection, verified with live calls. Use for the 'Coming soon' panel, rulemaking data, and tests."
---

# Federal Register API

Base `https://www.federalregister.gov/api/v1/` · Docs https://www.federalregister.gov/developers/documentation/api/v1 · Free, no key.

## Search documents: `GET documents.json`
Useful params:
- `conditions[type][]=PRORULE` (also `RULE`, `NOTICE`, `PRESDOCU`)
- `conditions[agencies][]=internal-revenue-service` (repeat for more)
- `conditions[comment_date][gte]=YYYY-MM-DD` (comment period still open; filter client-side too as a safety net)
- `conditions[term]=…`, `conditions[publication_date][gte]=…`, `conditions[effective_date][gte]=…`, `conditions[cfr][title]=26&conditions[cfr][part]=1`
- `order=newest|oldest|relevance`, `per_page` (≤100), `page`
- `fields[]=title&fields[]=abstract&fields[]=comments_close_on&fields[]=html_url&fields[]=publication_date&fields[]=agencies&fields[]=document_number&fields[]=effective_on` (the default field set does **not** include `comments_close_on`)

Response: `count`, `total_pages`, `next_page_url`, `results[]`. Each result's `agencies[]` has `name`, `slug`, `raw_name`, `parent_id`.

## Single document: `GET documents/{document_number}.json`
Adds `comments_close_on`, `effective_on`, `comment_url`, `regulations_dot_gov_info`, `cfr_references`, `dates`, `docket_ids`, `body_html_url`, `raw_text_url`.

## Tips
- Sort open comment periods by `comments_close_on` ascending; show days left.
- Agency slugs mostly match eCFR's, but confirm with `GET agencies`.
- Page size × fields keeps responses small; cache 24h.
