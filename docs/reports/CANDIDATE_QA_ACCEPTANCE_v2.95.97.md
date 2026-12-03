# Candidate QA evidence and US IPA source triage — v2.95.97

Date: 2026-12-03 · Branch: `candidate`

## Exact-HEAD validation evidence

- Candidate HEAD reviewed: `07246ffd6d725279d8534567db3d1cee19f0a203`.
- GitHub Actions Validate run: [46873970242](https://github.com/vuphuc1996/Toeic/actions/runs/46873970242) — **completed / success** for this HEAD.
- The Validate job completed **176/176 steps successfully**. Its final full Python discovery reported **1,081 tests, OK**. The run also completed repository-integrity and commit-readiness preflights, Python compilation checks, data/content audits, release consistency checks and Node regression checks.
- The result is evidence for source validation on this exact commit only. It is not evidence of Pages deployment, installed-PWA update propagation, offline behavior or physical-device acceptance.

## Acceptance boundaries

| Gate | Current result | Evidence / limitation |
|---|---|---|
| Candidate source validation | **PASS** | Exact HEAD `07246ffd6d725279d8534567db3d1cee19f0a203`; Validate run 46873970242; 1,081 Python tests; 176 successful job steps |
| GitHub Pages build/deployment | **PENDING** | No Pages run tied to this exact HEAD was confirmed in the available GitHub run evidence |
| Installed-PWA / offline / physical devices | **UNVERIFIED** | Requires installed-client and real-device verification |
| FullSource package | **NOT GENERATED** | No package or checksum is claimed |
| Source Release Accepted | **PENDING** | Do not infer release acceptance from CI alone |
| Production deployment on `main` | **NOT ACCEPTED** | Protected comparison baseline remains `256ca21461e78a7685bed773ddd622a64050e33a` |

The earlier Pages run [46872074195](https://github.com/vuphuc1996/Toeic/actions/runs/46872074195) belongs to predecessor SHA `9199f4646c00d266f385cb910ed39ae4c946b03d`; it must not be presented as deployment evidence for the current HEAD.

## Next missing-US-IPA source triage

The live canonical backlog remains **168 blank US IPA values**. Two exact-headword Cambridge US pages have been identified for a fresh review, but the canonical records remain unchanged in this triage batch:

| Canonical record | Existing POS / CEFR | Source finding | Decision in this batch |
|---|---|---|---|
| `forklift-n` — forklift | n / A2 | Cambridge exact-headword page displays US `/ˈfɔːrk.lɪft/`: [Cambridge US pronunciation](https://dictionary.cambridge.org/pronunciation/english/forklift) | **Review candidate only**. The record is part of Batch 032's deliberately blank IPA set; retain the current policy classification until its historical guard and application scope are reconciled in a dedicated guarded update. |
| `ventilation-n` — ventilation | n / B2 | Cambridge exact-headword page displays a US pronunciation, but the retrieved text extraction splits symbols/spaces within the IPA: [Cambridge US pronunciation](https://dictionary.cambridge.org/us/pronunciation/english/ventilation) | **Hold for transcription normalization review**. Do not reconstruct the IPA string from the spaced extraction or bypass the historical v2.71.0 blank-value guard. |

Additional source checks did not produce a complete US transcription for `consignor`, `underwriting` or `counter-offer` on the retrieved Cambridge pages:
- [consignor](https://dictionary.cambridge.org/us/pronunciation/english/consignor) shows the UK transcription and a US label without a US transcription.
- [underwriting](https://dictionary.cambridge.org/pronunciation/english/underwriting) shows the UK transcription and a US label without a US transcription.
- [counter-offer](https://dictionary.cambridge.org/us/pronunciation/english/counter-offer) shows UK and US labels without a transcription.

No IPA was auto-inferred from a related word, spelling, CEFR tag or CMUdict. No canonical vocabulary field, manifest count/fingerprint, Service Worker cache key, learner data, IndexedDB schema, assessment bank, answer key or Mock eligibility was changed by this triage report.

## Next implementation batch

1. Resolve the Batch 032 and historical ventilation guards with explicit, reviewable source-application ledgers before any IPA write.
2. Normalize and independently verify the ventilation source transcription from its original rendered source, not text-extraction spacing.
3. Reconcile the exact-HEAD CI evidence across README, current-version ledger, master status and documentation index; keep Pages pending until exact-HEAD evidence exists.
4. Expand regression coverage so a source-discovery report cannot silently change canonical IPA or move a record out of its review class.
