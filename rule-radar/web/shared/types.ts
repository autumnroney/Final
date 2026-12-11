// shared/types.ts: Rule Radar API contract v1. Source of truth: team/workspace/05-architecture/api-contracts.md
// Imported by the React app (src/) and by Netlify Functions (netlify/functions/, server/). No runtime code here.

/** "YYYY-MM-DD" */
export type ISODate = string;
/** ISO 8601 date-time, UTC, e.g. "2026-12-11T14:02:11.000Z" */
export type ISODateTime = string;

export interface Meta {
  fetchedAt: ISODateTime;
  /** true = upstream failed; this is the last good cached copy */
  stale: boolean;
}

// ---------- /api/search ----------
export type ChangeType =
  | "initial"
  | "effective"
  | "cross_reference"
  | "effective_cross_reference"
  | (string & {}); // future upstream values pass through

export interface Change {
  /** `${title}:${section ?? appendix ?? label}`; stable React key */
  id: string;
  title: number;
  part: string | null;
  section: string | null;
  appendix: string | null;
  /** e.g. "§ 1.224-1" or "Appendix B to Part 701" */
  label: string;
  heading: string;
  /** hierarchy_headings.chapter, e.g. "Internal Revenue Service, Department of the Treasury" */
  agencyHeading: string;
  /** hierarchy_headings.part, e.g. "Income Taxes" */
  partHeading: string;
  startsOn: ISODate | null;
  changeTypes: ChangeType[];
  removed: boolean;
  /** "Section" | "Appendix" | other upstream values */
  type: string;
  /** always https://www.ecfr.gov/... */
  url: string;
  /** true when section !== null */
  canRedline: boolean;
}

export interface SearchQuery {
  q: string;
  since: ISODate;
  agencies: string[];
}

export interface SearchResponse {
  query: SearchQuery;
  /** upstream total_count (version rows, not sections) */
  total: number;
  /** total > 100: only the newest 100 rows were grouped */
  truncated: boolean;
  items: Change[];
  meta: Meta;
}

// ---------- /api/versions ----------
export interface Version {
  date: ISODate;
  amendmentDate: ISODate;
  issueDate: ISODate;
  part: string;
  name: string;
  substantive: boolean;
  removed: boolean;
}

export interface VersionsResponse {
  title: number;
  section: string;
  /** ascending by date */
  versions: Version[];
  latestIssueDate: ISODate | null;
  meta: Meta;
}

// ---------- /api/section ----------
export interface SectionResponse {
  title: number;
  part: string;
  section: string;
  date: ISODate;
  /** false = eCFR had no text for this section on this date (paragraphs is []) */
  found: boolean;
  paragraphs: string[];
  meta: Meta;
}

// ---------- /api/proposed ----------
export interface ProposedRule {
  documentNumber: string;
  title: string;
  abstract: string | null;
  /** last listed agency (usually the sub-agency), "" if none */
  agencyName: string;
  agencies: string[];
  publicationDate: ISODate;
  commentsCloseOn: ISODate;
  /** https://www.federalregister.gov/... or null */
  url: string | null;
}

export interface ProposedResponse {
  agencies: string[];
  /** the "today" used for the open-for-comment filter */
  asOf: ISODate;
  /** ascending by commentsCloseOn */
  items: ProposedRule[];
  meta: Meta;
}

// ---------- /api/config ----------
export interface ConfigResponse {
  summaries: boolean;
  /** War Room tab is usable (password + GitHub token set on Netlify) */
  warroom: boolean;
}

// ---------- /api/warroom (owner-only feedback to the agent team) ----------
export interface WarRoomPost {
  /** agent slug from shared/agents.ts, e.g. "orchestrator" */
  agent: string;
  message: string;
  /** where the owner was when they wrote it (page URL incl. query) */
  pageUrl?: string;
  /** follow-up on an existing request instead of a new one */
  issue?: number;
}
export interface WarRoomItem {
  number: number;
  title: string;
  state: "open" | "closed";
  url: string;
  createdAt: string;
  comments: number;
}
export interface WarRoomComment {
  author: string;
  body: string;
  createdAt: string;
  url: string;
}
export interface WarRoomListResponse { items: WarRoomItem[] }
export interface WarRoomThreadResponse { item: WarRoomItem; body: string; comments: WarRoomComment[] }
export interface WarRoomPostResponse { item: WarRoomItem }

// ---------- /api/summary ----------
export interface SummaryRequest {
  title: number;
  part: string;
  section: string;
  /** null = "before it existed" */
  fromDate: ISODate | null;
  toDate: ISODate;
}

export interface SummaryResponse {
  /** plain text; paragraphs separated by "\n\n" */
  summary: string;
  model: string;
  cached: boolean;
  /** e.g. "26 CFR § 1.224-1" */
  citation: string;
  fromDate: ISODate | null;
  toDate: ISODate;
}

// ---------- errors ----------
export type ErrorCode =
  | "bad_request"
  | "not_found"
  | "method_not_allowed"
  | "payload_too_large"
  | "rate_limited"
  | "internal"
  | "upstream_unavailable"
  | "upstream_timeout"
  | "summaries_disabled"
  | "summary_failed"
  | "unauthorized"
  | "warroom_disabled";

export interface ApiError {
  error: {
    code: ErrorCode;
    message: string;
    /** only with rate_limited */
    retryAfterSeconds?: number;
  };
}

// ---------- diff (shared/diff.ts, runs in the browser) ----------
export interface DiffPart {
  t: "same" | "ins" | "del";
  text: string;
}

export type DiffBlock =
  | { kind: "same"; text: string }
  | { kind: "added"; text: string }
  | { kind: "removed"; text: string }
  | { kind: "edited"; parts: DiffPart[] };

export interface DiffStats {
  /** words added */
  added: number;
  /** words removed */
  removed: number;
  editedParas: number;
}

export interface DiffResult {
  blocks: DiffBlock[];
  stats: DiffStats;
  /** true when a size guard replaced a fine-grained diff with whole removed/added blocks */
  coarse: boolean;
}

// ---------- presets (shared/presets.ts) ----------
export interface Preset {
  id: string;
  label: string;
  query: string;
  /** eCFR and Federal Register agency slugs (1-5) */
  agencies: string[];
}
