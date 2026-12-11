# Rule Radar: API contracts (v1)

Owner: Archer · Date: 2026-12-11 · Status: ready to build
Implementers: Quinn (shared lib + data functions), Sage (`/api/summary` prompt and Claude call), Skye (routing, env, headers), Remy (client in `src/lib/api.ts`).
All TypeScript types are in **section 9**; copy that block verbatim into `rule-radar/web/shared/types.ts`.

---

## 1. Conventions (apply to every endpoint)

- **Base path:** `/api/...`, same origin as the app. Each function sets `export const config = { path: "/api/<name>" }`.
- **Format:** JSON only. Response header `Content-Type: application/json; charset=utf-8`. Field names camelCase.
- **Methods:** GET endpoints accept only `GET` (and `HEAD`); `/api/summary` accepts only `POST`. Anything else → `405 method_not_allowed` with `Allow` header.
- **Unknown query parameters** are ignored (not an error). Duplicated single-value parameters → use the first.
- **Dates:** strings `YYYY-MM-DD` that are real calendar dates. "Today" means today in `America/New_York` (`shared/dates.ts: todayISO()`), used by server and client alike.
- **Titles:** integers 1–50. Sent as query strings, returned as numbers.
- **Errors:** always this shape, never HTML, never a stack trace, never an upstream body:
  ```json
  { "error": { "code": "bad_request", "message": "since must be a date in YYYY-MM-DD format", "retryAfterSeconds": 30 } }
  ```
  `retryAfterSeconds` appears only on `429`. `message` is human-readable and safe to show; the client should show its own friendly copy per `code` (UX copy from Wren/Sloane) and may show `message` as detail.

  | HTTP | `code` | When |
  |---|---|---|
  | 400 | `bad_request` | A parameter or body field fails validation; malformed JSON |
  | 404 | `not_found` | eCFR has no such title/section (versions), or summary target text not found |
  | 405 | `method_not_allowed` | Wrong HTTP method |
  | 413 | `payload_too_large` | Request body > 2 KB, upstream body > 3 MB, or section text over the summary cap |
  | 429 | `rate_limited` | Per-IP limit or daily summary cap reached |
  | 500 | `internal` | Bug. Log server-side; generic message to client |
  | 502 | `upstream_unavailable` | Upstream error/5xx/unparseable AND nothing in cache |
  | 503 | `summaries_disabled` | `/api/summary` called while summaries are off |
  | 504 | `upstream_timeout` | Upstream exceeded the timeout AND nothing in cache |
  | 502 | `summary_failed` | Claude returned an error/refusal/empty text |

- **Freshness metadata:** every successful GET (except `/api/config`) includes
  `meta: { fetchedAt: "<ISO datetime when the upstream data was fetched>", stale: boolean }`.
  `stale: true` means upstream failed and this is the last good cached copy (any age). The client shows "Showing saved data from <fetchedAt>; the source is not responding."
- **HTTP caching headers** (set by `server/http.ts`):

  | Situation | Headers |
  |---|---|
  | GET success, fresh | `Cache-Control: public, max-age=300` and `Netlify-CDN-Cache-Control: public, max-age=3600` (verify header name/behaviour with current Netlify docs) |
  | GET success, `stale: true` | `Cache-Control: no-store` |
  | Any error | `Cache-Control: no-store` |
  | `/api/config`, `/api/summary` | `Cache-Control: no-store` |
  Plus on every function response: `X-Content-Type-Options: nosniff` (netlify.toml headers may not apply to function responses).
- **Server cache (Blobs):** see ADR 0003. Fresh window 24 h; stale copies kept indefinitely for stale-on-error. Only successful, mapped responses are cached (never errors). Key = `<endpoint>:v1:` + SHA-256 of the normalized params (shown per endpoint).
- **Upstream calls** (`server/upstream.ts`): host must be one of `www.ecfr.gov`, `www.federalregister.gov`, `api.anthropic.com`; HTTPS only; timeout 8 s (Claude: section 7); response body cap 3 MB; header `User-Agent: RuleRadar/0.1 (proof of concept)`; `Accept-Encoding: gzip`; after redirects, the final `response.url` host must still be on the allowlist or treat as `upstream_unavailable`. Upstream 404 is passed to the endpoint logic (some endpoints treat it as "empty"); upstream 429/5xx/network error → stale-on-error path.

### Shared validation rules (`shared/validate.ts`)

