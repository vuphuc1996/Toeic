# Related Glossary Batch 049 (v2.96.0)

Date: 2026-12-04
Branch: `candidate`

## Scope

1. **Short-definition quality remediation (`glossary-corrections-049.json` via `tools/update-related-terms.py`):**
   - Remediated the remaining 2 low-priority `short-definition-review` flags while preserving `meaning_vi`, `pos`, and existing provenance:
     - `annually` (`adv`): `"once every year"` → `"happening or done once every year"`
     - `directive` (`n`): `"an official instruction"` → `"an official instruction or formal order"`
   - Result: related-glossary `flagged_entries` reduced **2 → 0** (`601 / 601` unflagged).
2. **Cambridge-verified relation target expansion (`related-terms-049.json` via `tools/patch-related-terms.py`):**
   - Added **30** previously missing TOEIC synonym/antonym targets, including the **2** newly promoted canonical entries from Batch 038 & 040 (`debit`, `consolidation`):
     - `conformity`, `consistent`, `consolidation`, `contain`, `continuity`, `customs duty`, `debit`, `destruction`, `discussion`, `endure`, `engineer`, `entry-level`, `existing`, `expand`, `experienced`, `fault`, `find`, `finish`, `framework`, `group`, `grow`, `growth`, `handy`, `high-ranking`, `hinder`, `hold-up`, `improvement`, `initial`, `inspire`, `intensify`.
   - Glossary count increased **571 → 601** entries (`+30`).
   - Referenced relation target coverage improved **560 / 804 → 590 / 804 (`73.38%`)**, missing unique relation targets reduced **244 → 214** (`215` occurrences), and canonical uncovered relation targets returned to **0**.
