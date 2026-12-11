// shared/fr.ts: Federal Register URL builder and mapper (api-contracts.md section 5).

import type { ISODate, ProposedRule } from "./types";

export const FR_ORIGIN = "https://www.federalregister.gov";
export const PROPOSED_PER_PAGE = 50;
export const PROPOSED_FIELDS = [
  "title",
  "abstract",
  "comments_close_on",
  "html_url",
  "publication_date",
  "agencies",
  "document_number",
] as const;

/** Proposed rules from these agencies whose comment period is open on `today` (server-side condition). */
export function buildProposedUrl(agencies: readonly string[], today: ISODate): string {
  const p = new URLSearchParams();
  p.append("conditions[type][]", "PRORULE");
  p.append("conditions[comment_date][gte]", today);
  for (const a of agencies) p.append("conditions[agencies][]", a);
  p.set("per_page", String(PROPOSED_PER_PAGE));
  p.set("order", "newest");
  // The default field set does not include comments_close_on, so always ask for fields explicitly.
  for (const f of PROPOSED_FIELDS) p.append("fields[]", f);
  return `${FR_ORIGIN}/api/v1/documents.json?${p}`;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const isoDay = (v: unknown): ISODate | null => (typeof v === "string" && ISO_DAY.test(v.trim()) ? v.trim() : null);

/** Map one raw result; null if it lacks what the card needs (document number, title, close date). */
function toProposed(raw: unknown): ProposedRule | null {
  if (!isObj(raw)) return null;
  const documentNumber = typeof raw.document_number === "string" ? raw.document_number.trim() : "";
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  const commentsCloseOn = isoDay(raw.comments_close_on);
  if (!documentNumber || !title || !commentsCloseOn) return null;
  const agencies = Array.isArray(raw.agencies)
    ? raw.agencies
        .map((a) => (isObj(a) && typeof a.name === "string" ? a.name.trim() : ""))
        .filter((n) => n !== "")
    : [];
  const htmlUrl = typeof raw.html_url === "string" ? raw.html_url : "";
  const abstract = typeof raw.abstract === "string" && raw.abstract.trim() !== "" ? raw.abstract.trim() : null;
  return {
    documentNumber,
    title,
    abstract,
    agencyName: agencies.length ? agencies[agencies.length - 1] : "",
    agencies,
    publicationDate: isoDay(raw.publication_date) ?? "",
    commentsCloseOn,
    url: htmlUrl.startsWith(`${FR_ORIGIN}/`) ? htmlUrl : null,
  };
}

/** Keep open comment periods (close date >= today) and sort: closing soonest first, then newest published. */
export function filterOpen(items: readonly ProposedRule[], today: ISODate): ProposedRule[] {
  return items
    .filter((d) => d.commentsCloseOn >= today)
    .sort((a, b) => {
      if (a.commentsCloseOn !== b.commentsCloseOn) return a.commentsCloseOn < b.commentsCloseOn ? -1 : 1;
      if (a.publicationDate !== b.publicationDate) return a.publicationDate > b.publicationDate ? -1 : 1;
      return 0;
    });
}

export function mapProposed(raw: unknown, today: ISODate): ProposedRule[] {
  if (!isObj(raw)) throw new TypeError("Federal Register: response is not an object");
  const results = Array.isArray(raw.results) ? raw.results : [];
  const mapped = results.map(toProposed).filter((d): d is ProposedRule => d !== null);
  return filterOpen(mapped, today);
}
