---
name: netlify-config
description: "Writes and maintains Rule Radar's netlify.toml for a Vite React app with Functions: build command, publish directory, functions directory, SPA fallback, headers and dev settings. Use when setting up or changing the site's Netlify configuration."
---

# netlify.toml

## Starting point
```toml
[build]
  command = "npm run build"
  publish = "dist"            # Vite's output folder

[functions]
  directory = "netlify/functions"
  node_bundler = "esbuild"

# SPA fallback: send unknown paths to the app. Keep it last.
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    # Content-Security-Policy = "..."  (from Archer's security review)
```

## Notes
- Functions declare their own routes with `export const config = { path: "/api/..." }`; confirm with `netlify dev` (or the Vite plugin) that `/api/*` reaches the functions and isn't swallowed by the SPA fallback.
- If the app lives in a subfolder of the repo, set `base` in `[build]`.
- Check the current docs (https://docs.netlify.com/build/configure-builds/file-based-configuration/) before adding less common settings; append `.md` to Netlify doc URLs for a markdown version.
