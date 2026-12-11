// GET /api/config: feature flags (api-contracts.md section 6). No upstream, no Blobs.
import type { Config, Context } from "@netlify/functions";
import type { ConfigResponse } from "../../shared/types";
import { summariesEnabled } from "../../server/env";
import { warroomEnabled } from "../../server/warroom";
import { guardMethod, json, withErrors } from "../../server/http";

const handle = withErrors("config", async (req) => {
  const bad = guardMethod(req, ["GET"]);
  if (bad) return bad;
  const res: ConfigResponse = { summaries: summariesEnabled(), warroom: warroomEnabled() };
  return json(res, { status: 200, policy: "no-store", req });
});

export default async (req: Request, _context: Context): Promise<Response> => handle(req);

export const config: Config = { path: "/api/config" };
