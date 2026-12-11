import { describe, expect, it } from "vitest";
import {
  parseProposedParams, parseSearchParams, parseSectionParams, parseVersionsParams,
  validateAgencies, validateDate, validatePart, validateQuery, validateSection, validateSince, validateTitle,
} from "../../shared/validate";

const TODAY = "2026-12-11";
const sp = (s: string) => new URLSearchParams(s);

describe("validators", () => {
  it("q: trims, collapses whitespace, enforces length and charset", () => {
    expect(validateQuery("  tip   credit ")).toEqual({ ok: true, value: "tip credit" });
    expect(validateQuery("§ 1.224-1 (a)")).toMatchObject({ ok: true });
    expect(validateQuery("crédit d'impôt")).toMatchObject({ ok: true });
    for (const bad of [null, "", " ", "a", "x".repeat(101), "<script>", "tips;drop", "a\u0000b"]) {
      expect(validateQuery(bad).ok, String(bad)).toBe(false);
    }
  });

  it("since: defaults to a year ago, rejects bad/future/too-early dates", () => {
    expect(validateSince(null, TODAY)).toEqual({ ok: true, value: "2025-12-11" });
    expect(validateSince("2017-01-01", TODAY)).toMatchObject({ ok: true });
    expect(validateSince(TODAY, TODAY)).toMatchObject({ ok: true });
    for (const bad of ["2016-12-31", "2099-01-01", "2026-12-12", "2026-02-30", "12/11/2026", "2026-1-1"]) {
      expect(validateSince(bad, TODAY).ok, bad).toBe(false);
    }
  });

  it("agency: slug format, lowercase, de-dup, sort, max 5, min for proposed", () => {
    expect(validateAgencies(["Wage-And-Hour-Division", "internal-revenue-service", "internal-revenue-service"]))
      .toEqual({ ok: true, value: ["internal-revenue-service", "wage-and-hour-division"] });
    expect(validateAgencies([], 0)).toEqual({ ok: true, value: [] });
    expect(validateAgencies([], 1).ok).toBe(false);
    expect(validateAgencies(["a", "b", "c", "d", "e", "f"]).ok).toBe(false);
    for (const bad of ["../x", "a_b", "-a", "a-", "a--b", "x".repeat(81), "a b"]) {
      expect(validateAgencies([bad]).ok, bad).toBe(false);
    }
  });

  it("title: integer 1-50 only", () => {
    expect(validateTitle("26")).toEqual({ ok: true, value: 26 });
    expect(validateTitle("1")).toMatchObject({ ok: true });
    expect(validateTitle("50")).toMatchObject({ ok: true });
    for (const bad of ["0", "51", "99", "-1", "2.5", "026", "abc", "", null]) {
      expect(validateTitle(bad).ok, String(bad)).toBe(false);
    }
  });

  it("part: 1-8 letters/digits", () => {
    expect(validatePart("1")).toMatchObject({ ok: true });
    expect(validatePart("701A")).toMatchObject({ ok: true });
    for (const bad of ["", "1.2", "123456789", "1/2", "../1"]) expect(validatePart(bad).ok, bad).toBe(false);
  });

  it("section: needs a digit and a dot; allowlisted characters", () => {
    for (const good of ["1.224-1", "240.15c3-1", "1.401(a)(9)-1", "531.59"]) expect(validateSection(good).ok, good).toBe(true);
    for (const bad of ["../../x", "1224", "abc.def", "1.2 3", "1.2/3", "1.2;3", "x".repeat(41) + ".1", ""]) {
      expect(validateSection(bad).ok, bad).toBe(false);
    }
  });

  it("date: real date, 2017-01-03 to today+366", () => {
    expect(validateDate("2017-01-03", TODAY)).toMatchObject({ ok: true });
    expect(validateDate("2027-12-12", TODAY)).toMatchObject({ ok: true }); // today + 366
    for (const bad of ["2017-01-02", "2027-12-13", "2026-13-01", "2026-04-31", "20260412", "", null]) {
      expect(validateDate(bad, TODAY).ok, String(bad)).toBe(false);
    }
  });
});

describe("endpoint parsers", () => {
  it("search: uses the first of duplicated single values; agencies repeatable", () => {
    const r = parseSearchParams(sp("q=tips&q=ignored&since=2026-01-01&agency=b-b&agency=a-a&extra=1"), TODAY);
    expect(r).toEqual({ ok: true, value: { q: "tips", since: "2026-01-01", agencies: ["a-a", "b-b"] } });
    expect(parseSearchParams(sp("since=2026-01-01"), TODAY).ok).toBe(false);
  });

  it("versions / section / proposed reject bad input", () => {
    expect(parseVersionsParams(sp("title=26&section=1.224-1"))).toEqual({ ok: true, value: { title: 26, section: "1.224-1" } });
    expect(parseVersionsParams(sp("title=0&section=1.224-1")).ok).toBe(false);
    expect(parseVersionsParams(sp("title=26&section=../../x")).ok).toBe(false);
    expect(parseSectionParams(sp("title=26&part=1&section=1.224-1&date=2026-06-12"), TODAY))
      .toEqual({ ok: true, value: { title: 26, part: "1", section: "1.224-1", date: "2026-06-12" } });
    expect(parseSectionParams(sp("title=26&part=1&section=1.224-1&date=2017-01-02"), TODAY).ok).toBe(false);
    expect(parseSectionParams(sp("title=26&section=1.224-1&date=2026-06-12"), TODAY).ok).toBe(false);
    expect(parseProposedParams(sp("")).ok).toBe(false);
    expect(parseProposedParams(sp("agency=a&agency=b&agency=c&agency=d&agency=e&agency=f")).ok).toBe(false);
  });
});
