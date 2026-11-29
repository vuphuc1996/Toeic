# TOEIC Assessment Bank Contract Audit

Status: candidate-only, read-only validation tool.

## Scope

The audit cross-checks the canonical Listening, Reading, separate Part 5 Sentence Completion, and Grammar banks. It checks stable unit/question identifiers, per-part option counts, normalized duplicate choice text, strict answer-index bounds, globally unique choice IDs, and option-level explanations for the separate Part 5 bank.

Editorial-state separation is reported separately for Mock-approved, human-review-required, practice-support and unknown/blocked records. Missing editorial status is treated as unclassified and excluded from Mock (fail-closed), not silently treated as approved. Separate Part 5 and Grammar remain outside Mock.

## Run

```bash
python tools/audit-assessment-bank-contracts.py
python tools/audit-assessment-bank-contracts.py --summary-json
python -m unittest discover -s tools/tests -p 'test_assessment_bank_contracts.py' -v
```

## Safety and interpretation

This is a structural contract audit, not a semantic answer review, distractor validity study, or ETS certification. Reserve records remain in human review. Unknown editorial statuses are blocked rather than assumed approved. Missing editorial status is unclassified and routed to human review rather than assumed approved.

The tool is read-only. It never writes vocabulary, passages, transcripts, question text, options, answer keys, choice IDs, editorial status, learner IndexedDB data, UI or deployment configuration.