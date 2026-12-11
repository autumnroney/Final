// server/env.ts: environment flags read by functions. NODE-ONLY; never import from src/.
// Minimal version written by Quinn for /api/config. Sage extends it for /api/summary
// (model name, daily cap, ...). Never log or return the key itself.

type Env = Record<string, string | undefined>;

const defaultEnv = (): Env => (typeof process !== "undefined" ? process.env : {});

/** Summaries are on only when SUMMARIES_ENABLED is exactly "true" AND an API key is present. */
export function summariesEnabled(env: Env = defaultEnv()): boolean {
  const key = env.ANTHROPIC_API_KEY;
  return env.SUMMARIES_ENABLED === "true" && typeof key === "string" && key.trim() !== "";
}
