# Vocabulary Record Completeness Audit

Status: candidate-only, read-only inventory.

## Scope

- Counts canonical headwords and senses from every manifest letter file.
- Measures US/UK IPA, sense POS/meaning/definition/CEFR, bilingual examples, sense/example links and required verb-form fields.
- Separates structural manifest/identity errors from editorial coverage gaps. Invalid but populated CEFR labels are counted separately from missing CEFR fields.
- Produces per-letter, POS, CEFR and deterministic P1/P2/P3 review summaries.

## Run

```bash
python tools/audit-vocabulary-record-completeness.py
python tools/audit-vocabulary-record-completeness.py --summary-json
python tools/audit-vocabulary-record-completeness.py --output /tmp/vocabulary-completeness.md --json-output /tmp/vocabulary-completeness.json
python -m unittest discover -s tools/tests -p 'test_vocabulary_record_completeness.py' -v
```

## Interpretation and protection

- P1 prioritizes required sense metadata, sense-linked examples, bilingual example fields and verb forms.
- P2 prioritizes missing US IPA.
- Optional UK IPA (`headword.ipa_uk`) is tracked under `ipaCoverage.uk` and `optionalMissingByField` without creating false `P3` review debt on otherwise complete records.
- A populated field is not proof of lexical accuracy, official CEFR alignment or editorial acceptance.
- The audit never changes canonical vocabulary, IPA, examples, IDs, learner data or UI.