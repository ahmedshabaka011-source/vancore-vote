"""Vancore project vote - stand-alone folder for the office network (stdlib only, Python 3.8+).

  python server.py [--port 8770]      -> http://<this-PC-IP>:8770/
Serves this folder as plain files (index.html = the vote page, site/<slug>/ = project pages, pdf/ = the PDFs),
plus the vote API:
  GET  /api/results   totals + comments (no voter ids)
  POST /api/vote      {"project": slug, "voter": browser id, "comment": text} -> one vote per browser, can be changed
Votes are kept in votes.json (written atomically). The same folder also works on GitHub Pages or any static host:
there the vote page detects that /api is missing and shows the projects + PDFs only.
"""
import json, os, sys, threading, time
from datetime import datetime, timezone
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, unquote

HERE = os.path.dirname(os.path.abspath(__file__))
VOTES = os.path.join(HERE, "votes.json")
PORT = int(sys.argv[sys.argv.index("--port") + 1]) if "--port" in sys.argv else 8770
LOCK = threading.Lock()
REVEAL = "2026-12-14T00:00:00+02:00"      # same as google_backend/Code.gs: voting closes, results open
ADMIN_KEY = os.environ.get("VOTE_KEY", "")   # optional: set VOTE_KEY to peek with /?results&key=...
HIDDEN = {"/votes.json", "/votes.json.tmp", "/server.py"}

def slugs():
    with open(os.path.join(HERE, "projects.json"), encoding="utf-8") as f:
        return [p["slug"] for p in json.load(f)]

def load():
    try:
        with open(VOTES, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {}

def save(v):
    with open(VOTES + ".tmp", "w", encoding="utf-8") as f:
        json.dump(v, f, ensure_ascii=False, indent=1)
    os.replace(VOTES + ".tmp", VOTES)

def revealed():
    return datetime.now(timezone.utc) >= datetime.fromisoformat(REVEAL)

def results(key=""):
    base = {"total": 0, "reveal": REVEAL, "revealed": revealed(), "now": datetime.now(timezone.utc).isoformat()}
    counts = {s: 0 for s in slugs()}; comments = []
    for v in load().values():
        if v["project"] in counts:
            counts[v["project"]] += 1
            if v.get("comment"):
                comments.append({"project": v["project"], "comment": v["comment"], "t": v["t"]})
    comments.sort(key=lambda c: -c["t"])
    base["total"] = sum(counts.values())
    if base["revealed"] or (ADMIN_KEY and key == ADMIN_KEY):
        base.update(counts=counts, comments=comments[:200], preview=not base["revealed"])
    return base


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=HERE, **k)

    def send_json(self, obj, code=200):
        b = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        path = unquote(urlparse(self.path).path)
        if path == "/api/results":
            with LOCK:
                q = dict(x.split("=", 1) for x in urlparse(self.path).query.split("&") if "=" in x)
                return self.send_json(results(unquote(q.get("key", ""))))
        if path in HIDDEN:
            return self.send_error(404)
        return super().do_GET()

    def do_POST(self):
        if urlparse(self.path).path != "/api/vote":
            return self.send_error(404)
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if n > 8000:
                return self.send_json({"error": "too large"}, 413)
            d = json.loads(self.rfile.read(n) or b"{}")
            slug, voter = str(d.get("project", "")), str(d.get("voter", ""))[:64]
            comment = str(d.get("comment", "")).strip()[:500]
        except (ValueError, json.JSONDecodeError):
            return self.send_json({"error": "bad request"}, 400)
        if slug not in slugs() or len(voter) < 8:
            return self.send_json({"error": "bad vote"}, 400)
        if revealed():
            return self.send_json({"error": "closed", "results": results()})
        with LOCK:
            v = load(); v[voter] = {"project": slug, "comment": comment, "t": int(time.time())}; save(v)
            return self.send_json({"ok": True, "results": results()})


if __name__ == "__main__":
    print(f"Vote site on port {PORT}  (Ctrl+C or close this window to stop)", flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), H).serve_forever()
