// shared/ecfr.ts: eCFR URL builders and response mappers (api-contracts.md sections 2-4).
// Pure functions: upstream JSON in, contract types out. Defensive about shape because the
// raw JSON is untrusted and the docs/fixtures disagree on some field names.

import type { Change, ISODate, SearchQuery, Version } from "./types";

export const ECFR_ORIGIN = "https://www.ecfr.gov";
/** Upstream page size for search; `truncated` is computed against it. */
export const SEARCH_PER_PAGE = 100;

// ---------- URL builders (validated values only; all encoding via URLSearchParams) ----------

export function buildSearchUrl(query: SearchQuery): string {
  const p = new URLSearchParams();
  p.set("query", query.q);
  p.set("last_modified_after", query.since);
  for (const a of query.agencies) p.append("agency_slugs[]", a);
  p.set("per_page", String(SEARCH_PER_PAGE));
  p.set("order", "newest_first");
  return `${ECFR_ORIGIN}/api/search/v1/results?${p}`;
}

export function buildVersionsUrl(title: number, section: string): string {
  const p = new URLSearchParams({ section });
  return `${ECFR_ORIGIN}/api/versioner/v1/versions/title-${encodeURIComponent(String(title))}.json?${p}`;
}

export function buildSectionUrl(title: number, part: string, section: string, date: ISODate): string {
  const p = new URLSearchParams({ part, section });
  return `${ECFR_ORIGIN}/api/versioner/v1/full/${encodeURIComponent(date)}/title-${encodeURIComponent(String(title))}.xml?${p}`;
}

// ---------- raw upstream shapes (only the fields we read) ----------

export interface RawSearchRow {
  label?: unknown;
  heading?: unknown;
  type?: unknown;
  hierarchy?: Record<string, unknown> | null;
  /** Present in our recorded fixture (and used by the prototype). */
  headings?: Record<string, unknown> | null;
  /** Named in the eCFR docs / research notes. */
  hierarchy_headings?: Record<string, unknown> | null;
  starts_on?: unknown;
  ends_on?: unknown;
  change_types?: unknown;
  removed?: unknown;
  url?: unknown;
}

export interface RawSearchResponse {
  total_count?: unknown;
  results?: unknown;
}

export interface RawVersion {
  date?: unknown;
  amendment_date?: unknown;
  issue_date?: unknown;
  identifier?: unknown;
  name?: unknown;
  part?: unknown;
  substantive?: unknown;
  removed?: unknown;
}

export interface RawVersionsResponse {
  content_versions?: unknown;
  meta?: { latest_issue_date?: unknown } | null;
}

// ---------- small coercion helpers ----------

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Non-empty trimmed string, else null. Numbers are stringified (hierarchy values can be numeric). */
function str(v: unknown): string | null {
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}

/** Strip any HTML tags / common entities (search highlights) so headings are plain text. */
export function plainText(v: unknown): string {
  const s = str(v);
  if (s === null) return "";
  return s
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}/;
function isoDay(v: unknown): ISODate | null {
  const s = str(v);
  return s && ISO_DAY.test(s) ? s.slice(0, 10) : null;
}

