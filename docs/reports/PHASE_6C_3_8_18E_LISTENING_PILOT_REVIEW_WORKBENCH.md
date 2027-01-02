# PHASE 6C.3.8.18E — LOCAL LISTENING PILOT REVIEWER WORKBENCH

**STATUS:** `PASS` (QA tool ready for genuine human review)  
**MODE:** `CONTROLLED QA-TOOL IMPLEMENTATION — NON-PRODUCTION`  
**DATE:** `2026-12-31`  
**LOCAL REVIEWER URL:** `http://localhost:3000/qa/listening-pilot-reviewer.html`  
**HUMAN REVIEWER STATUS:** `STILL PENDING`  
**LISTENING RELEASE GATE:** `LOCKED` (`ownerApproval: PENDING`)

---

## 1. Deliverables Created (4 Files Only)

| File | Size (bytes) | SHA-256 | Purpose |
|---|---:|---|---|
| `qa/listening-pilot-reviewer.html` | 57,646 | `28fae28ddc935582be255a2e88267805a1985031a32d6fe639ba276e563380ae` | Local-only interactive human-review workbench (in-memory only) |
| `qa/test_listening_pilot_review_harness.mjs` | 12,443 | `dfbe173b2f70935cdbe483da497c9d1469ad5e310502a1a1216db24b2d1bc230` | Static safety, Pages exclusion, Playwright UI, export & isolation harness |
| `docs/reports/PHASE_6C_3_8_18E_LISTENING_PILOT_REVIEW_WORKBENCH.md` | — | — | This summary report |
| `docs/reports/PHASE_6C_3_8_18E_LISTENING_PILOT_REVIEW_WORKBENCH.json` | — | — | Machine-readable companion report |

**Modified Runtime / Dataset / Manifest / Governance / SW Files:** `NONE`.

---

## 2. Reconciled Pilot Review Scope

Loaded strictly read-only from `../data/listening/listening-library-2.96.8.json` (`cache: "no-store"`), with embedded Phase 18B/18C/18D metadata:

- **Pilot passages:** `42` (`8` Part 1, `12` Part 2, `12` Part 3, `10` Part 4)
- **Pilot questions:** `86` (`8` Part 1, `12` Part 2, `36` Part 3, `30` Part 4)
- **Phase 18B findings:** `8` (`F-P1-01`, `F-P1-02`, `F-P2-03`–`F-P2-06` `RESOLVED`; `F-P2-01` `NOT_APPLICABLE_TO_ATTRIBUTION_FIELD`; `F-P2-02` `VERIFIED_NO_CHANGE`)
- **Real-device Synthetic TTS targets:** `14` (`lr-part3-05`, `lr-part4-05`, `lr-part4-07`, `lr-part4-08`, `lr-part4-09`, `lr-part4-10`, `lr-part4-11`, `mega-part3-04`, `mega-part4-01`, `mega-part4-02`, `mega-part4-03`, `part3-budget-review`, `part3-client-presentation`, `part3-interview-arrangement`)
- **Learner journey checklist:** `11` steps

---

## 3. Workbench Capabilities & Security Controls

- **Honest Synthetic TTS Disclosure:** Displays `SYNTHETIC TTS — WEB SPEECH API — NOT AUTHENTIC RECORDED TOEIC AUDIO`.
- **Web Speech API Controls:** Voice selector (English voices), Play segment, Play full text, Stop, Retry, status feedback (`idle`, `speaking`, `ended`, `error`, `unsupported`, `no-voices`), and token highlighting for times, currency, percentages, phone numbers, and URLs.
- **Headless Container Voice Availability:** `0` English voices detected (`ttsState: "no-voices"`). Items default to `NOT_TESTED_ON_DEVICE` until tested on a real device/browser.
- **Blind Question Review:** Answer keys and explanations remain hidden until the reviewer explicitly clicks *Reveal answer key & explanation*.
- **Part 1 Media & Bilingual Support:** All `8/8` Part 1 images load cleanly; EN transcript segments and VI translations are shown for all passages.
- **Phase 18B Verification Tab:** Renders exact `before`/`after` field diffs and rationales for all `8` findings, including `F-P2-01` and `F-P2-02` no-change notes.
- **Strictly In-Memory State:** Zero writes to `localStorage`, `sessionStorage`, `IndexedDB`, or caches. Zero external URLs, zero remote requests, zero blocking `alert`/`confirm`/`prompt`. Two-click session clear avoids accidental loss.
- **JSON Export (`toeic-listening-pilot-human-review/v1`):** Downloads `listening-pilot-human-review-YYYY-MM-DD.json`. Defaults strictly to `INDEPENDENT_HUMAN_REVIEW: NOT_COMPLETED`, `ownerApproval: PENDING`, `listeningReleaseGate: LOCKED`.
- **GitHub Pages Exclusion:** `.github/workflows/qa.yml` lines `70–71` copy only `index.html sw.js manifest.webmanifest assets data` into `_site/`; lines `99–101` fail CI if `qa` leaks into `_site/`; line `133` forbids `qa/` references in runtime shell files.

