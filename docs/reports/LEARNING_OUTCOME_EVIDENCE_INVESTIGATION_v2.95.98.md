# Learning Outcome Evidence Investigation — v2.95.98
## Status of `listening-part-1-paraphrase-recognition`

### 1. Investigation Objective

Evaluate whether the single remaining uninstrumented curriculum criterion in the TOEIC learning pathway:
- Objective: `listening-part-1`
- Outcome ID: `listening-part-1-paraphrase-recognition`
- Title: "Nhận diện cách diễn đạt tương đương trong audio"
- Current Status: `criteria_defined_not_yet_instrumented`

can or should be instrumented with existing question bank items, or whether it must remain uninstrumented under repository governance.

### 2. Evidence Audit and Item Inventory Findings

1. **Item Count Threshold Deficit:**
   - The mastery threshold for `listening-part-1` evidence requires a minimum of **10 unique approved items** (`minimumUniqueItems: 10`).
   - The entire Part 1 bank (`data/listening.json`) consists of only 12 items total:
     - 8 mock-approved items (`p1-01` through `p1-08`).
     - 4 reserve items (`p1-09` through `p1-12`) pending independent human editorial review.
   - Even if all mock-approved items were mapped, the approved count (8) is strictly below the minimum threshold of 10.
   - Promoting reserve items without editorial review is prohibited by repository guardrails.

2. **Construct Validity Mismatch:**
   - TOEIC Part 1 items test direct photograph description matching against four spoken statements:
     - Identification of central visual activity (e.g., people sitting at a conference table, someone carrying luggage).
     - Visual-audio correspondence and detail retention.
   - Part 1 statements do not present conversational paraphrasing or complex semantic restatement, which are characteristic of Part 3 (Conversations) and Part 4 (Short Talks), or Reading Part 7 (`reading-part-7-paraphrase-inference`).
   - Forcing Part 1 photo items into a "paraphrase recognition" criterion would constitute an invalid construct mapping.

3. **Fail-Closed Regression Contract:**
   - The regression test `tools/tests/test_objective_criterion_map.py` explicitly tests that mapping onto `listening-part-1-paraphrase-recognition` fails closed.
   - Any artificial mapping would break automated CI validation and compromise the integrity of the learning path ledger.

### 3. Editorial & Governance Conclusion

- **Preserve Uninstrumented Status:** `listening-part-1-paraphrase-recognition` remains deliberately classified as `criteria_defined_not_yet_instrumented`.
- **Instrumentation Rate:** 32 of 33 curriculum outcome criteria (96.97%) are instrumented across Foundation (6/6) and TOEIC (26/27).
- **Future Resolution Path:** This criterion will only be instrumented when a dedicated bank of at least 10 reviewed, psychometrically approved Part 1 paraphrase-focused items is authored and committed.
