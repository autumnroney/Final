import { describe, expect, it } from "vitest";
import { AGENCY_NAMES, changeLabel, findPreset, PRESETS } from "../../shared/presets";
import { validateAgencies, validateQuery } from "../../shared/validate";

describe("presets", () => {
  it("loads Cora's six presets with valid queries and agency lists", () => {
    expect(PRESETS.map((p) => p.id)).toEqual(["tips", "food", "drones", "cu", "invest", "consumer"]);
    for (const p of PRESETS) {
      expect(validateQuery(p.query).ok, p.id).toBe(true);
      expect(validateAgencies(p.ecfrAgencies, 1).ok, p.id).toBe(true);
      expect(validateAgencies(p.frAgencies, 1).ok, p.id).toBe(true);
      expect(p.agencies).toEqual(p.ecfrAgencies);
      for (const a of p.ecfrAgencies) expect(AGENCY_NAMES[a], a).toBeTruthy();
    }
  });

  it("findPreset and changeLabel", () => {
    expect(findPreset("tips")?.label).toBe("Restaurants & tipped workers");
    expect(findPreset("nope")).toBeUndefined();
    expect(changeLabel("initial")).toBe("New");
    expect(changeLabel("some_future_type")).toBe("some future type");
  });
});
