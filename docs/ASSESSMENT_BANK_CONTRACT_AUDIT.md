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
## Candidate snapshot at v2.95.86

The current source snapshot contains 847 questions/exercises across the four audited banks. With fail-closed editorial-state handling, 70 Listening/Reading questions carry an approved editorial status, 608 records remain in human review (including 245 questions in units missing an editorial status, 283 reserve questions and the separate 80-question Part 5 practice bank), and 169 Grammar exercises remain practice support. There are 91 Listening/Reading units with missing editorial status. These are source-state counts, not a semantic correctness or Mock readiness certification.
