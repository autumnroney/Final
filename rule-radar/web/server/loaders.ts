// server/loaders.ts: cached upstream loaders, one per data type. NODE-ONLY.
// Functions call these; /api/summary (Sage) must reuse loadVersions + loadSection so it shares the
// same cache entries (api-contracts.md section 7, steps 3 and 5).

import { buildSearchUrl, buildSectionUrl, buildVersionsUrl, mapSearch, mapVersions } from "../shared/ecfr";
import { buildProposedUrl, filterOpen, mapProposed } from "../shared/fr";
import type { Change, ISODate, Meta, ProposedRule, SearchQuery, Version } from "../shared/types";
import type { SectionParams } from "../shared/validate";
import { cached, cacheKey, sha256Hex } from "./cache";
import { fetchUpstream, parseUpstreamJson, UpstreamError } from "./upstream";
import { sectionXmlToParagraphs, XmlParseError } from "./xml";

export interface Loaded<T> {
  body: T;
  meta: Meta;
}

// ---------- search ----------

export interface SearchBody {
  total: number;
  truncated: boolean;
  items: Change[];
}

export function loadSearch(query: SearchQuery): Promise<Loaded<SearchBody>> {
  return cached<SearchBody>({
    store: "ecfr-cache",
    key: cacheKey("search", `${query.q.toLowerCase()}|${query.since}|${query.agencies.join(",")}`),
    load: async () => {
      const res = await fetchUpstream(buildSearchUrl(query));
      if (res.status === 404) throw new UpstreamError("unavailable", "search endpoint returned 404", 404);
      return mapSearch(parseUpstreamJson(res.text));
    },
  });
}

// ---------- versions ----------

export interface VersionsBody {
  versions: Version[];
  latestIssueDate: ISODate | null;
}

export function loadVersions(title: number, section: string): Promise<Loaded<VersionsBody>> {
  return cached<VersionsBody>({
    store: "ecfr-cache",
    key: cacheKey("versions", `${title}|${section}`),
    load: async () => {
      const res = await fetchUpstream(buildVersionsUrl(title, section));
      if (res.status === 404) throw new UpstreamError("not_found", "no such title/section", 404);
      return mapVersions(parseUpstreamJson(res.text), section);
    },
  });
}

// ---------- section ----------

export interface SectionBody {
  found: boolean;
  paragraphs: string[];
}

export function loadSection(p: SectionParams): Promise<Loaded<SectionBody>> {
  return cached<SectionBody>({
    store: "ecfr-cache",
    key: cacheKey("section", `${p.title}|${p.part}|${p.section}|${p.date}`),
    load: async () => {
      const res = await fetchUpstream(buildSectionUrl(p.title, p.part, p.section, p.date), {
        accept: "application/xml, text/xml;q=0.9",
      });
      // 404 = the section did not exist on that date: a valid, cacheable "empty" answer.
      if (res.status === 404) return { found: false, paragraphs: [] };
      try {
        return { found: true, paragraphs: sectionXmlToParagraphs(res.text) };
      } catch (err) {
        if (err instanceof XmlParseError) throw new UpstreamError("unavailable", "section XML unparseable");
        throw err;
      }
    },
  });
}

// ---------- proposed ----------

export interface ProposedBody {
  items: ProposedRule[];
}

/** Items are re-filtered against `today` on every return, so a stale copy never shows closed periods. */
export async function loadProposed(agencies: string[], today: ISODate): Promise<Loaded<ProposedBody>> {
  const agencyKey = agencies.join(",");
  const latestKey = `proposed:v1:latest:${sha256Hex(agencyKey)}`;
  const r = await cached<ProposedBody>({
    store: "fr-cache",
    key: cacheKey("proposed", `${today}|${agencyKey}`),
    // Stored as a full copy (not a key reference): one read on the failure path.
    alsoWriteKeys: [latestKey],
    staleFallbackKeys: [latestKey],
    load: async () => {
      const res = await fetchUpstream(buildProposedUrl(agencies, today));
      if (res.status === 404) throw new UpstreamError("unavailable", "documents endpoint returned 404", 404);
      return { items: mapProposed(parseUpstreamJson(res.text), today) };
    },
  });
  return { body: { items: filterOpen(r.body.items, today) }, meta: r.meta };
}
