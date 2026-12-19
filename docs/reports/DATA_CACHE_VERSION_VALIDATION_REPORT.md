# DATA CACHE & VERSION VALIDATION REPORT

- **Files updated:** `assets/js/data/loader.js` (zero UI/CSS/HTML changes), `sw.js` (`CACHE_VERSION`: `v2.96.18-r16` → **`v2.96.18-r17`**)
- **Automated regression test:** `qa/test_data_cache_update.mjs`

---

## 1. Root Cause Confirmed in Baseline
1. `assets/js/data/loader.js` used `fetch(path, { cache: fresh ? 'no-store' : 'force-cache' })`, which allowed returning users to read stale `manifest.json` or stale vocabulary shards silently after a deploy.
2. `manifest()` had no SHA-1 revision comparison against previously seen shards, so a new `manifest.json` could mix with stale cached shards.
3. `data/manifest.json` (`103,590` bytes serialized) exceeded `CACHE_MAX` (`30 KB`), so only smaller index files were stored in `sessionStorage` while shard revisions were never tracked.

## 2. Changes Applied (`loader.js` + `sw.js`)
- **Once-per-session manifest revalidation:** When online, `manifest()` fetches with `cache: 'no-cache'` (conditional revalidation with origin) and sets `manifestRevalidated = true` so subsequent in-page reads reuse memory without redundant requests.
- **SHA-1 revision tracking (`sessionStorage['tw.revs']`):** Compares every `manifest.integrity[path]` SHA-1 hash (~6 KB) against previously seen hashes. Any file whose hash changed is added to `stalePaths`, evicted from `mem` and `sessionStorage['tw.cache:*']`, and fetched with **`cache: 'reload'`**.
- **No silent `force-cache` on data files:** Online fetches use `cache: 'no-cache'` (or `'reload'` for invalidated shards, `'no-store'` for `fresh=true`).
- **Route compatibility preserved:** Existing URL paths (including `data/vocabulary/B.json` and `reading-library.json?v=...`) are kept intact via `baseKey(path)` stripping query strings for cache/revision keys.
- **Offline resilience preserved:** When `navigator.onLine === false`, warm `mem`/`sessionStorage` entries return with `srcMeta[bk] = 'cache'`; uncached resources throw the explicit Vietnamese offline message without leaking fake counts.
- **SW shell update:** Bumped `sw.js` `CACHE_VERSION` to `toeic-workspace-shell-v2.96.18-r17` so returning PWA clients receive the updated `loader.js`. `sw.js` continues to pass through `data/**` requests directly (never caching stale data shards inside the app-shell cache).

## 3. Verified Test Scenarios (`qa/test_data_cache_update.mjs`)
- Stale `tw.revs` + stale cached `A.json` → manifest revalidated (`network`), stale `A.json` evicted, real `A.json` loaded (`allergy-n` present, `stale-a` gone), flagged UK IPAs verified (`valet`, `teleconference`, `inauguration`), total displayed `2.454`.
- Direct fetch spy confirms `manifest.json` uses `cache: 'no-cache'` and invalidated `B.json` uses `cache: 'reload'`.
- Offline mode after warm load serves `manifest` (`srcMeta: 'cache'`, `2454`) and `categories` (`32`).
- Existing IndexedDB/SRS user progress survives reload intact.
- Existing `qa/test_p1a.mjs` verifies offline **without** cache marks all 6 sources `error` with zero leaked fake counts.
