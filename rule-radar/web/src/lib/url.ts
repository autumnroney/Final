import { useCallback, useEffect, useState } from "react";

// URL is the source of truth (flows.md): ?topic=&q=&since=&agency=&section=title:section&from=&to=&only=1
export type UrlState = Record<"tab" | "topic" | "q" | "since" | "agency" | "section" | "from" | "to" | "only", string>;
const KEYS = ["tab", "topic", "q", "since", "agency", "section", "from", "to", "only"] as const;

function read(): UrlState {
  const p = new URLSearchParams(window.location.search);
  return Object.fromEntries(KEYS.map((k) => [k, p.get(k) ?? ""])) as UrlState;
}

export function useUrlState() {
  const [state, setState] = useState<UrlState>(read);
  useEffect(() => {
    const on = () => setState(read());
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);
  const update = useCallback((patch: Partial<UrlState>, replace = false) => {
    const next = { ...read(), ...patch };
    const p = new URLSearchParams();
    for (const k of KEYS) if (next[k]) p.set(k, next[k]);
    const url = `${window.location.pathname}${p.toString() ? `?${p}` : ""}`;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setState(next);
  }, []);
  return [state, update] as const;
}