function titleNumber(v: unknown): number | null {
  const s = str(v);
  if (s === null || !/^\d{1,2}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= 50 ? n : null;
}

/** Heading lookup: `headings` first, then `hierarchy_headings` (per field, so a partial object still works). */
function headingField(row: RawSearchRow, field: string): string {
  const a = isObj(row.headings) ? plainText(row.headings[field]) : "";
  if (a) return a;
  return isObj(row.hierarchy_headings) ? plainText(row.hierarchy_headings[field]) : "";
}

function changeUrl(rawUrl: unknown, title: number, section: string | null): string {
  const u = str(rawUrl);
  if (u && u.startsWith(`${ECFR_ORIGIN}/`)) return u;
  const base = `${ECFR_ORIGIN}/current/title-${title}`;
  return section ? `${base}/section-${encodeURIComponent(section)}` : base;
}

// ---------- search ----------

interface Group {
  key: string;
  latest: RawSearchRow;
  latestStartsOn: string;
  changeTypes: string[];
}

/**
 * Port of the prototype's groupResults(): the search API returns one row per *version*;
 * collapse to one Change per section (or appendix, or label), keeping the newest row's fields
 * and the union of change_types (first-appearance order). Sorted by startsOn desc, nulls last, then id.
 */
export function groupResults(rows: readonly unknown[]): Change[] {
  const byKey = new Map<string, Group>();
  for (const r of rows) {
    if (!isObj(r)) continue;
    const row = r as RawSearchRow;
    const h = isObj(row.hierarchy) ? row.hierarchy : {};
    const title = titleNumber(h.title);
    if (title === null) continue; // cannot build a citation or link without a title
    // `||` semantics as in the prototype: empty strings fall through to the next identifier.
    const ident = str(h.section) ?? str(h.appendix) ?? str(row.label) ?? "";
    const key = `${title}|${ident}`;
    const types = Array.isArray(row.change_types) ? row.change_types.filter((t): t is string => typeof t === "string" && t !== "") : [];
    const startsOn = isoDay(row.starts_on) ?? "";
    const cur = byKey.get(key);
    if (!cur) {
      byKey.set(key, { key, latest: row, latestStartsOn: startsOn, changeTypes: [...new Set(types)] });
    } else {
      for (const t of types) if (!cur.changeTypes.includes(t)) cur.changeTypes.push(t);
      if (startsOn > cur.latestStartsOn) {
        cur.latest = row;
        cur.latestStartsOn = startsOn;
      }
    }
  }

  const items = [...byKey.values()].map((g) => toChange(g));
  items.sort((a, b) => {
    const sa = a.startsOn ?? "", sb = b.startsOn ?? "";
    if (sa !== sb) return sa < sb ? 1 : -1; // desc; "" (null) sorts last
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
  return items;
}

function toChange(g: Group): Change {
  const row = g.latest;
  const h = isObj(row.hierarchy) ? row.hierarchy : {};
  const title = titleNumber(h.title)!;
  const section = str(h.section);
  const appendix = str(h.appendix);
  const label = plainText(row.label) || section || appendix || "";
  return {
    id: `${title}:${section ?? appendix ?? label}`,
    title,
    part: str(h.part),
    section,
    appendix,
    label,
    heading: plainText(row.heading),
    agencyHeading: headingField(row, "chapter"),
    partHeading: headingField(row, "part"),
    startsOn: isoDay(row.starts_on),
    changeTypes: g.changeTypes,
    removed: row.removed === true,
    type: str(row.type) ?? "",
    url: changeUrl(row.url, title, section),
    canRedline: section !== null,
  };
}

export function mapSearch(raw: unknown): { total: number; truncated: boolean; items: Change[] } {
  if (!isObj(raw)) throw new TypeError("eCFR search: response is not an object");
  const r = raw as RawSearchResponse;
  const rows = Array.isArray(r.results) ? r.results : [];
  const tc = typeof r.total_count === "number" ? r.total_count : Number(r.total_count);
  const total = Number.isFinite(tc) && tc >= 0 ? Math.floor(tc) : rows.length;
  return { total, truncated: total > SEARCH_PER_PAGE, items: groupResults(rows) };
}

// ---------- versions ----------

export function mapVersions(raw: unknown, section: string): { versions: Version[]; latestIssueDate: ISODate | null } {
  if (!isObj(raw)) throw new TypeError("eCFR versions: response is not an object");
  const r = raw as RawVersionsResponse;
  const list = Array.isArray(r.content_versions) ? r.content_versions : [];
  const versions: Version[] = [];
  for (const v of list) {
    if (!isObj(v)) continue;
    const rv = v as RawVersion;
    if (str(rv.identifier) !== section) continue;
    const date = isoDay(rv.date);
    const part = str(rv.part);
    if (!date || !part) continue; // unusable without these (section fetch needs both)
    versions.push({
      date,
      amendmentDate: isoDay(rv.amendment_date) ?? date,
      issueDate: isoDay(rv.issue_date) ?? date,
      part,
      name: typeof rv.name === "string" ? rv.name : "",
      substantive: rv.substantive === true,
      removed: rv.removed === true,
    });
  }
  versions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const meta = isObj(r.meta) ? r.meta : {};
  return { versions, latestIssueDate: isoDay(meta.latest_issue_date) };
}
