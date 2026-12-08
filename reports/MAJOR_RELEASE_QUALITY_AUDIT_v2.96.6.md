# TOEIC Dictionary v2.96.6 — Focused Release Quality Audit

Date: 2026-12-08
Branch: `candidate`
Implementation baseline: `aa74d96c606995e93a618745316369607a913afd`
Current implementation: focused remediation commits on `candidate`

## Scope

This is a focused audit of the v2.96.6 data-integrity, CEFR, Flashcard preview and regression-test remediation. It is not a full product certification, physical-device QA report or deployment approval.

## Implemented

- Part 5 question-bank assignment now rejects an empty or structurally invalid bank before assigning it to runtime state. Validation resolves `wordId` against the canonical base vocabulary rather than the learner-filtered visible vocabulary.
- Word-level CEFR and sense-level CEFR are preserved separately. Canonical A–Z records require valid A1–C1 classifications; old personal overrides can inherit missing CEFR metadata from the matching canonical base record without altering learner-authored meaning/content.
- The Dictionary CEFR filter exposes C1 and includes a record when either the word-level CEFR or at least one sense-level CEFR matches.
- Flashcard preview reports topic words and the count supplemented from the whole library. New sessions remain fixed at ten; the preview start action is disabled only when the distinct full-library pool cannot supply ten.
- Selected Dictionary filter/topic/alphabet states no longer force selected-state font-weight overrides. Responsive regression compares selected and idle typography.
- The alphabet stress test now measures text bounds against the actual containing button for the `10.000` case. Header regression records actual viewport-specific geometry failures and includes diagnostics for failed app startup.
- A dedicated Service Worker/offline smoke test and focused full-A–Z/Part 5/CEFR/Flashcard contract test were added to CI.

## Data and learner-state preservation

- Canonical vocabulary shards A–Z and their IDs/headwords were not edited.
- The 15 historical `releaseRepairProfiles` were preserved.
- Part 5 question/choice content, IDs, answer keys and scoring were not edited.
- Mock eligibility/scoring, IndexedDB schema, learner progress records and backup schema were not intentionally changed.
- No lazy-loading redesign, manifest-history cleanup, repository cleanup or deployment was included.

## Verification status

- Repository integrity and Git commit-readiness preflight passed in the GitHub Actions runs observed for this batch.
- Python syntax compilation passed in those runs.
- Chromium installation succeeded.
- Browser startup/navigation/responsive regression has not yet reached a PASS result. An early test false-positive was identified and corrected: the initial footer placeholder `—` had been mistaken for loaded data. The test now waits for the real 1,573-word inventory and reports page errors/failed requests if startup does not complete.
- Full CI, the focused contract step, Flashcard fixed-10 tests, PWA/offline tests and the remaining repository tests must pass before treating this release as accepted.
- Physical iOS/Android/iPad testing, screen-reader verification, production installed-PWA/offline testing and user-data migration verification remain separate acceptance gates.

## Acceptance

Status: `PARTIAL` — implementation committed; full browser/CI acceptance pending.

Do not treat v2.96.6 as fully accepted until the current `candidate` commit has a successful complete GitHub Actions run and the remaining device-level checks are completed.