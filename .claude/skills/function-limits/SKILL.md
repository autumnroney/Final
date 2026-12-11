---
name: function-limits
description: "Keeps Rule Radar's Netlify Functions inside platform limits (execution time, memory, payload size, scheduled-function limits) and gives patterns for slow upstreams like eCFR and Claude. Use when designing functions, when a function times out, or before adding long-running work."
---

# Function limits

## Know the current numbers
Netlify changes limits over time and by plan. Before designing, read the limits section of the Functions docs (https://docs.netlify.com/build/functions/overview/ and linked pages; append `.md` for markdown) and record them, with the date, in `team/workspace/05-architecture/budgets.md`. Historically: synchronous functions time out after about 10 seconds by default, background functions can run for several minutes (around 15), and scheduled functions have a short limit (around 30 seconds). Verify these.

## Patterns for slow work
- **Cache first** (Blobs): most requests never reach eCFR.
- **One upstream call per request**; let the browser make parallel calls (old text and new text separately).
- **Timeouts on fetch** (AbortSignal.timeout) shorter than the function limit, returning a clean 502 with a retry hint.
- **Claude summaries:** keep input small (only the changed section), low effort, and stream the response if it may approach the limit; or use a background function that writes the result to Blobs while the app polls.
- **Big XML:** always request a single section, never a whole title.
