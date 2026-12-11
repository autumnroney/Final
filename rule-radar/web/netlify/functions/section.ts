// GET /api/section: section text on a date, as paragraphs (api-contracts.md section 4).
import type { Config, Context } from "@netlify/functions";
import { todayISO } from "../../shared/dates";
import type { SectionResponse } from "../../shared/types";
import { parseSectionParams } from "../../shared/validate";
import { errorResponse, guardMethod, success, withErrors } from "../../server/http";
import { loadSection } from "../../server/loaders";

const handle = withErrors("section", async (req) => {
  const bad = guardMethod(req, ["GET"]);
  if (bad) return bad;
  const parsed = parseSectionParams(new URL(req.url).searchParams, todayISO());
  if (!parsed.ok) return errorResponse("bad_request", parsed.message, { req });

  const { body, meta } = await loadSection(parsed.value);
  const res: SectionResponse = { ...parsed.value, ...body, meta };
  return success(res, req);
});

export default async (req: Request, _context: Context): Promise<Response> => handle(req);

export const config: Config = { path: "/api/section" };
