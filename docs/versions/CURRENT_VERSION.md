# Current Version — TOEIC Dictionary v2.95.90

- Current source: **v2.95.90** — Vocabulary Batch 032 adds 40 TOEIC workplace headwords across 16 canonical letter shards (**1,314 → 1,354**). All 40 new US IPA fields remain blank pending source review; existing vocabulary, question banks, scoring, Mock eligibility, IndexedDB v1 and learner data are preserved.
- Validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (historical v2.95.87 baseline; Validate run 46348913430 and Pages run 46348913087)
- Candidate tooling baseline HEAD: `ef12384bfd08e416c496b6cd3f153e5c3d2b94c0` (`candidate`, parent of the Batch 032 source tree; exact Batch 032 commit SHA is recorded after ref update)
- Previous v2.95.89 exact-SHA Validate: `431a469b834ea98e9cecc650221bdfce26921b95` (`candidate`, run 46574298347, **980/980 tests PASS**). This evidence is for the predecessor, not v2.95.90.
- Target development branch: `candidate`
- Protected production branch: `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`
- Release package: `TOEIC_Dictionary_v2.95.90_FullSource.zip`. **NOT GENERATED**.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.90.md`.
- Change manifest: `reports/CHANGE_MANIFEST_v2.95.90.md`.
- Vocabulary Batch 032 editorial/source review: `reports/VOCABULARY_BATCH_032_SOURCE_REVIEW_v2.95.90.md`.
- Missing US IPA inventory: `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.90.md`.
- Project progress: `reports/PROJECT_PROGRESS_v2.95.90.md` and `reports/PROJECT_PROGRESS_INDEX_v2.95.90.md`; provisional weighted curriculum-build index **85.15%** (not learner mastery).
- Responsive & visual QA remains governed by the existing UI freeze; this batch makes no UI changes.

- Batch 031 IPA review addendum: 14/33 candidates were rechecked against exact Cambridge US pronunciation pages and a guarded v2.95.91 patch was prepared; it is not applied. Canonical vocabulary and official IPA coverage remain unchanged at 1,149/1,354 populated (205 blank). Exact-SHA validation for the new patch is pending.

## Acceptance gates (strictly separated)

1. **Source Release Accepted (`v2.95.90`):** **PENDING** — source tree prepared on `candidate`; exact-SHA validation has not yet run.
2. **FullSource Package Accepted (`v2.95.90`):** **NOT GENERATED**.
3. **Candidate CI Verified (`v2.95.90`):** **PENDING** — no Batch 032 CI result is claimed.
4. **Pages Deployment Verified (`v2.95.90`):** **PENDING** — no deployment result for the Batch 032 commit is claimed.
5. **Installed-PWA / Offline Verified:** **UNVERIFIED** (physical mobile/tablet hardware and live service-worker cache propagation remain unverified).
6. **Production Deployment Accepted on `main`:** **NOT ACCEPTED** (`main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`; production promotion requires explicit owner authorization).

## Inventory & protected boundaries

- **Vocabulary:** **1,354** canonical headwords; **1,149** US IPA populated (**84.86%**) and **205** blank (**15.14%**). The blank balance is the prior 165-item queue plus 40 deliberately blank Batch 032 entries; zero fabricated IPA is introduced.
- **Batch 032 CEFR editorial delta:** A2 +2, B1 +16, B2 +13, C1 +9. CEFR levels remain editorial estimates, not official alignment.
- **Vocabulary relationship policy:** 40 new records have empty `word_family` arrays; no inferred reciprocal links were added.
- **Guided Learning Pathway:** 6/6 stages across 53 lessons; unchanged by this batch.
- **Listening inventory:** 311 raw questions (102 Mock-approved; 196 reserve; 13 Part 4 practice-only); unchanged.
- **Reading inventory:** 200 Mock-approved; 87 Part 7 reserve; 80 separate Part 5 review-only; unchanged.
- **Weighted measurable curriculum-build index:** **85.15%** (provisional; selected build indicators only, not learner mastery or total-system completion).
- **Data protection:** no Listening/Reading/Grammar question content, question IDs, choice IDs, answer keys, scoring rules, Mock eligibility flags, IndexedDB v1 schema or learner records changed. No UI redesign, backend or Cloudflare work.

Governance: `candidate` is the active development/QA branch. `main` is the production comparison baseline and remains untouched.
