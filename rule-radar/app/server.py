#!/usr/bin/env python3
"""Rule Radar local server.

Serves the web app from ./static and proxies two free, keyless government APIs:
  /api/ecfr/...  ->  https://www.ecfr.gov/api/...            (eCFR)
  /api/fr/...    ->  https://www.federalregister.gov/api/v1/... (Federal Register)

Responses are cached on disk for 24 hours (both sources update about once a day),
so the app stays polite to the public servers.

Optional: POST /api/summary asks Claude for a plain-English summary of a change.
It is turned on only when the `anthropic` package is installed and credentials
are available (`ant auth login`, or ANTHROPIC_API_KEY).

Run:  python3 server.py          then open http://localhost:8000
"""
import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(HERE, "static")
CACHE_DIR = os.path.join(HERE, ".cache")
CACHE_SECONDS = 24 * 60 * 60
USER_AGENT = "RuleRadar/0.1 (student project)"

UPSTREAMS = {
    "/api/ecfr/": ("https://www.ecfr.gov/api/", ("search/v1/", "versioner/v1/", "admin/v1/")),
    "/api/fr/": ("https://www.federalregister.gov/api/v1/", ("documents.json", "agencies")),
}

MODEL = "claude-opus-5-5"
SUMMARY_PROMPT = """You explain changes to US federal regulations to small business owners and students.

Below are two versions of {citation} ("{heading}"): the text in force on {old_date} and on {new_date}.
{old_note}
In 2 to 4 short sentences of plain English, say what changed, who is most affected, and anything someone should do about it.
Do not give legal advice and do not invent details that are not in the text.

<old_version>
{old}
</old_version>

<new_version>
{new}
</new_version>"""


def _cache_path(url):
    return os.path.join(CACHE_DIR, hashlib.sha256(url.encode()).hexdigest())


def fetch_cached(url):
    """Return (status, content_type, body) for url, using a 24h disk cache."""
    os.makedirs(CACHE_DIR, exist_ok=True)
    path = _cache_path(url)
    if os.path.exists(path) and time.time() - os.path.getmtime(path) < CACHE_SECONDS:
        with open(path + ".type") as f:
            ctype = f.read()
        with open(path, "rb") as f:
            return 200, ctype, f.read()
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept-Encoding": "identity"})
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            body = resp.read()
            ctype = resp.headers.get("Content-Type", "application/octet-stream")
    except urllib.error.HTTPError as e:
        return e.code, e.headers.get("Content-Type", "text/plain"), e.read()
    except (urllib.error.URLError, TimeoutError) as e:
        return 502, "application/json", json.dumps({"error": f"Could not reach {url}: {e}"}).encode()
    with open(path, "wb") as f:
        f.write(body)
    with open(path + ".type", "w") as f:
        f.write(ctype)
    return 200, ctype, body


def make_claude_client():
    try:
        import anthropic
    except ImportError:
        return None, "Install the SDK to turn on summaries: pip install anthropic"
    try:
        return anthropic.Anthropic(), None
    except Exception as e:  # no credentials found
        return None, f"No Claude credentials found ({e}). Run `ant auth login` or set ANTHROPIC_API_KEY."


CLAUDE, CLAUDE_REASON = make_claude_client()
SUMMARY_CACHE = {}


def summarize(payload):
    import anthropic

    key = hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()
    if key in SUMMARY_CACHE:
        return SUMMARY_CACHE[key]
    old = (payload.get("old") or "").strip()
    prompt = SUMMARY_PROMPT.format(
        citation=payload.get("citation", "this section"),
        heading=payload.get("heading", ""),
        old_date=payload.get("old_date") or "the earlier date",
        new_date=payload.get("new_date") or "the later date",
        old_note="" if old else "The section did not exist in the earlier version; it is new.\n",
        old=old or "(no text: the section did not exist yet)",
        new=(payload.get("new") or "").strip() or "(no text: the section was removed)",
    )
    try:
        response = CLAUDE.beta.messages.create(
            model=MODEL,
            max_tokens=16000,
            output_config={"effort": "low"},
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
            messages=[{"role": "user", "content": prompt}],
        )
    except anthropic.RateLimitError:
        return {"error": "Claude is rate limited right now. Try again in a minute."}
    except anthropic.APIStatusError as e:
        return {"error": f"Claude API error {e.status_code}: {e.message}"}
    except anthropic.APIConnectionError:
        return {"error": "Could not connect to the Claude API."}
    except TypeError as e:  # raised when no API key or `ant auth login` profile is found
        if "authentication" not in str(e):
            raise
        return {"error": "No Claude credentials found. Run `ant auth login` or set ANTHROPIC_API_KEY, then restart the server."}
    if response.stop_reason == "refusal":
        return {"error": "Claude declined to summarize this change."}
    text = "".join(b.text for b in response.content if b.type == "text").strip()
    result = {"summary": text, "model": response.model}
    SUMMARY_CACHE[key] = result
    return result


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=STATIC, **kwargs)

    def _send(self, status, ctype, body):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _json(self, status, obj):
        self._send(status, "application/json", json.dumps(obj).encode())

    def do_GET(self):
        if self.path == "/api/config":
            return self._json(200, {"summaries": CLAUDE is not None, "summaries_reason": CLAUDE_REASON})
        for prefix, (base, allowed) in UPSTREAMS.items():
            if self.path.startswith(prefix):
                rest = self.path[len(prefix):]
                if not rest.startswith(allowed) or ".." in rest:
                    return self._json(400, {"error": "Path not allowed"})
                status, ctype, body = fetch_cached(base + rest)
                return self._send(status, ctype, body)
        return super().do_GET()

    def do_POST(self):
        if self.path != "/api/summary":
            return self._json(404, {"error": "Not found"})
        if CLAUDE is None:
            return self._json(503, {"error": CLAUDE_REASON})
        length = int(self.headers.get("Content-Length", 0))
        if length > 400_000:
            return self._json(413, {"error": "Section too long to summarize"})
        try:
            payload = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            return self._json(400, {"error": "Bad JSON"})
        result = summarize(payload)
        self._json(502 if "error" in result else 200, result)

    def log_message(self, fmt, *args):
        sys.stderr.write("[rule-radar] " + (fmt % args) + "\n")


if __name__ == "__main__":
    port = int(os.environ.get("PORT", sys.argv[1] if len(sys.argv) > 1 else 8000))
    print(f"Rule Radar running at http://localhost:{port}")
    print("Claude summaries: " + ("on" if CLAUDE else f"off ({CLAUDE_REASON})"))
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
