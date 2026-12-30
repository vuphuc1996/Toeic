# PHASE 6C.3.8.16C — UK/US IDENTICAL IPA FORENSIC AUDIT

**Status:** `AUDIT_COMPLETE_WITH_PARTIAL_LIVE_COVERAGE` (strict read-only; stopped before implementation)  
**Mode:** `STRICT READ-ONLY — NO DATA IMPLEMENTATION`  
**Date:** `2026-12-30`  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- **Current exact target inventory:** **`933`** records (exact match to historical **`933`** Phase 6C.3.8.15 flagged `uk === us` inventory; **delta: `0`**).
- **Whole-dataset UK/US equality reconciliation (`2,454` records):** **`1350`** byte-identical (`933` target flagged + `7` 16B flagged still equal + `2` 16B unflagged still equal + `2` mandatory HOLDs + `26` legacy provenanced + `14` `VERIFIED_IPA_CAMBRIDGE` + `212` legacy `VERIFIED_COMPLETE` + `154` legacy `NEEDS_REVIEW`), **`8`** dot-only equivalent, **`1096`** distinct, **`0`** missing/malformed.
- **Live Cambridge verification coverage today (`2026-12-30`):** **`435/933`** direct HTTP 200 inspections completed before Cambridge returned **HTTP 429** rate-limiting; the remaining **`498/933`** remain strictly unverified without speculative transcription.
- **Forensic classification totals (exact sum `933`):**
  - `VERIFIED_IDENTICAL_VALID`: **`206`**
  - `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY`: **`48`**
  - `VERIFIED_FIELD_ERROR`: **`140`** (`uk`: 52, `us`: 23, `both` regional: 36, `both` notation/length: 29)
  - `HOLD_SOURCE_CONFLICT`: **`41`**
  - `SUSPICIOUS_POSSIBLE_COPY`: **`158`**
  - `UNVERIFIED_NO_DIRECT_SOURCE`: **`340`**
- **Action rollup:** **`140`** genuinely requiring correction now · **`254`** valid no-change · **`539`** unresolved / pending polite live fetch or conflict review.

---

## 2. Pattern & Risk Analysis (Systematic Signals in 933 Cohort)

| Signal | Count | Meaning / Discovery |
|---|---:|---|
| `MISPLACED_DOT_BEFORE_STRESS` (`.ˈ` / `.ˌ`) | `155` | Strong fingerprint of a non-Cambridge US IPA source imported in Phase 5 |
| `BARE_OPEN_O_MISSING_LENGTH_OR_LOT` (`ɔ` w/o `ː`/`ɪ`) | `13` | Missing length mark or US-merged `ɔ` where UK uses `ɒ` or `ɔː` |
| `BARE_U_CHECK` (`u` w/o `ː`/`ə`) | `38` | Truncated length mark or weak `u` |
| `US_STYLE_PREVOWEL_RHOTIC` (`ɪr`, `ʊr`, `er`, `ɔːr`, etc.) | `42` | Pre-vocalic US rhotic copied into UK (e.g. `actuarial`, `clarify`, `insurance`, `material`, `parallel`, `tariff`) |
| `CLOTH_OR_THOUGHT_CHECK` | `4` | Possible US CLOTH `ɔː` where UK uses `ɒ` (e.g. `layoff`, `kickoff`, `offsite`) |
| `YOD_DROPPING_CANDIDATE` | `10` | Possible missing UK yod `j` (e.g. `consumable`, `neutral`, `renew`, `renewal`) |
| `TRAP_BATH_ASH_CANDIDATE` | `8` | Possible UK `ɑː` vs US `æ` (e.g. `glance`, `staffing`, `cash-advance`) |
| `COMPOUND_OR_HYPHENATED` | `82` | Multi-word/compound terms often omitted by dictionaries |
| `MULTI_SENSE_HOMOGRAPH_RISK` | `73` | Single `{uk,us}` field cannot encode noun/verb stress shifts |
| `NO_STRESS_MULTISYLLABLE` | `2` | Missing primary stress (`pay-stub-n`, `roof-leak-n`) |
| Duplicate IPA strings across 933 | `0` | Zero cloned transcription strings across distinct records |

---

## 3. Historical Cohort Reconciliation (`384` / `57` & Legacy `31` / `39`)

- **Historical `384` cohort:** Not an IPA cohort in this workspace (`VOCAB_IPA_UK_AUDIT.json`, `DATA_BACKLOG_REVIEW.json`, and `PHASE_6C_3_8_15` contain no 384-record IPA list). In `PHASE_6C_3_8_15` JSON line 651, `384` is solely the **B1 `word_family` sub-batch count**.
- **Historical `57` cohort:** Not present in this workspace (`VOCAB_IPA_UK_AUDIT.json` records `441` `uk === us` with **`31`** US-marker hits; `DATA_BACKLOG_REVIEW.json` records **`46`** suspect rhotic/US-vowel and **`39`** unverified).
- **Overlap with current 933:** `0` from legacy sample-31 (none) · `0` from legacy unverified-39 (none).

---

## 4. Protected-Baseline Verification & Limitations

- **31/31** Phase 6C.3.8.13/13C IPA fixes intact · **16/16** Phase 16A IPA fixes intact · **`coerce-v`** P0 intact · **3/3** Phase 16B `VERIFIED_NO_CHANGE` (`occur-v`, `deter-v`, `detour-n`) intact · **11/11** Phase 16B HOLDs intact · **`dogmatic-a`** & **`impromptu-adj`** untouched · **`per-diem-n`** / **`perdiem-n`** distinct · **`158/158`** multi-sense intact · **`sw.js`** `toeic-workspace-shell-v2.96.18-r27` unchanged.
- **Manifest:** SHA-1 `382c66cf50a3c929ad25ad64e6513294d67497c8`, SHA-256 `cbdb418fd4fceb274a2c09934c20f52bd6a5b99887769de05ca85d387c70af15` (unchanged).
- **Source limitations:** Cambridge Dictionary returned HTTP 429 after ~352 sequential batch fetches; **498** records remain unverified in this pass and must be verified at polite pacing (<=2 req/s) during Waves B & C. Oxford secondary cross-checks were not bulk-fetched during this read-only pass.
- **Out-of-scope modifications:** **`0`**. Existing 28 QA suites: **`NOT_RUN`** (strict read-only; no runtime/data/QA files modified).
- **Git / CI / Pages / learner release:** **`NOT_EXECUTED`** (`LOCAL_GIT_UNAVAILABLE`).

---

## 5. Consolidated 3-Wave Implementation Roadmap

| Wave | Scope | Count | Action | Batching | Dependencies |
|---|---|---:|---|---|---|
| **Wave A** | `VERIFIED_FIELD_ERROR` (`uk:52`, `us:23`, `both_reg:36`, `both_not:29`) | **`140`** | Allowlisted IPA repair using captured Cambridge evidence + Oxford cross-check | 3-4 batches of ~35-45 | Owner approval |
| **Wave B** | `SUSPICIOUS_POSSIBLE_COPY` | **`158`** | Polite live Cambridge/Oxford fetch (<=2 req/s); edit only proven errors | Batches of ~50 | After Wave A |
| **Wave C** | `UNVERIFIED_NO_DIRECT_SOURCE` (+ `41` `HOLD_SOURCE_CONFLICT` review) | **`340`** | Polite live fetch to close provenance; retain HOLDs without fabrication | Batches of ~75-100 | After Wave B |

---

## 6. Exact Unique IDs by Classification

### VERIFIED_IDENTICAL_VALID (`206`)

`abide-v`, `abrupt-adj`, `absence-n`, `abstract-adj`, `accentuate-v`, `accept-v`, `access-nv`, `acclaim-n`, `accrual-n`, `accumulate-v`, `adapt-v`, `addendum-n`, `adequate-adj`, `adequately-adv`, `adjacent-adj`, `admission-n`, `advice-n`, `affidavit-n`, `affluent-adj`, `agenda-n`, `agent-n`, `aisle-n`, `allegation-n`, `alleviate-v`, `allocate-v`, `allowance-n`, `ambiguous-adj`, `amicable-adj`, `analogy-n`, `announcement-n`, `annual-adj`, `annual-leave-n`, `annually-adv`, `annul-v`, `appease-v`, `applicable-adj`, `apply-v`, `appoint-v`, `appointment-n`, `appraisal-n`, `approval-n`, `approve-v`, `arrange-v`, `arrangement-n`, `asphyxiation-n`, `assembly-line-n`, `asset-n`, `assign-v`, `attachment-n`, `attendance-n`, `attendee-n`, `attest-v`, `attrition-n`, `available-adj`, `avoid-v`, `background-check-n`, `baffle-v`, `baggage-n`, `balance-v`, `ballot-n`, `banish-v`, `bank-account-n`, `bank-statement-n`, `bankrupt-adj`, `bankruptcy-n`, `baseline-n`, `beacon-n`, `bequest-n`, `bias-nv`, `biased-adj`, `bid-n`, `bidding-n`, `bill-v`, `binding-adj`, `blueprint-n`, `book-value-n`, `bookkeeping-n`, `brand-n`, `budget-nv`, `bulk-n`, `business-plan-n`, `buyout-n`, `calculate-v`, `cancel-v`, `candid-adj`, `candidate-n`, `canvass-v`, `capable-adj`, `capitulate-v`, `cascade-v`, `cede-v`, `census-n`, `challenge-nv`, `channel-nv`, `check-in-n`, `checklist-n`, `checkout-n`, `cite-v`, `civic-adj`, `claim-v`, `claimant-n`, `clemency-n`, `clerical-adj`, `client-n`, `climate-n`, `clinch-v`, `collect-v`, `collective-adj`, `collide-v`, `commemorate-v`, `commence-v`, `commend-v`, `commission-n`, `commute-vn`, `compact-adj`, `compassion-n`, `compel-v`, `complacent-adj`, `complaint-n`, `complete-v`, `compliance-n`, `comply-v`, `comprise-v`, `compute-v`, `conceal-v`, `concede-v`, `conceive-v`, `concise-adj`, `conclude-v`, `condense-v`, `condition-n`, `confide-v`, `confine-v`, `consensus-n`, `constrain-v`, `consultant-n`, `consumption-n`, `contingency-n`, `convene-v`, `convenient-adj`, `conventional-adj`, `create-v`, `credential-n`, `credit-n`, `credit-limit-n`, `credit-line-n`, `crucial-adj`, `cuisine-n`, `curriculum-n`, `deadline-n`, `debate-nv`, `debit-n`, `debrief-v`, `decade-n`, `decisive-adj`, `declaration-n`, `defect-n`, `deficiency-n`, `deficient-adj`, `delay-v`, `demographics-n`, `demolition-n`, `demonstrate-v`, `dense-adj`, `dependable-adj`, `depict-v`, `deplete-v`, `deploy-v`, `depreciate-v`, `deprive-v`, `design-v`, `designate-v`, `designation-n`, `devaluation-n`, `develop-v`, `deviate-v`, `devise-v`, `diminish-v`, `discrete-adj`, `dish-n`, `dismissal-n`, `disruption-n`, `edition-n`, `extend-v`, `fee-n`, `finance-v`, `gain-v`, `goodwill-n`, `income-tax-n`, `invoice-nv`, `lead-v`, `lead-time-n`, `lend-v`, `main-adj`, `point-of-sale-n`, `pollution-n`, `raise-v`, `reach-v`, `reclaim-v`, `resign-v`, `sales-tax-n`, `scale-n`, `skill-n`, `solution-n`, `tax-n`, `trend-n`

### VERIFIED_IDENTICAL_WITH_VARIANT_POLICY (`48`)

`adaptable-adj`, `adaptation-n`, `additional-adj`, `adjustment-n`, `allocation-n`, `amend-v`, `amendment-n`, `appliance-n`, `appraise-v`, `assemble-v`, `assembly-n`, `assess-v`, `assessment-n`, `assignment-n`, `assistance-n`, `assumption-n`, `attain-v`, `benevolent-adj`, `biennial-adj`, `billing-n`, `booking-n`, `commencement-n`, `compile-v`, `complain-v`, `concession-n`, `consent-n`, `consignment-n`, `consistently-adv`, `constraint-n`, `consultancy-n`, `contractual-adj`, `convey-v`, `covenant-n`, `custody-n`, `decline-vn`, `deduct-v`, `deductible-n`, `deduction-n`, `defective-adj`, `demonstration-n`, `detect-v`, `discrepancy-n`, `discretion-n`, `dispatch-n`, `ferry-n`, `perishable-adj`, `suspend-v`, `voicemail-n`

### SUSPICIOUS_POSSIBLE_COPY (`158`)

`distribution-n`, `efficiently-adv`, `electrical-adj`, `electrician-n`, `eligibility-n`, `elimination-n`, `emission-n`, `employment-agency-n`, `entitlement-n`, `equivalent-adj`, `escalation-n`, `establish-v`, `estimate-nv`, `evacuate-v`, `evaluate-v`, `exceed-v`, `excess-baggage-n`, `exchange-v`, `executive-n`, `exempt-adj`, `expense-account-n`, `expensive-adj`, `extension-n`, `facilitate-v`, `feasibility-n`, `flexibility-n`, `flight-attendant-n`, `fluctuate-v`, `franchise-n`, `fulfill-v`, `fulfillment-n`, `function-v`, `genuine-adj`, `gradual-adj`, `handle-v`, `headcount-n`, `immigration-n`, `inconvenience-n`, `increase-v`, `indemnify-v`, `induct-v`, `induction-n`, `inevitable-adj`, `inspection-n`, `invoicing-n`, `issue-v`, `justify-v`, `label-v`, `launch-nv`, `lease-nv`, `lease-agreement-n`, `lessee-n`, `liability-n`, `license-v`, `limit-v`, `liquidate-v`, `liquidated-damages-n`, `liquidation-n`, `litigation-n`, `logistical-adj`, `malfunction-nv`, `mandate-n`, `manual-n`, `mediation-n`, `minimum-n`, `minute-n`, `mitigate-v`, `monthly-adjadv`, `net-income-n`, `objective-n`, `outstanding-adj`, `package-nv`, `parental-leave-n`, `pay-raise-n`, `payee-n`, `position-n`, `potential-adj`, `preventive-maintenance-n`, `price-tag-n`, `professional-adj`, `proficiency-n`, `provision-n`, `provisional-adj`, `punctual-adj`, `punctuality-n`, `range-v`, `rate-v`, `real-estate-agent-n`, `rebook-v`, `receivable-adj`, `reconciliation-n`, `redundancy-n`, `redundant-adj`, `refund-v`, `release-v`, `replacement-n`, `request-v`, `requisition-n`, `retail-n`, `revalue-v`, `review-v`, `revision-n`, `risk-v`, `roof-inspection-n`, `roofing-n`, `room-upgrade-n`, `round-trip-adj`, `safety-inspection-n`, `savings-account-n`, `scrap-nv`, `seat-assignment-n`, `severance-pay-n`, `shipment-tracking-n`, `shuttle-bus-n`, `sick-leave-n`, `site-inspection-n`, `situation-n`, `specify-v`, `structural-damage-n`, `submission-n`, `subscribe-v`, `subscription-n`, `succession-planning-n`, `sufficient-adj`, `sufficiently-adv`, `supply-v`, `supply-chain-n`, `suspension-n`, `sustain-v`, `sustainability-n`, `system-backup-n`, `tax-avoidance-n`, `tax-base-n`, `tax-credit-n`, `tax-evasion-n`, `tax-exemption-n`, `tax-haven-n`, `tax-relief-n`, `trade-v`, `trade-agreement-n`, `transact-v`, `troubleshoot-v`, `troubleshooting-n`, `unanimous-adj`, `unbiased-adj`, `update-nv`, `upgrade-v`, `utilization-n`, `utilize-v`, `valuation-n`, `value-v`, `ventilation-system-n`, `viability-n`, `waste-v`, `within-adv`, `withstand-v`, `xray-n`, `yield-nv`

### VERIFIED_FIELD_ERROR (`140`)

`absenteeism-n`, `accessibility-n`, `accessible-adj`, `accident-n`, `accreditation-n`, `acquisition-n`, `activate-v`, `actuarial-adj`, `adherence-n`, `administration-n`, `administrative-adj`, `albeit-conj`, `amplify-v`, `analyze-v`, `annex-n`, `anticipate-v`, `apparatus-n`, `apparent-adj`, `applaud-v`, `applicant-n`, `application-n`, `apprenticeship-n`, `asbestos-n`, `assimilate-v`, `augment-v`, `authentic-adj`, `authenticate-v`, `authentication-n`, `automate-v`, `automated-adj`, `backup-n`, `beneficial-adj`, `benefit-nv`, `bilateral-adj`, `bounty-n`, `breach-nv`, `breakdown-n`, `brevity-n`, `briefing-n`, `bullish-adj`, `bylaw-n`, `calamity-n`, `calibrate-v`, `calibration-n`, `cancellation-n`, `catalyst-n`, `cause-v`, `cautious-adj`, `cease-v`, `cessation-n`, `challenging-adj`, `clarify-v`, `clause-n`, `clearance-n`, `clientele-n`, `collaborative-adj`, `communal-adj`, `communicate-v`, `completion-n`, `consecutive-adj`, `consignee-n`, `consumable-n`, `contaminate-v`, `contamination-n`, `contribute-v`, `convenience-n`, `cooling-n`, `cruise-n`, `cumulative-adj`, `customization-n`, `decontamination-n`, `dedicate-v`, `deficit-n`, `definitive-adj`, `delegation-n`, `deliberate-adj`, `delicate-adj`, `depreciation-n`, `deputy-n`, `desirable-adj`, `destination-n`, `deteriorate-v`, `detrimental-adj`, `diligent-adj`, `diligently-adv`, `dining-n`, `direct-debit-n`, `discriminate-v`, `discrimination-n`, `dispatching-n`, `dispute-nv`, `dissatisfied-adj`, `disseminate-v`, `distribute-v`, `downtime-n`, `durable-adj`, `empirical-adj`, `experience-v`, `faulty-adj`, `flooring-n`, `glance-v`, `guarantee-nv`, `guideline-n`, `hiring-n`, `illuminate-v`, `installment-n`, `insurance-n`, `interest-rate-n`, `janitorial-adj`, `jurisdiction-n`, `lawsuit-n`, `layoff-n`, `majority-n`, `material-n`, `moratorium-n`, `necessarily-adv`, `neutral-adj`, `parallel-adj`, `paramount-adj`, `precaution-n`, `prerequisite-n`, `prioritize-v`, `priority-n`, `prolong-v`, `prolonged-adj`, `renew-v`, `renewal-n`, `reschedule-v`, `resolution-n`, `security-n`, `staffing-n`, `tariff-n`, `transparency-n`, `variable-adj`, `various-adj`, `verifiable-adj`, `verification-n`, `verify-v`, `warrant-v`, `wiring-n`

### UNVERIFIED_NO_DIRECT_SOURCE (`340`)

