# Command Log Index — TOEIC Dictionary v2.95.87

| Command | Scope | Outcome |
|---|---|---|
| `python3 tools/patch-data.py --patch patches/v2.95.87/batch-001-us-ipa.json --apply` | Batch B2 US IPA application (`47` entries across 16 letter JSONs) | PASS |
| `python3 tools/sync-version.py --set 2.95.87 --apply && python3 tools/sync-version.py --check` | Synchronize manifest, package, JS/HTML/SW release keys & docs markers | PASS |
| `python3 -m compileall -q tools` | Python syntax check across `tools/` | PASS |
| `python3 tools/audit-repository-integrity.py` | Repository structure and reference check | PASS |
| `python3 tools/validate-data.py` | Canonical vocabulary schema, ID integrity & IPA balance (`1,149` / `132`) | PASS |
| `python3 tools/validate-learning-content.py` | Listening / Reading / Grammar / Practice content validation | PASS |
| `python3 tools/validate-part1-photo-assets.py` | Part 1 JPG binary, resolution, 4:3 ratio & provenance attribution | PASS |
| `python3 tools/sync-design-profile.py --check && python3 tools/audit-design-tokens.py` | Design profile & token audit (`0` new violations) | PASS |
| `python3 tools/audit-vocabulary-record-completeness.py --summary-json` | Record completeness (`P1=0, P2=132, P3=0`, UK IPA optional) | PASS |
| `python3 tools/audit-vocabulary-editorial-quality.py --output ... --json-output ... --summary-json` | Read-only vocabulary editorial quality report (`85` flagged words) | PASS |
| `python3 tools/audit-assessment-bank-contracts.py --summary-json` | Cross-bank identity & answer-key contract audit | PASS |
| `python3 tools/audit-objective-resources.py && python3 tools/audit-learning-outcomes.py && python3 tools/audit-objective-criterion-map.py` | Outcome resources (`382/382`), criteria (`32/33`), links (`1,163`) | PASS |
| `python3 tools/audit-mock-readiness.py && python3 tools/audit-distractors.py` | Mock-readiness & distractor structural integrity audits | PASS |
| `python3 tools/audit-major-release.py && python3 tools/audit-listening-readiness.py && python3 tools/audit-toeic-coverage.py` | Release quality matrix, Listening readiness & TOEIC coverage reports | PASS |
| `python3 tools/audit-question-evidence.py && python3 tools/audit-seven-part-content.py && python3 tools/audit-item-complexity.py && python3 tools/audit-learning-outcome-evidence.py && python3 tools/audit-answer-leakage.py` | Evidence, 7-part content, complexity, outcome-evidence & leakage reports | PASS |
| `python3 tools/audit-word-family-graph.py --output ... --json-output ... && python3 tools/build-editorial-review-queue.py && python3 tools/project-progress-index.py` | Word family graph, editorial review queue (`363`) & progress index (`77.16%`) | PASS |
| `python3 tools/audit-foundation-a2-assessment.py && python3 tools/build-vocabulary-quality-dashboard.py --summary-json` | Foundation A2 quality & consolidated vocabulary dashboard | PASS |
| `for t in tools/tests/*.mjs; do node "$t"; done` (+ `node --check`) | JS syntax + all 46 Node regression suites | PASS (46/46) |
| Per-module `python3 -m unittest discover -s tools/tests -p <module>` sweep | All 126 Python test modules (`928` cases total) | 125/126 PASS (927 cases); 1 `cmudict`-only module (`test_missing_ipa_current_inventory.py`) blocked locally (`cmudict==1.1.3` unavailable offline) |
| `python3 tools/package_source.py 2.95.87 /tmp/TOEIC_Dictionary_v2.95.87_FullSource.zip` + extracted replay | FullSource ZIP integrity & clean replay verification | PASS (verified after commit) |
