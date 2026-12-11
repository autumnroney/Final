import { describe, expect, it } from "vitest";
import { buildProposedUrl, filterOpen, mapProposed } from "../../shared/fr";
import { fxJson } from "../helpers";

const TODAY = "2026-12-11";

describe("mapProposed", () => {
  it("keeps only open comment periods (fr.json) and maps the contract example", () => {
    expect(mapProposed(fxJson("fr.json"), TODAY)).toEqual([
      {
        documentNumber: "2026-24839",
        title: "Federal Scholarship Tax Credit; Hearing",
        abstract: "This document provides a notice of an additional date for the public hearing on the notice of proposed rulemaking (REG-117199-25).",
        agencyName: "Internal Revenue Service",
        agencies: ["Treasury Department", "Internal Revenue Service"],
        publicationDate: "2026-12-08",
        commentsCloseOn: "2027-01-15",
        url: "https://www.federalregister.gov/documents/2026/12/08/2026-24839/federal-scholarship-tax-credit-hearing",
      },
    ]);
  });

  it("sorts by close date, then newest publication; keeps closes-today; drops missing close date", () => {
    const items = mapProposed(fxJson("synthetic-fr-mixed.json"), TODAY);
    expect(items.map((d) => d.documentNumber)).toEqual(["2026-30004", "2026-30002", "2026-30003", "2026-30001"]);
  });

  it("nulls non-federalregister.gov URLs and blank abstracts; drops empty agency names", () => {
    const items = mapProposed(fxJson("synthetic-fr-mixed.json"), TODAY);
    const d2 = items.find((d) => d.documentNumber === "2026-30002")!;
    const d3 = items.find((d) => d.documentNumber === "2026-30003")!;
    expect(d3.url).toBeNull();
    expect(d2.abstract).toBeNull();
    expect(d2.agencies).toEqual(["Health and Human Services Department", "Food and Drug Administration"]);
    expect(d2.agencyName).toBe("Food and Drug Administration");
    expect(d3.agencyName).toBe("");
  });

  it("filterOpen re-applies the date filter to stale data", () => {
    const items = mapProposed(fxJson("synthetic-fr-mixed.json"), TODAY);
    expect(filterOpen(items, "2027-01-11").map((d) => d.documentNumber)).toEqual(["2026-30001"]);
  });

  it("rejects a non-object body", () => {
    expect(() => mapProposed([], TODAY)).toThrow();
  });
});

describe("buildProposedUrl", () => {
  it("asks for PRORULE, open comment dates, agencies and explicit fields", () => {
    const u = new URL(buildProposedUrl(["internal-revenue-service", "wage-and-hour-division"], TODAY));
    expect(u.origin + u.pathname).toBe("https://www.federalregister.gov/api/v1/documents.json");
    expect(u.searchParams.getAll("conditions[type][]")).toEqual(["PRORULE"]);
    expect(u.searchParams.get("conditions[comment_date][gte]")).toBe(TODAY);
    expect(u.searchParams.getAll("conditions[agencies][]")).toEqual(["internal-revenue-service", "wage-and-hour-division"]);
    expect(u.searchParams.getAll("fields[]")).toContain("comments_close_on");
    expect(u.searchParams.get("per_page")).toBe("50");
    expect(u.searchParams.get("order")).toBe("newest");
  });
});
