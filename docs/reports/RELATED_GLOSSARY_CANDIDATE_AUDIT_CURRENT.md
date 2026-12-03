# Related Glossary Candidate Audit — v2.95.99 (read-only)

- Snapshot source: `data/manifest.json` version **2.95.99**
- Vocabulary headwords: **1,491**
- Glossary entries: **567**
- Referenced unique related terms: **804**
- Covered by exact case-insensitive glossary join: **556**
- Missing unique terms: **248** (**249** relation references)
- Missing terms with an exact canonical headword available for sense review: **4**
- Definition audit: **567 present / 0 missing / 0 placeholder**
- Duplicate normalized glossary groups: **0** (see quality audit)

## Review interpretation

- The 248 uncovered terms are a review queue, not permission to add every relation target to the glossary.
- Four terms have an exact canonical headword candidate. An exact spelling match does not automatically establish POS or sense equivalence; compare each relation context with all canonical senses before applying any entry.
- The complete prioritized uncovered-term list and its source-headword context is maintained in [RELATED_GLOSSARY_BACKLOG.md](RELATED_GLOSSARY_BACKLOG.md).
- The measurable coverage figure records exact joins only. It does not measure definition quality, semantic appropriateness, independent editorial approval, or learner mastery.
- No relation arrays, glossary entries, vocabulary records, question banks, answer keys, learner data, or Mock eligibility are changed by this audit.

## Reproduction

```bash
python tools/audit-related-glossary-candidates.py
python -m unittest discover -s tools/tests -p 'test_related_glossary_candidate_audit.py' -v
```

> Read-only audit snapshot. Rebuild the report after any glossary or canonical vocabulary update.
