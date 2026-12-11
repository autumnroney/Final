---
name: security-review
description: "Reviews Rule Radar's design and code for security: secrets handling, the proxy allowlist, input validation, rate limiting and abuse of the paid summary endpoint, headers, and dependency risks. Use before first deploy and after any change to functions or dependencies."
---

# Security review

## Checklist
- **Secrets:** Claude key only in Netlify environment variables, read inside functions; never in client bundles, logs or the repo. Search the build output for `sk-ant`.
- **Proxy allowlist:** functions call only `www.ecfr.gov/api/...` and `www.federalregister.gov/api/v1/...` with fixed paths; user input only fills validated parameters (no open proxy, no SSRF).
- **Input validation:** types, lengths, character allowlists, date formats.
- **Abuse of /api/summary (costs money):** cache by content hash, cap input size, rate-limit per IP, consider requiring the text to match a real eCFR version (server fetches the text itself rather than trusting client text).
- **Headers:** Content-Security-Policy (self + needed font/image hosts), `X-Content-Type-Options`, `Referrer-Policy`, via `netlify.toml` `[[headers]]`.
- **XSS:** regulation text and API data rendered as text, never as HTML (`dangerouslySetInnerHTML` forbidden unless sanitized).
- **Dependencies:** `npm audit`; review third-party components copied from 21st.dev/React Bits before use.
- **Privacy:** no personal data collected; analytics cookie-less.

## Output
`team/workspace/05-architecture/security-review.md`: findings with severity and owner.
