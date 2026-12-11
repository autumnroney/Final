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

// ---------- /api/summary settings (Sage) ----------

export const DEFAULT_MODEL = "claude-opus-5-5";

export interface SummarySettings {
  apiKey: string;
  model: string;
  dailyCap: number;
  /** Claude call timeout; default assumes a 10 s sync function limit minus 3 s (budgets.md; verify). */
  timeoutMs: number;
}

const posInt = (raw: string | undefined, fallback: number) => {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

/** Only call when summariesEnabled() is true. The key stays inside server code; never log it. */
export function summarySettings(env: Env = defaultEnv()): SummarySettings {
  return {
    apiKey: (env.ANTHROPIC_API_KEY ?? "").trim(),
    model: env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL,
    dailyCap: posInt(env.SUMMARY_DAILY_CAP, 100),
    timeoutMs: posInt(env.SUMMARY_TIMEOUT_MS, 7_000),
  };
}
