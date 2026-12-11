import { useCallback, useEffect, useState } from "react";

export type AsyncState<T> =
  | { status: "idle" | "loading"; data?: T; error?: undefined }
  | { status: "success"; data: T; error?: undefined }
  | { status: "error"; data?: T; error: unknown };

/** Runs `fn` when `key` changes (null = idle); aborts stale requests. */
export function useAsync<T>(key: string | null, fn: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({ status: "idle" });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (key === null) { setState({ status: "idle" }); return; }
    const ctrl = new AbortController();
    setState((s) => ({ status: "loading", data: s.data }));
    fn(ctrl.signal).then(
      (data) => { if (!ctrl.signal.aborted) setState({ status: "success", data }); },
      (error) => { if (!ctrl.signal.aborted) setState({ status: "error", error }); },
    );
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce]);
  const retry = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, retry };
}
