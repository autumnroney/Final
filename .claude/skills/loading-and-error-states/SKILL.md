---
name: loading-and-error-states
description: "Implements Rule Radar's loading, empty, partial, error and success states exactly as Maya specified: skeletons, retry actions, stale-data notices and announcements. Use for every data-driven component."
---

# Loading and error states

## Implementation
- Each data hook returns `{ status: "idle" | "loading" | "success" | "empty" | "error", data, error, isStale, retry }`.
- Show a skeleton after ~300–400ms of loading (avoid flashes for fast cache hits), shaped like the final content.
- Keep the previous data visible while refetching; dim slightly.
- Errors use Maya's microcopy keys (`team/workspace/03-ux/microcopy.md`) and a Retry button.
- Stale cache (from the function's `stale` flag): small notice "Showing saved data from <time>; the eCFR is not responding."
- Announce status changes via a polite live region.
- Abort in-flight requests when inputs change (no race conditions showing old results).

## Done when
Every cell of the state matrix in `team/workspace/03-ux/states.md` is implemented and visible in a test or story.
