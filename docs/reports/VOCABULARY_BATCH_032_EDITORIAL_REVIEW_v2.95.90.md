# TOEIC Dictionary v2.95.90 — Batch 032 Editorial Review

Date: 2026-12-01  
Branch: `candidate`  
Reviewed source: `data/vocabulary/batch-032.json`  
Batch source SHA-1 (Git blob): `6c9c6a18bfef9fd5991547f67b48dd12fd2f145e`

## Review outcome

**Status: EDITORIAL REVIEW REQUIRED — NOT APPROVED FOR FINAL LEXICAL RELEASE**

The batch contains 40 unique noun records. The records include an English definition, Vietnamese gloss, one bilingual example, topic tags, and at least three collocations. The batch metadata explicitly records `sources: []`; these are project-authored drafts, not externally source-verified dictionary entries.

This review is a read-only editorial triage. It does not alter canonical vocabulary, IPA, CEFR labels, relationships, question banks, scoring, learner data, or release eligibility.

## High-priority sense and policy review

The following 12 records contain legal, employment-policy, customs, licensing, trade or jurisdiction-specific concepts. Their general definitions may be useful as learning drafts, but should not be presented as universal legal definitions.

| ID | Review focus | Required editorial check |
|---|---|---|
| `administrative-leave-n` | Paid/unpaid status and reason for leave vary by employer and jurisdiction | Keep the definition descriptive; do not imply that an internal investigation is the only or usual trigger |
| `customs-broker-n` | Licensing, authorization and scope of services vary by country | Verify terminology against an official customs authority or recognized customs organization |
| `certificate-of-origin-n` | Rules of origin may depend on applicable trade rules and processing criteria | Avoid reducing origin determination solely to the place of manufacture |
| `export-license-n` | Requirements depend on goods, destination, end use and applicable controls | Use jurisdiction-specific official guidance for any legal detail |
| `import-license-n` | Requirements depend on goods, importer and destination market | Avoid implying that every regulated product follows one licensing process |
| `import-quota-n` | Quotas may be quantity- or value-based and time-limited | Verify the wording against official trade terminology |
| `maternity-leave-n` | Eligibility, timing, payment and terminology vary across jurisdictions | Review inclusive wording and distinguish a general dictionary meaning from a statutory entitlement |
| `parental-leave-n` | Birth, adoption, eligibility and paid status vary across policies | Keep the general meaning separate from any country-specific entitlement |
| `security-deposit-n` | The concept may apply to leases and other agreements, with different return/deduction rules | Clarify the intended TOEIC office/property context and avoid universal legal conditions |
| `sick-leave-n` | Certification, pay and eligibility differ by workplace and jurisdiction | Keep the core meaning general; the Vietnamese gloss may be expanded for learner clarity |
| `trade-agreement-n` | The parties and legal form may differ (for example, state-to-state or other trading parties) | Distinguish a treaty/trade agreement from a routine commercial contract |
| `work-permit-n` | Authorization is jurisdiction- and condition-specific; it is not always limited to one generic “foreign national” case | Use neutral wording and do not imply identical validity or eligibility rules worldwide |

## Additional editorial refinements

| ID | Observation | Recommended review |
|---|---|---|
| `air-freight-n` | The definition is unusually short compared with the other entries | Consider expanding it with a neutral transport context; the present core meaning is not marked incorrect |
| `cash-advance-n` | The definition combines money advanced for expenses with money borrowed/withdrawn before its normal due date | Select the intended TOEIC workplace sense (for example, employee travel-expense advance), or split distinct senses if both are needed |
| `accounts-payable-n` | “Usually on credit” is explanatory but may over-narrow the core concept | Check whether the definition should focus on amounts owed to suppliers for received goods/services |
| `career-break-n` | “Usually” gives examples but can make the definition sound more restrictive than necessary | Keep study, travel and personal responsibilities as examples rather than required reasons |
| `pay-stub-n` | The headword is US English | Consider recording “payslip/pay slip” as a regional equivalent only if the project’s schema supports variants; do not create a duplicate headword |
| `fulfillment-center-n` | The spelling is US English | Keep spelling policy consistent and consider a British variant note only if regional-variant support exists |

These are review prompts, not confirmed lexical errors. All other records remain subject to normal sense, example, translation, collocation and CEFR review.

## Pronunciation and source policy

- Batch 032 has 40 blank US IPA fields by design; no IPA should be inferred from spelling.
- Batch metadata has an empty external source list. Definitions, translations, examples and collocations must not be described as dictionary-verified until evidence is attached and reviewed.
- CEFR labels are editorial estimates by sense, not official CEFR classifications.
- The separate Batch 031 Cambridge-linked IPA candidates remain in `prepared_not_applied` review artifacts. This report does not approve or apply them.

## Structural and data-protection observations

- Batch record count: 40.
- Batch record IDs and headwords are unique within this batch.
- Each record has one noun sense, a non-empty English definition and Vietnamese gloss, one bilingual example mapped to sense index 0, and at least three collocations.
- All new `word_family` arrays are empty; no relationship is inferred from topic similarity.
- No canonical records are changed by this review document.
- No Listening, Reading or Grammar questions, question/choice IDs, answer keys, Mock eligibility, scoring, IndexedDB v1 schema or learner records are changed.
- No UI, Service Worker, backend or Cloudflare work is included.
- Production `main` remains outside the change scope.

## Next acceptance gates

1. Attach trustworthy, exact-headword or domain-appropriate references for definitions and specialist terminology.
2. Review English sense boundaries and Vietnamese meaning pairs, with special attention to the 12 policy/specialist records above.
3. Review examples for natural usage and ensure they teach the intended sense rather than a jurisdiction-specific rule.
4. Calibrate CEFR estimates as editorial labels and retain the explicit disclaimer.
5. Only after review, decide whether an entry can be accepted, revised, split into additional senses, or held from canonical release.

**Release decision:** Batch 032 remains a draft intake. Do not promote its 40 records to a “source-verified” state solely because structural checks pass.
