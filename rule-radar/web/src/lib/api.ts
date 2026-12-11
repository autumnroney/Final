// Typed client per api-contracts.md §8. Components never call fetch directly.
import type {
  ApiError, ConfigResponse, ErrorCode, ProposedResponse, SearchResponse, SectionResponse,
  SummaryRequest, SummaryResponse, VersionsResponse,
  WarRoomListResponse, WarRoomPost, WarRoomPostResponse, WarRoomThreadResponse,
} from "@shared/types";

export class ApiClientError extends Error {
  status: number;
  code: ErrorCode;
  retryAfterSeconds?: number;
  constructor(status: number, code: ErrorCode, message: string, retryAfterSeconds?: number) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, init);
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiClientError(0, "upstream_unavailable", "Network error");
  }
  if (!res.ok) {
    let body: ApiError | null = null;
    try { body = (await res.json()) as ApiError; } catch { /* not JSON */ }
    const err = body?.error;
    throw new ApiClientError(res.status, err?.code ?? "internal", err?.message ?? res.statusText, err?.retryAfterSeconds);
  }
  return (await res.json()) as T;
}

const qs = (o: Record<string, string | number | string[] | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) v.forEach((x) => p.append(k, x));
    else p.set(k, String(v));
  }
  return p.toString();
};

export const getConfig = (signal?: AbortSignal) => request<ConfigResponse>("/api/config", { signal });

export const search = (params: { q: string; since: string; agencies: string[] }, signal?: AbortSignal) =>
  request<SearchResponse>(`/api/search?${qs({ q: params.q, since: params.since, agency: params.agencies })}`, { signal });

export const getVersions = (title: number, section: string, signal?: AbortSignal) =>
  request<VersionsResponse>(`/api/versions?${qs({ title, section })}`, { signal });

export const getSection = (title: number, part: string, section: string, date: string, signal?: AbortSignal) =>
  request<SectionResponse>(`/api/section?${qs({ title, part, section, date })}`, { signal });

export const getProposed = (agencies: string[], signal?: AbortSignal) =>
  request<ProposedResponse>(`/api/proposed?${qs({ agency: agencies })}`, { signal });

export const postSummary = (body: SummaryRequest, signal?: AbortSignal) =>
  request<SummaryResponse>("/api/summary", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal,
  });

// ---------- War Room (owner only; password sent as a header, never in the URL) ----------
const wr = (key: string) => ({ "X-WarRoom-Key": key });

export const warroomList = (key: string, signal?: AbortSignal) =>
  request<WarRoomListResponse>("/api/warroom", { headers: wr(key), signal });

export const warroomThread = (key: string, issue: number, signal?: AbortSignal) =>
  request<WarRoomThreadResponse>(`/api/warroom?issue=${issue}`, { headers: wr(key), signal });

export const warroomPost = (key: string, body: WarRoomPost) =>
  request<WarRoomPostResponse>("/api/warroom", {
    method: "POST",
    headers: { ...wr(key), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
