# NHẬT KÝ THAY ĐỔI KIỂM ĐỊNH & VÁ LỖI (CHANGELOG)

## 2026-12-19 — Option 1 P0/P1/P2 Remediation, Static Linter, CI Workflow & SW `r19` (`2026-12-19T08:04:35+00:00`)

- **Git status:** `LOCAL_GIT_UNVERIFIED` | `NOT_COMMITTED` | `NOT_PUSHED` | `BASELINE_REFERENCE: 44e8b7197057dbd246f92b4a2659ebe33d001562` (protected `main` ref: `8c8ade38fab21a0177edc585afb24e12e83adcb0`).
- **Protected assets (unchanged):**
  - `data/**`: `89` files, SHA-256 `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`
  - `assets/listening/**`: `13` files, SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- **P0 — Offline CacheStorage & Quota Honesty:**
  - `assets/js/data/loader.js`: Added `uncachedPaths`/`lastQuotaFlag` tracking in `writeDurableCache()`, explicit `network_uncached` vs `memory_only` source statuses, on-demand `verifyAllCachedSha1()` Web Crypto diagnostic (`DEC-007`), and expanded `getDataCacheInfo()` metadata.
  - `assets/js/modules/screens.js`: Wired `getDataCacheInfo()` & `verifyAllCachedSha1()` into `#/data` with `[data-cache-quota-alert="1"]`, `[data-cache-info="1"]`, `Kiểm tra SHA-1 cache` (`datasha1`), and clear Vietnamese `badge-warn` statuses.
  - `qa/test_data_cache_update.mjs`: Added `5_quota_exceeded_ram_usable_ui_warning_and_idb_intact` and `6_flashcards_cold_start_offline_persistent_profile` (`6/6 PASS`).
- **P1 — `STOR-001` Backup Import Transactional Rollback:**
  - `assets/js/modules/screens.js`: **Fixed real silent-swallow bug caught by Test 6** — `importBackup()` previously called `save()` which caught and swallowed `localStorage.setItem` errors, preventing rollback after IDB commit. Now writes `tw.prefs.v1` strictly inside `try`, snapshots/restores `tw.sessions.mirror.v1`, `tw.sessions.pending.v1`, and `tw.sess.v1`, and surfaces an explicit warning toast if rollback fails.
  - `qa/test_storage_integrity.mjs`: Added `6_stor001_real_import_backup_rollback` (PASS).
- **P1 — `MOCK-001` Review Bank ↔ Progress Consistency:**
  - `assets/js/modules/learn.js`: Converted `evaluateReviewAnswer()` to `async` with `reviewEvaluating` double-click guard, awaiting authoritative `writeProgress(nextProgress)` *before* mutating `ctx.progress`, clearing `p5Wrong`/`mockWrong`, committing Review Bank, or setting `r.answered`; **fixed missing `return await` in `reviewNext()` caught by `test_srs_classification.mjs`**.
  - `assets/js/modules/screens.js`: Gated `persistProgress()` in `rnext` action on `reviewNext(v)` returning truthy.
  - `qa/test_storage_integrity.mjs`: Added `7_mock001_review_bank_progress_consistency` (PASS; deep-clones `afterFailSess` before retry mutation).
- **P1 — `MOCK-002` Mock Test Listening TTS:**
  - `assets/js/modules/shared.js`: Added `opts.includeDialogue` flag (default `true`) to `buildListeningAudioParts()`.
  - `assets/js/modules/learn.js` & `assets/js/modules/screens.js`: Replaced boolean flag with `mkTtsState` (`'idle'|'playing'|'paused'`), decoupled real `pauseSpeak()`/`resumeSpeak()` from exam timer, prevented exam resume from auto-playing audio, deduplicated Part 3/4 Directions/Example/Dialogue across consecutive questions in the same conversation, added `"↻ Phát lại hội thoại"` (`mreplayctx`), stopped TTS on question move/submit/reset/route leave, and surfaced unsupported/error states in `[data-mk-tts-err="1"]`.
  - `qa/test_storage_integrity.mjs`: Added `8_mock002_mock_tts_pause_resume_and_part34_dedup` covering full drained utterances for Part 1 unshuffled order, Part 2 permutation audio order, pause/resume decoupling, Part 3 dedup + replay, route-leave stop, and unsupported TTS UI error (simulated API; real devices `NOT_TESTED`).
