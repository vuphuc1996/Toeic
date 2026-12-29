# Wave A Non-Runtime Editorial Staging (Phase 6C.3.8.5)

- **Status:** `STAGED` (Non-runtime only; NOT loaded by `assets/js/*` or `sw.js`).
- **Protected Datasets:** Reading `r8`, Listening `2.96.8`, Vocabulary A–Z, Grammar, Part 5, `data/manifest.json` (`91/91` integrity), and `sw.js` (`r25`) remain **100% unmodified**.
- **Governance Rule:** All staged corrections carry `aiAssisted: true`, `humanReviewed: false`, `ownerApproved: false`. No item self-certifies as `HUMAN_REVIEWED`, `EDITORIAL_APPROVED`, or `RELEASE_ELIGIBLE`.

## Batches
- `batch-a1-grammar.json`: 14 short Grammar items (<25 chars: 8 questions + 6 inline exercises) remediated across 154 lessons / 1,078 Qs + 169 exercises.
- `batch-a2-reading-evidence.json`: 276 Reading evidence remedies (13 broken `...` + 3 short <15 chars + 260 missing approved/verified), 100% substring-verified against `reading-library-2.96.18-r8.json`.
- `batch-a3-a7-vocabulary.json`: Deduplicated unique-ID inventory across 2,454 entries (`per-diem-n` & `perdiem-n` preserved; 12 confirmed non-prevocalic `/r/` in `VERIFIED_COMPLETE`, 90 prevocalic false positives separated, 1,830 `phonetic_uk_missing`, 441 unflagged `uk===us`, 7 strict POS mismatches, 346 short tips) marked `HUMAN_REVIEW_PENDING` without inventing unverified Cambridge/Oxford IPAs.
- `batch-a4-reading-expansion.json`: Full 162-passage / 810-Q audit (38 UNSET/internal active passages, 17 multi-doc passages, 28 Part 6 Q5 preserved) + 83 active short (<30 char) explanation upgrades.
- `batch-a5-part5.json`: Full 4,003-Q Part 5 audit (3,897 active + 106 archived-duplicate) + 39 staged fixes (`p5-sc-874`, `p5-sc-881` + 37 active <30-char explanations).
- `batch-a6-listening.json`: Full 337-passage / 710-Q Listening audit + `lr-part2-550-10:1` fix + 507 active `evidenceText`/`singleAnswerReason`/`choiceExplanations` drafts + TTS limitation disclosure recommendation.