`dividend-n`, `downsize-v`, `drainage-n`, `drought-n`, `edit-v`, `educate-v`, `effective-adj`, `efficiency-n`, `efficient-adj`, `elaborate-adj`, `elapse-v`, `elect-v`, `elevate-v`, `elicit-v`, `eligible-adj`, `eliminate-v`, `embassy-n`, `embed-v`, `embezzlement-n`, `embrace-v`, `eminent-adj`, `emit-v`, `emphasize-v`, `employ-v`, `employment-n`, `enable-v`, `enact-v`, `endowment-n`, `engage-v`, `equipment-n`, `escalate-v`, `evidence-n`, `exemption-n`, `exhibit-v`, `exhibition-n`, `expedite-v`, `expense-n`, `fabricate-v`, `faculty-n`, `fatigue-n`, `favorable-adj`, `feasible-adj`, `federal-adj`, `feedback-n`, `fetch-v`, `file-v`, `final-adj`, `finalize-v`, `financial-adj`, `financially-adv`, `financing-n`, `fine-n`, `fiscal-adj`, `fiscally-adv`, `fleet-n`, `flexible-adj`, `flexibly-adv`, `franchisee-n`, `freight-n`, `frequent-adj`, `gadget-n`, `gala-n`, `gap-n`, `gauge-v`, `general-adj`, `generous-adj`, `giant-adj`, `goods-n`, `grade-n`, `grateful-adj`, `gravity-n`, `grid-n`, `grievance-n`, `ground-n`, `groundskeeping-n`, `guidance-n`, `habit-n`, `halt-v`, `handbook-n`, `handling-n`, `handrail-n`, `handy-adj`, `haste-n`, `heal-v`, `heating-n`, `heighten-v`, `hesitate-v`, `highlight-v`, `hint-n`, `horizon-n`, `housekeeping-n`, `huge-adj`, `humid-adj`, `identical-adj`, `idle-adj`, `illegal-adj`, `illustrate-v`, `imagine-v`, `imitate-v`, `immediate-adj`, `immediately-adv`, `immense-adj`, `imminent-adj`, `immune-adj`, `impact-n`, `implement-v`, `implementation-n`, `income-n`, `incurrence-n`, `indicate-v`, `indispensable-adj`, `industry-n`, `inflation-n`, `infringement-n`, `ingredient-n`, `innovative-adj`, `inspect-v`, `install-v`, `installation-n`, `instruction-n`, `insulation-n`, `integration-n`, `investment-n`, `invoiceable-adj`, `joint-adj`, `jointly-adv`, `judge-v`, `judicial-adj`, `junction-n`, `juvenile-adj`, `keen-adj`, `kit-n`, `lack-n`, `lag-v`, `landfill-n`, `lane-n`, `lapse-n`, `latest-adj`, `layout-n`, `legal-adj`, `levy-n`, `lien-n`, `logistics-n`, `loyalty-n`, `luggage-n`, `maintain-v`, `maintenance-n`, `manage-v`, `manifest-n`, `masonry-n`, `massive-adj`, `maximize-v`, `menu-n`, `method-n`, `minimize-v`, `misstatement-n`, `naive-adj`, `native-adj`, `navigate-v`, `neat-adj`, `necessity-n`, `neglect-v`, `negligence-n`, `negligible-adj`, `oblige-v`, `obtain-v`, `occasion-n`, `offend-v`, `outcome-n`, `outlay-n`, `outlook-n`, `packaging-n`, `pact-n`, `pallet-n`, `pamphlet-n`, `panel-n`, `patronage-n`, `payable-adj`, `payment-n`, `penalty-n`, `pending-adj`, `penetrate-v`, `pension-n`, `placement-n`, `plumbing-n`, `premise-n`, `premises-n`, `premium-n`, `prepayment-n`, `prescribe-v`, `prescription-n`, `preside-v`, `pretax-adj`, `prevent-v`, `previous-adj`, `projection-n`, `protective-n`, `provisionally-adv`, `radical-adj`, `rail-n`, `rainfall-n`, `random-adj`, `rank-n`, `rapid-adj`, `rational-adj`, `raw-adj`, `react-v`, `readily-adv`, `reallocate-v`, `reasonable-adj`, `rebate-n`, `receipt-n`, `recent-adj`, `recipient-n`, `recommend-v`, `reconcile-v`, `recruit-v`, `recruitment-n`, `rectify-v`, `recycle-n`, `redemption-n`, `registration-n`, `regulation-n`, `reject-v`, `reliability-n`, `reliable-adj`, `remain-v`, `remediation-n`, `remind-v`, `remit-v`, `renovate-v`, `renovation-n`, `repayment-n`, `replace-v`, `replenish-v`, `replenishment-n`, `repossession-n`, `rescind-v`, `resignation-n`, `retain-v`, `retention-n`, `retiree-n`, `retrieve-v`, `revaluation-n`, `revise-v`, `revocation-n`, `route-n`, `routinely-adv`, `safety-n`, `salient-adj`, `salvage-v`, `sanction-n`, `sanitation-n`, `sanitize-n`, `scan-v`, `screen-v`, `seal-v`, `segment-n`, `select-v`, `sensitive-adj`, `session-n`, `settlement-n`, `shipment-n`, `shipping-n`, `shuttle-n`, `significant-adj`, `solicit-v`, `solicitation-n`, `spacious-adj`, `specific-adj`, `specification-n`, `statement-n`, `stipulate-v`, `stipulation-n`, `streamline-v`, `stringent-adj`, `subcontracting-n`, `submit-v`, `subsequent-adj`, `subsidize-v`, `subsidy-n`, `substantial-adj`, `substantially-adv`, `succession-n`, `suggest-v`, `suite-n`, `sustainable-adj`, `symptom-n`, `tackle-v`, `tactic-n`, `talent-n`, `tangible-adj`, `taxable-adj`, `taxation-n`, `technical-adj`, `technician-n`, `technique-n`, `tedious-adj`, `tenant-n`, `throughput-n`, `ticketing-n`, `timely-adj`, `timesheet-n`, `training-n`, `transaction-n`, `transit-n`, `transition-n`, `treatment-n`, `trustee-n`, `ultimate-adj`, `unable-adj`, `unanimously-adv`, `unique-adj`, `unite-v`, `upcoming-adj`, `vacancy-n`, `vacant-adj`, `valid-adj`, `valuable-adj`, `vanish-v`, `vehicle-n`, `ventilation-n`, `venue-n`, `vest-v`, `vested-adj`, `viable-adj`, `visa-n`, `wage-n`, `waive-v`, `waybill-n`, `wealth-n`, `weekday-n`, `wellness-n`, `widespread-adj`, `willing-adj`, `withdraw-v`, `withdrawal-n`, `witness-v`, `yielding-adj`, `zeal-n`

### HOLD_SOURCE_CONFLICT (`41`)

`access-badge-n`, `access-panel-n`, `accounts-payable-n`, `accounts-receivable-n`, `accrued-interest-n`, `advocate-vn`, `affiliate-n`, `agenda-item-n`, `aggregate-nv`, `aisle-seat-n`, `applicant-pool-n`, `attribute-nv`, `audit-trail-n`, `bill-of-lading-n`, `billable-adj`, `breakout-session-n`, `building-inspection-n`, `building-maintenance-n`, `bulk-discount-n`, `cancellation-fee-n`, `capacity-utilization-n`, `cash-advance-n`, `checkup-n`, `connecting-flight-n`, `consignment-agreement-n`, `criteria-n`, `customs-n`, `customs-clearance-n`, `customs-declaration-n`, `cycle-count-n`, `delegate-v`, `discount-nv`, `itinerary-change-n`, `kickoff-n`, `maintenance-log-n`, `offsite-adj`, `packaging-line-n`, `packing-list-n`, `pay-stub-n`, `roof-leak-n`, `warranty-claim-n`


---

## 7. Complete 933-Record Classification Ledger

