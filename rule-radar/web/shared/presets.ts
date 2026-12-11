// shared/presets.ts: topic presets, agency display names and change-type labels.
// Data source: Cora's team/workspace/02-regulations/topic-presets.json, copied to ./data/topic-presets.json.
// Re-copy that file when Cora updates it; the checks below fail loudly (at import time) if it is malformed.

import rawPresets from "./data/topic-presets.json";
import type { ChangeType, Preset } from "./types";

/**
 * Contract `Preset` plus Cora's extra fields.
 * `agencies` (contract field) = the eCFR slugs, for the search call.
 * Use `frAgencies` for /api/proposed: the two lists are identical today but may diverge.
 */
export interface PresetDetail extends Preset {
  ecfrAgencies: string[];
  frAgencies: string[];
  /** e.g. "26 CFR part 1" (display only) */
  cfrRefs: string[];
  /** one-sentence plain-English description */
  why: string;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function slugList(v: unknown, where: string): string[] {
  if (!Array.isArray(v) || v.length < 1 || v.length > 5 || !v.every((s) => typeof s === "string" && SLUG_RE.test(s))) {
    throw new Error(`topic-presets.json: ${where} must be 1-5 agency slugs`);
  }
  return [...v] as string[];
}

function loadPresets(raw: unknown): PresetDetail[] {
  if (!Array.isArray(raw)) throw new Error("topic-presets.json: expected an array");
  const seen = new Set<string>();
  return raw.map((p, i) => {
    if (typeof p !== "object" || p === null) throw new Error(`topic-presets.json: item ${i} is not an object`);
    const o = p as Record<string, unknown>;
    for (const k of ["id", "label", "query"] as const) {
      if (typeof o[k] !== "string" || (o[k] as string).trim() === "") throw new Error(`topic-presets.json: item ${i} needs ${k}`);
    }
    const id = o.id as string;
    if (seen.has(id)) throw new Error(`topic-presets.json: duplicate id ${id}`);
    seen.add(id);
    const ecfrAgencies = slugList(o.ecfrAgencies, `${id}.ecfrAgencies`);
    const frAgencies = slugList(o.frAgencies, `${id}.frAgencies`);
    return {
      id,
      label: o.label as string,
      query: o.query as string,
      agencies: ecfrAgencies,
      ecfrAgencies,
      frAgencies,
      cfrRefs: Array.isArray(o.cfrRefs) ? o.cfrRefs.filter((s): s is string => typeof s === "string") : [],
      why: typeof o.why === "string" ? o.why : "",
    };
  });
}

export const PRESETS: readonly PresetDetail[] = loadPresets(rawPresets);

export function findPreset(id: string | null | undefined): PresetDetail | undefined {
  return id ? PRESETS.find((p) => p.id === id) : undefined;
}

/** Short display names for agency slugs (from the prototype). Unknown slugs: show the slug. */
export const AGENCY_NAMES: Readonly<Record<string, string>> = {
  "internal-revenue-service": "IRS",
  "wage-and-hour-division": "Wage and Hour Division (DOL)",
  "food-and-drug-administration": "FDA",
  "federal-aviation-administration": "FAA",
  "national-credit-union-administration": "NCUA",
  "securities-and-exchange-commission": "SEC",
  "consumer-financial-protection-bureau": "CFPB",
};

/** Labels for eCFR change_types (from the prototype; Wren/Maya may refine the copy). */
export const CHANGE_LABELS: Readonly<Record<string, string>> = {
  effective: "Text changed",
  cross_reference: "Cross-reference",
  effective_cross_reference: "Changed + cross-ref",
  initial: "New",
};

export function changeLabel(t: ChangeType): string {
  return CHANGE_LABELS[t] ?? t.replace(/_/g, " ");
}