- **P2 — Static Lint, CI Workflow & SW Bump (`r18` → `r19`):**
  - `qa/lint.mjs` (new) & `package.json`: Zero-dependency static linter (`npm run lint`) preserving `bun.lock` (`25` runtime JS, `16` QA `.mjs`, `5` core JSON, `0` warnings, `0` errors), refined to ignore object method calls like `deferredPrompt.prompt()` and track brace depth for duplicate action keys in `screens.js`. Kept `npm run build` as syntax check.
  - `.github/workflows/qa.yml` (new): GitHub Actions QA workflow targeting `candidate` only (no deploy, no `main`; not yet executed remotely).
  - `sw.js` & `qa/test_master_task.mjs`: Bumped `CACHE_VERSION` from `r18` to `toeic-workspace-shell-v2.96.18-r19`.
- **Verification Summary:** `npm run build` PASS, `npm run lint` PASS (`0/0`), `qa/run_qa.mjs` PASS (`28/28`, exit 0 — tracked separately), and `13/13` `.mjs` regression suites PASS (all exit 0).

---

## 2026-12-18 — Independent Audit Remediation, Offline CacheStorage & Traceability (`sw.js` `r17` → `r18`)

- **Git status:** `LOCAL_GIT_UNVERIFIED` (no `.git` directory in `/app/applet`); `NO_GITHUB_WORKFLOWS` (no `.github/workflows`).
- **Protected assets (unchanged):**
  - `data/**`: `89` files, SHA-256 `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2` (shell `find ... | LC_ALL=C sort | xargs sha256sum | sha256sum`)
  - `assets/listening/**`: `13` files, SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- **Summary of code & test updates:**
  - `assets/js/data/loader.js`: Durable `CacheStorage` (`toeic-workspace-data-v1`) + `localStorage['tw.data.revs.v1']`, orphaned `tw.cache:*` eviction, atomic text-parse-validate before replace (manifest validator rejects arrays/corrupt JSON while allowing valid `letters` mock manifests), `QuotaExceededError` surfacing, `cacheModeFor()` `'default'` when manifest validated, `await syncIntegrity(j)`, `verifyCachedEntrySha1()`, `getDataCacheInfo()`, `onDataCacheReset()`, and foundation dataset loaders (`OFF-001`, `OFF-003`, `OFF-004`).
  - `sw.js` / `server.mjs` / `assets/js/ui/pwa.js`: Bumped `CACHE_VERSION` to `toeic-workspace-shell-v2.96.18-r18`; set `Cache-Control: no-cache` for `data/*.json` (kept `no-store` for HTML/JS/CSS/SW); updated offline copy honestly.
  - `assets/js/modules/shared.js` / `assets/js/modules/grammar-overrides.js`: Enhanced `formatExplanationHtml()` with `dedupeLetterLines`, slash-separated option group remapping (`B/C/D`), correlative quote/parenthesis protection, and Vietnamese verb lookahead (`thiếu|đều`) (`GRAM-001`); fixed double-correct distractor `'If'`→`'Unless'` and removed raw author draft note in `toeic-part5-inv-cond-q1`; translated causative-verbs-q4 tip to Vietnamese (`GRAM-002`).
  - `assets/js/data/store.js` / `assets/js/data/progress.js` / `assets/js/modules/sessions.js` / `assets/js/modules/screens.js`: Reset `openP=null` on IDB lifecycle events, single-transaction `exportAllStore()`, atomic `{ replace: true }` `restoreAllStore()` with rollback on failed `importBackup`, hardened `validateProgressObj()`, `lastMirrorError` export, `foundationAns: {}` normalization, `onDataCacheReset` letter index invalidation, and schema-rejection mapping to `'unknown'` on `#/data` (`STOR-001`, `STOR-002`).
  - `assets/js/modules/content.js`: Interactive `Nền tảng PRE-A1` tab backed by real `alphabet-sounds.json`, `foundation-listening.json`, `foundation-reading.json` (`ROAD-001`); Reading session persistence (`READ-001`); `speakingLoad()`/`writingLoad()` error tracking, `capturedId` closure fix in `speakingStart()`, and unsaved-writing confirmation modal (`CONT-001`).
  - `assets/js/modules/learn.js`: Hidden `rplay` Speak button (and phonetic on `fill`) pre-answer on `fill`/`vi2en`/`def2en` (`REV-001`); deferred `recordQuestionReview()` in `finalizeMock()` until after `writeProgress()`, clearing matching `p5Wrong`/`mockWrong` keys on Unified Review correct answers (`MOCK-001`); lazy `buildListeningAudioParts()` in `mockPlay()`, `mkTtsPlaying` toggle + `buddyEvent`, and Reading `mockEligible === false` check in `restoreMockPool()` (`MOCK-002`).
  - QA suites: Added `qa/test_grammar_shuffle_explanations.mjs` (4,669 checks), `qa/test_storage_integrity.mjs` (5 checks), upgraded `qa/test_data_cache_update.mjs` (persistent cold-start offline + byte-level SHA-1), updated `qa/test_p1b.mjs`, `qa/test_master_task.mjs` (`r18`), `qa/test_hardening_phase.mjs` (clear durable CacheStorage before reload in R1/R2/R4 race tests), `qa/test_finalization.mjs` (await manifest row load), and wired new tests into `package.json`. All `13/13` `.mjs` QA suites pass (`EXIT=0`).

