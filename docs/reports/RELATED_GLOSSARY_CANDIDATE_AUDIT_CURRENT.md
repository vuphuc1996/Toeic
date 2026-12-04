# Related Glossary Candidate Audit — v2.96.0 (read-only)

- Snapshot source: `data/manifest.json` version **2.96.0**
- Vocabulary headwords: **1,573**
- Glossary entries: **601**
- Referenced unique related terms: **804**
- Covered by exact case-insensitive glossary join: **590**
- Missing unique terms: **214** (**215** relation references)
- Missing terms with an exact canonical headword available for sense review: **0**
- Definition audit: **601 present / 0 missing / 0 placeholder**
- Duplicate normalized glossary groups: **0** (see quality audit)

## Batch 048 sense review

Four exact canonical headwords were checked against the POS and relation context that referenced them. Their glossary fields were copied without paraphrase from the canonical sense, and the original relation arrays were preserved:

| Target | POS | Relation anchor | Relation type | Decision |
|---|---|---|---|---|
| conversion | n | transition (n) | synonym | Sense-compatible process of changing state/form; retained as a related term |
| jeopardize | v | ensure (v) | antonym | Risk of harm/failure contrasts with making an outcome certain |
| prohibit | v | permit (v sense) | antonym | To forbid contrasts with to allow; noun meaning of permit is not used for this relation |
| purchasing | n | procurement (n) | synonym | Both refer to an organization's activity of obtaining goods or services |

- No relation array, sense, or learner-facing canonical vocabulary record was rewritten.
- All four additions have `canonical-vocabulary-senses` provenance, canonical headword, source release, and sense index 0.
- Exact-headword coverage increased from **556/804** to **560/804** in Batch 048, then to **590/804** after Batch 049. The 214 remaining uncovered terms remain review work, not auto-import candidates.

## Batch 049 glossary expansion and guarded definition corrections

- Added **30** related-term targets, bringing the glossary to **601** unique entries.
- Applied **2** guarded definition-only corrections (`annually`, `directive`) while preserving identity, Vietnamese meaning, POS and provenance anchors.
- The current automated quality audit reports **601/601** entries without flags; this is screening evidence, not independent editorial approval.
- Exact relation-target coverage is **590/804**; **214** unique terms across **215** references remain outside the glossary.
- See [Batch 049 ledger](../../patches-related-terms/v2.96.0/batch-049-glossary-ledger.json) and [correction patch](../../patches-related-terms/v2.96.0/glossary-corrections-049.json).

## Reproduction

```bash
python tools/audit-related-glossary-candidates.py
python tools/build-related-glossary-backlog.py
python -m unittest discover -s tools/tests -p 'test_related_glossary_candidate_audit.py' -v
```

> This is an editorial sense review, not independent external dictionary certification or a claim of learner mastery.
