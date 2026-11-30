# Vocabulary & Glossary Quality Pipeline

Status: candidate-only, read-only tooling.

## Purpose

Provide one deterministic view of related-glossary editorial flags, synonym/antonym graph integrity, Word Family target and sense-anchor integrity, and prioritized human-review work.

## Run

```bash
python tools/build-vocabulary-quality-dashboard.py
python tools/build-vocabulary-quality-dashboard.py --output docs/reports/VOCABULARY_QUALITY_DASHBOARD.md --json-output /tmp/vocabulary-quality-dashboard.json
python -m unittest tools.tests.test_vocabulary_quality_dashboard
```

## Interpretation

- Relation frequency helps prioritize review; it does not prove a missing term has a particular definition.
- Canonical headword matches and glossary candidates require editorial review.
- Non-reciprocal relations may be intentionally asymmetric and are not automatically rejected.
- The dashboard is read-only. It does not modify vocabulary, glossary, questions, choices, answer keys, learner IndexedDB data, UI, Service Worker or deployment configuration.
- Listening/Reading reserve material is not promoted into Mock by this pipeline.

## Acceptance boundary

This tooling batch is not a content release, production deployment, or evidence of TOEIC readiness. GitHub Actions must pass on the exact candidate HEAD before it can be accepted.
## Current-release missing US IPA inventory

The CI pipeline pins `cmudict==1.1.3`, rebuilds a release-keyed missing-US-IPA queue from every canonical vocabulary record, and renders matching JSON and Markdown reports. The inventory must cover every canonical record whose US IPA field is blank, including newly added vocabulary batches. CMUdict ARPABET candidates remain source evidence only: no candidate is converted into canonical IPA or automatically applied. Exact-headword misses and multiple pronunciations remain explicit human-review work. The report is an inventory and triage aid, not a pronunciation approval.

## POS/sense-aware IPA editorial triage

The release-keyed CMUdict queue now exposes each canonical sense (index, POS, CEFR and Vietnamese meaning) beside its headword-level pronunciation candidates. This is a review join only: CMUdict does not identify the project's canonical sense or POS for each pronunciation. Each sense row is explicitly unassigned_to_sense and requires human confirmation against an independent pronunciation source. No IPA is converted or written into canonical records by this queue.


The POS/sense summary also reports canonical POS and CEFR distributions, and the Markdown sense queue displays both Vietnamese meanings and English definitions. These fields are copied only from canonical source records to support editorial review; they do not assign pronunciation variants to a sense.