---

## Historical Log (Prior Phases)

- **Phạm vi phiên làm việc:** Kiểm định toàn hệ thống TOEIC Dictionary (`v2.96.18`), lập 11 báo cáo kỹ thuật/biên tập trong `docs/reports/`, và chỉ áp dụng các bản vá giao diện/logic an toàn không làm thay đổi dữ liệu học tập (`data/**`).
- **Pre-fix `SOURCE_TREE_SHA256`:** `cc0d41c77ad595ef1669eb90ea07b59b1f05228eaf9920cecf6dee1db0b00528`
- **Post-fix `SOURCE_TREE_SHA256`:** `b6e75c40d6d99c1a121e4c9957bd0b6ab89ef95cf7a9f927f9fd8a2e67a3c709`

---

## 1. Tệp mã nguồn đã chỉnh sửa (Safe UI & Logic Fixes)

| Tệp | Thay đổi cụ thể | Lý do kỹ thuật |
| :--- | :--- | :--- |
| `assets/js/modules/content.js` | (1) Dòng `317`: `q.question\|\|q.sentence\|\|''` → `q.question\|\|q.sentence\|\|q.prompt\|\|''`<br>(2) Dòng `698`: `x.title\|\|x.topic\|\|`Đề ${i+1}`` → `x.title\|\|x.topic\|\|x.type\|\|`Đề ${i+1}``<br>(3) Dòng `706`: `.chips` → `.chips.wrap-chips` | (1) Khắc phục lỗi 49 bài Ngữ pháp bị trắng phần câu dẫn do JSON lưu trong `prompt`.<br>(2) Hiển thị tên chủ điểm bài Viết (`x.type`) thay cho nhãn đánh số chung.<br>(3) Cho phép chip tiêu đề dài tự xuống dòng an toàn trên màn hình 320px. |
| `assets/css/components.css` | Thêm `.chips.wrap-chips .chip{height:auto;max-width:100%;padding:8px 14px;text-align:left;overflow-wrap:anywhere}` | Ngăn tràn ngang hoặc cắt chữ trên viewport hẹp (`320×740`) khi chip chứa tiêu đề dài ở `#/writing`. |
| `assets/js/modules/dictionary.js` | Dòng `89`: dùng `D.acad.length.toLocaleString('vi-VN')` và `D.terms.length.toLocaleString('vi-VN')`, bỏ fallback lỗi thời `100` và `815`. | Hiển thị chính xác `2.384 mục từ chính · 720 học thuật · 2.422 thuật ngữ.` theo định dạng Việt Nam. |
| `assets/js/modules/screens.js` | Thêm `DATA_STATS`, `dataLoad()`, `triggerDataLoad()` trong `#/data` để tính số lượng active/total trực tiếp từ các hàm `loader.js` (không chặn điều hướng route). | Thay thế số liệu cứng lỗi thời (`335` nghe, `149` đọc) bằng số liệu thực (`243/337` nghe, `127/162` đọc, `3.897/4.003` Part 5). |
| `sw.js` | Tăng `CACHE_VERSION` từ `toeic-workspace-shell-v2.96.18-r7` lên `toeic-workspace-shell-v2.96.18-r8`. | Đảm bảo PWA làm mới App Shell chứa các bản vá JS/CSS ở trên. |

