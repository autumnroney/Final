// GET /api/proposed: Federal Register proposed rules open for comment (api-contracts.md section 5).
import type { Config, Context } from "@netlify/functions";
import { todayISO } from "../../shared/dates";
import type { ProposedResponse } from "../../shared/types";
import { parseProposedParams } from "../../shared/validate";
import { errorResponse, guardMethod, success, withErrors } from "../../server/http";
import { loadProposed } from "../../server/loaders";

const handle = withErrors("proposed", async (req) => {
  const bad = guardMethod(req, ["GET"]);
  if (bad) return bad;
  const parsed = parseProposedParams(new URL(req.url).searchParams);
  if (!parsed.ok) return errorResponse("bad_request", parsed.message, { req });

  const today = todayISO();
  const { agencies } = parsed.value;
  const { body, meta } = await loadProposed(agencies, today);
  const res: ProposedResponse = { agencies, asOf: today, items: body.items, meta };
  return success(res, req);
});

export default async (req: Request, _context: Context): Promise<Response> => handle(req);

export const config: Config = { path: "/api/proposed" };
