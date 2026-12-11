// shared/validate.ts: parameter validation (api-contracts.md section 1, "Shared validation rules").
// Pure functions; no DOM, no node: imports. Functions use the parse*Params helpers; the client may
// reuse the single-field validators for form hints.

import { addDays, isISODate, todayISO } from "./dates";
import type { ISODate, SearchQuery } from "./types";

export type Result<T> = { ok: true; value: T } | { ok: false; message: string };

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = <T = never>(message: string): Result<T> => ({ ok: false, message });

/** eCFR point-in-time coverage starts here. */
export const ECFR_FIRST_DATE = "2017-01-03";
/** Earliest accepted `since` for search. */
export const SEARCH_FIRST_DATE = "2017-01-01";
export const MAX_AGENCIES = 5;

const Q_RE = /^[\p{L}\p{N} .,'"&§()\/-]+$/u;
const AGENCY_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TITLE_RE = /^[0-9]{1,2}$/;
const PART_RE = /^[0-9A-Za-z]{1,8}$/;
const SECTION_RE = /^[0-9A-Za-z.()\-]{1,40}$/;

export function validateQuery(raw: string | null | undefined): Result<string> {
  if (raw == null || raw.trim() === "") return fail("q is required");
  const q = raw.trim().replace(/\s+/g, " ");
  if (q.length < 2 || q.length > 100) return fail("q must be 2 to 100 characters");
  if (!Q_RE.test(q)) return fail("q contains characters that are not allowed");
  return ok(q);
}

export function validateSince(raw: string | null | undefined, today: ISODate = todayISO()): Result<ISODate> {
  if (raw == null || raw.trim() === "") return ok(addDays(today, -365));
  const since = raw.trim();
  if (!isISODate(since)) return fail("since must be a date in YYYY-MM-DD format");
  if (since < SEARCH_FIRST_DATE || since > today) return fail(`since must be between ${SEARCH_FIRST_DATE} and today`);
  return ok(since);
}

/**
 * Agencies: lowercase, trimmed, de-duplicated, sorted (sorted so equal sets share a cache key).
 * `min` is 0 for search and 1 for proposed.
 */
export function validateAgencies(raw: readonly string[], min = 0): Result<string[]> {
  const cleaned: string[] = [];
  for (const r of raw) {
    const a = r.trim().toLowerCase();
    if (a === "") continue;
    if (a.length > 80 || !AGENCY_RE.test(a)) return fail("agency must be a slug like internal-revenue-service");
    if (!cleaned.includes(a)) cleaned.push(a);
  }
  if (cleaned.length > MAX_AGENCIES) return fail(`at most ${MAX_AGENCIES} agency values are allowed`);
  if (cleaned.length < min) return fail(min === 1 ? "at least one agency is required" : `at least ${min} agencies are required`);
  return ok(cleaned.sort());
}

export function validateTitle(raw: string | number | null | undefined): Result<number> {
  if (raw == null) return fail("title is required");
  const s = String(raw).trim();
  if (!TITLE_RE.test(s)) return fail("title must be a number from 1 to 50");
  const n = Number(s);
  if (n < 1 || n > 50) return fail("title must be a number from 1 to 50");
  return ok(n);
}

export function validatePart(raw: string | null | undefined): Result<string> {
  if (raw == null || raw.trim() === "") return fail("part is required");
  const p = raw.trim();
  if (!PART_RE.test(p)) return fail("part must be 1 to 8 letters or digits");
  return ok(p);
}

export function validateSection(raw: string | null | undefined): Result<string> {
  if (raw == null || raw.trim() === "") return fail("section is required");
  const s = raw.trim();
  if (!SECTION_RE.test(s) || !/[0-9]/.test(s) || !s.includes(".")) {
    return fail("section must look like 1.224-1");
  }
  return ok(s);
}

export function validateDate(raw: string | null | undefined, today: ISODate = todayISO()): Result<ISODate> {
  if (raw == null || raw.trim() === "") return fail("date is required");
  const d = raw.trim();
  if (!isISODate(d)) return fail("date must be a date in YYYY-MM-DD format");
  const max = addDays(today, 366);
  if (d < ECFR_FIRST_DATE || d > max) return fail(`date must be between ${ECFR_FIRST_DATE} and ${max}`);
  return ok(d);
}

// ---------- per-endpoint parsers (URLSearchParams.get returns the first of duplicated values) ----------

export function parseSearchParams(sp: URLSearchParams, today: ISODate = todayISO()): Result<SearchQuery> {
  const q = validateQuery(sp.get("q"));
  if (!q.ok) return q;
  const since = validateSince(sp.get("since"), today);
  if (!since.ok) return since;
  const agencies = validateAgencies(sp.getAll("agency"), 0);
  if (!agencies.ok) return agencies;
  return ok({ q: q.value, since: since.value, agencies: agencies.value });
}

export function parseVersionsParams(sp: URLSearchParams): Result<{ title: number; section: string }> {
  const title = validateTitle(sp.get("title"));
  if (!title.ok) return title;
  const section = validateSection(sp.get("section"));
  if (!section.ok) return section;
  return ok({ title: title.value, section: section.value });
}

export interface SectionParams {
  title: number;
  part: string;
  section: string;
  date: ISODate;
}

export function parseSectionParams(sp: URLSearchParams, today: ISODate = todayISO()): Result<SectionParams> {
  const title = validateTitle(sp.get("title"));
  if (!title.ok) return title;
  const part = validatePart(sp.get("part"));
  if (!part.ok) return part;
  const section = validateSection(sp.get("section"));
  if (!section.ok) return section;
  const date = validateDate(sp.get("date"), today);
  if (!date.ok) return date;
  return ok({ title: title.value, part: part.value, section: section.value, date: date.value });
}

export function parseProposedParams(sp: URLSearchParams): Result<{ agencies: string[] }> {
  const agencies = validateAgencies(sp.getAll("agency"), 1);
  if (!agencies.ok) return agencies;
  return ok({ agencies: agencies.value });
}
