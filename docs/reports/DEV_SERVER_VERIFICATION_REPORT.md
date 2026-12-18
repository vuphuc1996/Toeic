# DEV SERVER VERIFICATION REPORT

- **Repository:** `vuphuc1996/Toeic` (Branch target: `candidate`)
- **Reference Baseline Commit:** `12f2a37387370c2c9ffe78142db52a7d52574cf7`
- **Local Git Verification Status:** `NOT_VERIFIED` (`/app/applet` không chứa thư mục `.git`; lệnh `git status --short && git branch --show-current && git rev-parse HEAD` trả về `fatal: not a git repository (or any of the parent directories): .git`)
- **DATA_TREE_SHA256:** `e588de6166df55fc8f8553403a9607c9102ad817f7fb8a9ea2836a765e5856f0` (`89` files in `data/**`, untouched)
- **Overall Status:** `PASS`

---

## 1. Root Cause & Fix Applied in `server.mjs`

- **File:** `server.mjs` (lines 61–80)
- **SHA256 (`server.mjs`):** `48a9fb56fd6c6a679ab2d4017fd39d94a6454f799492f0de2c3bee9c61ab2715`
- **Root Cause:**
  1. `res.end(data)` previously transmitted full response payload even on `HEAD` requests instead of terminating headers-only responses cleanly.
  2. `server.mjs` lacked `SIGTERM` and `SIGINT` handlers; with Node HTTP keep-alive connections open (`Keep-Alive: timeout=5`), rapid restarts could delay socket release on port `3000`.
- **Fix:**
  1. Updated `server.mjs` line 65 to `res.end(req.method === 'HEAD' ? undefined : data);`.
  2. Added `SIGTERM` / `SIGINT` shutdown handler (`server.closeAllConnections?.()`, `server.close(() => process.exit(0))`, unreffed 500ms fallback) on lines 73–79.
  3. Verified existing path-normalization & traversal protection (`path.resolve(ROOT, rel)` + `!fullPath.startsWith(ROOT + path.sep) && fullPath !== ROOT` -> `403 Forbidden`), `/Toeic/` subpath stripping (lines 36–38), `/` -> `/index.html` mapping (line 39), and MIME map (`html`, `js`, `mjs`, `css`, `json`, `webmanifest`, `svg`, `png`, `jpg`, `webp`, `ico`, `txt`, `md`).

---

## 2. Verification Commands & Real HTTP Evidence

### A. Managed Dev Server on Port `3000`
- Process check (`ps aux`) confirmed `node server.mjs` managed by container control-plane on port `3000`, followed by platform `restart_dev_server` (`Dev server restarted successfully`).
- Commands executed (`Exit Code: 0`):
  - `curl -sS -D - -o /dev/null http://127.0.0.1:3000/` -> `HTTP/1.1 200 OK`, `Content-Type: text/html; charset=utf-8`, `Cache-Control: no-store`
  - `curl -sS -I http://127.0.0.1:3000/` -> `HTTP/1.1 200 OK`, `Content-Type: text/html; charset=utf-8`
  - `curl -sS -o /dev/null -w "GET /Toeic/ => %{http_code} %{content_type}\n" http://127.0.0.1:3000/Toeic/` -> `200 text/html; charset=utf-8`
  - `curl -sS -o /dev/null -w "GET /assets/js/app.js => %{http_code} %{content_type}\n" http://127.0.0.1:3000/assets/js/app.js` -> `200 application/javascript; charset=utf-8`
  - `curl -sS -o /dev/null -w "GET /assets/css/components.css => %{http_code} %{content_type}\n" http://127.0.0.1:3000/assets/css/components.css` -> `200 text/css; charset=utf-8`
  - `curl --path-as-is -sS -o /dev/null -w "TRAVERSAL /../package.json => %{http_code}\n" http://127.0.0.1:3000/../package.json` -> `403`

### B. Isolated Spawn & `SIGTERM` Graceful Exit Check on Port `3099`
- Alternate port `3099` used to verify `PORT=3099 node server.mjs` startup and `SIGTERM` termination without disrupting port `3000`.
- Result (`Exit Code: 0`):
  - `stdout`: `'TOEIC Dictionary dev server listening on http://0.0.0.0:3099'`
  - `GET /`: `200`, `text/html; charset=utf-8`, `1523` bytes
  - `HEAD /`: `200`, `0` body bytes
  - `GET /Toeic/`: `200`
  - `GET /assets/js/app.js`: `200`, `application/javascript; charset=utf-8`
  - `GET /assets/css/components.css`: `200`, `text/css; charset=utf-8`
  - `SIGTERM` exit: `{ code: 0, sig: null, ms: 8 }` (no hung sockets or orphan process).

### C. Browser Render on `http://127.0.0.1:3000/`
- Headless Chromium check (`Exit Code: 0`): `{ status: 200, title: 'Chào mừng · TOEIC Dictionary', htmlLen: 22549, errs: [] }`.