| Param | Rule (after trimming) |
|---|---|
| `q` | 2–100 chars; collapse internal whitespace; allowed chars regex `^[\p{L}\p{N} .,'"&§()\/-]+$` (flag `u`) |
| `since` | ISO date; `2017-01-01` ≤ since ≤ today |
| `agency` | 0–5 values (1–5 for `/api/proposed`); each `^[a-z0-9]+(?:-[a-z0-9]+)*$`, max 80 chars; lowercase; de-duplicated; sorted for cache keys |
| `title` | `^[0-9]{1,2}$`, integer 1–50 |
| `part` | `^[0-9A-Za-z]{1,8}$` |
| `section` | `^[0-9A-Za-z.()\-]{1,40}$`, must contain a digit and a `.` (e.g. `1.224-1`, `240.15c3-1`, `1.401(a)(9)-1`) |
| `date` | ISO date; `2017-01-03` ≤ date ≤ today + 366 days (eCFR point-in-time coverage starts 2017-01-03; upstream 404 handles dates past the latest issue) |

All values are inserted into upstream URLs with `encodeURIComponent` / `URLSearchParams`, never by raw string concatenation.

---

## 2. `GET /api/search`: what changed

```
GET /api/search?q=tips&since=2025-12-11&agency=internal-revenue-service&agency=wage-and-hour-division
```

| Param | Required | Notes |
|---|---|---|
| `q` | yes | search phrase |
| `since` | no | default = today minus 365 days |
| `agency` | no, repeatable 0–5 | eCFR agency slugs |

**Upstream (one call):**
`https://www.ecfr.gov/api/search/v1/results?query={q}&last_modified_after={since}&agency_slugs[]={a}...&per_page=100&order=newest_first`

