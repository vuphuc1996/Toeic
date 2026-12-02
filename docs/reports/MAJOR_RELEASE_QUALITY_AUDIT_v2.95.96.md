# Major Release Quality Audit — TOEIC Dictionary v2.95.96

Date: 2026-12-02 · Primary branch: `candidate`

## Release scope

- Guarded application of **9** Cambridge US pronunciation values after exact canonical ID, headword, POS, CEFR and empty-field checks.
- Seven canonical A–Z shards changed only at `phonetic.us`; seven corresponding SHA-1 Git blob fingerprints refreshed in the manifest.
- Runtime release markers synchronized to **v2.95.96**; Service Worker UI cache revision advanced to `friendly-study-v10`.
- Regression coverage expanded for IPA source/identity guards, current backlog, version synchronization, startup order, navigation behavior and PWA cache integrity.

## Evidence and result

| Area | Evidence | Result |
|---|---|---|
| Canonical inventory | Manifest and all 26 A–Z shards | 1,394 words; IDs/headwords preserved |
| US IPA coverage | Canonical `phonetic.us` fields | 1,212 populated (86.94%); 182 blank (13.06%) |
| IPA-004 operations | Guarded application ledger | 9/9 exact ID/headword/POS/CEFR matches; old value blank; `/phonetic/us` only |
| Source provenance | Cambridge exact-headword US pronunciation pages | 9 source-linked entries; raw source and normalized IPA retained |
| Affected data | Seven A–Z shards | `A`, `B`, `D`, `I`, `M`, `S`, `W`; manifest integrity key set remains 44 |
| Batch 031 | 33 historical records | 14 applied; 19 blank |
| Batch 032 | 40 noun records | 40/40 remain deliberately blank |
| Batch 033 | 40 canonical records | 40/40 US IPA populated |
| Ambiguous sources | inquiry, withdrawal, retiree | Remain blank pending resolution; no automatic variant selection |
| PWA release shell | Manifest/package/HTML/app/Mock/SW | v2.95.96; `friendly-study-v10` |
| Learner storage | IndexedDB contract | v1 unchanged; no migration |
| Assessment safety | Question/choice IDs, answer keys, scoring and Mock eligibility | No change |
| UI | HTML/CSS layout and navigation visuals | No redesign; existing behavior guarded by regression tests |

## Regression coverage

- Python test `test_ipa_review_batch_v29596.py`: exact source identity, POS, CEFR, guarded empty old value, IPA normalization, canonical metrics and changed shard set.
- `test_missing_ipa_current_inventory.py` and `test_ipa_backfill_v29587.py`: current 1,394 / 1,212 / 182 balance and historical batch invariants.
- `test_release_doc_sync.py`: current report/A–Z/CEFR totals, versioned documentation and protected production SHA.
- `test_release_shell_coherence.py` and `test_pwa_readiness.py`: release markers, init order, cache revision, precache resource existence and integrity fingerprints.
- Existing Node suites `navigation-scroll-reset.mjs` and `service-worker-update.mjs` remain in candidate CI; existing runtime-render and vocabulary-integrity tests remain registered.
- Adding a test to the workflow is not proof of execution. Exact-SHA Actions status must be checked after the final commit.

## Remaining backlog and sequencing

The remaining 182 missing-US-IPA headwords are detailed in `MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.96.md`. The next TOEIC vocabulary expansion batch is intentionally not mixed into this IPA pass; it follows completion of the source-review backlog and will require POS/sense alignment, CEFR rationale, English-Vietnamese example pairs and collocation review.

## Acceptance

| Gate | Status |
|---|---|
| Source data identity / mutation guards | Committed regression evidence; final CI pending |
| Exact-SHA GitHub Actions Validate | Pending final candidate HEAD |
| Pages build/deployment metadata | Pending final candidate HEAD |
| Installed-PWA/offline propagation | Unverified |
| Physical device acceptance | Unverified |
| FullSource package | Not generated |
| Production deployment on `main` | Not accepted |
