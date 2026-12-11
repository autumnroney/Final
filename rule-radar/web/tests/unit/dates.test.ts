import { describe, expect, it } from "vitest";
import { addDays, isISODate, todayISO } from "../../shared/dates";

describe("dates", () => {
  it("todayISO uses America/New_York, not UTC", () => {
    // 02:00 UTC on Dec 12 is still Dec 11 in New York.
    expect(todayISO(new Date("2026-12-12T02:00:00Z"))).toBe("2026-12-11");
    expect(todayISO(new Date("2026-12-12T06:00:00Z"))).toBe("2026-12-12");
    // Summer (EDT, UTC-4)
    expect(todayISO(new Date("2026-07-01T03:59:00Z"))).toBe("2026-06-30");
  });

  it("addDays handles month/year/leap boundaries", () => {
    expect(addDays("2026-12-11", -365)).toBe("2025-12-11");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("isISODate rejects impossible dates", () => {
    expect(isISODate("2028-02-29")).toBe(true);
    expect(isISODate("2026-02-29")).toBe(false);
    expect(isISODate("2026-00-10")).toBe(false);
    expect(isISODate(20261211)).toBe(false);
  });
});
