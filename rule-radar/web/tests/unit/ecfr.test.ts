import { describe, expect, it } from "vitest";
import { buildSearchUrl, buildSectionUrl, buildVersionsUrl, groupResults, mapSearch, mapVersions } from "../../shared/ecfr";
import { fxJson } from "../helpers";

describe("groupResults / mapSearch (search.json)", () => {
  const r = mapSearch(fxJson("search.json"));

  it("collapses two versions of one section into one item with merged change types", () => {
    expect(r.items).toHaveLength(2);
    const tips = r.items.find((i) => i.id === "26:1.224-1")!;
    expect(tips.changeTypes).toEqual(["effective", "initial"]);
    expect(tips.startsOn).toBe("2026-06-12");
  });

  it("maps the contract example exactly", () => {
    expect(r.items.find((i) => i.id === "26:1.224-1")).toEqual({
      id: "26:1.224-1",
      title: 26, part: "1", section: "1.224-1", appendix: null,
      label: "§ 1.224-1", heading: "Qualified tips.",
      agencyHeading: "Internal Revenue Service, Department of the Treasury",
      partHeading: "Income Taxes",
      startsOn: "2026-06-12",
      changeTypes: ["effective", "initial"],
      removed: false, type: "Section",
      url: "https://www.ecfr.gov/current/title-26/section-1.224-1",
      canRedline: true,
    });
  });

  it("keys an appendix (no section) by appendix and cannot redline it", () => {
    const app = r.items.find((i) => i.appendix === "Appendix B to Part 701")!;
    expect(app.id).toBe("12:Appendix B to Part 701");
    expect(app.section).toBeNull();
    expect(app.canRedline).toBe(false);
  });

  it("sorts by startsOn descending", () => {
    expect(r.items.map((i) => i.startsOn)).toEqual(["2026-11-17", "2026-06-12"]);
  });

  it("reports total rows and truncation honestly", () => {
    expect(r.total).toBe(3);
    expect(r.truncated).toBe(false);
  });

  it("keeps the newest row's fields regardless of input order", () => {
    const rows = (fxJson("search.json") as { results: unknown[] }).results;
    const rev = groupResults([...rows].reverse());
    expect(rev.find((i) => i.id === "26:1.224-1")!.startsOn).toBe("2026-06-12");
    expect(rev.find((i) => i.id === "26:1.224-1")!.changeTypes).toEqual(["initial", "effective"]); // first-appearance order
  });
});

describe("mapSearch (synthetic variants)", () => {
  const r = mapSearch(fxJson("synthetic-search-headings-variants.json"));
  const byId = Object.fromEntries(r.items.map((i) => [i.id, i]));

  it("accepts hierarchy_headings when headings is absent", () => {
    expect(byId["29:531.59"].agencyHeading).toBe("Wage and Hour Division, Department of Labor");
    expect(byId["29:531.59"].partHeading).toBe("Wage Payments Under the Fair Labor Standards Act of 1938");
  });

  it("falls back per field and strips HTML from headings", () => {
    expect(byId["26:1.111-1"].agencyHeading).toBe("Internal Revenue Service, Department of the Treasury");
    expect(byId["26:1.111-1"].partHeading).toBe("Income Taxes");
  });

  it("keeps removed: true and replaces an unsafe url with an ecfr.gov url", () => {
    expect(byId["26:1.111-1"].removed).toBe(true);
    expect(byId["26:1.111-1"].url).toBe("https://www.ecfr.gov/current/title-26/section-1.111-1");
  });

  it("drops rows without a title, puts null startsOn last, ties sorted by id", () => {
    expect(r.items.map((i) => i.id)).toEqual(["26:1.200-1", "29:531.59", "26:1.111-1"]);
    expect(byId["26:1.111-1"].startsOn).toBeNull();
  });

  it("flags truncated when total_count > 100", () => {
    expect(r.total).toBe(250);
    expect(r.truncated).toBe(true);
  });

  it("handles a missing results array", () => {
    expect(mapSearch({}).items).toEqual([]);
    expect(() => mapSearch("nope")).toThrow();
  });
});

describe("mapVersions", () => {
  it("maps versions.json ascending, keeps placeholder names as-is", () => {
    const r = mapVersions(fxJson("versions.json"), "1.224-1");
    expect(r.latestIssueDate).toBe("2026-06-12");
    expect(r.versions).toEqual([
      { date: "2026-04-13", amendmentDate: "2026-04-13", issueDate: "2026-04-13", part: "1", name: "§ 1.224-1   xxx", substantive: true, removed: false },
      { date: "2026-06-12", amendmentDate: "2026-06-12", issueDate: "2026-06-12", part: "1", name: "§ 1.224-1   Qualified tips.", substantive: true, removed: false },
    ]);
  });

  it("filters other identifiers and sorts by date", () => {
    const raw = { content_versions: [
      { date: "2025-01-02", identifier: "1.1-1", part: "1" },
      { date: "2024-01-02", identifier: "1.1-1", part: "1", removed: true },
      { date: "2024-06-01", identifier: "1.1-2", part: "1" },
    ] };
    const r = mapVersions(raw, "1.1-1");
    expect(r.versions.map((v) => v.date)).toEqual(["2024-01-02", "2025-01-02"]);
    expect(r.versions[0].removed).toBe(true);
    expect(r.latestIssueDate).toBeNull();
  });
});

describe("URL builders", () => {
  it("search url carries query, date, agencies, page size and order", () => {
    const u = new URL(buildSearchUrl({ q: "tips & tricks", since: "2025-12-11", agencies: ["a-b", "c"] }));
    expect(u.origin + u.pathname).toBe("https://www.ecfr.gov/api/search/v1/results");
    expect(u.searchParams.get("query")).toBe("tips & tricks");
    expect(u.searchParams.get("last_modified_after")).toBe("2025-12-11");
    expect(u.searchParams.getAll("agency_slugs[]")).toEqual(["a-b", "c"]);
    expect(u.searchParams.get("per_page")).toBe("100");
    expect(u.searchParams.get("order")).toBe("newest_first");
  });

  it("versions and section urls", () => {
    expect(buildVersionsUrl(26, "1.224-1")).toBe("https://www.ecfr.gov/api/versioner/v1/versions/title-26.json?section=1.224-1");
    expect(buildSectionUrl(26, "1", "1.401(a)(9)-1", "2026-06-12")).toBe(
      "https://www.ecfr.gov/api/versioner/v1/full/2026-06-12/title-26.xml?part=1&section=1.401%28a%29%289%29-1",
    );
  });
});