**Mapping** (`shared/ecfr.ts: mapSearch()`, port of the prototype's `groupResults`):
1. Each upstream row: `h = row.hierarchy ?? {}`, `hh = row.headings ?? row.hierarchy_headings ?? {}` (fixtures use `headings`; docs say `hierarchy_headings`; accept both).
2. Group key `${h.title}|${h.section ?? h.appendix ?? row.label}`.
3. Within a group: `changeTypes` = union of all rows' `change_types` (order of first appearance); all other fields come from the row with the greatest `starts_on`.
4. Sort groups by `startsOn` descending (nulls last), then by `id`.
5. Map to `Change` (section 9). `canRedline = section !== null`. `url`: use `row.url` only if it starts with `https://www.ecfr.gov/`; otherwise build `https://www.ecfr.gov/current/title-{title}` (+ `/section-{section}` when present).
6. Drop the upstream `excerpt` (contains HTML highlight markup; not needed).

**200**
```json
{
  "query": { "q": "tips", "since": "2025-12-11", "agencies": ["internal-revenue-service", "wage-and-hour-division"] },
  "total": 3,
  "truncated": false,
  "items": [
    {
      "id": "26:1.224-1",
      "title": 26, "part": "1", "section": "1.224-1", "appendix": null,
      "label": "§ 1.224-1", "heading": "Qualified tips.",
      "agencyHeading": "Internal Revenue Service, Department of the Treasury",
      "partHeading": "Income Taxes",
      "startsOn": "2026-06-12",
      "changeTypes": ["effective", "initial"],
      "removed": false, "type": "Section",
      "url": "https://www.ecfr.gov/current/title-26/section-1.224-1",
      "canRedline": true
    }
  ],
  "meta": { "fetchedAt": "2026-12-11T14:02:11.000Z", "stale": false }
}
```
- `total` = upstream `total_count` (rows, not sections). `truncated` = `total > 100` (the client says "newest 100 matches").
- Empty result → `200` with `items: []`.

**Errors:** `400 bad_request` (validation), `502 upstream_unavailable`, `504 upstream_timeout`.
**Cache key:** `search:v1:` + sha256(`${q.toLowerCase()}|${since}|${agencies.join(",")}`).

---

## 3. `GET /api/versions`: version history of one section

```
GET /api/versions?title=26&section=1.224-1
```
| Param | Required |
|---|---|
| `title` | yes |
| `section` | yes |

**Upstream:** `https://www.ecfr.gov/api/versioner/v1/versions/title-{title}.json?section={section}`

**Mapping:** keep `content_versions` entries where `identifier === section`; sort by `date` ascending; map to `Version`. `latestIssueDate` = `meta.latest_issue_date ?? null`.

**200**
```json
{
  "title": 26,
  "section": "1.224-1",
  "versions": [
    { "date": "2026-04-13", "amendmentDate": "2026-04-13", "issueDate": "2026-04-13", "part": "1",
      "name": "§ 1.224-1   xxx", "substantive": true, "removed": false },
    { "date": "2026-06-12", "amendmentDate": "2026-06-12", "issueDate": "2026-06-12", "part": "1",
      "name": "§ 1.224-1   Qualified tips.", "substantive": true, "removed": false }
  ],
  "latestIssueDate": "2026-06-12",
  "meta": { "fetchedAt": "2026-12-11T14:03:00.000Z", "stale": false }
}
```
- No matching versions → `200` with `versions: []` (client: "No version history is available").
- Upstream 404 → `404 not_found`.

**Errors:** `400`, `404 not_found`, `502`, `504`.
**Cache key:** `versions:v1:` + sha256(`${title}|${section}`).

---

## 4. `GET /api/section`: text of a section on a date, as paragraphs

**Decision:** paragraphs are extracted on the server (ADR 0006). The browser never receives or parses XML.

```
GET /api/section?title=26&part=1&section=1.224-1&date=2026-06-12
```
| Param | Required | Notes |
|---|---|---|
| `title` | yes | |
| `part` | yes | use `Version.part` from `/api/versions` |
| `section` | yes | |
| `date` | yes | use `Version.date` |

**Upstream:** `https://www.ecfr.gov/api/versioner/v1/full/{date}/title-{title}.xml?part={part}&section={section}`

**Paragraph extraction** (`server/xml.ts: sectionXmlToParagraphs(xml): string[]`, exact port of the prototype's `xmlToParagraphs`):
- Parse with htmlparser2 `parseDocument(xml, { xmlMode: true, decodeEntities: true })`.
- Walk the element tree from the root. "Kept" tags: `HEAD, P, FP, CITA, NOTE, ROW, AUTH, SOURCE`.
- For a kept element: text = its full text content (all descendants); for `ROW`, text = each child element's trimmed text joined with `" | "`. Collapse whitespace runs to one space and trim. Push if non-empty. **Do not descend** into a kept element.
- For any other element: recurse into its children.
- Empty body → `[]`. Unparseable XML → treat as upstream failure (`upstream_unavailable`, or stale copy).
- Fixture check: `new.xml` → `["§ 1.224-1 Qualified tips.", "(a) In general. An individual is allowed a deduction for qualified tips received during the taxable year.", "(b) Limitation. The deduction may not exceed $25,000 for any taxable year.", "(d) Reporting. Qualified tips must be reported on Form W-2 or Form 1099."]`.

**200**
```json
{
  "title": 26, "part": "1", "section": "1.224-1", "date": "2026-06-12",
  "found": true,
  "paragraphs": ["§ 1.224-1 Qualified tips.", "(a) In general. An individual is allowed ..."],
  "meta": { "fetchedAt": "2026-12-11T14:03:05.000Z", "stale": false }
}
```
- Upstream 404 (section did not exist on that date, or date beyond coverage) → `200` with `found: false, paragraphs: []`. This keeps the prototype's behaviour (treated as empty text in the diff) and is cached like any success.
- The client must not call this for "Before it existed" or for versions with `removed: true`; it uses `[]` directly.

**Errors:** `400`, `413 payload_too_large` (upstream body > 3 MB), `502`, `504`.
**Cache key:** `section:v1:` + sha256(`${title}|${part}|${section}|${date}`). Blobs store the paragraphs, not the XML.

---

## 5. `GET /api/proposed`: proposed rules open for comment

```
GET /api/proposed?agency=internal-revenue-service&agency=wage-and-hour-division
```
| Param | Required | Notes |
|---|---|---|
| `agency` | yes, repeatable 1–5 | Federal Register agency slugs (the six presets use the same slugs as eCFR; Cora verifies) |

**Upstream (one call):**
`https://www.federalregister.gov/api/v1/documents.json` with
`conditions[type][]=PRORULE`, `conditions[comment_date][gte]={today}`, `conditions[agencies][]={a}`..., `per_page=50`, `order=newest`,
`fields[]=` each of `title, abstract, comments_close_on, html_url, publication_date, agencies, document_number`.

**Mapping** (`shared/fr.ts: mapProposed(raw, today)`):
1. Keep results with `comments_close_on` present and `>= today`.
2. Sort by `commentsCloseOn` ascending, then `publicationDate` descending.
3. `agencies` = `results[i].agencies[].name` (non-empty strings). `agencyName` = last entry or `""` (the sub-agency, matching the prototype).
4. `url` = `html_url` only if it starts with `https://www.federalregister.gov/`, else `null` (client renders the title without a link).
5. `abstract` = string or `null`. Plain text; never rendered as HTML.

**200**
```json
{
  "agencies": ["internal-revenue-service", "wage-and-hour-division"],
  "asOf": "2026-12-11",
  "items": [
    {
      "documentNumber": "2026-24839",
      "title": "Federal Scholarship Tax Credit; Hearing",
      "abstract": "This document provides a notice of an additional date for the public hearing on the notice of proposed rulemaking (REG-117199-25).",
      "agencyName": "Internal Revenue Service",
      "agencies": ["Treasury Department", "Internal Revenue Service"],
      "publicationDate": "2026-12-08",
      "commentsCloseOn": "2027-01-15",
      "url": "https://www.federalregister.gov/documents/2026/12/08/2026-24839/federal-scholarship-tax-credit-hearing"
    }
  ],
  "meta": { "fetchedAt": "2026-12-11T14:02:12.000Z", "stale": false }
}
```
- Days-left is **computed in the browser** from `commentsCloseOn` (`lib/format.ts: daysUntil`, end of that day in America/New_York). Highlight when ≤ 7. The server never sends a countdown.
- When returning a stale copy, re-apply the filter `commentsCloseOn >= today` before responding.
- No agency → `400 bad_request` (the client shows "Pick a topic or an agency" without calling).

**Errors:** `400`, `502`, `504`.
**Cache key:** `proposed:v1:` + sha256(`${today}|${agencies.join(",")}`) (today is part of the key because the upstream condition changes daily). Stale fallback looks up the most recent previous key for the same agencies: store a pointer key `proposed:v1:latest:` + sha256(agencies) on every successful write.

---

## 6. `GET /api/config`: feature flags

```
GET /api/config
```
No params. No upstream. No Blobs.

**200**
```json
{ "summaries": false }
```
`summaries` is `true` only when `process.env.SUMMARIES_ENABLED === "true"` **and** `ANTHROPIC_API_KEY` is a non-empty string (`server/env.ts: summariesEnabled()`). Never reveal which one is missing, the model, or any key material. If the client cannot load config, it treats summaries as off.

---

## 7. `POST /api/summary`: plain-English summary (off by default)

```
POST /api/summary
Content-Type: application/json

{ "title": 26, "part": "1", "section": "1.224-1", "fromDate": "2026-04-13", "toDate": "2026-06-12" }
```

| Field | Type | Rule |
|---|---|---|
| `title` | number | integer 1–50 |
| `part` | string | part rule |
| `section` | string | section rule |
| `fromDate` | string \| null | ISO date, or `null` = "before it existed" |
| `toDate` | string | ISO date; if `fromDate` is not null, `fromDate < toDate` |

The client never sends regulation text. Body > 2 KB → `413`. Non-JSON or wrong `Content-Type` → `400`. Extra fields are ignored.

**Server steps, in order:**
1. If `!summariesEnabled()` → `503 summaries_disabled` (do this before anything else).
2. Validate body.
3. Load versions via the same cached loader as `/api/versions`. `toDate` (and `fromDate` when not null) must equal the `date` of a listed version, else `400 bad_request` ("dates must be version dates of this section"). This bounds the cache key space and guarantees the text is real eCFR text.
4. Summary cache key `summary:v1:` + sha256(`${MODEL}|${PROMPT_VERSION}|${title}|${part}|${section}|${fromDate ?? "none"}|${toDate}`). Cache hit → `200` with `cached: true` (no rate-limit or cap charge beyond Netlify's per-IP limit).
5. Load paragraphs for both dates via the same cached loader as `/api/section` (a removed version or `fromDate: null` → `[]`). If the `toDate` text is not found and the `fromDate` text is empty → `404 not_found`. If both texts are identical → `400 bad_request` ("no wording change to summarize").
6. Size cap: each side joined with `"\n\n"` must be ≤ 40,000 characters, else `413 payload_too_large` ("section too long to summarize").
7. Daily cap: if new Claude calls today (UTC) ≥ `SUMMARY_DAILY_CAP` (default 100) → `429 rate_limited` with `retryAfterSeconds` = seconds until UTC midnight. Increment the counter (approximate counter in Blobs is acceptable).
8. Call Claude: `POST https://api.anthropic.com/v1/messages`, headers `x-api-key`, `anthropic-version: 2023-06-01`, `content-type: application/json`; model = `ANTHROPIC_MODEL` (default `claude-opus-5-5`); `max_tokens` ≤ 1024; no tools; prompt from `server/summary.ts` (Sage owns wording; start from the prototype's `SUMMARY_PROMPT`; `citation` = `"{title} CFR § {section}"`, `heading` = first paragraph of the new text). Timeout = function limit minus 3 s (verify the limit; see budgets.md). Claude error, refusal (`stop_reason: "refusal"`), timeout or empty text → `502 summary_failed` (not cached). Sage verifies request fields against current Claude API docs.
9. Store the success in the `summaries` Blobs store (no expiry) and return.

**200**
```json
{
  "summary": "A new IRS rule lets individuals deduct qualified tips, up to $25,000 a year...",
  "model": "claude-opus-5-5",
  "cached": false,
  "citation": "26 CFR § 1.224-1",
  "fromDate": "2026-04-13",
  "toDate": "2026-06-12"
}
```
`summary` is plain text; paragraphs separated by `\n\n`. The client renders it as text (split on blank lines into `<p>`), never as HTML, and always shows "AI summary of the text above. Not legal advice." with the ecfr.gov link.

**Per-IP rate limit:** 5 requests / 60 s per IP on this path, via Netlify's function `config.rateLimit` (verify availability on the current plan). If unavailable, `server/ratelimit.ts` enforces the same limit with a Blobs counter keyed by sha256(ip + UTC date + salt), and returns `429 rate_limited` with `retryAfterSeconds`.

**Errors:** `400`, `404`, `405`, `413`, `429`, `502 summary_failed`, `502 upstream_unavailable`, `503 summaries_disabled`, `504 upstream_timeout`.

---

## 8. Client contract (`src/lib/api.ts`)

- One exported function per endpoint: `getConfig()`, `search(params)`, `getVersions(title, section)`, `getSection(title, part, section, date)`, `getProposed(agencies)`, `postSummary(body)`. Each takes an optional `AbortSignal`.
- Build query strings with `URLSearchParams`; repeat `agency` for multiple values.
- On non-2xx: parse `ApiError`; throw `ApiClientError { status, code, message, retryAfterSeconds? }`. If the body is not JSON (e.g. Netlify platform error page), use `code: "internal"`.
- Network failure → `ApiClientError { status: 0, code: "upstream_unavailable" }`.
- Components never call `fetch` directly.
- UI states every panel must handle: loading (skeleton), empty, error (per `code`), stale (`meta.stale`), success.

---

## 9. Types (copy verbatim into `rule-radar/web/shared/types.ts`)

```ts
// shared/types.ts: Rule Radar API contract v1. Source of truth: team/workspace/05-architecture/api-contracts.md
// Imported by the React app (src/) and by Netlify Functions (netlify/functions/, server/). No runtime code here.

/** "YYYY-MM-DD" */
export type ISODate = string;
/** ISO 8601 date-time, UTC, e.g. "2026-12-11T14:02:11.000Z" */
export type ISODateTime = string;

export interface Meta {
  fetchedAt: ISODateTime;
  /** true = upstream failed; this is the last good cached copy */
  stale: boolean;
}

// ---------- /api/search ----------
export type ChangeType =
  | "initial"
  | "effective"
  | "cross_reference"
  | "effective_cross_reference"
  | (string & {}); // future upstream values pass through

export interface Change {
  /** `${title}:${section ?? appendix ?? label}`; stable React key */
  id: string;
  title: number;
  part: string | null;
  section: string | null;
  appendix: string | null;
  /** e.g. "§ 1.224-1" or "Appendix B to Part 701" */
  label: string;
  heading: string;
  /** hierarchy_headings.chapter, e.g. "Internal Revenue Service, Department of the Treasury" */
  agencyHeading: string;
  /** hierarchy_headings.part, e.g. "Income Taxes" */
  partHeading: string;
  startsOn: ISODate | null;
  changeTypes: ChangeType[];
  removed: boolean;
  /** "Section" | "Appendix" | other upstream values */
  type: string;
  /** always https://www.ecfr.gov/... */
  url: string;
  /** true when section !== null */
  canRedline: boolean;
}

export interface SearchQuery {
  q: string;
  since: ISODate;
  agencies: string[];
}

export interface SearchResponse {
  query: SearchQuery;
  /** upstream total_count (version rows, not sections) */
  total: number;
  /** total > 100: only the newest 100 rows were grouped */
  truncated: boolean;
  items: Change[];
  meta: Meta;
}

// ---------- /api/versions ----------
export interface Version {
  date: ISODate;
  amendmentDate: ISODate;
  issueDate: ISODate;
  part: string;
  name: string;
  substantive: boolean;
  removed: boolean;
}

export interface VersionsResponse {
  title: number;
  section: string;
  /** ascending by date */
  versions: Version[];
  latestIssueDate: ISODate | null;
  meta: Meta;
}

// ---------- /api/section ----------
export interface SectionResponse {
  title: number;
  part: string;
  section: string;
  date: ISODate;
  /** false = eCFR had no text for this section on this date (paragraphs is []) */
  found: boolean;
  paragraphs: string[];
  meta: Meta;
}

// ---------- /api/proposed ----------
export interface ProposedRule {
  documentNumber: string;
  title: string;
  abstract: string | null;
  /** last listed agency (usually the sub-agency), "" if none */
  agencyName: string;
  agencies: string[];
  publicationDate: ISODate;
  commentsCloseOn: ISODate;
  /** https://www.federalregister.gov/... or null */
  url: string | null;
}

export interface ProposedResponse {
  agencies: string[];
  /** the "today" used for the open-for-comment filter */
  asOf: ISODate;
  /** ascending by commentsCloseOn */
  items: ProposedRule[];
  meta: Meta;
}

// ---------- /api/config ----------
export interface ConfigResponse {
  summaries: boolean;
}

// ---------- /api/summary ----------
export interface SummaryRequest {
  title: number;
  part: string;
  section: string;
  /** null = "before it existed" */
  fromDate: ISODate | null;
  toDate: ISODate;
}

export interface SummaryResponse {
  /** plain text; paragraphs separated by "\n\n" */
  summary: string;
  model: string;
  cached: boolean;
  /** e.g. "26 CFR § 1.224-1" */
  citation: string;
  fromDate: ISODate | null;
  toDate: ISODate;
}

// ---------- errors ----------
export type ErrorCode =
  | "bad_request"
  | "not_found"
  | "method_not_allowed"
  | "payload_too_large"
  | "rate_limited"
  | "internal"
  | "upstream_unavailable"
  | "upstream_timeout"
  | "summaries_disabled"
  | "summary_failed";

export interface ApiError {
  error: {
    code: ErrorCode;
    message: string;
    /** only with rate_limited */
    retryAfterSeconds?: number;
  };
}

// ---------- diff (shared/diff.ts, runs in the browser) ----------
export interface DiffPart {
  t: "same" | "ins" | "del";
  text: string;
}

export type DiffBlock =
  | { kind: "same"; text: string }
  | { kind: "added"; text: string }
  | { kind: "removed"; text: string }
  | { kind: "edited"; parts: DiffPart[] };

export interface DiffStats {
  /** words added */
  added: number;
  /** words removed */
  removed: number;
  editedParas: number;
}

export interface DiffResult {
  blocks: DiffBlock[];
  stats: DiffStats;
  /** true when a size guard replaced a fine-grained diff with whole removed/added blocks */
  coarse: boolean;
}

// ---------- presets (shared/presets.ts) ----------
export interface Preset {
  id: string;
  label: string;
  query: string;
  /** eCFR and Federal Register agency slugs (1-5) */
  agencies: string[];
}
```

### `shared/diff.ts` signature

```ts
export function diffParagraphs(oldParas: string[], newParas: string[]): DiffResult;
```
Same algorithm as `rule-radar/app/static/diff.js` (paragraph LCS, then pair similar paragraphs at similarity ≥ 0.35 and word-diff them). Size guards: word level as in the prototype (`a.length * b.length > 4_000_000` → whole del + ins); add a paragraph-level guard (`oldParas.length * newParas.length > 4_000_000` → all old as `removed`, all new as `added`). Either guard sets `coarse: true` (client may say "Large section: showing a simplified comparison").
