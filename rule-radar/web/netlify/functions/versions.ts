// GET /api/versions: version history of one section (api-contracts.md section 3).
import type { Config, Context } from "@netlify/functions";
import type { VersionsResponse } from "../../shared/types";
import { parseVersionsParams } from "../../shared/validate";
import { errorResponse, guardMethod, success, withErrors } from "../../server/http";
import { loadVersions } from "../../server/loaders";

const handle = withErrors("versions", async (req) => {
  const bad = guardMethod(req, ["GET"]);
  if (bad) return bad;
  const parsed = parseVersionsParams(new URL(req.url).searchParams);
  if (!parsed.ok) return errorResponse("bad_request", parsed.message, { req });

  const { title, section } = parsed.value;
  const { body, meta } = await loadVersions(title, section);
  const res: VersionsResponse = { title, section, ...body, meta };
  return success(res, req);
});

export default async (req: Request, _context: Context): Promise<Response> => handle(req);

export const config: Config = { path: "/api/versions" };
