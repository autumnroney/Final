// GET /api/search: what changed (api-contracts.md section 2).
import type { Config, Context } from "@netlify/functions";
import { todayISO } from "../../shared/dates";
import type { SearchResponse } from "../../shared/types";
import { parseSearchParams } from "../../shared/validate";
import { errorResponse, guardMethod, success, withErrors } from "../../server/http";
import { loadSearch } from "../../server/loaders";

const handle = withErrors("search", async (req) => {
  const bad = guardMethod(req, ["GET"]);
  if (bad) return bad;
  const parsed = parseSearchParams(new URL(req.url).searchParams, todayISO());
  if (!parsed.ok) return errorResponse("bad_request", parsed.message, { req });

  const { body, meta } = await loadSearch(parsed.value);
  const res: SearchResponse = { query: parsed.value, ...body, meta };
  return success(res, req);
});

export default async (req: Request, _context: Context): Promise<Response> => handle(req);

export const config: Config = { path: "/api/search" };
