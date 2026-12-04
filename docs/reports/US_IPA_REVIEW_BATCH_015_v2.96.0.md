# US IPA Review — Batch IPA-015 (v2.96.0)

Date: 2026-12-04
Branch: `candidate`
Scope: Full live Cambridge Dictionary verification pass across all **130** remaining blank `phonetic.us` records after IPA-014 and Batch 037–040 promotion (`1,573` canonical vocabulary records).

## Summary

- Audited candidates: **130** blank canonical records across 4 mutually exclusive policy/source groups:
  - `multi_word_compounds`: **107**
  - `multi_pos_divergent`: **5** (`advocate-vn`, `affiliate-n`, `approximate-adjv`, `delegate-v`, `duplicate-adj`)
  - `competing_us_variants`: **4** (`asbestos-n`, `inquiry-n`, `retiree-n`, `withdrawal-n`)
  - `policy_locked_specialized`: **14** (`ventilation-n`, `consignor-n`, `counteroffer-n`, `cross-docking-n`, `ductwork-n`, `financing-n`, `forklift-n`, `groundskeeping-n`, `incurrence-n`, `invoiceable-adj`, `notarized-adj`, `round-trip-adj`, `sole-source-adj`, `underwriting-n`)
- Applied unambiguous new `phonetic.us` values: **0**
- Verified kept blank (`reviewed_unresolved` / `policy_locked` / `multi_pos_divergent` / `competing_us_variants`): **130**
- Canonical vocabulary US IPA coverage after Batch 037–040 promotion (**+82 / 82** populated) and IPA-015 audit: **1,443 / 1,573 (`91.74%`)**, **130** blanks preserved.

## Live Source Findings by Group

1. **`multi_word_compounds` (107 entries):**
   - Verified both `/dictionary/english/<slug>` (hyphenated and closed-compound forms) and `/pronunciation/english/<slug>` on `dictionary.cambridge.org`.
   - Zero unambiguous exact-headword POS-matching US IPA entries were available:
     - `cold-call-n` only presents a verb (`v`) Cambridge US pronunciation page while the canonical record is noun (`n`), so it remains `reviewed_unresolved`.
     - `air-quality-n` and `severance-pay-n` resolve only as collocation/split entries showing component word pronunciations without a single verified compound stress transcription.
     - `connecting-flight-n` and `workplace-safety-n` resolve only root sub-entries (`connect` / `workplace`) rather than the exact compound headword.
     - `credit-memo-n` redirects to `credit note` (non-identical headword).
     - The remaining multi-word compounds have no US IPA transcription published on Cambridge Dictionary.
2. **`multi_pos_divergent` (5 entries):**
   - `advocate-vn`, `affiliate-n`, `approximate-adjv`, `delegate-v`, `duplicate-adj` remain intentionally blank because a single `phonetic.us` field cannot unambiguously represent divergent POS stress/vowel pronunciations without losing accuracy.
3. **`competing_us_variants` (4 entries):**
   - `asbestos-n`, `inquiry-n`, `retiree-n`, `withdrawal-n` remain intentionally blank under project policy prohibiting arbitrary selection among competing US variants.
4. **`policy_locked_specialized` (14 entries):**
   - Re-verified `financing-n` (`/fəˈnæn·sɪŋ, ˈfɑɪ·næn-/` competing variants), `round-trip-adj` (`/ˌraʊnd ˈtrɪp/`, `/ˈrɑʊnd ˈtrɪp/` competing stress), `notarized-adj` (redirects to verb `notarize`), policy-locked `forklift-n` and `ventilation-n`, and the remaining specialized terms lacking exact unambiguous Cambridge US IPA (`consignor-n`, `counteroffer-n`, `cross-docking-n`, `ductwork-n`, `groundskeeping-n`, `incurrence-n`, `invoiceable-adj`, `sole-source-adj`, `underwriting-n`).

## Policy Compliance & Protected Boundaries

- No cross-dictionary phoneme conversion or manual IPA synthesis was performed.
- Existing `phonetic.us` values and all canonical IDs, headwords, senses, examples, and learning-bank items remain untouched.
- Protected `main` (`256ca21461e78a7685bed773ddd622a64050e33a`) remains untouched.