| # | ID | Word | Shard | Runtime `uk===us` | Classification | Affected | Cambridge `UK` / `US` | Signals / Notes |
|---:|---|---|---|---|---|---|---|---|
| 1 | `abide-v` | abide | A | `/əˈbaɪd/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈbaɪd/` / `/əˈbaɪd/` | — |
| 2 | `abrupt-adj` | abrupt | A | `/əˈbrʌpt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈbrʌpt/` / `/əˈbrʌpt/` | — |
| 3 | `absence-n` | absence | A | `/ˈæb.səns/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæb.səns/` / `/ˈæb.səns/` | — |
| 4 | `absenteeism-n` | absenteeism | A | `/ˌæb.sən.ˈti.ɪ.zəm/` | `VERIFIED_FIELD_ERROR` | both | `/ˌæb.sənˈtiː.ɪ.zəm/` / `/ˌæb.sənˈtiː.ɪ.zəm/` | MISPLACED_DOT_BEFORE_STRESS |
| 5 | `abstract-adj` | abstract | A | `/ˈæb.strækt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæb.strækt/` / `/ˈæb.strækt/` | — |
| 6 | `accentuate-v` | accentuate | A | `/əkˈsen.tʃu.eɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əkˈsen.tʃu.eɪt/` / `/əkˈsen.tʃu.eɪt/` | BARE_U_CHECK |
| 7 | `accept-v` | accept | A | `/əkˈsept/` | `VERIFIED_IDENTICAL_VALID` | — | `/əkˈsept/` / `/əkˈsept/` | — |
| 8 | `access-nv` | access | A | `/ˈæk.ses/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæk.ses/` / `/ˈæk.ses/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 9 | `access-badge-n` | access badge | A | `/ˈæk.ses bædʒ/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 10 | `access-panel-n` | access panel | A | `/ˈæk.ses ˈpæn.əl/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 11 | `accessibility-n` | accessibility | A | `/ˌæk.se.sə.ˈbɪ.lɪ.ti/` | `VERIFIED_FIELD_ERROR` | both | `/əkˌses.əˈbɪl.ə.ti/` / `/əkˌses.əˈbɪl.ə.t̬i/` | MISPLACED_DOT_BEFORE_STRESS |
| 12 | `accessible-adj` | accessible | A | `/æk.ˈse.sə.bəl/` | `VERIFIED_FIELD_ERROR` | both | `/əkˈses.ə.bəl/` / `/əkˈses.ə.bəl/` | MISPLACED_DOT_BEFORE_STRESS |
| 13 | `accident-n` | accident | A | `/ˈæk.sə.dənt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈæk.sɪ.dənt/` / `/ˈæk.sə.dənt/` | — |
| 14 | `acclaim-n` | acclaim | A | `/əˈkleɪm/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈkleɪm/` / `/əˈkleɪm/` | — |
| 15 | `accounts-payable-n` | accounts payable | A | `/əˈkaʊnts ˈpeɪ.ə.bəl/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 16 | `accounts-receivable-n` | accounts receivable | A | `/əˈkaʊnts rɪˈsiː.və.bəl/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 17 | `accreditation-n` | accreditation | A | `/əˌkredəˈteɪʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/əˌkred.ɪˈteɪ.ʃən/` / `/əˌkred.əˈteɪ.ʃən/` | — |
| 18 | `accrual-n` | accrual | A | `/əˈkruː.əl/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈkruː.əl/` / `/əˈkruː.əl/` | — |
| 19 | `accrued-interest-n` | accrued interest | A | `/əˈkruːd ˈɪn.trəst/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 20 | `accumulate-v` | accumulate | A | `/əˈkjuː.mjə.leɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈkjuː.mjə.leɪt/` / `/əˈkjuː.mjə.leɪt/` | — |
| 21 | `acquisition-n` | acquisition | A | `/ˌæk.wəˈzɪʃ.ən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌæk.wɪˈzɪʃ.ən/` / `/ˌæk.wəˈzɪʃ.ən/` | — |
| 22 | `activate-v` | activate | A | `/ˈæk.tə.veɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈæk.tɪ.veɪt/` / `/ˈæk.tə.veɪt/` | — |
| 23 | `actuarial-adj` | actuarial | A | `/ˌæk.tʃuˈer.i.əl/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌæk.tʃuˈeə.ri.əl/` / `/ˌæk.tʃuˈer.i.əl/` | BARE_U_CHECK, US_STYLE_PREVOWEL_RHOTIC |
| 24 | `adapt-v` | adapt | A | `/əˈdæpt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈdæpt/` / `/əˈdæpt/` | — |
| 25 | `adaptable-adj` | adaptable | A | `/ə.ˈdæp.tə.bəl/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈdæp.tə.bəl/` / `/əˈdæp.tə.bəl/` | MISPLACED_DOT_BEFORE_STRESS |
| 26 | `adaptation-n` | adaptation | A | `/ˌæ.dəp.ˈteɪ.ʃən/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˌæd.əpˈteɪ.ʃən/` / `/ˌæd.əpˈteɪ.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 27 | `addendum-n` | addendum | A | `/əˈden.dəm/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈden.dəm/` / `/əˈden.dəm/` | — |
| 28 | `additional-adj` | additional | A | `/əˈdɪʃ.ə.nəl/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈdɪʃ.ən.əl/` / `/əˈdɪʃ.ən.əl/` | — |
| 29 | `adequate-adj` | adequate | A | `/ˈæd.ə.kwət/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæd.ə.kwət/` / `/ˈæd.ə.kwət/` | — |
| 30 | `adequately-adv` | adequately | A | `/ˈæd.ə.kwət.li/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæd.ə.kwət.li/` / `/ˈæd.ə.kwət.li/` | — |
| 31 | `adherence-n` | adherence | A | `/əd.ˈhɪ.rəns/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ədˈhɪə.rəns/` / `/ədˈhɪr.əns/` | MISPLACED_DOT_BEFORE_STRESS, US_STYLE_PREVOWEL_RHOTIC |
| 32 | `adjacent-adj` | adjacent | A | `/əˈdʒeɪ.sənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈdʒeɪ.sənt/` / `/əˈdʒeɪ.sənt/` | — |
| 33 | `adjustment-n` | adjustment | A | `/ə.ˈdʒʌst.mənt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈdʒʌst.mənt/` / `/əˈdʒʌst.mənt/` | MISPLACED_DOT_BEFORE_STRESS |
| 34 | `administration-n` | administration | A | `/ədˌmɪn.əˈstreɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ədˌmɪn.ɪˈstreɪ.ʃən/` / `/ədˌmɪn.əˈstreɪ.ʃən/` | — |
| 35 | `administrative-adj` | administrative | A | `/əd.ˈmɪ.nə.ˌstreɪ.tɪv/` | `VERIFIED_FIELD_ERROR` | both | `/ədˈmɪn.ɪ.strə.tɪv/` / `/ædˈmɪn.ɪˌstreɪ.t̬ɪv/` | MISPLACED_DOT_BEFORE_STRESS |
| 36 | `admission-n` | admission | A | `/ədˈmɪʃ.ən/` | `VERIFIED_IDENTICAL_VALID` | — | `/ədˈmɪʃ.ən/` / `/ədˈmɪʃ.ən/` | — |
| 37 | `advice-n` | advice | A | `/ədˈvaɪs/` | `VERIFIED_IDENTICAL_VALID` | — | `/ədˈvaɪs/` / `/ədˈvaɪs/` | — |
| 38 | `advocate-vn` | advocate | A | `/ˈæd.və.keɪt/` | `HOLD_SOURCE_CONFLICT` | — | `/ˈæd.və.keɪt/` / `/ˈæd.və.keɪt/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 39 | `affidavit-n` | affidavit | A | `/ˌæf.əˈdeɪ.vɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌæf.əˈdeɪ.vɪt/` / `/ˌæf.əˈdeɪ.vɪt/` | — |
| 40 | `affiliate-n` | affiliate | A | `/əˈfɪl.i.ət/` | `HOLD_SOURCE_CONFLICT` | — | `/əˈfɪl.i.eɪt/` / `/əˈfɪl.i.eɪt/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 41 | `affluent-adj` | affluent | A | `/ˈæf.lu.ənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæf.lu.ənt/` / `/ˈæf.lu.ənt/` | BARE_U_CHECK, YOD_DROPPING_CANDIDATE |
| 42 | `agenda-n` | agenda | A | `/əˈdʒen.də/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈdʒen.də/` / `/əˈdʒen.də/` | — |
| 43 | `agenda-item-n` | agenda item | A | `/əˈdʒen.də ˈaɪ.təm/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 44 | `agent-n` | agent | A | `/ˈeɪ.dʒənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈeɪ.dʒənt/` / `/ˈeɪ.dʒənt/` | — |
| 45 | `aggregate-nv` | aggregate | A | `/ˈæɡ.rə.ɡət/` | `HOLD_SOURCE_CONFLICT` | — | `/ˈæɡ.rɪ.ɡət/` / `/ˈæɡ.rə.ɡət/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 46 | `aisle-n` | aisle | A | `/aɪl/` | `VERIFIED_IDENTICAL_VALID` | — | `/aɪl/` / `/aɪl/` | — |
| 47 | `aisle-seat-n` | aisle seat | A | `/ˈaɪl siːt/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 48 | `albeit-conj` | albeit | A | `/ɔl.ˈbi.ɪt/` | `VERIFIED_FIELD_ERROR` | both | `/ɔːlˈbiː.ɪt/` / `/ɑːlˈbiː.ɪt/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT |
| 49 | `allegation-n` | allegation | A | `/ˌæl.əˈɡeɪ.ʃən/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌæl.əˈɡeɪ.ʃən/` / `/ˌæl.əˈɡeɪ.ʃən/` | — |
| 50 | `alleviate-v` | alleviate | A | `/əˈliː.vi.eɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈliː.vi.eɪt/` / `/əˈliː.vi.eɪt/` | — |
| 51 | `allocate-v` | allocate | A | `/ˈæl.ə.keɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæl.ə.keɪt/` / `/ˈæl.ə.keɪt/` | — |
| 52 | `allocation-n` | allocation | A | `/ˌæ.lə.ˈkeɪ.ʃən/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˌæl.əˈkeɪ.ʃən/` / `/ˌæl.əˈkeɪ.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 53 | `allowance-n` | allowance | A | `/əˈlaʊ.əns/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈlaʊ.əns/` / `/əˈlaʊ.əns/` | — |
| 54 | `ambiguous-adj` | ambiguous | A | `/æmˈbɪɡ.ju.əs/` | `VERIFIED_IDENTICAL_VALID` | — | `/æmˈbɪɡ.ju.əs/` / `/æmˈbɪɡ.ju.əs/` | BARE_U_CHECK |
| 55 | `amend-v` | amend | A | `/ə.ˈmend/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈmend/` / `/əˈmend/` | MISPLACED_DOT_BEFORE_STRESS |
| 56 | `amendment-n` | amendment | A | `/ə.ˈmend.mənt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈmend.mənt/` / `/əˈmend.mənt/` | MISPLACED_DOT_BEFORE_STRESS |
| 57 | `amicable-adj` | amicable | A | `/ˈæm.ɪ.kə.bəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæm.ɪ.kə.bəl/` / `/ˈæm.ɪ.kə.bəl/` | — |
| 58 | `amplify-v` | amplify | A | `/ˈæm.plə.faɪ/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈæm.plɪ.faɪ/` / `/ˈæm.plə.faɪ/` | — |
| 59 | `analogy-n` | analogy | A | `/əˈnæl.ə.dʒi/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈnæl.ə.dʒi/` / `/əˈnæl.ə.dʒi/` | — |
| 60 | `analyze-v` | analyze | A | `/ˈæ.nə.ˌlaɪz/` | `VERIFIED_FIELD_ERROR` | both | `/ˈæn.əl.aɪz/` / `/ˈæn.əl.aɪz/` | MISPLACED_DOT_BEFORE_STRESS |
| 61 | `annex-n` | annex | A | `/ˈæn.eks/` | `VERIFIED_FIELD_ERROR` | both | `/ˈæn.ɪks/` / `/ˈæn.ɪks/` | — |
| 62 | `announcement-n` | announcement | A | `/əˈnaʊns.mənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈnaʊns.mənt/` / `/əˈnaʊns.mənt/` | — |
| 63 | `annual-adj` | annual | A | `/ˈæn.ju.əl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæn.ju.əl/` / `/ˈæn.ju.əl/` | BARE_U_CHECK |
| 64 | `annual-leave-n` | annual leave | A | `/ˌæn.ju.əl ˈliːv/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌæn.ju.əl ˈliːv/` / `/ˌæn.ju.əl ˈliːv/` | BARE_U_CHECK, COMPOUND_OR_HYPHENATED |
| 65 | `annually-adv` | annually | A | `/ˈæn.ju.ə.li/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæn.ju.ə.li/` / `/ˈæn.ju.ə.li/` | BARE_U_CHECK |
| 66 | `annul-v` | annul | A | `/əˈnʌl/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈnʌl/` / `/əˈnʌl/` | — |
| 67 | `anticipate-v` | anticipate | A | `/æn.ˈtɪ.sə.ˌpeɪt/` | `VERIFIED_FIELD_ERROR` | both | `/ænˈtɪs.ɪ.peɪt/` / `/ænˈtɪs.ə.peɪt/` | MISPLACED_DOT_BEFORE_STRESS |
| 68 | `apparatus-n` | apparatus | A | `/ˌæp.əˈræt.əs/` | `VERIFIED_FIELD_ERROR` | both | `/ˌæp.əˈreɪ.təs/` / `/ˌæp.əˈræt̬.əs/` | — |
| 69 | `apparent-adj` | apparent | A | `/ə.ˈpe.rənt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/əˈpær.ənt/` / `/əˈper.ənt/` | MISPLACED_DOT_BEFORE_STRESS, US_STYLE_PREVOWEL_RHOTIC |
| 70 | `appease-v` | appease | A | `/əˈpiːz/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈpiːz/` / `/əˈpiːz/` | — |
| 71 | `applaud-v` | applaud | A | `/əˈplɔːd/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/əˈplɔːd/` / `/əˈplɑːd/` | — |
| 72 | `appliance-n` | appliance | A | `/ə.ˈplaɪ.əns/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈplaɪ.əns/` / `/əˈplaɪ.əns/` | MISPLACED_DOT_BEFORE_STRESS |
| 73 | `applicable-adj` | applicable | A | `/əˈplɪk.ə.bəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈplɪk.ə.bəl/` / `/əˈplɪk.ə.bəl/` | — |
| 74 | `applicant-n` | applicant | A | `/ˈæp.lə.kənt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈæp.lɪ.kənt/` / `/ˈæp.lə.kənt/` | — |
| 75 | `applicant-pool-n` | applicant pool | A | `/ˈæp.lɪ.kənt puːl/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 76 | `application-n` | application | A | `/ˌæp.ləˈkeɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌæp.lɪˈkeɪ.ʃən/` / `/ˌæp.ləˈkeɪ.ʃən/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 77 | `apply-v` | apply | A | `/əˈplaɪ/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈplaɪ/` / `/əˈplaɪ/` | — |
| 78 | `appoint-v` | appoint | A | `/əˈpɔɪnt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈpɔɪnt/` / `/əˈpɔɪnt/` | — |
| 79 | `appointment-n` | appointment | A | `/əˈpɔɪnt.mənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈpɔɪnt.mənt/` / `/əˈpɔɪnt.mənt/` | — |
| 80 | `appraisal-n` | appraisal | A | `/əˈpreɪ.zəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈpreɪ.zəl/` / `/əˈpreɪ.zəl/` | — |
| 81 | `appraise-v` | appraise | A | `/ə.ˈpreɪz/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈpreɪz/` / `/əˈpreɪz/` | MISPLACED_DOT_BEFORE_STRESS |
| 82 | `apprenticeship-n` | apprenticeship | A | `/ə.ˈpren.təs.ˌʃɪp/` | `VERIFIED_FIELD_ERROR` | both | `/əˈpren.tɪs.ʃɪp/` / `/əˈpren.t̬ɪs.ʃɪp/` | MISPLACED_DOT_BEFORE_STRESS |
| 83 | `approval-n` | approval | A | `/əˈpruː.vəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈpruː.vəl/` / `/əˈpruː.vəl/` | — |
| 84 | `approve-v` | approve | A | `/əˈpruːv/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈpruːv/` / `/əˈpruːv/` | — |
| 85 | `arrange-v` | arrange | A | `/əˈreɪndʒ/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈreɪndʒ/` / `/əˈreɪndʒ/` | — |
| 86 | `arrangement-n` | arrangement | A | `/əˈreɪndʒ.mənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈreɪndʒ.mənt/` / `/əˈreɪndʒ.mənt/` | — |
| 87 | `asbestos-n` | asbestos | A | `/æsˈbes.təs/` | `VERIFIED_FIELD_ERROR` | both | `/æsˈbes.tɒs/` / `/æsˈbes.tɑːs/` | — |
| 88 | `asphyxiation-n` | asphyxiation | A | `/əsˌfɪk.siˈeɪ.ʃən/` | `VERIFIED_IDENTICAL_VALID` | — | `/əsˌfɪk.siˈeɪ.ʃən/` / `/əsˌfɪk.siˈeɪ.ʃən/` | — |
| 89 | `assemble-v` | assemble | A | `/ə.ˈsem.bəl/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈsem.bəl/` / `/əˈsem.bəl/` | MISPLACED_DOT_BEFORE_STRESS |
| 90 | `assembly-n` | assembly | A | `/ə.ˈsem.bli/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈsem.bli/` / `/əˈsem.bli/` | MISPLACED_DOT_BEFORE_STRESS |
| 91 | `assembly-line-n` | assembly line | A | `/əˈsem.bli ˌlaɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈsem.bli ˌlaɪn/` / `/əˈsem.bli ˌlaɪn/` | COMPOUND_OR_HYPHENATED |
| 92 | `assess-v` | assess | A | `/ə.ˈses/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈses/` / `/əˈses/` | MISPLACED_DOT_BEFORE_STRESS |
| 93 | `assessment-n` | assessment | A | `/ə.ˈse.smənt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈses.mənt/` / `/əˈses.mənt/` | MISPLACED_DOT_BEFORE_STRESS |
| 94 | `asset-n` | asset | A | `/ˈæs.et/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈæs.et/` / `/ˈæs.et/` | — |
| 95 | `assign-v` | assign | A | `/əˈsaɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈsaɪn/` / `/əˈsaɪn/` | — |
| 96 | `assignment-n` | assignment | A | `/ə.ˈsaɪn.mənt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈsaɪn.mənt/` / `/əˈsaɪn.mənt/` | MISPLACED_DOT_BEFORE_STRESS |
| 97 | `assimilate-v` | assimilate | A | `/əˈsɪm.ə.leɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/əˈsɪm.ɪ.leɪt/` / `/əˈsɪm.ə.leɪt/` | — |
| 98 | `assistance-n` | assistance | A | `/ə.ˈsɪ.stəns/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈsɪs.təns/` / `/əˈsɪs.təns/` | MISPLACED_DOT_BEFORE_STRESS |
| 99 | `assumption-n` | assumption | A | `/ə.ˈsʌmp.ʃən/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈsʌmp.ʃən/` / `/əˈsʌmp.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 100 | `attachment-n` | attachment | A | `/əˈtætʃ.mənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈtætʃ.mənt/` / `/əˈtætʃ.mənt/` | — |
| 101 | `attain-v` | attain | A | `/ə.ˈteɪn/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/əˈteɪn/` / `/əˈteɪn/` | MISPLACED_DOT_BEFORE_STRESS |
| 102 | `attendance-n` | attendance | A | `/əˈten.dəns/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈten.dəns/` / `/əˈten.dəns/` | — |
| 103 | `attendee-n` | attendee | A | `/ə.tenˈdiː/` | `VERIFIED_IDENTICAL_VALID` | — | `/ə.tenˈdiː/` / `/ə.tenˈdiː/` | — |
| 104 | `attest-v` | attest | A | `/əˈtest/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈtest/` / `/əˈtest/` | — |
| 105 | `attribute-nv` | attribute | A | `/əˈtrɪb.juːt/` | `HOLD_SOURCE_CONFLICT` | — | `/ˈæt.rɪ.bjuːt/` / `/ˈæt.rɪ.bjuːt/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 106 | `attrition-n` | attrition | A | `/əˈtrɪʃ.ən/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈtrɪʃ.ən/` / `/əˈtrɪʃ.ən/` | — |
| 107 | `audit-trail-n` | audit trail | A | `/ˈɔː.dɪt treɪl/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 108 | `augment-v` | augment | A | `/ɔːɡˈment/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ɔːɡˈment/` / `/ɑːɡˈment/` | — |
| 109 | `authentic-adj` | authentic | A | `/ɔːˈθen.tɪk/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ɔːˈθen.tɪk/` / `/ɑːˈθen.t̬ɪk/` | — |
| 110 | `authenticate-v` | authenticate | A | `/ɔːˈθen.tɪ.keɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ɔːˈθen.tɪ.keɪt/` / `/ɑːˈθen.t̬ə.keɪt/` | — |
| 111 | `authentication-n` | authentication | A | `/ɔ.ˌθen.tə.ˈkeɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | both | `/ɔːˌθen.tɪˈkeɪ.ʃən/` / `/ɑːˌθen.t̬əˈkeɪ.ʃən/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT |
| 112 | `automate-v` | automate | A | `/ˈɔː.tə.meɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈɔː.tə.meɪt/` / `/ˈɑː.t̬ə.meɪt/` | — |
| 113 | `automated-adj` | automated | A | `/ˈɔ.tə.ˌmeɪ.tɪd/` | `VERIFIED_FIELD_ERROR` | both | `/ˈɔː.tə.meɪ.tɪd/` / `/ˈɑː.t̬ə.meɪ.t̬ɪd/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT |
| 114 | `available-adj` | available | A | `/əˈveɪ.lə.bəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈveɪ.lə.bəl/` / `/əˈveɪ.lə.bəl/` | — |
| 115 | `avoid-v` | avoid | A | `/əˈvɔɪd/` | `VERIFIED_IDENTICAL_VALID` | — | `/əˈvɔɪd/` / `/əˈvɔɪd/` | — |
| 116 | `background-check-n` | background check | B | `/ˈbæk.ɡraʊnd ˌtʃek/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæk.ɡraʊnd ˌtʃek/` / `/ˈbæk.ɡraʊnd ˌtʃek/` | COMPOUND_OR_HYPHENATED |
| 117 | `backup-n` | backup | B | `/ˈbæ.ˌkʌp/` | `VERIFIED_FIELD_ERROR` | both | `/ˈbæk.ʌp/` / `/ˈbæk.ʌp/` | MISPLACED_DOT_BEFORE_STRESS, MULTI_SENSE_HOMOGRAPH_RISK |
| 118 | `baffle-v` | baffle | B | `/ˈbæf.əl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæf.əl/` / `/ˈbæf.əl/` | — |
| 119 | `baggage-n` | baggage | B | `/ˈbæɡ.ɪdʒ/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæɡ.ɪdʒ/` / `/ˈbæɡ.ɪdʒ/` | — |
| 120 | `balance-v` | balance | B | `/ˈbæl.əns/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæl.əns/` / `/ˈbæl.əns/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 121 | `ballot-n` | ballot | B | `/ˈbæl.ət/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæl.ət/` / `/ˈbæl.ət/` | — |
| 122 | `banish-v` | banish | B | `/ˈbæn.ɪʃ/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæn.ɪʃ/` / `/ˈbæn.ɪʃ/` | — |
| 123 | `bank-account-n` | bank account | B | `/ˈbæŋk əˌkaʊnt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæŋk əˌkaʊnt/` / `/ˈbæŋk əˌkaʊnt/` | COMPOUND_OR_HYPHENATED |
| 124 | `bank-statement-n` | bank statement | B | `/ˈbæŋk ˌsteɪt.mənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæŋk ˌsteɪt.mənt/` / `/ˈbæŋk ˌsteɪt.mənt/` | COMPOUND_OR_HYPHENATED |
| 125 | `bankrupt-adj` | bankrupt | B | `/ˈbæŋ.krʌpt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæŋ.krʌpt/` / `/ˈbæŋ.krʌpt/` | — |
| 126 | `bankruptcy-n` | bankruptcy | B | `/ˈbæŋ.krəpt.si/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbæŋ.krəpt.si/` / `/ˈbæŋ.krəpt.si/` | — |
| 127 | `baseline-n` | baseline | B | `/ˈbeɪs.laɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbeɪs.laɪn/` / `/ˈbeɪs.laɪn/` | — |
| 128 | `beacon-n` | beacon | B | `/ˈbiː.kən/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbiː.kən/` / `/ˈbiː.kən/` | — |
| 129 | `beneficial-adj` | beneficial | B | `/ˌbe.nə.ˈfɪ.ʃəl/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌben.ɪˈfɪʃ.əl/` / `/ˌben.əˈfɪʃ.əl/` | MISPLACED_DOT_BEFORE_STRESS |
| 130 | `benefit-nv` | benefit | B | `/ˈben.ə.fɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈben.ɪ.fɪt/` / `/ˈben.ə.fɪt/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 131 | `benevolent-adj` | benevolent | B | `/bəˈnev.ə.lənt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/bəˈnev.əl.ənt/` / `/bəˈnev.əl.ənt/` | — |
| 132 | `bequest-n` | bequest | B | `/bɪˈkwest/` | `VERIFIED_IDENTICAL_VALID` | — | `/bɪˈkwest/` / `/bɪˈkwest/` | — |
| 133 | `bias-nv` | bias | B | `/ˈbaɪ.əs/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbaɪ.əs/` / `/ˈbaɪ.əs/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 134 | `biased-adj` | biased | B | `/ˈbaɪ.əst/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbaɪ.əst/` / `/ˈbaɪ.əst/` | — |
| 135 | `bid-n` | bid | B | `/bɪd/` | `VERIFIED_IDENTICAL_VALID` | — | `/bɪd/` / `/bɪd/` | — |
| 136 | `bidding-n` | bidding | B | `/ˈbɪd.ɪŋ/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbɪd.ɪŋ/` / `/ˈbɪd.ɪŋ/` | — |
| 137 | `biennial-adj` | biennial | B | `/baɪ.ˈe.ni.əl/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/baɪˈen.i.əl/` / `/baɪˈen.i.əl/` | MISPLACED_DOT_BEFORE_STRESS |
| 138 | `bilateral-adj` | bilateral | B | `/ˌbaɪˈlæt.ər.əl/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˌbaɪˈlæt.ər.əl/` / `/ˌbaɪˈlæt̬.ɚ.əl/` | — |
| 139 | `bill-v` | bill | B | `/bɪl/` | `VERIFIED_IDENTICAL_VALID` | — | `/bɪl/` / `/bɪl/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 140 | `bill-of-lading-n` | bill of lading | B | `/ˌbɪl əv ˈleɪ.dɪŋ/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 141 | `billable-adj` | billable | B | `/ˈbɪ.lə.bəl/` | `HOLD_SOURCE_CONFLICT` | — | — | — |
| 142 | `billing-n` | billing | B | `/ˈbɪ.lɪŋ/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˈbɪl.ɪŋ/` / `/ˈbɪl.ɪŋ/` | — |
| 143 | `binding-adj` | binding | B | `/ˈbaɪn.dɪŋ/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbaɪn.dɪŋ/` / `/ˈbaɪn.dɪŋ/` | — |
| 144 | `blueprint-n` | blueprint | B | `/ˈbluː.prɪnt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbluː.prɪnt/` / `/ˈbluː.prɪnt/` | — |
| 145 | `book-value-n` | book value | B | `/ˈbʊk ˌvæl.juː/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbʊk ˌvæl.juː/` / `/ˈbʊk ˌvæl.juː/` | COMPOUND_OR_HYPHENATED |
| 146 | `booking-n` | booking | B | `/ˈbʊ.kɪŋ/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˈbʊk.ɪŋ/` / `/ˈbʊk.ɪŋ/` | — |
| 147 | `bookkeeping-n` | bookkeeping | B | `/ˈbʊkˌkiː.pɪŋ/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbʊkˌkiː.pɪŋ/` / `/ˈbʊkˌkiː.pɪŋ/` | — |
| 148 | `bounty-n` | bounty | B | `/ˈbaʊn.ti/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈbaʊn.ti/` / `/ˈbaʊn.t̬i/` | — |
| 149 | `brand-n` | brand | B | `/brænd/` | `VERIFIED_IDENTICAL_VALID` | — | `/brænd/` / `/brænd/` | — |
| 150 | `breach-nv` | breach | B | `/britʃ/` | `VERIFIED_FIELD_ERROR` | both | `/briːtʃ/` / `/briːtʃ/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 151 | `breakdown-n` | breakdown | B | `/ˈbreɪk.ˌdaʊn/` | `VERIFIED_FIELD_ERROR` | both | `/ˈbreɪk.daʊn/` / `/ˈbreɪk.daʊn/` | MISPLACED_DOT_BEFORE_STRESS |
| 152 | `breakout-session-n` | breakout session | B | `/ˈbreɪk.aʊt ˈseʃ.ən/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 153 | `brevity-n` | brevity | B | `/ˈbrev.ə.ti/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈbrev.ə.ti/` / `/ˈbrev.ə.t̬i/` | — |
| 154 | `briefing-n` | briefing | B | `/ˈbri.fɪŋ/` | `VERIFIED_FIELD_ERROR` | both | `/ˈbriː.fɪŋ/` / `/ˈbriː.fɪŋ/` | — |
| 155 | `budget-nv` | budget | B | `/ˈbʌdʒ.ɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbʌdʒ.ɪt/` / `/ˈbʌdʒ.ɪt/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 156 | `building-inspection-n` | building inspection | B | `/ˈbɪl.dɪŋ ɪnˈspek.ʃən/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 157 | `building-maintenance-n` | building maintenance | B | `/ˈbɪl.dɪŋ ˈmeɪn.tən.əns/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 158 | `bulk-n` | bulk | B | `/bʌlk/` | `VERIFIED_IDENTICAL_VALID` | — | `/bʌlk/` / `/bʌlk/` | — |
| 159 | `bulk-discount-n` | bulk discount | B | `/bʌlk ˈdɪs.kaʊnt/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 160 | `bullish-adj` | bullish | B | `/ˈbʊl.ɪʃ/` | `VERIFIED_FIELD_ERROR` | both | `/ˈbʊl.iʃ/` / `/ˈbʊl.iʃ/` | — |
| 161 | `business-plan-n` | business plan | B | `/ˈbɪz.nɪs ˌplæn/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbɪz.nɪs ˌplæn/` / `/ˈbɪz.nɪs ˌplæn/` | COMPOUND_OR_HYPHENATED |
| 162 | `buyout-n` | buyout | B | `/ˈbaɪ.aʊt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈbaɪ.aʊt/` / `/ˈbaɪ.aʊt/` | — |
| 163 | `bylaw-n` | bylaw | B | `/ˈbaɪ.lɔː/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈbaɪ.lɔː/` / `/ˈbaɪ.lɑː/` | — |
| 164 | `calamity-n` | calamity | C | `/kəˈlæm.ə.ti/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/kəˈlæm.ə.ti/` / `/kəˈlæm.ə.t̬i/` | — |
| 165 | `calculate-v` | calculate | C | `/ˈkæl.kjə.leɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkæl.kjə.leɪt/` / `/ˈkæl.kjə.leɪt/` | — |
| 166 | `calibrate-v` | calibrate | C | `/ˈkæl.əˌbreɪt/` | `VERIFIED_FIELD_ERROR` | both | `/ˈkæl.ɪ.breɪt/` / `/ˈkæl.ə.breɪt/` | — |
| 167 | `calibration-n` | calibration | C | `/ˌkæl.əˈbreɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌkæl.ɪˈbreɪ.ʃən/` / `/ˌkæl.əˈbreɪ.ʃən/` | — |
| 168 | `cancel-v` | cancel | C | `/ˈkæn.səl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkæn.səl/` / `/ˈkæn.səl/` | — |
| 169 | `cancellation-n` | cancellation | C | `/ˌkæn.sə.ˈleɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | both | `/ˌkæn.səlˈeɪ.ʃən/` / `/ˌkæn.səlˈeɪ.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 170 | `cancellation-fee-n` | cancellation fee | C | `/ˌkæn.səˈleɪ.ʃən fiː/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 171 | `candid-adj` | candid | C | `/ˈkæn.dɪd/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkæn.dɪd/` / `/ˈkæn.dɪd/` | — |
| 172 | `candidate-n` | candidate | C | `/ˈkæn.dɪ.dət/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkæn.dɪ.dət/` / `/ˈkæn.dɪ.dət/` | — |
| 173 | `canvass-v` | canvass | C | `/ˈkæn.vəs/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkæn.vəs/` / `/ˈkæn.vəs/` | — |
| 174 | `capable-adj` | capable | C | `/ˈkeɪ.pə.bəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkeɪ.pə.bəl/` / `/ˈkeɪ.pə.bəl/` | — |
| 175 | `capacity-utilization-n` | capacity utilization | C | `/kəˈpæs.ə.ti ˌju.tə.ləˈzeɪ.ʃən/` | `HOLD_SOURCE_CONFLICT` | — | — | BARE_U_CHECK, COMPOUND_OR_HYPHENATED |
| 176 | `capitulate-v` | capitulate | C | `/kəˈpɪtʃ.ə.leɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈpɪtʃ.ə.leɪt/` / `/kəˈpɪtʃ.ə.leɪt/` | — |
| 177 | `cascade-v` | cascade | C | `/kæsˈkeɪd/` | `VERIFIED_IDENTICAL_VALID` | — | `/kæsˈkeɪd/` / `/kæsˈkeɪd/` | — |
| 178 | `cash-advance-n` | cash advance | C | `/kæʃ ədˈvæns/` | `HOLD_SOURCE_CONFLICT` | — | — | TRAP_BATH_ASH_CANDIDATE, COMPOUND_OR_HYPHENATED |
| 179 | `catalyst-n` | catalyst | C | `/ˈkæt.əl.ɪst/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈkæt.əl.ɪst/` / `/ˈkæt̬.əl.ɪst/` | — |
| 180 | `cause-v` | cause | C | `/kɔːz/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/kɔːz/` / `/kɑːz/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 181 | `cautious-adj` | cautious | C | `/ˈkɔː.ʃəs/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈkɔː.ʃəs/` / `/ˈkɑː.ʃəs/` | — |
| 182 | `cease-v` | cease | C | `/sis/` | `VERIFIED_FIELD_ERROR` | both | `/siːs/` / `/siːs/` | — |
| 183 | `cede-v` | cede | C | `/siːd/` | `VERIFIED_IDENTICAL_VALID` | — | `/siːd/` / `/siːd/` | — |
| 184 | `census-n` | census | C | `/ˈsen.səs/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈsen.səs/` / `/ˈsen.səs/` | — |
| 185 | `cessation-n` | cessation | C | `/seˈseɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | both | `/sesˈeɪ.ʃən/` / `/sesˈeɪ.ʃən/` | — |
| 186 | `challenge-nv` | challenge | C | `/ˈtʃæl.ɪndʒ/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈtʃæl.ɪndʒ/` / `/ˈtʃæl.ɪndʒ/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 187 | `challenging-adj` | challenging | C | `/ˈtʃæ.lən.dʒɪŋ/` | `VERIFIED_FIELD_ERROR` | both | `/ˈtʃæl.ɪn.dʒɪŋ/` / `/ˈtʃæl.ɪn.dʒɪŋ/` | — |
| 188 | `channel-nv` | channel | C | `/ˈtʃæn.əl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈtʃæn.əl/` / `/ˈtʃæn.əl/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 189 | `check-in-n` | check-in | C | `/ˈtʃek.ɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈtʃek.ɪn/` / `/ˈtʃek.ɪn/` | COMPOUND_OR_HYPHENATED |
| 190 | `checklist-n` | checklist | C | `/ˈtʃek.lɪst/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈtʃek.lɪst/` / `/ˈtʃek.lɪst/` | — |
| 191 | `checkout-n` | checkout | C | `/ˈtʃek.aʊt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈtʃek.aʊt/` / `/ˈtʃek.aʊt/` | — |
| 192 | `checkup-n` | checkup | C | `/ˈtʃek.ʌp/` | `HOLD_SOURCE_CONFLICT` | — | — | — |
| 193 | `cite-v` | cite | C | `/saɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/saɪt/` / `/saɪt/` | — |
| 194 | `civic-adj` | civic | C | `/ˈsɪv.ɪk/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈsɪv.ɪk/` / `/ˈsɪv.ɪk/` | — |
| 195 | `claim-v` | claim | C | `/kleɪm/` | `VERIFIED_IDENTICAL_VALID` | — | `/kleɪm/` / `/kleɪm/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 196 | `claimant-n` | claimant | C | `/ˈkleɪ.mənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkleɪ.mənt/` / `/ˈkleɪ.mənt/` | — |
| 197 | `clarify-v` | clarify | C | `/ˈkler.ə.faɪ/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈklær.ɪ.faɪ/` / `/ˈkler.ə.faɪ/` | US_STYLE_PREVOWEL_RHOTIC |
| 198 | `clause-n` | clause | C | `/klɔz/` | `VERIFIED_FIELD_ERROR` | both | `/klɔːz/` / `/klɑːz/` | BARE_OPEN_O_MISSING_LENGTH_OR_LOT |
| 199 | `clearance-n` | clearance | C | `/ˈklɪ.rəns/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈklɪə.rəns/` / `/ˈklɪr.əns/` | US_STYLE_PREVOWEL_RHOTIC |
| 200 | `clemency-n` | clemency | C | `/ˈklem.ən.si/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈklem.ən.si/` / `/ˈklem.ən.si/` | — |
| 201 | `clerical-adj` | clerical | C | `/ˈkler.ɪ.kəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkler.ɪ.kəl/` / `/ˈkler.ɪ.kəl/` | US_STYLE_PREVOWEL_RHOTIC |
| 202 | `client-n` | client | C | `/ˈklaɪ.ənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈklaɪ.ənt/` / `/ˈklaɪ.ənt/` | — |
| 203 | `clientele-n` | clientele | C | `/ˌklaɪ.ən.ˈtel/` | `VERIFIED_FIELD_ERROR` | both | `/ˌkliː.ɒnˈtel/` / `/ˌkliː.ɑːnˈtel/` | MISPLACED_DOT_BEFORE_STRESS |
| 204 | `climate-n` | climate | C | `/ˈklaɪ.mət/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈklaɪ.mət/` / `/ˈklaɪ.mət/` | — |
| 205 | `clinch-v` | clinch | C | `/klɪntʃ/` | `VERIFIED_IDENTICAL_VALID` | — | `/klɪntʃ/` / `/klɪntʃ/` | — |
| 206 | `collaborative-adj` | collaborative | C | `/kəˈlæb.ə.rə.tɪv/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/kəˈlæb.ər.ə.tɪv/` / `/kəˈlæb.ɚ.ə.t̬ɪv/` | — |
| 207 | `collect-v` | collect | C | `/kəˈlekt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈlekt/` / `/kəˈlekt/` | — |
| 208 | `collective-adj` | collective | C | `/kəˈlek.tɪv/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈlek.tɪv/` / `/kəˈlek.tɪv/` | — |
| 209 | `collide-v` | collide | C | `/kəˈlaɪd/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈlaɪd/` / `/kəˈlaɪd/` | — |
| 210 | `commemorate-v` | commemorate | C | `/kəˈmem.ə.reɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈmem.ə.reɪt/` / `/kəˈmem.ə.reɪt/` | — |
| 211 | `commence-v` | commence | C | `/kəˈmens/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈmens/` / `/kəˈmens/` | — |
| 212 | `commencement-n` | commencement | C | `/kə.ˈmen.smənt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kəˈmens.mənt/` / `/kəˈmens.mənt/` | MISPLACED_DOT_BEFORE_STRESS |
| 213 | `commend-v` | commend | C | `/kəˈmend/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈmend/` / `/kəˈmend/` | — |
| 214 | `commission-n` | commission | C | `/kəˈmɪʃ.ən/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈmɪʃ.ən/` / `/kəˈmɪʃ.ən/` | — |
| 215 | `communal-adj` | communal | C | `/kəˈmjuː.nəl/` | `VERIFIED_FIELD_ERROR` | both | `/ˈkɒm.jə.nəl/` / `/ˈkɑː.mjə.nəl/` | — |
| 216 | `communicate-v` | communicate | C | `/kəˈmjuː.nə.keɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/kəˈmjuː.nɪ.keɪt/` / `/kəˈmjuː.nə.keɪt/` | — |
| 217 | `commute-vn` | commute | C | `/kəˈmjuːt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈmjuːt/` / `/kəˈmjuːt/` | — |
| 218 | `compact-adj` | compact | C | `/kəmˈpækt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈpækt/` / `/kəmˈpækt/` | — |
| 219 | `compassion-n` | compassion | C | `/kəmˈpæʃ.ən/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈpæʃ.ən/` / `/kəmˈpæʃ.ən/` | TRAP_BATH_ASH_CANDIDATE |
| 220 | `compel-v` | compel | C | `/kəmˈpel/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈpel/` / `/kəmˈpel/` | — |
| 221 | `compile-v` | compile | C | `/kəm.ˈpaɪl/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kəmˈpaɪl/` / `/kəmˈpaɪl/` | MISPLACED_DOT_BEFORE_STRESS |
| 222 | `complacent-adj` | complacent | C | `/kəmˈpleɪ.sənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈpleɪ.sənt/` / `/kəmˈpleɪ.sənt/` | — |
| 223 | `complain-v` | complain | C | `/kəm.ˈpleɪn/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kəmˈpleɪn/` / `/kəmˈpleɪn/` | MISPLACED_DOT_BEFORE_STRESS |
| 224 | `complaint-n` | complaint | C | `/kəmˈpleɪnt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈpleɪnt/` / `/kəmˈpleɪnt/` | — |
| 225 | `complete-v` | complete | C | `/kəmˈpliːt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈpliːt/` / `/kəmˈpliːt/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 226 | `completion-n` | completion | C | `/kəm.ˈpli.ʃən/` | `VERIFIED_FIELD_ERROR` | both | `/kəmˈpliː.ʃən/` / `/kəmˈpliː.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 227 | `compliance-n` | compliance | C | `/kəmˈplaɪ.əns/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈplaɪ.əns/` / `/kəmˈplaɪ.əns/` | — |
| 228 | `comply-v` | comply | C | `/kəmˈplaɪ/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈplaɪ/` / `/kəmˈplaɪ/` | — |
| 229 | `comprise-v` | comprise | C | `/kəmˈpraɪz/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈpraɪz/` / `/kəmˈpraɪz/` | — |
| 230 | `compute-v` | compute | C | `/kəmˈpjuːt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəmˈpjuːt/` / `/kəmˈpjuːt/` | — |
| 231 | `conceal-v` | conceal | C | `/kənˈsiːl/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈsiːl/` / `/kənˈsiːl/` | — |
| 232 | `concede-v` | concede | C | `/kənˈsiːd/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈsiːd/` / `/kənˈsiːd/` | — |
| 233 | `conceive-v` | conceive | C | `/kənˈsiːv/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈsiːv/` / `/kənˈsiːv/` | — |
| 234 | `concession-n` | concession | C | `/kənˈseʃən/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kənˈseʃ.ən/` / `/kənˈseʃ.ən/` | — |
| 235 | `concise-adj` | concise | C | `/kənˈsaɪs/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈsaɪs/` / `/kənˈsaɪs/` | — |
| 236 | `conclude-v` | conclude | C | `/kənˈkluːd/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈkluːd/` / `/kənˈkluːd/` | — |
| 237 | `condense-v` | condense | C | `/kənˈdens/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈdens/` / `/kənˈdens/` | — |
| 238 | `condition-n` | condition | C | `/kənˈdɪʃ.ən/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈdɪʃ.ən/` / `/kənˈdɪʃ.ən/` | — |
| 239 | `confide-v` | confide | C | `/kənˈfaɪd/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈfaɪd/` / `/kənˈfaɪd/` | — |
| 240 | `confine-v` | confine | C | `/kənˈfaɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈfaɪn/` / `/kənˈfaɪn/` | — |
| 241 | `connecting-flight-n` | connecting flight | C | `/kəˈnek.tɪŋ flaɪt/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 242 | `consecutive-adj` | consecutive | C | `/kən.ˈsek.jə.tɪv/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/kənˈsek.jə.tɪv/` / `/kənˈsek.jə.t̬ɪv/` | MISPLACED_DOT_BEFORE_STRESS |
| 243 | `consensus-n` | consensus | C | `/kənˈsen.səs/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈsen.səs/` / `/kənˈsen.səs/` | — |
| 244 | `consent-n` | consent | C | `/kən.ˈsent/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kənˈsent/` / `/kənˈsent/` | MISPLACED_DOT_BEFORE_STRESS, MULTI_SENSE_HOMOGRAPH_RISK |
| 245 | `consignee-n` | consignee | C | `/kənˈsaɪ.niː/` | `VERIFIED_FIELD_ERROR` | both | `/ˌkɒn.saɪˈniː/` / `/ˌkɑːn.saɪˈniː/` | — |
| 246 | `consignment-n` | consignment | C | `/kən.ˈsaɪn.mənt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kənˈsaɪn.mənt/` / `/kənˈsaɪn.mənt/` | MISPLACED_DOT_BEFORE_STRESS |
| 247 | `consignment-agreement-n` | consignment agreement | C | `/kənˈsaɪn.mənt əˈɡriː.mənt/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 248 | `consistently-adv` | consistently | C | `/kən.ˈsɪ.stənt.li/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kənˈsɪs.tənt.li/` / `/kənˈsɪs.tənt.li/` | MISPLACED_DOT_BEFORE_STRESS |
| 249 | `constrain-v` | constrain | C | `/kənˈstreɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈstreɪn/` / `/kənˈstreɪn/` | — |
| 250 | `constraint-n` | constraint | C | `/kən.ˈstreɪnt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kənˈstreɪnt/` / `/kənˈstreɪnt/` | MISPLACED_DOT_BEFORE_STRESS |
| 251 | `consultancy-n` | consultancy | C | `/kən.ˈsʌl.tən.si/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kənˈsʌl.tən.si/` / `/kənˈsʌl.tən.si/` | MISPLACED_DOT_BEFORE_STRESS |
| 252 | `consultant-n` | consultant | C | `/kənˈsʌl.tənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈsʌl.tənt/` / `/kənˈsʌl.tənt/` | — |
| 253 | `consumable-n` | consumable | C | `/kən.ˈsu.mə.bəl/` | `VERIFIED_FIELD_ERROR` | both | `/kənˈsjuː.mə.bəl/` / `/kənˈsuː.mə.bəl/` | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK, YOD_DROPPING_CANDIDATE |
| 254 | `consumption-n` | consumption | C | `/kənˈsʌmp.ʃən/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈsʌmp.ʃən/` / `/kənˈsʌmp.ʃən/` | — |
| 255 | `contaminate-v` | contaminate | C | `/kənˈtæm.əˌneɪt/` | `VERIFIED_FIELD_ERROR` | both | `/kənˈtæm.ɪ.neɪt/` / `/kənˈtæm.ə.neɪt/` | — |
| 256 | `contamination-n` | contamination | C | `/kənˌtæm.əˈneɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/kənˌtæm.ɪˈneɪ.ʃən/` / `/kənˌtæm.əˈneɪ.ʃən/` | — |
| 257 | `contingency-n` | contingency | C | `/kənˈtɪn.dʒən.si/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈtɪn.dʒən.si/` / `/kənˈtɪn.dʒən.si/` | — |
| 258 | `contractual-adj` | contractual | C | `/kən.ˈtræk.tʃu.əl/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kənˈtræk.tʃu.əl/` / `/kənˈtræk.tʃu.əl/` | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK |
| 259 | `contribute-v` | contribute | C | `/kən.ˈtrɪb.jut/` | `VERIFIED_FIELD_ERROR` | both | `/kənˈtrɪb.juːt/` / `/kənˈtrɪb.juːt/` | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK |
| 260 | `convene-v` | convene | C | `/kənˈviːn/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈviːn/` / `/kənˈviːn/` | — |
| 261 | `convenience-n` | convenience | C | `/kən.ˈvin.jəns/` | `VERIFIED_FIELD_ERROR` | both | `/kənˈviː.ni.əns/` / `/kənˈviː.ni.əns/` | MISPLACED_DOT_BEFORE_STRESS |
| 262 | `convenient-adj` | convenient | C | `/kənˈviː.ni.ənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈviː.ni.ənt/` / `/kənˈviː.ni.ənt/` | — |
| 263 | `conventional-adj` | conventional | C | `/kənˈven.ʃən.əl/` | `VERIFIED_IDENTICAL_VALID` | — | `/kənˈven.ʃən.əl/` / `/kənˈven.ʃən.əl/` | — |
| 264 | `convey-v` | convey | C | `/kən.ˈveɪ/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/kənˈveɪ/` / `/kənˈveɪ/` | MISPLACED_DOT_BEFORE_STRESS |
| 265 | `cooling-n` | cooling | C | `/ˈku.lɪŋ/` | `VERIFIED_FIELD_ERROR` | both | `/ˈkuː.lɪŋ/` / `/ˈkuː.lɪŋ/` | BARE_U_CHECK |
| 266 | `covenant-n` | covenant | C | `/ˈkʌv.ə.nənt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˈkʌv.ən.ənt/` / `/ˈkʌv.ən.ənt/` | — |
| 267 | `create-v` | create | C | `/kriˈeɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/kriˈeɪt/` / `/kriˈeɪt/` | — |
| 268 | `credential-n` | credential | C | `/krɪˈden.ʃəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/krɪˈden.ʃəl/` / `/krɪˈden.ʃəl/` | — |
| 269 | `credit-n` | credit | C | `/ˈkred.ɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkred.ɪt/` / `/ˈkred.ɪt/` | — |
| 270 | `credit-limit-n` | credit limit | C | `/ˈkred.ɪt ˌlɪm.ɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkred.ɪt ˌlɪm.ɪt/` / `/ˈkred.ɪt ˌlɪm.ɪt/` | COMPOUND_OR_HYPHENATED |
| 271 | `credit-line-n` | credit line | C | `/ˈkred.ɪt ˌlaɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkred.ɪt ˌlaɪn/` / `/ˈkred.ɪt ˌlaɪn/` | COMPOUND_OR_HYPHENATED |
| 272 | `criteria-n` | criteria | C | `/kraɪ.ˈtɪ.ri.ə/` | `HOLD_SOURCE_CONFLICT` | — | — | MISPLACED_DOT_BEFORE_STRESS, US_STYLE_PREVOWEL_RHOTIC |
| 273 | `crucial-adj` | crucial | C | `/ˈkruː.ʃəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈkruː.ʃəl/` / `/ˈkruː.ʃəl/` | — |
| 274 | `cruise-n` | cruise | C | `/kruz/` | `VERIFIED_FIELD_ERROR` | both | `/kruːz/` / `/kruːz/` | BARE_U_CHECK |
| 275 | `cuisine-n` | cuisine | C | `/kwɪˈziːn/` | `VERIFIED_IDENTICAL_VALID` | — | `/kwɪˈziːn/` / `/kwɪˈziːn/` | — |
| 276 | `cumulative-adj` | cumulative | C | `/ˈkjuː.mjə.lə.tɪv/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈkjuː.mjə.lə.tɪv/` / `/ˈkjuː.mjə.lə.t̬ɪv/` | — |
| 277 | `curriculum-n` | curriculum | C | `/kəˈrɪk.jə.ləm/` | `VERIFIED_IDENTICAL_VALID` | — | `/kəˈrɪk.jə.ləm/` / `/kəˈrɪk.jə.ləm/` | — |
| 278 | `custody-n` | custody | C | `/ˈkʌstədi/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˈkʌs.tə.di/` / `/ˈkʌs.tə.di/` | — |
| 279 | `customization-n` | customization | C | `/ˌkʌs.tə.məˈzeɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌkʌs.tə.maɪˈzeɪ.ʃən/` / `/ˌkʌs.tə.məˈzeɪ.ʃən/` | — |
| 280 | `customs-n` | customs | C | `/ˈkʌs.təmz/` | `HOLD_SOURCE_CONFLICT` | — | — | — |
| 281 | `customs-clearance-n` | customs clearance | C | `/ˈkʌs.təmz ˈklɪr.əns/` | `HOLD_SOURCE_CONFLICT` | — | — | US_STYLE_PREVOWEL_RHOTIC, COMPOUND_OR_HYPHENATED |
| 282 | `customs-declaration-n` | customs declaration | C | `/ˈkʌs.təmz ˌdek.ləˈreɪ.ʃən/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 283 | `cycle-count-n` | cycle count | C | `/ˈsaɪ.kəl kaʊnt/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 284 | `deadline-n` | deadline | D | `/ˈded.laɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈded.laɪn/` / `/ˈded.laɪn/` | — |
| 285 | `debate-nv` | debate | D | `/dɪˈbeɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈbeɪt/` / `/dɪˈbeɪt/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 286 | `debit-n` | debit | D | `/ˈdeb.ɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈdeb.ɪt/` / `/ˈdeb.ɪt/` | — |
| 287 | `debrief-v` | debrief | D | `/ˌdiːˈbriːf/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌdiːˈbriːf/` / `/ˌdiːˈbriːf/` | — |
| 288 | `decade-n` | decade | D | `/ˈdek.eɪd/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈdek.eɪd/` / `/ˈdek.eɪd/` | — |
| 289 | `decisive-adj` | decisive | D | `/dɪˈsaɪ.sɪv/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈsaɪ.sɪv/` / `/dɪˈsaɪ.sɪv/` | — |
| 290 | `declaration-n` | declaration | D | `/ˌdek.ləˈreɪ.ʃən/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌdek.ləˈreɪ.ʃən/` / `/ˌdek.ləˈreɪ.ʃən/` | — |
| 291 | `decline-vn` | decline | D | `/dɪ.ˈklaɪn/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/dɪˈklaɪn/` / `/dɪˈklaɪn/` | MISPLACED_DOT_BEFORE_STRESS, MULTI_SENSE_HOMOGRAPH_RISK |
| 292 | `decontamination-n` | decontamination | D | `/ˌdiː.kən.tæm.əˈneɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌdiː.kən.tæm.ɪˈneɪ.ʃən/` / `/ˌdiː.kən.tæm.əˈneɪ.ʃən/` | — |
| 293 | `dedicate-v` | dedicate | D | `/ˈde.də.ˌkeɪt/` | `VERIFIED_FIELD_ERROR` | both | `/ˈded.ɪ.keɪt/` / `/ˈded.ə.keɪt/` | MISPLACED_DOT_BEFORE_STRESS |
| 294 | `deduct-v` | deduct | D | `/dɪ.ˈdʌkt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/dɪˈdʌkt/` / `/dɪˈdʌkt/` | MISPLACED_DOT_BEFORE_STRESS |
| 295 | `deductible-n` | deductible | D | `/dɪˈdʌktəbəl/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/dɪˈdʌk.tə.bəl/` / `/dɪˈdʌk.tə.bəl/` | — |
| 296 | `deduction-n` | deduction | D | `/dɪ.ˈdʌk.ʃən/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/dɪˈdʌk.ʃən/` / `/dɪˈdʌk.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 297 | `defect-n` | defect | D | `/ˈdiː.fekt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈdiː.fekt/` / `/ˈdiː.fekt/` | — |
| 298 | `defective-adj` | defective | D | `/dɪ.ˈfek.tɪv/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/dɪˈfek.tɪv/` / `/dɪˈfek.tɪv/` | MISPLACED_DOT_BEFORE_STRESS |
| 299 | `deficiency-n` | deficiency | D | `/dɪˈfɪʃ.ən.si/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈfɪʃ.ən.si/` / `/dɪˈfɪʃ.ən.si/` | — |
| 300 | `deficient-adj` | deficient | D | `/dɪˈfɪʃ.ənt/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈfɪʃ.ənt/` / `/dɪˈfɪʃ.ənt/` | — |
| 301 | `deficit-n` | deficit | D | `/ˈde.fə.sət/` | `VERIFIED_FIELD_ERROR` | both | `/ˈdef.ɪ.sɪt/` / `/ˈdef.ə.sɪt/` | — |
| 302 | `definitive-adj` | definitive | D | `/dɪˈfɪn.ə.tɪv/` | `VERIFIED_FIELD_ERROR` | both | `/dɪˈfɪn.ɪ.tɪv/` / `/dɪˈfɪn.ə.t̬ɪv/` | — |
| 303 | `delay-v` | delay | D | `/dɪˈleɪ/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈleɪ/` / `/dɪˈleɪ/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 304 | `delegate-v` | delegate | D | `/ˈdel.ə.ɡeɪt/` | `HOLD_SOURCE_CONFLICT` | — | `/ˈdel.ɪ.ɡət/` / `/ˈdel.ə.ɡət/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 305 | `delegation-n` | delegation | D | `/ˌde.lə.ˈɡeɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌdel.ɪˈɡeɪ.ʃən/` / `/ˌdel.əˈɡeɪ.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 306 | `deliberate-adj` | deliberate | D | `/dɪˈlɪb.ər.ət/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/dɪˈlɪb.ər.ət/` / `/dɪˈlɪb.ɚ.ət/` | — |
| 307 | `delicate-adj` | delicate | D | `/ˈdel.ɪ.kət/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈdel.ɪ.kət/` / `/ˈdel.ə.kət/` | — |
| 308 | `demographics-n` | demographics | D | `/ˌdem.əˈɡræf.ɪks/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌdem.əˈɡræf.ɪks/` / `/ˌdem.əˈɡræf.ɪks/` | — |
| 309 | `demolition-n` | demolition | D | `/ˌdem.əˈlɪʃ.ən/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌdem.əˈlɪʃ.ən/` / `/ˌdem.əˈlɪʃ.ən/` | — |
| 310 | `demonstrate-v` | demonstrate | D | `/ˈdem.ən.streɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈdem.ən.streɪt/` / `/ˈdem.ən.streɪt/` | — |
| 311 | `demonstration-n` | demonstration | D | `/ˌde.mən.ˈstreɪ.ʃən/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˌdem.ənˈstreɪ.ʃən/` / `/ˌdem.ənˈstreɪ.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 312 | `dense-adj` | dense | D | `/dens/` | `VERIFIED_IDENTICAL_VALID` | — | `/dens/` / `/dens/` | — |
| 313 | `dependable-adj` | dependable | D | `/dɪˈpen.də.bəl/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈpen.də.bəl/` / `/dɪˈpen.də.bəl/` | — |
| 314 | `depict-v` | depict | D | `/dɪˈpɪkt/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈpɪkt/` / `/dɪˈpɪkt/` | — |
| 315 | `deplete-v` | deplete | D | `/dɪˈpliːt/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈpliːt/` / `/dɪˈpliːt/` | — |
| 316 | `deploy-v` | deploy | D | `/dɪˈplɔɪ/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈplɔɪ/` / `/dɪˈplɔɪ/` | — |
| 317 | `depreciate-v` | depreciate | D | `/dɪˈpriː.ʃi.eɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈpriː.ʃi.eɪt/` / `/dɪˈpriː.ʃi.eɪt/` | — |
| 318 | `depreciation-n` | depreciation | D | `/dɪ.ˌpri.ʃi.ˈeɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | both | `/dɪˌpriː.ʃiˈeɪ.ʃən/` / `/dɪˌpriː.ʃiˈeɪ.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 319 | `deprive-v` | deprive | D | `/dɪˈpraɪv/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈpraɪv/` / `/dɪˈpraɪv/` | — |
| 320 | `deputy-n` | deputy | D | `/ˈdep.jə.ti/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈdep.jə.ti/` / `/ˈdep.jə.t̬i/` | — |
| 321 | `design-v` | design | D | `/dɪˈzaɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈzaɪn/` / `/dɪˈzaɪn/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 322 | `designate-v` | designate | D | `/ˈdez.ɪɡ.neɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈdez.ɪɡ.neɪt/` / `/ˈdez.ɪɡ.neɪt/` | — |
| 323 | `designation-n` | designation | D | `/ˌdez.ɪɡˈneɪ.ʃən/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌdez.ɪɡˈneɪ.ʃən/` / `/ˌdez.ɪɡˈneɪ.ʃən/` | — |
| 324 | `desirable-adj` | desirable | D | `/dɪˈzaɪr.ə.bəl/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/dɪˈzaɪə.rə.bəl/` / `/dɪˈzaɪr.ə.bəl/` | US_STYLE_PREVOWEL_RHOTIC |
| 325 | `destination-n` | destination | D | `/ˌdes.təˈneɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌdes.tɪˈneɪ.ʃən/` / `/ˌdes.təˈneɪ.ʃən/` | — |
| 326 | `detect-v` | detect | D | `/dɪ.ˈtekt/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/dɪˈtekt/` / `/dɪˈtekt/` | MISPLACED_DOT_BEFORE_STRESS |
| 327 | `deteriorate-v` | deteriorate | D | `/dɪˈtɪr.i.ə.reɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/dɪˈtɪə.ri.ə.reɪt/` / `/dɪˈtɪr.i.ə.reɪt/` | US_STYLE_PREVOWEL_RHOTIC |
| 328 | `detrimental-adj` | detrimental | D | `/ˌdet.rɪˈmen.təl/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˌdet.rɪˈmen.təl/` / `/ˌdet.rəˈmen.t̬əl/` | — |
| 329 | `devaluation-n` | devaluation | D | `/ˌdiː.væl.juˈeɪ.ʃən/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌdiː.væl.juˈeɪ.ʃən/` / `/ˌdiː.væl.juˈeɪ.ʃən/` | BARE_U_CHECK |
| 330 | `develop-v` | develop | D | `/dɪˈvel.əp/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈvel.əp/` / `/dɪˈvel.əp/` | — |
| 331 | `deviate-v` | deviate | D | `/ˈdiː.vi.eɪt/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈdiː.vi.eɪt/` / `/ˈdiː.vi.eɪt/` | — |
| 332 | `devise-v` | devise | D | `/dɪˈvaɪz/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈvaɪz/` / `/dɪˈvaɪz/` | — |
| 333 | `diligent-adj` | diligent | D | `/ˈdɪl.ə.dʒənt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈdɪl.ɪ.dʒənt/` / `/ˈdɪl.ə.dʒənt/` | — |
| 334 | `diligently-adv` | diligently | D | `/ˈdɪl.ə.dʒənt.li/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈdɪl.ɪ.dʒənt.li/` / `/ˈdɪl.ə.dʒənt.li/` | — |
| 335 | `diminish-v` | diminish | D | `/dɪˈmɪn.ɪʃ/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈmɪn.ɪʃ/` / `/dɪˈmɪn.ɪʃ/` | — |
| 336 | `dining-n` | dining | D | `/ˈdaɪ.nɪŋ/` | `VERIFIED_FIELD_ERROR` | both | `/daɪn/` / `/daɪn/` | — |
| 337 | `direct-debit-n` | direct debit | D | `/ˌdɪ.rekt ˈdeb.ɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌdaɪ.rekt ˈdeb.ɪt/` / `/ˌdɪ.rekt ˈdeb.ɪt/` | US_STYLE_PREVOWEL_RHOTIC, COMPOUND_OR_HYPHENATED |
| 338 | `discount-nv` | discount | D | `/ˈdɪs.kaʊnt/` | `HOLD_SOURCE_CONFLICT` | — | `/ˈdɪs.kaʊnt/` / `/ˈdɪs.kaʊnt/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 339 | `discrepancy-n` | discrepancy | D | `/dɪ.ˈskre.pən.si/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/dɪˈskrep.ən.si/` / `/dɪˈskrep.ən.si/` | MISPLACED_DOT_BEFORE_STRESS |
| 340 | `discrete-adj` | discrete | D | `/dɪˈskriːt/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈskriːt/` / `/dɪˈskriːt/` | — |
| 341 | `discretion-n` | discretion | D | `/dɪ.ˈskre.ʃən/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/dɪˈskreʃ.ən/` / `/dɪˈskreʃ.ən/` | MISPLACED_DOT_BEFORE_STRESS |
| 342 | `discriminate-v` | discriminate | D | `/dɪˈskrɪm.ə.neɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/dɪˈskrɪm.ɪ.neɪt/` / `/dɪˈskrɪm.ə.neɪt/` | — |
| 343 | `discrimination-n` | discrimination | D | `/dɪ.ˌskrɪ.mə.ˈneɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/dɪˌskrɪm.ɪˈneɪ.ʃən/` / `/dɪˌskrɪm.əˈneɪ.ʃən/` | MISPLACED_DOT_BEFORE_STRESS |
| 344 | `dish-n` | dish | D | `/dɪʃ/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪʃ/` / `/dɪʃ/` | — |
| 345 | `dismissal-n` | dismissal | D | `/dɪˈsmɪs.əl/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪˈsmɪs.əl/` / `/dɪˈsmɪs.əl/` | — |
| 346 | `dispatch-n` | dispatch | D | `/dɪ.ˈspætʃ/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/dɪˈspætʃ/` / `/dɪˈspætʃ/` | MISPLACED_DOT_BEFORE_STRESS |
| 347 | `dispatching-n` | dispatching | D | `/dɪ.ˈspæ.tʃɪŋ/` | `VERIFIED_FIELD_ERROR` | both | `/dɪˈspætʃ/` / `/dɪˈspætʃ/` | MISPLACED_DOT_BEFORE_STRESS |
| 348 | `dispute-nv` | dispute | D | `/dɪ.ˈspjut/` | `VERIFIED_FIELD_ERROR` | both | `/dɪˈspjuːt/` / `/dɪˈspjuːt/` | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK, MULTI_SENSE_HOMOGRAPH_RISK |
| 349 | `disruption-n` | disruption | D | `/dɪsˈrʌp.ʃən/` | `VERIFIED_IDENTICAL_VALID` | — | `/dɪsˈrʌp.ʃən/` / `/dɪsˈrʌp.ʃən/` | — |
| 350 | `dissatisfied-adj` | dissatisfied | D | `/dɪ.ˈsæ.təs.ˌfaɪd/` | `VERIFIED_FIELD_ERROR` | both | `/ˌdɪsˈsæt.ɪs.faɪd/` / `/ˌdɪsˈsæt̬.əs.faɪd/` | MISPLACED_DOT_BEFORE_STRESS |
| 351 | `disseminate-v` | disseminate | D | `/dɪˈsem.ə.neɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/dɪˈsem.ɪ.neɪt/` / `/dɪˈsem.ə.neɪt/` | — |
| 352 | `distribute-v` | distribute | D | `/dɪ.ˈstrɪb.jut/` | `VERIFIED_FIELD_ERROR` | both | `/dɪˈstrɪb.juːt/` / `/dɪˈstrɪb.juːt/` | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK |
| 353 | `distribution-n` | distribution | D | `/ˌdɪstrəˈbjuʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 354 | `dividend-n` | dividend | D | `/ˈdɪv.ɪ.dend/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 355 | `downsize-v` | downsize | D | `/ˈdaʊn.saɪz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 356 | `downtime-n` | downtime | D | `/ˈdaʊn.ˌtaɪm/` | `VERIFIED_FIELD_ERROR` | both | `/ˈdaʊn.taɪm/` / `/ˈdaʊn.taɪm/` | MISPLACED_DOT_BEFORE_STRESS |
| 357 | `drainage-n` | drainage | D | `/ˈdreɪ.nɪdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 358 | `drought-n` | drought | D | `/draʊt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 359 | `durable-adj` | durable | D | `/ˈdʊ.rə.bəl/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈdʒʊə.rə.bəl/` / `/ˈdʊr.ə.bəl/` | US_STYLE_PREVOWEL_RHOTIC |
| 360 | `edit-v` | edit | E | `/ˈed.ɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 361 | `edition-n` | edition | E | `/ɪˈdɪʃ.ən/` | `VERIFIED_IDENTICAL_VALID` | — | `/ɪˈdɪʃ.ən/` / `/ɪˈdɪʃ.ən/` | — |
| 362 | `educate-v` | educate | E | `/ˈedʒ.ə.keɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 363 | `effective-adj` | effective | E | `/ɪˈfek.tɪv/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 364 | `efficiency-n` | efficiency | E | `/ɪˈfɪʃənsi/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 365 | `efficient-adj` | efficient | E | `/ɪˈfɪʃ.ənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 366 | `efficiently-adv` | efficiently | E | `/ɪ.ˈfɪ.ʃənt.li/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 367 | `elaborate-adj` | elaborate | E | `/ɪˈlæb.ər.ət/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 368 | `elapse-v` | elapse | E | `/ɪˈlæps/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 369 | `elect-v` | elect | E | `/ɪˈlekt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 370 | `electrical-adj` | electrical | E | `/ɪ.ˈlek.trɪ.kəl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 371 | `electrician-n` | electrician | E | `/ɪ.lek.ˈtrɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 372 | `elevate-v` | elevate | E | `/ˈel.ɪ.veɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 373 | `elicit-v` | elicit | E | `/ɪˈlɪs.ɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 374 | `eligibility-n` | eligibility | E | `/ˌe.lɪ.dʒə.ˈbɪ.lɪ.ti/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 375 | `eligible-adj` | eligible | E | `/ˈel.ə.dʒə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 376 | `eliminate-v` | eliminate | E | `/ɪˈlɪm.ə.neɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 377 | `elimination-n` | elimination | E | `/ɪ.ˌlɪ.mə.ˈneɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 378 | `embassy-n` | embassy | E | `/ˈem.bə.si/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 379 | `embed-v` | embed | E | `/ɪmˈbed/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 380 | `embezzlement-n` | embezzlement | E | `/ɪmˈbez.əl.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 381 | `embrace-v` | embrace | E | `/ɪmˈbreɪs/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 382 | `eminent-adj` | eminent | E | `/ˈem.ɪ.nənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 383 | `emission-n` | emission | E | `/ɪ.ˈmɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 384 | `emit-v` | emit | E | `/iˈmɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 385 | `emphasize-v` | emphasize | E | `/ˈem.fə.saɪz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 386 | `empirical-adj` | empirical | E | `/ɪmˈpɪr.ɪ.kəl/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ɪmˈpɪr.ɪ.kəl/` / `/emˈpɪr.ɪ.kəl/` | US_STYLE_PREVOWEL_RHOTIC |
| 387 | `employ-v` | employ | E | `/ɪmˈplɔɪ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 388 | `employment-n` | employment | E | `/ɪmˈplɔɪ.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 389 | `employment-agency-n` | employment agency | E | `/ɪmˈplɔɪ.mənt ˌeɪ.dʒ ə n.si/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 390 | `enable-v` | enable | E | `/ɪˈneɪ.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 391 | `enact-v` | enact | E | `/ɪˈnækt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 392 | `endowment-n` | endowment | E | `/ɪnˈdaʊ.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 393 | `engage-v` | engage | E | `/ɪnˈɡeɪdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 394 | `entitlement-n` | entitlement | E | `/en.ˈtaɪ.təl.mənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 395 | `equipment-n` | equipment | E | `/ɪˈkwɪp.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 396 | `equivalent-adj` | equivalent | E | `/ɪ.ˈkwɪ.və.lənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 397 | `escalate-v` | escalate | E | `/ˈes.kə.leɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 398 | `escalation-n` | escalation | E | `/ˌe.skə.ˈleɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 399 | `establish-v` | establish | E | `/ɪ.ˈstæ.blɪʃ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 400 | `estimate-nv` | estimate | E | `/ˈes.tə.mət/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 401 | `evacuate-v` | evacuate | E | `/ɪˈvæk.ju.eɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 402 | `evaluate-v` | evaluate | E | `/ɪˈvæl.ju.eɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 403 | `evidence-n` | evidence | E | `/ˈe.və.dəns/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 404 | `exceed-v` | exceed | E | `/ɪk.ˈsid/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 405 | `excess-baggage-n` | excess baggage | E | `/ɪkˌses ˈbæɡ.ɪdʒ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 406 | `exchange-v` | exchange | E | `/ɪksˈtʃeɪndʒ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 407 | `executive-n` | executive | E | `/ɪɡ.ˈzek.jə.tɪv/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, MULTI_SENSE_HOMOGRAPH_RISK |
| 408 | `exempt-adj` | exempt | E | `/ɪɡ.ˈzempt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, MULTI_SENSE_HOMOGRAPH_RISK |
| 409 | `exemption-n` | exemption | E | `/ɪɡˈzemp.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 410 | `exhibit-v` | exhibit | E | `/ɪɡˈzɪb.ɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 411 | `exhibition-n` | exhibition | E | `/ˌek.səˈbɪʃ.ən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 412 | `expedite-v` | expedite | E | `/ˈekspɪˌdaɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 413 | `expense-n` | expense | E | `/ɪkˈspens/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 414 | `expense-account-n` | expense account | E | `/ɪkˈspens əˌkaʊnt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 415 | `expensive-adj` | expensive | E | `/ɪk.ˈspen.sɪv/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 416 | `experience-v` | experience | E | `/ɪkˈspɪr.i.əns/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ɪkˈspɪə.ri.əns/` / `/ɪkˈspɪr.i.əns/` | US_STYLE_PREVOWEL_RHOTIC, MULTI_SENSE_HOMOGRAPH_RISK |
| 417 | `extend-v` | extend | E | `/ɪkˈstend/` | `VERIFIED_IDENTICAL_VALID` | — | `/ɪkˈstend/` / `/ɪkˈstend/` | — |
| 418 | `extension-n` | extension | E | `/ɪk.ˈsten.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 419 | `fabricate-v` | fabricate | F | `/ˈfæb.rɪ.keɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 420 | `facilitate-v` | facilitate | F | `/fə.ˈsɪ.lə.ˌteɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 421 | `faculty-n` | faculty | F | `/ˈfæk.əl.ti/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 422 | `fatigue-n` | fatigue | F | `/fəˈtiːɡ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 423 | `faulty-adj` | faulty | F | `/ˈfɔl.ti/` | `VERIFIED_FIELD_ERROR` | both | `/ˈfɒl.ti/` / `/ˈfɑːl.t̬i/` | BARE_OPEN_O_MISSING_LENGTH_OR_LOT |
| 424 | `favorable-adj` | favorable | F | `/ˈfeɪ.vər.ə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 425 | `feasibility-n` | feasibility | F | `/ˌfi.zə.ˈbɪ.lə.ti/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 426 | `feasible-adj` | feasible | F | `/ˈfi.zə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 427 | `federal-adj` | federal | F | `/ˈfed.ər.əl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 428 | `fee-n` | fee | F | `/fiː/` | `VERIFIED_IDENTICAL_VALID` | — | `/fiː/` / `/fiː/` | — |
| 429 | `feedback-n` | feedback | F | `/ˈfiːd.bæk/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 430 | `ferry-n` | ferry | F | `/ˈfe.ri/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˈfer.i/` / `/ˈfer.i/` | US_STYLE_PREVOWEL_RHOTIC |
| 431 | `fetch-v` | fetch | F | `/fetʃ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 432 | `file-v` | file | F | `/faɪl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 433 | `final-adj` | final | F | `/ˈfaɪ.nəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 434 | `finalize-v` | finalize | F | `/ˈfaɪ.nəl.aɪz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 435 | `finance-v` | finance | F | `/ˈfaɪ.næns/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈfaɪ.næns/` / `/ˈfaɪ.næns/` | TRAP_BATH_ASH_CANDIDATE, MULTI_SENSE_HOMOGRAPH_RISK |
| 436 | `financial-adj` | financial | F | `/faɪˈnæn.ʃəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 437 | `financially-adv` | financially | F | `/faɪˈnæn.ʃə.li/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 438 | `financing-n` | financing | F | `/ˈfaɪ.næn.sɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 439 | `fine-n` | fine | F | `/faɪn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 440 | `fiscal-adj` | fiscal | F | `/ˈfɪ.skəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 441 | `fiscally-adv` | fiscally | F | `/ˈfɪs.kə.li/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 442 | `fleet-n` | fleet | F | `/flit/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 443 | `flexibility-n` | flexibility | F | `/ˌflek.sə.ˈbɪ.lə.ti/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 444 | `flexible-adj` | flexible | F | `/ˈflek.sə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 445 | `flexibly-adv` | flexibly | F | `/ˈflek.sə.bli/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 446 | `flight-attendant-n` | flight attendant | F | `/ˈflaɪt əˌten.dənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 447 | `flooring-n` | flooring | F | `/ˈflɔ.rɪŋ/` | `VERIFIED_FIELD_ERROR` | both | `/ˈflɔː.rɪŋ/` / `/ˈflɔːr.ɪŋ/` | BARE_OPEN_O_MISSING_LENGTH_OR_LOT, US_STYLE_PREVOWEL_RHOTIC |
| 448 | `fluctuate-v` | fluctuate | F | `/ˈflʌk.tʃu.eɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 449 | `franchise-n` | franchise | F | `/ˈfræn.ˌtʃaɪz/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, MULTI_SENSE_HOMOGRAPH_RISK |
| 450 | `franchisee-n` | franchisee | F | `/ˌfræn.tʃaɪˈziː/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 451 | `freight-n` | freight | F | `/freɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 452 | `frequent-adj` | frequent | F | `/ˈfriː.kwənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 453 | `fulfill-v` | fulfill | F | `/fʊl.ˈfɪl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 454 | `fulfillment-n` | fulfillment | F | `/fʊl.ˈfɪl.mənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 455 | `function-v` | function | F | `/ˈfʌŋk.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 456 | `gadget-n` | gadget | G | `/ˈɡædʒ.ɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 457 | `gain-v` | gain | G | `/ɡeɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/ɡeɪn/` / `/ɡeɪn/` | — |
| 458 | `gala-n` | gala | G | `/ˈɡeɪ.lə/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 459 | `gap-n` | gap | G | `/ɡæp/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 460 | `gauge-v` | gauge | G | `/ɡeɪdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 461 | `general-adj` | general | G | `/ˈdʒen.ər.əl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 462 | `generous-adj` | generous | G | `/ˈdʒen.ər.əs/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 463 | `genuine-adj` | genuine | G | `/ˈdʒen.ju.ɪn/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 464 | `giant-adj` | giant | G | `/ˈdʒaɪ.ənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 465 | `glance-v` | glance | G | `/ɡlæns/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ɡlɑːns/` / `/ɡlæns/` | TRAP_BATH_ASH_CANDIDATE |
| 466 | `goods-n` | goods | G | `/ɡʊdz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 467 | `goodwill-n` | goodwill | G | `/ɡʊdˈwɪl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ɡʊdˈwɪl/` / `/ɡʊdˈwɪl/` | — |
| 468 | `grade-n` | grade | G | `/ɡreɪd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 469 | `gradual-adj` | gradual | G | `/ˈɡrædʒ.u.əl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 470 | `grateful-adj` | grateful | G | `/ˈɡreɪt.fəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 471 | `gravity-n` | gravity | G | `/ˈɡræv.ə.ti/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 472 | `grid-n` | grid | G | `/ɡrɪd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 473 | `grievance-n` | grievance | G | `/ˈɡri.vəns/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 474 | `ground-n` | ground | G | `/ɡraʊnd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 475 | `groundskeeping-n` | groundskeeping | G | `/ˈɡraʊndzˌkiː.pɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 476 | `guarantee-nv` | guarantee | G | `/ˌɡer.ənˈtiː/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌɡær.ənˈtiː/` / `/ˌɡer.ənˈtiː/` | US_STYLE_PREVOWEL_RHOTIC, MULTI_SENSE_HOMOGRAPH_RISK |
| 477 | `guidance-n` | guidance | G | `/ˈɡaɪ.dəns/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 478 | `guideline-n` | guideline | G | `/ˈɡaɪd.ˌlaɪn/` | `VERIFIED_FIELD_ERROR` | both | `/ˈɡaɪd.laɪn/` / `/ˈɡaɪd.laɪn/` | MISPLACED_DOT_BEFORE_STRESS |
| 479 | `habit-n` | habit | H | `/ˈhæb.ɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 480 | `halt-v` | halt | H | `/hɔːlt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 481 | `handbook-n` | handbook | H | `/ˈhænd.bʊk/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 482 | `handle-v` | handle | H | `/ˈhæn.dəl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 483 | `handling-n` | handling | H | `/ˈhænd.lɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 484 | `handrail-n` | handrail | H | `/ˈhænd.reɪl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 485 | `handy-adj` | handy | H | `/ˈhæn.di/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 486 | `haste-n` | haste | H | `/heɪst/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 487 | `headcount-n` | headcount | H | `/ˈhed.ˌkaʊnt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 488 | `heal-v` | heal | H | `/hiːl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 489 | `heating-n` | heating | H | `/ˈhi.tɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 490 | `heighten-v` | heighten | H | `/ˈhaɪ.tən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 491 | `hesitate-v` | hesitate | H | `/ˈhez.ɪ.teɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 492 | `highlight-v` | highlight | H | `/ˈhaɪ.laɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 493 | `hint-n` | hint | H | `/hɪnt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 494 | `hiring-n` | hiring | H | `/ˈhaɪ.rɪŋ/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈhaɪə.rɪŋ/` / `/ˈhaɪr.ɪŋ/` | US_STYLE_PREVOWEL_RHOTIC |
| 495 | `horizon-n` | horizon | H | `/həˈraɪ.zən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 496 | `housekeeping-n` | housekeeping | H | `/ˈhaʊsˌkiː.pɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 497 | `huge-adj` | huge | H | `/hjuːdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 498 | `humid-adj` | humid | H | `/ˈhjuː.mɪd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 499 | `identical-adj` | identical | I | `/aɪˈden.tɪ.kəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 500 | `idle-adj` | idle | I | `/ˈaɪ.dəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 501 | `illegal-adj` | illegal | I | `/ɪˈliː.ɡəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 502 | `illuminate-v` | illuminate | I | `/ɪˈluː.mɪ.neɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ɪˈluː.mɪ.neɪt/` / `/ɪˈluː.mə.neɪt/` | YOD_DROPPING_CANDIDATE |
| 503 | `illustrate-v` | illustrate | I | `/ˈɪl.ə.streɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 504 | `imagine-v` | imagine | I | `/ɪˈmædʒ.ɪn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 505 | `imitate-v` | imitate | I | `/ˈɪm.ɪ.teɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 506 | `immediate-adj` | immediate | I | `/ɪˈmiː.di.ət/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 507 | `immediately-adv` | immediately | I | `/ɪˈmiː.di.ət.li/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 508 | `immense-adj` | immense | I | `/ɪˈmens/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 509 | `immigration-n` | immigration | I | `/ˌɪ.məɡ.ˈreɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 510 | `imminent-adj` | imminent | I | `/ˈɪm.ɪ.nənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 511 | `immune-adj` | immune | I | `/ɪˈmjuːn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 512 | `impact-n` | impact | I | `/ˈɪm.pækt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 513 | `implement-v` | implement | I | `/ˈɪm.plə.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 514 | `implementation-n` | implementation | I | `/ˌɪm.plə.menˈteɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 515 | `income-n` | income | I | `/ˈɪn.kʌm/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 516 | `income-tax-n` | income tax | I | `/ˈɪn.kʌm ˌtæks/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈɪn.kʌm ˌtæks/` / `/ˈɪn.kʌm ˌtæks/` | COMPOUND_OR_HYPHENATED |
| 517 | `inconvenience-n` | inconvenience | I | `/ˌɪn.kən.ˈvin.jəns/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 518 | `increase-v` | increase | I | `/ɪnˈkriːs/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 519 | `incurrence-n` | incurrence | I | `/ɪnˈkɜːr.əns/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 520 | `indemnify-v` | indemnify | I | `/ˌɪn.ˈdem.nə.ˌfaɪ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 521 | `indicate-v` | indicate | I | `/ˈɪn.də.keɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 522 | `indispensable-adj` | indispensable | I | `/ˌɪn.dɪˈspen.sə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 523 | `induct-v` | induct | I | `/ˌɪn.ˈdʌkt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 524 | `induction-n` | induction | I | `/ˌɪn.ˈdʌk.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 525 | `industry-n` | industry | I | `/ˈɪn.də.stri/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 526 | `inevitable-adj` | inevitable | I | `/ˌɪ.ˈne.və.tə.bəl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 527 | `inflation-n` | inflation | I | `/ɪnˈfleɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 528 | `infringement-n` | infringement | I | `/ɪnˈfrɪndʒ.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 529 | `ingredient-n` | ingredient | I | `/ɪnˈɡriː.di.ənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 530 | `innovative-adj` | innovative | I | `/ˈɪn.ə.veɪ.tɪv/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 531 | `inspect-v` | inspect | I | `/ɪnˈspekt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 532 | `inspection-n` | inspection | I | `/ˌɪn.ˈspek.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 533 | `install-v` | install | I | `/ɪnˈstɔːl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 534 | `installation-n` | installation | I | `/ˌɪn.stəˈleɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 535 | `installment-n` | installment | I | `/ˌɪn.ˈstɔl.mənt/` | `VERIFIED_FIELD_ERROR` | both | `/ɪnˈstɔːl.mənt/` / `/ɪnˈstɑːl.mənt/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT |
| 536 | `instruction-n` | instruction | I | `/ɪnˈstrʌk.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 537 | `insulation-n` | insulation | I | `/ˌɪn.səˈleɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 538 | `insurance-n` | insurance | I | `/ɪnˈʃʊr.əns/` | `VERIFIED_FIELD_ERROR` | both | `/ɪnˈʃɔː.rəns/` / `/ɪnˈʃɝː.əns/` | US_STYLE_PREVOWEL_RHOTIC |
| 539 | `integration-n` | integration | I | `/ˌɪn.təˈɡreɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 540 | `interest-rate-n` | interest rate | I | `/ˈɪn.trəst ˌreɪt/` | `VERIFIED_FIELD_ERROR` | both | `/ˈɪn.trest ˌreɪt/` / `/ˈɪn.trɪst ˌreɪt/` | COMPOUND_OR_HYPHENATED |
| 541 | `investment-n` | investment | I | `/ɪnˈvest.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 542 | `invoice-nv` | invoice | I | `/ˈɪn.vɔɪs/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈɪn.vɔɪs/` / `/ˈɪn.vɔɪs/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 543 | `invoiceable-adj` | invoiceable | I | `/ˈɪn.vɔɪ.sə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 544 | `invoicing-n` | invoicing | I | `/ˈɪn.ˌvɔɪ.sɪŋ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 545 | `issue-v` | issue | I | `/ˈɪʃ.uː/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 546 | `itinerary-change-n` | itinerary change | I | `/aɪˈtɪn.ə.rer.i tʃeɪndʒ/` | `HOLD_SOURCE_CONFLICT` | — | — | US_STYLE_PREVOWEL_RHOTIC, COMPOUND_OR_HYPHENATED |
| 547 | `janitorial-adj` | janitorial | J | `/ˌdʒæ.nɪ.ˈtɔ.ri.əl/` | `VERIFIED_FIELD_ERROR` | both | `/dʒæn.ɪˈtɔː.ri.əl/` / `/dʒæn.ɪˈtɔː.ri.əl/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT, US_STYLE_PREVOWEL_RHOTIC |
| 548 | `joint-adj` | joint | J | `/dʒɔɪnt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 549 | `jointly-adv` | jointly | J | `/ˈdʒɔɪnt.li/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 550 | `judge-v` | judge | J | `/dʒʌdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 551 | `judicial-adj` | judicial | J | `/dʒuːˈdɪʃ.əl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 552 | `junction-n` | junction | J | `/ˈdʒʌŋk.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 553 | `jurisdiction-n` | jurisdiction | J | `/ˌdʒʊr.ɪsˈdɪk.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌdʒʊə.rɪsˈdɪk.ʃən/` / `/ˌdʒʊr.ɪsˈdɪk.ʃən/` | US_STYLE_PREVOWEL_RHOTIC |
| 554 | `justify-v` | justify | J | `/ˈdʒʌ.stə.ˌfaɪ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 555 | `juvenile-adj` | juvenile | J | `/ˈdʒuː.və.nəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 556 | `keen-adj` | keen | K | `/kiːn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 557 | `kickoff-n` | kickoff | K | `/ˈkɪk.ɔːf/` | `HOLD_SOURCE_CONFLICT` | — | — | CLOTH_OR_THOUGHT_CHECK |
| 558 | `kit-n` | kit | K | `/kɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 559 | `label-v` | label | L | `/ˈleɪ.bəl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 560 | `lack-n` | lack | L | `/læk/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 561 | `lag-v` | lag | L | `/læɡ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 562 | `landfill-n` | landfill | L | `/ˈlænd.fɪl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 563 | `lane-n` | lane | L | `/leɪn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 564 | `lapse-n` | lapse | L | `/læps/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 565 | `latest-adj` | latest | L | `/ˈleɪ.tɪst/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 566 | `launch-nv` | launch | L | `/lɔːntʃ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 567 | `lawsuit-n` | lawsuit | L | `/ˈlɔː.suːt/` | `VERIFIED_FIELD_ERROR` | phonetic.us | `/ˈlɔː.suːt/` / `/ˈlɑː.suːt/` | YOD_DROPPING_CANDIDATE |
| 568 | `layoff-n` | layoff | L | `/ˈleɪ.ɔːf/` | `VERIFIED_FIELD_ERROR` | both | `/ˈleɪ.ɒf/` / `/ˈleɪ.ɑːf/` | CLOTH_OR_THOUGHT_CHECK |
| 569 | `layout-n` | layout | L | `/ˈleɪ.aʊt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 570 | `lead-v` | lead | L | `/liːd/` | `VERIFIED_IDENTICAL_VALID` | — | `/liːd/` / `/liːd/` | MULTI_SENSE_HOMOGRAPH_RISK |
| 571 | `lead-time-n` | lead time | L | `/ˈliːd ˌtaɪm/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈliːd ˌtaɪm/` / `/ˈliːd ˌtaɪm/` | COMPOUND_OR_HYPHENATED |
| 572 | `lease-nv` | lease | L | `/liːs/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 573 | `lease-agreement-n` | lease agreement | L | `/ˈliːs əˌɡriː.mənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 574 | `legal-adj` | legal | L | `/ˈliː.ɡəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 575 | `lend-v` | lend | L | `/lend/` | `VERIFIED_IDENTICAL_VALID` | — | `/lend/` / `/lend/` | — |
| 576 | `lessee-n` | lessee | L | `/le.ˈsi/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 577 | `levy-n` | levy | L | `/ˈlevi/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 578 | `liability-n` | liability | L | `/ˌlaɪ.ə.ˈbɪ.lɪ.ti/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 579 | `license-v` | license | L | `/ˈlaɪ.səns/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 580 | `lien-n` | lien | L | `/liːn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 581 | `limit-v` | limit | L | `/ˈlɪm.ɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 582 | `liquidate-v` | liquidate | L | `/ˈlɪ.kwɪ.ˌdeɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 583 | `liquidated-damages-n` | liquidated damages | L | `/ˈlɪk.wə.deɪ.tɪd ˈdæm.ɪ.dʒɪz/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 584 | `liquidation-n` | liquidation | L | `/ˌlɪ.kwɪ.ˈdeɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 585 | `litigation-n` | litigation | L | `/ˌlɪ.tə.ˈɡeɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 586 | `logistical-adj` | logistical | L | `/lə.ˈdʒɪ.stɪ.kəl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 587 | `logistics-n` | logistics | L | `/ləˈdʒɪs.tɪks/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 588 | `loyalty-n` | loyalty | L | `/ˈlɔɪ.əl.ti/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 589 | `luggage-n` | luggage | L | `/ˈlʌɡ.ɪdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 590 | `main-adj` | main | M | `/meɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/meɪn/` / `/meɪn/` | — |
| 591 | `maintain-v` | maintain | M | `/meɪnˈteɪn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 592 | `maintenance-n` | maintenance | M | `/ˈmeɪn.tən.əns/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 593 | `maintenance-log-n` | maintenance log | M | `/ˈmeɪn.tən.əns lɔːɡ/` | `HOLD_SOURCE_CONFLICT` | — | — | CLOTH_OR_THOUGHT_CHECK, COMPOUND_OR_HYPHENATED |
| 594 | `majority-n` | majority | M | `/məˈdʒɔːr.ə.ti/` | `VERIFIED_FIELD_ERROR` | both | `/məˈdʒɒr.ə.ti/` / `/məˈdʒɔː.rə.t̬i/` | US_STYLE_PREVOWEL_RHOTIC |
| 595 | `malfunction-nv` | malfunction | M | `/ˌmælˈfʌŋk.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 596 | `manage-v` | manage | M | `/ˈmæn.ɪdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 597 | `mandate-n` | mandate | M | `/ˈmæn.ˌdeɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, MULTI_SENSE_HOMOGRAPH_RISK |
| 598 | `manifest-n` | manifest | M | `/ˈmæn.ə.fest/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 599 | `manual-n` | manual | M | `/ˈmæn.ju.əl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 600 | `masonry-n` | masonry | M | `/ˈmeɪ.sən.ri/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 601 | `massive-adj` | massive | M | `/ˈmæs.ɪv/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 602 | `material-n` | material | M | `/məˈtɪr.i.əl/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/məˈtɪə.ri.əl/` / `/məˈtɪr.i.əl/` | US_STYLE_PREVOWEL_RHOTIC, MULTI_SENSE_HOMOGRAPH_RISK |
| 603 | `maximize-v` | maximize | M | `/ˈmæk.sə.maɪz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 604 | `mediation-n` | mediation | M | `/ˌmi.di.ˈeɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 605 | `menu-n` | menu | M | `/ˈmen.juː/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 606 | `method-n` | method | M | `/ˈmeθ.əd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 607 | `minimize-v` | minimize | M | `/ˈmɪn.ə.maɪz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 608 | `minimum-n` | minimum | M | `/ˈmɪn.ə.məm/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 609 | `minute-n` | minute | M | `/ˈmɪn.ɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 610 | `misstatement-n` | misstatement | M | `/ˌmɪsˈsteɪt.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 611 | `mitigate-v` | mitigate | M | `/ˈmɪ.tə.ˌɡeɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 612 | `monthly-adjadv` | monthly | M | `/ˈmʌnθ.li/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 613 | `moratorium-n` | moratorium | M | `/ˌmɔ.rə.ˈtɔ.ri.əm/` | `VERIFIED_FIELD_ERROR` | both | `/ˌmɒr.əˈtɔː.ri.əm/` / `/ˌmɔːr.əˈtɔːr.i.əm/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT, US_STYLE_PREVOWEL_RHOTIC |
| 614 | `naive-adj` | naive | N | `/naɪˈiːv/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 615 | `native-adj` | native | N | `/ˈneɪ.tɪv/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 616 | `navigate-v` | navigate | N | `/ˈnæv.ɪ.ɡeɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 617 | `neat-adj` | neat | N | `/niːt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 618 | `necessarily-adv` | necessarily | N | `/ˌne.sə.ˈse.rə.li/` | `VERIFIED_FIELD_ERROR` | both | `/nes.əˈser.əl.i/` / `/nes.əˈser.əl.i/` | MISPLACED_DOT_BEFORE_STRESS, US_STYLE_PREVOWEL_RHOTIC |
| 619 | `necessity-n` | necessity | N | `/nəˈses.ə.ti/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 620 | `neglect-v` | neglect | N | `/nɪˈɡlekt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 621 | `negligence-n` | negligence | N | `/ˈneɡ.lə.dʒəns/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 622 | `negligible-adj` | negligible | N | `/ˈneɡ.lə.dʒə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 623 | `net-income-n` | net income | N | `/ˌnet ˈɪn.kʌm/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 624 | `neutral-adj` | neutral | N | `/ˈnuː.trəl/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈnjuː.trəl/` / `/ˈnuː.trəl/` | YOD_DROPPING_CANDIDATE |
| 625 | `objective-n` | objective | O | `/əbˈdʒek.tɪv/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 626 | `oblige-v` | oblige | O | `/əˈblaɪdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 627 | `obtain-v` | obtain | O | `/əbˈteɪn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 628 | `occasion-n` | occasion | O | `/əˈkeɪ.ʒən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 629 | `offend-v` | offend | O | `/əˈfend/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 630 | `offsite-adj` | offsite | O | `/ˌɔːfˈsaɪt/` | `HOLD_SOURCE_CONFLICT` | — | — | CLOTH_OR_THOUGHT_CHECK |
| 631 | `outcome-n` | outcome | O | `/ˈaʊt.kʌm/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 632 | `outlay-n` | outlay | O | `/ˈaʊt.leɪ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 633 | `outlook-n` | outlook | O | `/ˈaʊt.lʊk/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 634 | `outstanding-adj` | outstanding | O | `/ˌaʊt.ˈstæn.dɪŋ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, TRAP_BATH_ASH_CANDIDATE |
| 635 | `package-nv` | package | P | `/ˈpæk.ɪdʒ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 636 | `packaging-n` | packaging | P | `/ˈpæk.ɪ.dʒɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 637 | `packaging-line-n` | packaging line | P | `/ˈpæk.ɪ.dʒɪŋ ˌlaɪn/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 638 | `packing-list-n` | packing list | P | `/ˈpæk.ɪŋ lɪst/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED |
| 639 | `pact-n` | pact | P | `/pækt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 640 | `pallet-n` | pallet | P | `/ˈpæl.ɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 641 | `pamphlet-n` | pamphlet | P | `/ˈpæm.flət/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 642 | `panel-n` | panel | P | `/ˈpæn.əl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 643 | `parallel-adj` | parallel | P | `/ˈper.ə.lel/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈpær.ə.lel/` / `/ˈper.ə.lel/` | US_STYLE_PREVOWEL_RHOTIC |
| 644 | `paramount-adj` | paramount | P | `/ˈper.ə.maʊnt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈpær.ə.maʊnt/` / `/ˈper.ə.maʊnt/` | US_STYLE_PREVOWEL_RHOTIC |
| 645 | `parental-leave-n` | parental leave | P | `/pəˌren.təl ˈliːv/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 646 | `patronage-n` | patronage | P | `/ˈpæt.rə.nɪdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 647 | `pay-raise-n` | pay raise | P | `/ˈpeɪ ˌreɪz/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 648 | `pay-stub-n` | pay stub | P | `/peɪ stʌb/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED, NO_STRESS_MULTISYLLABLE |
| 649 | `payable-adj` | payable | P | `/ˈpeɪ.ə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 650 | `payee-n` | payee | P | `/ˌpeɪ.ˈi/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 651 | `payment-n` | payment | P | `/ˈpeɪ.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 652 | `penalty-n` | penalty | P | `/ˈpe.nəl.ti/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 653 | `pending-adj` | pending | P | `/ˈpen.dɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 654 | `penetrate-v` | penetrate | P | `/ˈpen.ə.treɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 655 | `pension-n` | pension | P | `/ˈpenʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 656 | `perishable-adj` | perishable | P | `/ˈpe.rɪ.ʃə.bəl/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˈper.ɪ.ʃə.bəl/` / `/ˈper.ɪ.ʃə.bəl/` | US_STYLE_PREVOWEL_RHOTIC |
| 657 | `placement-n` | placement | P | `/ˈpleɪ.smənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 658 | `plumbing-n` | plumbing | P | `/ˈplʌm.ɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 659 | `point-of-sale-n` | point of sale | P | `/ˌpɔɪnt əv ˈseɪl/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˌpɔɪnt əv ˈseɪl/` / `/ˌpɔɪnt əv ˈseɪl/` | COMPOUND_OR_HYPHENATED |
| 660 | `pollution-n` | pollution | P | `/pəˈluː.ʃən/` | `VERIFIED_IDENTICAL_VALID` | — | `/pəˈluː.ʃən/` / `/pəˈluː.ʃən/` | YOD_DROPPING_CANDIDATE |
| 661 | `position-n` | position | P | `/pəˈzɪʃ.ən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 662 | `potential-adj` | potential | P | `/pəˈten.ʃəl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 663 | `precaution-n` | precaution | P | `/pri.ˈkɔ.ʃən/` | `VERIFIED_FIELD_ERROR` | both | `/prɪˈkɔː.ʃən/` / `/prɪˈkɑː.ʃən/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT |
| 664 | `premise-n` | premise | P | `/ˈprem.ɪs/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 665 | `premises-n` | premises | P | `/ˈprem.ɪ.sɪz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 666 | `premium-n` | premium | P | `/ˈpri.mi.əm/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 667 | `prepayment-n` | prepayment | P | `/ˌpriːˈpeɪ.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 668 | `prerequisite-n` | prerequisite | P | `/ˌpriːˈrek.wə.zɪt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌpriːˈrek.wɪ.zɪt/` / `/ˌpriːˈrek.wə.zɪt/` | — |
| 669 | `prescribe-v` | prescribe | P | `/prɪˈskraɪb/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 670 | `prescription-n` | prescription | P | `/prɪˈskrɪp.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 671 | `preside-v` | preside | P | `/prɪˈzaɪd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 672 | `pretax-adj` | pretax | P | `/ˌpriˈtæks/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 673 | `prevent-v` | prevent | P | `/prɪˈvent/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 674 | `preventive-maintenance-n` | preventive maintenance | P | `/prɪˌven.tɪv ˈmeɪn.tə.nəns/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 675 | `previous-adj` | previous | P | `/ˈpriː.vi.əs/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 676 | `price-tag-n` | price tag | P | `/ˈpraɪs ˌtæɡ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 677 | `prioritize-v` | prioritize | P | `/praɪˈɔːr.ə.taɪz/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/praɪˈɒr.ɪ.taɪz/` / `/praɪˈɔːr.ə.taɪz/` | US_STYLE_PREVOWEL_RHOTIC |
| 678 | `priority-n` | priority | P | `/praɪ.ˈɔ.rə.ti/` | `VERIFIED_FIELD_ERROR` | both | `/praɪˈɒr.ə.ti/` / `/praɪˈɔːr.ə.t̬i/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT, US_STYLE_PREVOWEL_RHOTIC |
| 679 | `professional-adj` | professional | P | `/prəˈfeʃ.ən.əl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 680 | `proficiency-n` | proficiency | P | `/prə.ˈfɪ.ʃən.si/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 681 | `projection-n` | projection | P | `/prəˈdʒekʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 682 | `prolong-v` | prolong | P | `/prə.ˈlɔŋ/` | `VERIFIED_FIELD_ERROR` | both | `/prəˈlɒŋ/` / `/prəˈlɑːŋ/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT |
| 683 | `prolonged-adj` | prolonged | P | `/prə.ˈlɔŋd/` | `VERIFIED_FIELD_ERROR` | both | `/prəˈlɒŋd/` / `/prəˈlɑːŋd/` | MISPLACED_DOT_BEFORE_STRESS, BARE_OPEN_O_MISSING_LENGTH_OR_LOT |
| 684 | `protective-n` | protective | P | `/prəˈtek.tɪv/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 685 | `provision-n` | provision | P | `/prə.ˈvɪ.ʒən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 686 | `provisional-adj` | provisional | P | `/prə.ˈvɪ.ʒə.nəl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 687 | `provisionally-adv` | provisionally | P | `/prəˈvɪʒ.ən.əl.i/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 688 | `punctual-adj` | punctual | P | `/ˈpʌŋk.tʃu.əl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 689 | `punctuality-n` | punctuality | P | `/ˌpʌŋk.tʃu.ˈæ.lɪ.ti/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK |
| 690 | `radical-adj` | radical | R | `/ˈræd.ɪ.kəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 691 | `rail-n` | rail | R | `/reɪl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 692 | `rainfall-n` | rainfall | R | `/ˈreɪn.fɔːl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 693 | `raise-v` | raise | R | `/reɪz/` | `VERIFIED_IDENTICAL_VALID` | — | `/reɪz/` / `/reɪz/` | — |
| 694 | `random-adj` | random | R | `/ˈræn.dəm/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 695 | `range-v` | range | R | `/reɪndʒ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 696 | `rank-n` | rank | R | `/ræŋk/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 697 | `rapid-adj` | rapid | R | `/ˈræp.ɪd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 698 | `rate-v` | rate | R | `/reɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 699 | `rational-adj` | rational | R | `/ˈræʃ.ən.əl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 700 | `raw-adj` | raw | R | `/rɔː/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 701 | `reach-v` | reach | R | `/riːtʃ/` | `VERIFIED_IDENTICAL_VALID` | — | `/riːtʃ/` / `/riːtʃ/` | — |
| 702 | `react-v` | react | R | `/riˈækt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 703 | `readily-adv` | readily | R | `/ˈred.əl.i/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 704 | `real-estate-agent-n` | real estate agent | R | `/ˈriːl ɪˌsteɪt ˌeɪ.dʒənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 705 | `reallocate-v` | reallocate | R | `/ˌriːˈæl.ə.keɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 706 | `reasonable-adj` | reasonable | R | `/ˈriː.zən.ə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 707 | `rebate-n` | rebate | R | `/ˈribeɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 708 | `rebook-v` | rebook | R | `/ri.ˈbʊk/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 709 | `receipt-n` | receipt | R | `/rɪˈsiːt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 710 | `receivable-adj` | receivable | R | `/rɪ.ˈsi.və.bəl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 711 | `recent-adj` | recent | R | `/ˈriː.sənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 712 | `recipient-n` | recipient | R | `/rɪˈsɪp.i.ənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 713 | `reclaim-v` | reclaim | R | `/rɪˈkleɪm/` | `VERIFIED_IDENTICAL_VALID` | — | `/rɪˈkleɪm/` / `/rɪˈkleɪm/` | — |
| 714 | `recommend-v` | recommend | R | `/ˌrek.əˈmend/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 715 | `reconcile-v` | reconcile | R | `/ˈrek.ən.saɪl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 716 | `reconciliation-n` | reconciliation | R | `/ˌre.kən.ˌsɪ.li.ˈeɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 717 | `recruit-v` | recruit | R | `/rɪˈkruːt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 718 | `recruitment-n` | recruitment | R | `/rɪˈkruːt.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 719 | `rectify-v` | rectify | R | `/ˈrek.tə.faɪ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 720 | `recycle-n` | recycle | R | `/ˌriːˈsaɪ.kəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 721 | `redemption-n` | redemption | R | `/rɪˈdemp.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 722 | `redundancy-n` | redundancy | R | `/rɪ.ˈdʌn.dən.si/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 723 | `redundant-adj` | redundant | R | `/rɪ.ˈdʌn.dənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 724 | `refund-v` | refund | R | `/ˈriː.fʌnd/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 725 | `registration-n` | registration | R | `/ˌredʒ.əˈstreɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 726 | `regulation-n` | regulation | R | `/ˌreɡ.jəˈleɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 727 | `reject-v` | reject | R | `/rɪˈdʒekt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 728 | `release-v` | release | R | `/rɪˈliːs/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 729 | `reliability-n` | reliability | R | `/rɪˌlaɪ.əˈbɪl.ə.ti/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 730 | `reliable-adj` | reliable | R | `/rɪˈlaɪ.ə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 731 | `remain-v` | remain | R | `/rɪˈmeɪn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 732 | `remediation-n` | remediation | R | `/rɪˌmiː.diˈeɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 733 | `remind-v` | remind | R | `/rɪˈmaɪnd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 734 | `remit-v` | remit | R | `/rɪˈmɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 735 | `renew-v` | renew | R | `/rɪ.ˈnu/` | `VERIFIED_FIELD_ERROR` | both | `/rɪˈnjuː/` / `/rɪˈnuː/` | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK, YOD_DROPPING_CANDIDATE |
| 736 | `renewal-n` | renewal | R | `/rɪ.ˈnu.əl/` | `VERIFIED_FIELD_ERROR` | both | `/rɪˈnjuː.əl/` / `/rɪˈnuː.əl/` | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK, YOD_DROPPING_CANDIDATE |
| 737 | `renovate-v` | renovate | R | `/ˈren.ə.veɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 738 | `renovation-n` | renovation | R | `/ˌren.əˈveɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 739 | `repayment-n` | repayment | R | `/riˈpeɪmənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 740 | `replace-v` | replace | R | `/rɪˈpleɪs/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 741 | `replacement-n` | replacement | R | `/rɪ.ˈpleɪ.smənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 742 | `replenish-v` | replenish | R | `/rɪˈplen.ɪʃ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 743 | `replenishment-n` | replenishment | R | `/rɪˈplen.ɪʃ.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 744 | `repossession-n` | repossession | R | `/ˌriː.pəˈzeʃ.ən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 745 | `request-v` | request | R | `/rɪˈkwest/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 746 | `requisition-n` | requisition | R | `/ˌre.kwə.ˈzɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 747 | `reschedule-v` | reschedule | R | `/ri.ˈske.dʒul/` | `VERIFIED_FIELD_ERROR` | both | `/ˌriːˈʃedʒ.uːl/` / `/ˌriːˈskedʒ.uːl/` | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK |
| 748 | `rescind-v` | rescind | R | `/rɪˈsɪnd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 749 | `resign-v` | resign | R | `/rɪˈzaɪn/` | `VERIFIED_IDENTICAL_VALID` | — | `/rɪˈzaɪn/` / `/rɪˈzaɪn/` | — |
| 750 | `resignation-n` | resignation | R | `/ˌrez.ɪɡˈneɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 751 | `resolution-n` | resolution | R | `/ˌre.zə.ˈlu.ʃən/` | `VERIFIED_FIELD_ERROR` | both | `/ˌrez.əˈluː.ʃən/` / `/ˌrez.əˈluː.ʃən/` | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK, YOD_DROPPING_CANDIDATE |
| 752 | `retail-n` | retail | R | `/ˈriː.teɪl/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 753 | `retain-v` | retain | R | `/rɪˈteɪn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 754 | `retention-n` | retention | R | `/rɪˈten.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 755 | `retiree-n` | retiree | R | `/rɪˌtaɪəˈriː/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 756 | `retrieve-v` | retrieve | R | `/rɪˈtriːv/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 757 | `revaluation-n` | revaluation | R | `/riːˌvæljuːˈeɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 758 | `revalue-v` | revalue | R | `/ˌriːˈvæl.ju/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 759 | `review-v` | review | R | `/rɪˈvjuː/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 760 | `revise-v` | revise | R | `/rɪˈvaɪz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 761 | `revision-n` | revision | R | `/ri.ˈvɪ.ʒən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 762 | `revocation-n` | revocation | R | `/re.vəˈkeɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 763 | `risk-v` | risk | R | `/rɪsk/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 764 | `roof-inspection-n` | roof inspection | R | `/ruːf ɪnˈspek.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 765 | `roof-leak-n` | roof leak | R | `/ruːf liːk/` | `HOLD_SOURCE_CONFLICT` | — | — | COMPOUND_OR_HYPHENATED, NO_STRESS_MULTISYLLABLE |
| 766 | `roofing-n` | roofing | R | `/ˈru.fɪŋ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 767 | `room-upgrade-n` | room upgrade | R | `/ruːm ˈʌp.ɡreɪd/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 768 | `round-trip-adj` | round-trip | R | `/ˌraʊnd ˈtrɪp/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 769 | `route-n` | route | R | `/ruːt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 770 | `routinely-adv` | routinely | R | `/ruːˈtiːn.li/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 771 | `safety-n` | safety | S | `/ˈseɪf.ti/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 772 | `safety-inspection-n` | safety inspection | S | `/ˈseɪf.ti ɪnˈspek.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 773 | `sales-tax-n` | sales tax | S | `/ˈseɪlz ˌtæks/` | `VERIFIED_IDENTICAL_VALID` | — | `/ˈseɪlz ˌtæks/` / `/ˈseɪlz ˌtæks/` | COMPOUND_OR_HYPHENATED |
| 774 | `salient-adj` | salient | S | `/ˈseɪ.li.ənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 775 | `salvage-v` | salvage | S | `/ˈsæl.vɪdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 776 | `sanction-n` | sanction | S | `/ˈsæŋk.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 777 | `sanitation-n` | sanitation | S | `/ˌsæn.əˈteɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 778 | `sanitize-n` | sanitize | S | `/ˈsæn.ə.taɪz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 779 | `savings-account-n` | savings account | S | `/ˈseɪ.vɪŋz əˌkaʊnt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 780 | `scale-n` | scale | S | `/skeɪl/` | `VERIFIED_IDENTICAL_VALID` | — | `/skeɪl/` / `/skeɪl/` | — |
| 781 | `scan-v` | scan | S | `/skæn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 782 | `scrap-nv` | scrap | S | `/skræp/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 783 | `screen-v` | screen | S | `/skriːn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 784 | `seal-v` | seal | S | `/siːl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 785 | `seat-assignment-n` | seat assignment | S | `/siːt əˈsaɪn.mənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 786 | `security-n` | security | S | `/sɪk.ˈjʊ.rə.ti/` | `VERIFIED_FIELD_ERROR` | both | `/sɪˈkjʊə.rə.ti/` / `/səˈkjʊr.ə.t̬i/` | MISPLACED_DOT_BEFORE_STRESS, US_STYLE_PREVOWEL_RHOTIC |
| 787 | `segment-n` | segment | S | `/ˈseɡ.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 788 | `select-v` | select | S | `/səˈlekt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 789 | `sensitive-adj` | sensitive | S | `/ˈsen.sə.tɪv/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 790 | `session-n` | session | S | `/ˈseʃ.ən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 791 | `settlement-n` | settlement | S | `/ˈsetəlmənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 792 | `severance-pay-n` | severance pay | S | `/ˈsev.ər.əns peɪ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 793 | `shipment-n` | shipment | S | `/ˈʃɪp.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 794 | `shipment-tracking-n` | shipment tracking | S | `/ˈʃɪp.mənt ˌtræk.ɪŋ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 795 | `shipping-n` | shipping | S | `/ˈʃɪ.pɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 796 | `shuttle-n` | shuttle | S | `/ˈʃʌ.təl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 797 | `shuttle-bus-n` | shuttle bus | S | `/ˈʃʌt.əl bʌs/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 798 | `sick-leave-n` | sick leave | S | `/ˈsɪk ˌliːv/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 799 | `significant-adj` | significant | S | `/sɪɡˈnɪf.ɪ.kənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 800 | `site-inspection-n` | site inspection | S | `/saɪt ɪnˈspek.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 801 | `situation-n` | situation | S | `/ˌsɪtʃ.uˈeɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 802 | `skill-n` | skill | S | `/skɪl/` | `VERIFIED_IDENTICAL_VALID` | — | `/skɪl/` / `/skɪl/` | — |
| 803 | `solicit-v` | solicit | S | `/səˈlɪs.ɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 804 | `solicitation-n` | solicitation | S | `/səˌlɪs.əˈteɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 805 | `solution-n` | solution | S | `/səˈluː.ʃən/` | `VERIFIED_IDENTICAL_VALID` | — | `/səˈluː.ʃən/` / `/səˈluː.ʃən/` | YOD_DROPPING_CANDIDATE |
| 806 | `spacious-adj` | spacious | S | `/ˈspeɪ.ʃəs/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 807 | `specific-adj` | specific | S | `/spəˈsɪf.ɪk/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 808 | `specification-n` | specification | S | `/ˌspes.ə.fəˈkeɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 809 | `specify-v` | specify | S | `/ˈspe.sə.ˌfaɪ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 810 | `staffing-n` | staffing | S | `/ˈstæf.ɪŋ/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈstɑː.fɪŋ/` / `/ˈstæf.ɪŋ/` | TRAP_BATH_ASH_CANDIDATE |
| 811 | `statement-n` | statement | S | `/ˈsteɪt.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 812 | `stipulate-v` | stipulate | S | `/ˈstɪp.jə.leɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 813 | `stipulation-n` | stipulation | S | `/ˌstɪp.jəˈleɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 814 | `streamline-v` | streamline | S | `/ˈstriːm.laɪn/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 815 | `stringent-adj` | stringent | S | `/ˈstrɪn.dʒənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 816 | `structural-damage-n` | structural damage | S | `/ˈstrʌk.tʃər.əl ˈdæm.ɪdʒ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 817 | `subcontracting-n` | subcontracting | S | `/ˌsʌbkənˈtræktɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 818 | `submission-n` | submission | S | `/səb.ˈmɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 819 | `submit-v` | submit | S | `/səbˈmɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 820 | `subscribe-v` | subscribe | S | `/səb.ˈskraɪb/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 821 | `subscription-n` | subscription | S | `/səb.ˈskrɪp.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 822 | `subsequent-adj` | subsequent | S | `/ˈsʌb.sɪ.kwənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 823 | `subsidize-v` | subsidize | S | `/ˈsʌb.sə.daɪz/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 824 | `subsidy-n` | subsidy | S | `/ˈsʌbsədi/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 825 | `substantial-adj` | substantial | S | `/səbˈstæn.ʃəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 826 | `substantially-adv` | substantially | S | `/səbˈstæn.ʃəl.i/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 827 | `succession-n` | succession | S | `/səkˈseʃ.ən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 828 | `succession-planning-n` | succession planning | S | `/səkˈseʃ.ən ˈplæn.ɪŋ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 829 | `sufficient-adj` | sufficient | S | `/sə.ˈfɪ.ʃənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 830 | `sufficiently-adv` | sufficiently | S | `/sə.ˈfɪ.ʃənt.li/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 831 | `suggest-v` | suggest | S | `/səˈdʒest/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 832 | `suite-n` | suite | S | `/swiːt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 833 | `supply-v` | supply | S | `/səˈplaɪ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 834 | `supply-chain-n` | supply chain | S | `/səˈplaɪ ˌtʃeɪn/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 835 | `suspend-v` | suspend | S | `/sə.ˈspend/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/səˈspend/` / `/səˈspend/` | MISPLACED_DOT_BEFORE_STRESS |
| 836 | `suspension-n` | suspension | S | `/sə.ˈspen.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 837 | `sustain-v` | sustain | S | `/sə.ˈsteɪn/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 838 | `sustainability-n` | sustainability | S | `/sə.ˌsteɪ.nə.ˈbɪ.lɪ.ti/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 839 | `sustainable-adj` | sustainable | S | `/səˈsteɪ.nə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 840 | `symptom-n` | symptom | S | `/ˈsɪmp.təm/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 841 | `system-backup-n` | system backup | S | `/ˈsɪs.təm ˈbæk.ʌp/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 842 | `tackle-v` | tackle | T | `/ˈtæk.əl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 843 | `tactic-n` | tactic | T | `/ˈtæk.tɪk/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 844 | `talent-n` | talent | T | `/ˈtæl.ənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 845 | `tangible-adj` | tangible | T | `/ˈtæn.dʒə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 846 | `tariff-n` | tariff | T | `/ˈter.ɪf/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈtær.ɪf/` / `/ˈter.ɪf/` | US_STYLE_PREVOWEL_RHOTIC |
| 847 | `tax-n` | tax | T | `/tæks/` | `VERIFIED_IDENTICAL_VALID` | — | `/tæks/` / `/tæks/` | — |
| 848 | `tax-avoidance-n` | tax avoidance | T | `/ˈtæks əˌvɔɪ.dəns/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | TRAP_BATH_ASH_CANDIDATE, COMPOUND_OR_HYPHENATED |
| 849 | `tax-base-n` | tax base | T | `/ˈtæks ˌbeɪs/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 850 | `tax-credit-n` | tax credit | T | `/ˈtæks ˌkred.ɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 851 | `tax-evasion-n` | tax evasion | T | `/ˈtæks ɪˌveɪ.ʒən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 852 | `tax-exemption-n` | tax exemption | T | `/tæks ɪɡˈzemp.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 853 | `tax-haven-n` | tax haven | T | `/ˈtæks ˌheɪ.vən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 854 | `tax-relief-n` | tax relief | T | `/ˈtæks rɪˌliːf/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 855 | `taxable-adj` | taxable | T | `/ˈtæk.sə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 856 | `taxation-n` | taxation | T | `/tækˈseɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 857 | `technical-adj` | technical | T | `/ˈtek.nɪ.kəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 858 | `technician-n` | technician | T | `/tekˈnɪʃ.ən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 859 | `technique-n` | technique | T | `/tekˈniːk/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 860 | `tedious-adj` | tedious | T | `/ˈtiː.di.əs/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 861 | `tenant-n` | tenant | T | `/ˈten.ənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 862 | `throughput-n` | throughput | T | `/ˈθruː.pʊt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 863 | `ticketing-n` | ticketing | T | `/ˈtɪ.kə.tɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 864 | `timely-adj` | timely | T | `/ˈtaɪm.li/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 865 | `timesheet-n` | timesheet | T | `/ˈtaɪm.ʃiːt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 866 | `trade-v` | trade | T | `/treɪd/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 867 | `trade-agreement-n` | trade agreement | T | `/treɪd əˈɡriː.mənt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 868 | `training-n` | training | T | `/ˈtreɪ.nɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 869 | `transact-v` | transact | T | `/træn.ˈzækt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 870 | `transaction-n` | transaction | T | `/trænˈzæk.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 871 | `transit-n` | transit | T | `/ˈtræn.zɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 872 | `transition-n` | transition | T | `/trænˈzɪʃ.ən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 873 | `transparency-n` | transparency | T | `/trænˈsperənsi/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/trænˈspær.ən.si/` / `/trænˈsper.ən.si/` | US_STYLE_PREVOWEL_RHOTIC |
| 874 | `treatment-n` | treatment | T | `/ˈtriːt.mənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 875 | `trend-n` | trend | T | `/trend/` | `VERIFIED_IDENTICAL_VALID` | — | `/trend/` / `/trend/` | — |
| 876 | `troubleshoot-v` | troubleshoot | T | `/ˈtrʌ.bəl.ˌʃut/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK |
| 877 | `troubleshooting-n` | troubleshooting | T | `/ˈtrʌ.bəl.ˌʃu.tɪŋ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK |
| 878 | `trustee-n` | trustee | T | `/ˌtrʌsˈtiː/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 879 | `ultimate-adj` | ultimate | U | `/ˈʌl.tɪ.mət/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 880 | `unable-adj` | unable | U | `/ʌnˈeɪ.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 881 | `unanimous-adj` | unanimous | U | `/juˈnæn.ə.məs/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 882 | `unanimously-adv` | unanimously | U | `/juːˈnæn.ə.məs.li/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 883 | `unbiased-adj` | unbiased | U | `/ˌʌn.ˈbaɪ.əst/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 884 | `unique-adj` | unique | U | `/juːˈniːk/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 885 | `unite-v` | unite | U | `/juːˈnaɪt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 886 | `upcoming-adj` | upcoming | U | `/ˈʌpˌkʌm.ɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 887 | `update-nv` | update | U | `/ʌpˈdeɪt/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 888 | `upgrade-v` | upgrade | U | `/ʌpˈɡreɪd/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 889 | `utilization-n` | utilization | U | `/ˌju.tə.lə.ˈzeɪ.ʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK |
| 890 | `utilize-v` | utilize | U | `/ˈju.tə.ˌlaɪz/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS, BARE_U_CHECK |
| 891 | `vacancy-n` | vacancy | V | `/ˈveɪ.kən.si/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 892 | `vacant-adj` | vacant | V | `/ˈveɪ.kənt/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 893 | `valid-adj` | valid | V | `/ˈvæl.ɪd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 894 | `valuable-adj` | valuable | V | `/ˈvæl.jə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 895 | `valuation-n` | valuation | V | `/ˌvæljuˈeɪʃən/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | BARE_U_CHECK |
| 896 | `value-v` | value | V | `/ˈvæl.juː/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 897 | `vanish-v` | vanish | V | `/ˈvæn.ɪʃ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 898 | `variable-adj` | variable | V | `/ˈver.i.ə.bəl/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈveə.ri.ə.bəl/` / `/ˈver.i.ə.bəl/` | US_STYLE_PREVOWEL_RHOTIC |
| 899 | `various-adj` | various | V | `/ˈver.i.əs/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈveə.ri.əs/` / `/ˈver.i.əs/` | US_STYLE_PREVOWEL_RHOTIC |
| 900 | `vehicle-n` | vehicle | V | `/ˈviː.ə.kəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 901 | `ventilation-n` | ventilation | V | `/ˌven.təˈleɪ.ʃən/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 902 | `ventilation-system-n` | ventilation system | V | `/ˌven.təˈleɪ.ʃən ˈsɪs.təm/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 903 | `venue-n` | venue | V | `/ˈven.juː/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 904 | `verifiable-adj` | verifiable | V | `/ˈve.rə.ˌfaɪ.ə.bəl/` | `VERIFIED_FIELD_ERROR` | both | `/ˈver.ɪ.faɪ.ə.bəl/` / `/ˌver.əˈfaɪ.ə.bəl/` | MISPLACED_DOT_BEFORE_STRESS, US_STYLE_PREVOWEL_RHOTIC |
| 905 | `verification-n` | verification | V | `/ˌve.rə.fə.ˈkeɪ.ʃən/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˌver.ɪ.fɪˈkeɪ.ʃən/` / `/ˌver.ə.fəˈkeɪ.ʃən/` | MISPLACED_DOT_BEFORE_STRESS, US_STYLE_PREVOWEL_RHOTIC |
| 906 | `verify-v` | verify | V | `/ˈver.ə.faɪ/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈver.ɪ.faɪ/` / `/ˈver.ə.faɪ/` | US_STYLE_PREVOWEL_RHOTIC |
| 907 | `vest-v` | vest | V | `/vest/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 908 | `vested-adj` | vested | V | `/ˈve.stɪd/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 909 | `viability-n` | viability | V | `/vaɪ.ə.ˈbɪ.lə.ti/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MISPLACED_DOT_BEFORE_STRESS |
| 910 | `viable-adj` | viable | V | `/ˈvaɪ.ə.bəl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 911 | `visa-n` | visa | V | `/ˈvi.zə/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 912 | `voicemail-n` | voicemail | V | `/ˈvɔɪs.meɪl/` | `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` | — | `/ˈvɔɪ.s.meɪl/` / `/ˈvɔɪ.s.meɪl/` | — |
| 913 | `wage-n` | wage | W | `/weɪdʒ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 914 | `waive-v` | waive | W | `/weɪv/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 915 | `warrant-v` | warrant | W | `/ˈwɔːr.ənt/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈwɒr.ənt/` / `/ˈwɔːr.ənt/` | US_STYLE_PREVOWEL_RHOTIC |
| 916 | `warranty-claim-n` | warranty claim | W | `/ˈwɔːr.ən.ti kleɪm/` | `HOLD_SOURCE_CONFLICT` | — | — | US_STYLE_PREVOWEL_RHOTIC, COMPOUND_OR_HYPHENATED |
| 917 | `waste-v` | waste | W | `/weɪst/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 918 | `waybill-n` | waybill | W | `/ˈweɪ.bɪl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 919 | `wealth-n` | wealth | W | `/welθ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 920 | `weekday-n` | weekday | W | `/ˈwiːk.deɪ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 921 | `wellness-n` | wellness | W | `/ˈwel.nəs/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 922 | `widespread-adj` | widespread | W | `/ˈwaɪd.spred/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 923 | `willing-adj` | willing | W | `/ˈwɪl.ɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 924 | `wiring-n` | wiring | W | `/ˈwaɪ.rɪŋ/` | `VERIFIED_FIELD_ERROR` | phonetic.uk | `/ˈwaɪə.rɪŋ/` / `/ˈwaɪr.ɪŋ/` | US_STYLE_PREVOWEL_RHOTIC |
| 925 | `withdraw-v` | withdraw | W | `/wɪðˈdrɔː/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 926 | `withdrawal-n` | withdrawal | W | `/wɪðˈdrɔː.əl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 927 | `within-adv` | within | W | `/wɪˈðɪn/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 928 | `withstand-v` | withstand | W | `/wɪðˈstænd/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | TRAP_BATH_ASH_CANDIDATE |
| 929 | `witness-v` | witness | W | `/ˈwɪt.nəs/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 930 | `xray-n` | X-ray | X | `/ˈeks.reɪ/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | COMPOUND_OR_HYPHENATED |
| 931 | `yield-nv` | yield | Y | `/jiːld/` | `SUSPICIOUS_POSSIBLE_COPY` | — | — | MULTI_SENSE_HOMOGRAPH_RISK |
| 932 | `yielding-adj` | yielding | Y | `/ˈjil.dɪŋ/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
| 933 | `zeal-n` | zeal | Z | `/ziːl/` | `UNVERIFIED_NO_DIRECT_SOURCE` | — | — | — |