---

## 2. Báo cáo kiểm định mới tạo trong `docs/reports/` (11/11)

1. `docs/reports/SYSTEM_AUDIT_EXECUTIVE.md` — Tóm tắt kết quả kiểm định, mức độ P0–P3, xác nhận git/hash.
2. `docs/reports/SYSTEM_AUDIT_DATA_MATRIX.md` — Ma trận schema, số lượng, khoảng trống chất lượng của toàn bộ kho JSON.
3. `docs/reports/SYSTEM_AUDIT_ISSUES.json` — Danh sách lỗi có cấu trúc JSON (P0–P3), kèm vị trí file, dữ liệu thực tế và hướng xử lý.
4. `docs/reports/DATA_DUPLICATE_REPORT.md` — Tổng hợp trùng lặp toàn hệ thống kèm **bảng 351 dòng viết lại chi tiết cho 70 bài Grammar Nhóm 1–7 + 1 câu trùng Nhóm 8**.
5. `docs/reports/DATA_STATUS_AUDIT.md` — Kiểm định trạng thái `approved`/`verified`/`reserve`/`archived` và đối chiếu runtime vs `#/data`.
6. `docs/reports/CONTENT_LOCATION_CONTEXT_AUDIT.md` — Kiểm định địa điểm, bối cảnh, toán học, lịch, nhân vật và thẩm định trực quan 12 ảnh Part 1.
7. `docs/reports/UI_UX_POSITION_AUDIT.md` — Kiểm định giao diện 16 routes × 11 viewports (`320×740`..`1920×1080`, gồm `600×360`), vị trí, nhãn, Robot Buddy, PWA & WCAG zoom.
8. `docs/reports/DATA_DEVELOPMENT_ROADMAP.md` — Lộ trình 4 giai đoạn nâng chất lượng dữ liệu trước khi mở rộng số lượng.
9. `docs/reports/CLEANUP_CANDIDATES.md` — Danh sách tệp/CSS/dữ liệu dư thừa đề xuất dọn dẹp (chưa xóa tự động).
10. `docs/reports/SYSTEM_QA_FINAL_REPORT.md` — Báo cáo nghiệm thu QA và xác nhận build/lint/Playwright sau chỉnh sửa.
11. `docs/reports/CHANGELOG.md` — Tệp nhật ký này.

---

## 3. Những gì KHÔNG thay đổi

- **Không sửa bất kỳ tệp nào trong `data/**`.**
- **Không sửa `index.html`, `manifest.webmanifest`, `assets/js/data/progress.js`, `assets/js/data/store.js`, `assets/js/data/evaluation.js`, `assets/js/modules/learn.js`, hoặc quy tắc Flashcards 10 từ / Mock Test / IndexedDB.**
- **Không xóa tệp dư thừa** (giữ nguyên cho tới khi chủ sở hữu phê duyệt theo `CLEANUP_CANDIDATES.md`).
- **Không tạo branch, không sửa `main`, không commit, không push.**
