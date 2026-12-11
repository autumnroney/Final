// shared/dates.ts: calendar-date helpers used by the app and the functions.
// "Today" is always today in America/New_York (contract section 1), never the UTC date.

import type { ISODate } from "./types";

export const TIME_ZONE = "America/New_York";

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** True for "YYYY-MM-DD" strings that are real calendar dates (rejects 2026-02-30). */
export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== "string") return false;
  const m = ISO_DATE_RE.exec(value);
  if (!m) return false;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

/** Today's date in America/New_York as "YYYY-MM-DD". */
export function todayISO(now: Date = new Date()): ISODate {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Calendar arithmetic on an ISO date (no time zone involved). */
export function addDays(iso: ISODate, days: number): ISODate {
  const m = ISO_DATE_RE.exec(iso);
  if (!m) throw new Error(`addDays: not an ISO date: ${iso}`);
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  return dt.toISOString().slice(0, 10);
}
