---
name: api-contract-design
description: "Designs the HTTP contracts between Rule Radar's React app and its Netlify Functions: routes, query parameters, response shapes, errors and caching headers. Use before building functions or the data layer, and when changing either side."
---

# API contract design

## Write `team/workspace/05-architecture/api-contracts.md` with one block per endpoint
```
GET /api/search?q=tips&since=2025-12-11&agency=internal-revenue-service&agency=wage-and-hour-division
200 → { total: number, items: Change[] }          // grouped, one per section
Change = { title, part, section|null, appendix|null, label, heading, agencyHeading, startsOn, changeTypes: string[], removed, url, type }
Errors → { error: { code: "upstream_unavailable"|"bad_request", message } } with 502/400
Cache → Cache-Control: public, max-age=300; Blobs TTL 24h
```
Also: `GET /api/versions?title=&section=` → `Version[]`; `GET /api/section?title=&part=&section=&date=` → `{ paragraphs: string[] }` (or raw XML, decide once); `GET /api/proposed?agency=…` → `ProposedRule[]`; `POST /api/summary` → `{ summary }`.

## Rules
- Shapes in TypeScript types shared by functions and app (one `types.ts`).
- Validate every query parameter (allowlist characters; dates YYYY-MM-DD; title 1–50).
- Errors are always JSON with a stable `code`.
- Version the contract only if a breaking change is needed after launch.
