# DECISION LOG — Product & Architecture Decisions

- **Updated:** `2026-12-23` (Phase 3.3 — Final Grammar Batch 1 Documentation Reconciliation)
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `main`
- **Current `main` HEAD (Phase 3.2):** `30d1f434b5a707130e4daa72087a9c6c12250799` (QA Run **`51289396605`** — **SUCCESS** | Deployment **`8785616474`** — **SUCCESS**)
- **HEAD Prior to Phase 3:** `27bf1b5f69b55eb4c692c75e440f49d4270e176a` (Phase 2.6 QA Run **`51239667306`** — **SUCCESS** | Deployment **`8779945448`** — **SUCCESS**)
- **Runtime Baseline Prior to Phase 3:** `0c05433d053c1095fddd08bc3f7b01e68091a640` (Phase 2.3 QA Run **`50792884344`** — **SUCCESS** | Deployment **`8725589103`** — **SUCCESS**)
- **Historical Context (preserved):** Earlier Phase 2.1 baseline was tracked on `candidate` (`91e324de9a4cb4a6122cffd483e224d402aad201`, Run #4 `50731864828`, Pages #1145 `50731863684`). Branch `candidate` is now backup-only (`120259d96773bca267c0f9e918e4c398a45f14ba`); no further edits are made on `candidate`.

---

## DEC-001 (`A11Y-001`): Mobile Viewport Zoom Policy (WCAG 1.4.4)
- **Status:** `NEEDS_PRODUCT_DECISION` (no code change made)
- **Context:** Restricting pinch-to-zoom (`maximum-scale=1` / `user-scalable=no`) conflicts with WCAG 1.4.4 (Resize Text up to 200%).
- **Options:** (1) Remove zoom lock (recommended for accessibility) and test modals/headers on real devices (`MOB-001`); (2) keep viewport meta + expand in-app font scale.

## DEC-002 (`OFF-001/004`): Data Caching & Offline Freshness Policy
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`r19`, Run #2/#3/#4 SUCCESS; `MOB-001` real-device remains `NOT_TESTED`)
- **Decision:** Store static JSON datasets durably in `CacheStorage` (`toeic-workspace-data-v1`) paired with `localStorage['tw.data.revs.v1']`; serve `data/*.json` with `Cache-Control: no-cache`, validate full JSON before replacing memory/cache, and expose quota warnings honestly.

## DEC-003 (`STOR-001`): Backup Import Semantics (`replace` vs `merge`)
- **Status:** `NEEDS_PRODUCT_DECISION` (atomic rollback implemented & CI-verified; UX choice pending)
- **Open question:** Should importing a backup JSON default to **replace all** or offer **merge by latest `last` timestamp**?

## DEC-004 (`ROAD-001` / `DATA-004`): Unlinked Foundation & Objective Metadata
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Deferred (`0` runtime JS refs, `5/5` in `manifest.json`):** `foundation-reading-extended.json` (`13` passages) + 4 objective/placement mapping files. All `39` `batch-*.json` files confirmed historical provenance (`0` words missing from `A–Z.json`).

## DEC-005 (`DATA-001` / `DATA-002`): Duplicate Headword & Single-POS ID Suffix Policy
- **Status:** `NEEDS_PRODUCT_DECISION` + `NEEDS_EDITORIAL_REVIEW`
- **Context:** `3` normalized duplicate groups (`non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`, `per-diem-n`/`perdiem-n`) + `7` genuine single-POS ID mismatches (`195` others shorthand/compound/multi-POS). Never rename IDs without a one-time IndexedDB alias map.

## DEC-006 (`DATA-003`): Listening Audio Strategy
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Context:** `assets/listening/**` has `0` real audio files (`12` Part 1 JPGs + `ATTRIBUTION.csv`). Options: TTS-only (honestly disclosed) vs commissioned/licensed audio for `243` active items.

## DEC-007 (`OFF-004`): On-Demand SHA-1 Cache Integrity Verification
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`r19`, Run #2/#3/#4 SUCCESS)
- **Decision:** Keep byte-level Web Crypto SHA-1 cache verification as an on-demand diagnostic button on `#/data`.

## DEC-008 (`QA-001` / `CI-001`): Zero-Dependency Static Linter & `bun.lock` Sync
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`b34dc49e`, Run #2/#3/#4 SUCCESS; preserved on `main` at `0c05433d...`)
- **Decision:** Keep `qa/lint.mjs`, `node --check` syntax build, `--frozen-lockfile` in `qa.yml`, and `bun.lock` synced strictly to `playwright@1.66.1` without Express.

## DEC-009 (`GRAM-002` Pilot): Curated Explanations in `grammar-overrides.js` vs `data/grammar/lessons.json`
- **Status:** **`OWNER_APPROVED_19_OF_20_PILOT4_DEFERRED`** (Owner sign-off date: `2026-12-21`; Phase 2.3 runtime baseline `0c05433d053c1095fddd08bc3f7b01e68091a640`, QA Run `50792884344` SUCCESS, Deployment `8725589103` SUCCESS)
- **Historical Context:** Originally verified on `candidate` (`91e324d`, Run #4 `50731864828`).
- **Decision:** Keep curated explanations in `assets/js/modules/grammar-overrides.js` to preserve protected data hashes (`data/manifest.json` SHA-1, `.github/workflows/qa.yml` SHA-256, and 3 QA baseline assertions).
- **Owner Sign-Off Scope (`2026-12-21`):**
  - **APPROVED (`19/20`):** Pilot `#1–#3`, `#5–#20` (including the 4 Phase 2.3 wording fixes on `#1, #7, #15, #18` and prompt stem remediation/backfill on `#2, #3`).
  - **EXCLUDED (`1/20`):** Pilot `#4` (`parts-of-speech-ex-1`) → `EXCLUDED_FROM_PILOT_SIGN_OFF_PENDING_STEM_REMEDIATION`.
  - This sign-off **does NOT** authorize modifying `data/grammar/lessons.json`.

## DEC-010 (`REL-001`): Isolate GitHub Pages Production Deploy Behind QA Gate on `main`
- **Status:** **`RESOLVED`** (Completed in Stage D; verified on `main` by Run `50792884344` & Deployment `8725589103`)
- **Historical Context:** At Phase 2.1 (`91e324d`), `candidate` deployed directly and ungated via automatic Jekyll `pages build and deployment` even when QA failed.
- **Resolution & Evidence:**
  - `.github/workflows/qa.yml` on `main` now gates `_site` staging, verification, artifact upload, and `actions/deploy-pages@v4` strictly on `needs.qa.result == 'success'`, `github.ref == 'refs/heads/main'`, and `(push || workflow_dispatch)`.
  - Stage C negative test (`Run 50774535142`, `simulate_qa_failure=true`) confirmed QA failure skips Pages artifact and deploy job.
  - Stage C positive test (`Run 50772294294`) and Stage D cutover (`Run 50776414045`, commit `e15df32d...`) confirmed QA-gated deploy on `main`.
  - Phase 2.3 push (`Run 50792884344`, commit `0c05433d053c1095fddd08bc3f7b01e68091a640`) deployed automatically to Deployment **`8725589103`** with live `build-sha.txt` matching `0c05433d053c1095fddd08bc3f7b01e68091a640` and no dynamic `pages build and deployment` run.
  - GitHub Environment `github-pages` branch policy permits **only** branch `main` (`custom_branch_policies: true`, `protected_branches: false`).

## DEC-011 (`GRAM-002` Batch 1): Owner Approval, Scope Lock, Implementation & Deployment
- **Status:** **`IMPLEMENTED_PUSHED_CI_VERIFIED_DEPLOYED`** *(Owner approved `2026-12-23` at `27bf1b5f...`; implemented, cleaned up, reconciled, CI-verified, and deployed on `main`)*
- **Owner Approval Date:** `2026-12-23` (following Phase 2.5.1 and Phase 2.5.2 read-only quality gates)
- **Commits & CI/CD Evidence:**
  - **Phase 3 (Implementation):** `9647426333935ac7cd617b25b523dbfb715ce984` (`feat(grammar): implement Phase 3 Batch 1 grammar overrides and updates`), Run **`51266616085`** SUCCESS (QA job `158361163585`, Deploy job `158363478077`, Pages artifact `17634078512`, QA report artifact `17634793496`, Deployment **`8782926205`**). *Historical discrepancy: commit included `19` transient out-of-scope QA artifacts (`26` total files changed).*
  - **Phase 3.1 (Corrective Cleanup):** `a5c0ca9beed22c1abca46ea4b28a71816dbe5e49` (`chore(qa): update QA report and dashboard screenshots`), Run **`51273722704`** SUCCESS (QA job `158384442282`, Deploy job `158387393918`, Pages artifact `17638176814`, QA report artifact `17637297958`, Deployment **`8783763322`**). Restored `19/19` QA artifacts to baseline `27bf1b5f69b55eb4c692c75e440f49d4270e176a`.
  - **Phase 3.2 (Report Status Correction):** `30d1f434b5a707130e4daa72087a9c6c12250799` (`docs(reports): update Phase 3.1 reconciliation status in reports`), Run **`51289396605`** SUCCESS (QA job `158436467766`, Deploy job `158439044258`, Pages artifact `17643238335`, QA report artifact `17644441170`, Deployment **`8785616474`**, version SHA `30d1f434b5a707130e4daa72087a9c6c12250799`).
  - **Backup branch `candidate`:** unchanged at `120259d96773bca267c0f9e918e4c398a45f14ba`.
- **Scope Summary:**
  - `50` unique Tier 1 (`hasRT`) generic fallback items across **`23` lessons** (`6 × 3 = 18`, `15 × 2 = 30`, `2 × 1 = 2`; max `3`/lesson).
  - **Categories:** `WORD 12`, `VERB 14`, `MODIFIER 10`, `CLAUSE 8`, `SENTENCE 4`, `TENSE 2`.
  - **CEFR:** `B1 24`, `B2 26`.
  - **Fallback impact:** `503 → 453` (`-50` exact).
  - **Verification:** `1,200/1,200` Batch 1 permutations PASS, `480/480` pilot permutations PASS, `npm run build` PASS, `npm run lint` PASS (`0 warnings, 0 errors`), `14/14` QA scripts EXIT=0, `data/**` & `assets/listening/**` & `bun.lock` SHA-256 unchanged.
- **Substitutions Recorded (cumulative through Phase 2.5.2):**
  - `q-advt-1 → q-ca2-2` (`already` valid in surprise questions)
  - `q-quant-3 → q-quant-4` (`Most every` occurs in some informal AmE)
  - `q-subj-1 → q-vp-1` (BrE indicative `conducts` / collective `team` nuance)
  - `q-subj-2 → q-int-3` (BrE indicative `is` after `It is imperative that`)
  - `q-subj-5 → q-prv-4` (BrE indicative `is` in UK policy writing after `It is mandatory that`)
  - `q-caus-1 → q-prv-2` (`have + person + V-ing` `sending` grammatically possible without single-event lock)
- **Retained with mandatory authoring guidance (all enforced in Phase 3):** `q-gvi-2` (`regret to inform` vs `regret informing`), `q-quant-4` (`much of the budget` as singular whole/mass in context — does not claim `budget` is always uncountable), `q-rrc-2` (reduced passive relative clause rule; preposition shortcut tip removed), plus notes on `q-int-4`, `q-cc-2`, `q-corr-1`, `q-mka-2`, `q-caus-2`, `q-int-3`, `q-vp-1`, `q-prv-2`, `q-prv-4`.
- **Deferred / excluded from Batch 1:** `q-advt-1`, `q-quant-3`, `q-subj-1`, `q-subj-2`, `q-subj-5`, `q-caus-1` (deferred editorial review queue), and protected-data stem backlog `parts-of-speech-ex-1` (pilot `#4`), `parts-of-speech-ex-2`, `q-mka-1`.
- **Authoritative reports:** `docs/reports/GRAM002_BATCH1_FINALIZATION.md`, `docs/reports/PHASE_3_BATCH1_IMPLEMENTATION_REPORT.md`, `docs/reports/PHASE_3_BATCH1_IMPLEMENTATION_REPORT.json`.
- **Guardrail:** Zero edits made to `data/grammar/lessons.json`, `assets/listening/**`, `bun.lock`, `package.json`, `sw.js`, or `.github/workflows/**`.