---

## 4. Verification Summary

| Check | Result |
|---|---|
| `node qa/test_listening_pilot_review_harness.mjs` | `LISTENING_PILOT_REVIEW_HARNESS_PASS` (`42`/`86`/`8`/`14`, `8/8` Part 1 images, blind key reveal, real JSON download, two-click clear, `{lsLen:0, ssLen:0, dbCount:0}`, `0` external requests, `0` console/page errors, responsive `1366x768`/`768x1024`/`390x844`) |
| `compile_applet` | `PASS` (Build succeeded) |
| `lint_applet` (`node qa/lint.mjs`) | `LINT_PASS` (`runtimeFilesChecked: 25`, `qaFilesChecked: 73`, `coreJsonChecked: 5`, `0` warnings, `0` errors) |
| `node qa/verify_data_integrity.mjs` | `PASS` (`DATA: count=92`, `MANIFEST: entries=91 matches=91 self_excluded=true`, `AUDIO: count=13`) |
| `package.json` `"qa"` suites | `28/28 PASS` (including `ALL_PHASE_6C3_8_7_QA_PASS`, `PHASE_6C_3_8_8_PASS`, `QA_COMPLETE`) |
| `node qa/test_phase6c3_8_18_listening_l1.mjs` | `ALL_PHASE_6C3_8_18_L1_PASS` |

---

## 5. Preserved Baselines & Governance

| File | Bytes | SHA-256 |
|---|---:|---|
| `data/listening/listening-library-2.96.8.json` | 1,305,063 | `615939202b43a7b1a8c89a171657fdae8f4c793f171810140ef28e57d379da24` |
| `data/manifest.json` | 158,044 | `a0f422243d8f8f9db045c83b97d31ffa0787154f5d2425e576a8d093cb59cd8c` |
| `assets/listening/ATTRIBUTION.csv` | 7,406 | `994c7c2544ec570f3b87aff6c2f4eeab1a8f3fc6148d3235274ab8d3d9c2096a` |
| `sw.js` (`toeic-workspace-shell-v2.96.18-r27`) | 3,080 | `5371d47bd4d0a2a0bc9d928dfa1b3946bd22e657e644165b8565ebadcc3ae615` |

- **337-Passage Corpus Governance:** `0 approved`, `0 verified`, `91 reserve-pending-independent-review`, `240 missing`, `6 archived-duplicate`; Listening remains `LOCKED`.
- **No production gate bypass:** Neither the workbench nor its exported JSON modifies app runtime state, governance records, or release locks.

---

## 6. Git / CI / Pages Coordination

- **Git Commit / Push:** `NOT_PERFORMED` (no `.git` repository exists in this container, and main commit `45e0eef64868adda4485899db4697b4ca6fba0f8` has GitHub Actions Run #124 reported in progress with `cancel-in-progress: true` on line 22 of `.github/workflows/qa.yml`).
- **Pages Deployment:** `qa/` is excluded from GitHub Pages artifacts.
- **Next Step (Human):** Open `http://localhost:3000/qa/listening-pilot-reviewer.html` in a real desktop/mobile browser with English TTS voices, complete the independent review and real-device TTS checks, export the JSON file, and submit it for owner approval.
