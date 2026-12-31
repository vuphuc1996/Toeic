# PHASE 6C.3.8.16G — 41 ORIGINAL SOURCE-CONFLICT RESOLUTION

**Status:** `PARTIAL_WITH_SOURCE_AND_SCHEMA_HOLDS`  
**Mode:** Controlled Source-Conflict Verification + Conditional Implementation  
**Date:** 2026-12-30  
**Authoritative Allowlist:** `docs/reports/PHASE_6C_3_8_16C_IDENTICAL_IPA_FORENSIC_AUDIT.json` → `idsByClassification.HOLD_SOURCE_CONFLICT` (`41` exact IDs)  

---

## 1. Executive Summary

Phase 6C.3.8.16G directly re-verified all **41** original `HOLD_SOURCE_CONFLICT` records from Phase 6C.3.8.16C against live Cambridge Dictionary (primary) and Oxford Learner's Dictionaries (secondary cross-check).

- **Disposition Formula:** `2 CORRECTED + 5 VERIFIED_NO_CHANGE + 6 HOLD_SCHEMA_REPRESENTATION + 3 HOLD_SOURCE_CONFLICT + 10 HOLD_NO_WRITTEN_IPA + 15 HOLD_NO_STANDALONE_ENTRY = 41`
- **Field Changes:** **2** records modified (**4** individual IPA field edits: **2** UK + **2** US; **0** UK-only, **0** US-only, **2** both fields; **2** records turned UK/US-distinct).
- **Shards Modified:** **2** (`K.json`, `O.json`); **24** unmodified (including `P.json`).
- **Manifest SHA-1:** `342b753c37b25810932a5269cc77ce62c0092061` → `0ebb8a167c4585481ab91d31c9f5dca4bda8cdcf`
- **`data/**` (92 files) SHA-256:** `d4d275df0ed701d483157ae25cb6d1f88106089f36e93ebc7d3869befae8900e` → `1ff96ebe2ed403f9fb144bd64d6b60864678a8781fc9ca44a57ea5b74dffc55b`
- **`data/vocabulary` (65 files) SHA-256:** `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` → `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588`
- **Verification:** `verify_data_integrity.mjs` **PASS**, `npm run build` **PASS**, `npm run lint` **PASS** (0 warnings, 0 errors), **28/28** QA suites **PASS**.
- **Recomputed 933-Record Aggregate:** `274 CORRECTED (407 field edits: 216 UK + 191 US) + 591 VERIFIED_NO_CHANGE + 68 HOLD = 933` (**0** duplicates, **0** omissions, **0** overlaps).

---

## 2. Exact 41-ID Allowlist & Source Reconciliation

- **Unique Allowlist IDs:** `41` (`0` drift vs Phase 16C `recordLedger933`)
- **Overlaps with ALL Protected Cohorts:** `0` (`valid206`, `variant48`, `waveA140`, `waveB158`, `waveC340`, `waveAHolds3`, `waveBHolds23`, `waveCHolds8`, `16A_16`, `16B_11`, `16B_vnc3`, `mandatoryHolds4`, `coerce-v`, `date-nv`)
- **Original Phase 16C Subtypes:** `16` `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY`, `19` `CAMBRIDGE_NO_WRITTEN_IPA`, `6` `MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD`
- **Cambridge Fetch Coverage:** `41/41` queried (`600ms` sequential delay, `0` HTTP 429s) — `0` with IPA blocks, `24` audio-only no written IPA, `14` redirected home, `3` no-IPA non-audio.
- **Oxford Cross-Check Coverage:** `43` URLs queried (`650ms` sequential delay, `0` HTTP 429s) — `0` HTTP 200 matches (35 non-heteronyms + 3 hyphenated alternates + 6 heteronyms).

---

## 3. Corrected Records (2 Records / 4 Field Edits)

| ID | Word | Shard | Old UK | Old US | New UK | New US | Source Evidence |
|---|---|---|---|---|---|---|---|
| `kickoff-n` | kickoff | `K.json` | `/ˈkɪk.ɔːf/` | `/ˈkɪk.ɔːf/` | `/ˈkɪk.ɒf/` | `/ˈkɪk.ɑːf/` | Phase 16C missed Cambridge cald4-us section. Live Cambridge cald4-us kickoff [noun] directly provides UK /ˈkɪk.ɒf/ and US /ˈkɪk.ɑːf/ (correcting runtime /ˈkɪk.ɔːf/; note cacd secondary US /ˈkɪkˌɔf/ documented). |
| `offsite-adj` | offsite | `O.json` | `/ˌɔːfˈsaɪt/` | `/ˌɔːfˈsaɪt/` | `/ˌɒfˈsaɪt/` | `/ˌɑːfˈsaɪt/` | Cambridge offsite redirects cleanly to the exact same standalone adjective headword off-site (off-site?q=offsite). Live Cambridge cald4 off-site [adjective, adverb] directly provides UK /ˌɒfˈsaɪt/ and US /ˌɑːfˈsaɪt/ (correcting runtime /ˌɔːfˈsaɪt/). |

---

## 4. Verified No-Change Records (5 Records)

| ID | Word | Shard | UK / US IPA | Verification Basis |
|---|---|---|---|---|
| `audit-trail-n` | audit trail | `A.json` | `/ˈɔː.dɪt treɪl/` | Cambridge CBED has audio only (no written IPA), but direct Oxford noun entry confirms UK & US /ˈɔːdɪt treɪl/, matching runtime /ˈɔː.dɪt treɪl/ identically. |
| `bill-of-lading-n` | bill of lading | `B.json` | `/ˌbɪl əv ˈleɪ.dɪŋ/` | Cambridge CBED has audio only (no written IPA), but direct Oxford noun entry confirms UK & US /ˌbɪl əv ˈleɪdɪŋ/, matching runtime /ˌbɪl əv ˈleɪ.dɪŋ/ identically. |
| `billable-adj` | billable | `B.json` | `/ˈbɪ.lə.bəl/` | Live Cambridge CBED confirms UK /ˈbɪləbl/ and Oxford confirms adjective UK & US /ˈbɪləbl/; matches runtime /ˈbɪ.lə.bəl/ under dot-boundary/syllabic-/l/ equivalence. |
| `checkup-n` | checkup | `C.json` | `/ˈtʃek.ʌp/` | Phase 16C missed Cambridge cald4-us section. Live Cambridge cald4-us checkup [noun] displays UK & US /ˈtʃek.ʌp/ (exact byte match with runtime); Oxford check-up [noun] confirms /ˈtʃek ʌp/. |
| `customs-n` | customs | `C.json` | `/ˈkʌs.təmz/` | Live Cambridge CBED confirms UK /ˈkʌstəmz/, CACD confirms US /ˈkʌs·təmz/, and Oxford confirms noun UK & US /ˈkʌstəmz/, matching runtime /ˈkʌs.təmz/ identically. |

---

## 5. Multi-POS & Schema Representation Findings (`6` `HOLD_SCHEMA_REPRESENTATION`)

The runtime dictionary renderer (`assets/js/modules/shared.js:314`) renders only a single top-level `phonetic.{us,uk}` pair per record:

```js
${esc(w.phonetic?.us||'')} ${w.phonetic?.uk&&w.phonetic.uk!==w.phonetic?.us?`· UK ${esc(w.phonetic.uk)}`:''}
```

No sense-level or POS-level IPA array exists in the dataset schema. The 6 heteronym records below cannot accurately represent distinct verb/noun/adjective stress or vowel reductions in a single `{us, uk}` field without splitting entries or changing the schema/UI (out of Phase 16G scope):

| ID | Word | POS | Senses | Current Runtime UK/US | Notes |
|---|---|---|---|---|---|
| `advocate-vn` | advocate | `v, n` | 2 | `/ˈæd.və.keɪt/` | Confirmed multi-POS heteronym in Cambridge & Oxford (verb:UK=/ˈæd.və.keɪt/,US=/ˈæd.və.keɪt/; noun:UK=/ˈæd.və.kət/,US=/ˈæd.və.kət/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| `affiliate-n` | affiliate | `n, v` | 2 | `/əˈfɪl.i.ət/` | Confirmed multi-POS heteronym in Cambridge & Oxford (verb:UK=/əˈfɪl.i.eɪt/,US=/əˈfɪl.i.eɪt/; noun:UK=/əˈfɪl.i.ət/,US=/əˈfɪl.i.ət/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| `aggregate-nv` | aggregate | `n, v` | 2 | `/ˈæɡ.rə.ɡət/` | Confirmed multi-POS heteronym in Cambridge & Oxford (noun:UK=/ˈæɡ.rɪ.ɡət/,US=/ˈæɡ.rə.ɡət/; adjective:UK=/ˈæɡ.rɪ.ɡət/,US=/ˈæɡ.rə.ɡət/; verb:UK=/ˈæɡ.rɪ.ɡeɪt/,US=/ˈæɡ.rə.ɡeɪt/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| `attribute-nv` | attribute | `v, n` | 2 | `/əˈtrɪb.juːt/` | Confirmed multi-POS heteronym in Cambridge & Oxford (noun:UK=/ˈæt.rɪ.bjuːt/,US=/ˈæt.rɪ.bjuːt/; noun:UK=/ˈætrɪbjuːt/,US=-; verb:UK=/əˈtrɪbjuːt/,US=-). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| `delegate-v` | delegate | `v, n` | 2 | `/ˈdel.ə.ɡeɪt/` | Confirmed multi-POS heteronym in Cambridge & Oxford (noun:UK=/ˈdel.ɪ.ɡət/,US=/ˈdel.ə.ɡət/; verb:UK=/ˈdel.ɪ.ɡeɪt/,US=/ˈdel.ə.ɡeɪt/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| `discount-nv` | discount | `n, v` | 2 | `/ˈdɪs.kaʊnt/` | Confirmed multi-POS heteronym in Cambridge & Oxford (noun:UK=/ˈdɪs.kaʊnt/,US=/ˈdɪs.kaʊnt/; verb:UK=/dɪˈskaʊnt/,US=/dɪˈskaʊnt/; adjective:UK=/ˈdɪs.kaʊnt/,US=/ˈdɪs.kaʊnt/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |

---

## 6. Full 41-Record Conflict Verification Ledger

| # | ID | Shard | Original 16C Subtype | Primary Conflict Type | Decision | Old UK / US | Final UK / US | Rationale |
|---|---|---|---|---|---|---|---|---|
| 1 | `access-badge-n` | `A.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ˈæk.ses bædʒ/` / `/ˈæk.ses bædʒ/` | `/ˈæk.ses bædʒ/` / `/ˈæk.ses bædʒ/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 2 | `access-panel-n` | `A.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ˈæk.ses ˈpæn.əl/` / `/ˈæk.ses ˈpæn.əl/` | `/ˈæk.ses ˈpæn.əl/` / `/ˈæk.ses ˈpæn.əl/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 3 | `accounts-payable-n` | `A.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `CAMBRIDGE_OXFORD_PRONUNCIATION_CONFLICT` | **`HOLD_SOURCE_CONFLICT`** | `/əˈkaʊnts ˈpeɪ.ə.bəl/` / `/əˈkaʊnts ˈpeɪ.ə.bəl/` | `/əˈkaʊnts ˈpeɪ.ə.bəl/` / `/əˈkaʊnts ˈpeɪ.ə.bəl/` | Cambridge CBED is audio-only (no written IPA); Oxford noun displays secondary+primary stress /əˌkaʊnts ˈpeɪəbl/ vs runtime double primary stress /əˈkaʊnts ˈpeɪ.ə.bəl/. |
| 4 | `accounts-receivable-n` | `A.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `CAMBRIDGE_OXFORD_PRONUNCIATION_CONFLICT` | **`HOLD_SOURCE_CONFLICT`** | `/əˈkaʊnts rɪˈsiː.və.bəl/` / `/əˈkaʊnts rɪˈsiː.və.bəl/` | `/əˈkaʊnts rɪˈsiː.və.bəl/` / `/əˈkaʊnts rɪˈsiː.və.bəl/` | Cambridge CBED is audio-only (no written IPA); Oxford noun displays secondary+primary stress /əˌkaʊnts rɪˈsiːvəbl/ vs runtime double primary stress /əˈkaʊnts rɪˈsiː.və.bəl/. |
| 5 | `accrued-interest-n` | `A.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/əˈkruːd ˈɪn.trəst/` / `/əˈkruːd ˈɪn.trəst/` | `/əˈkruːd ˈɪn.trəst/` / `/əˈkruːd ˈɪn.trəst/` | Cambridge entry displays pronunciation audio only without written IPA spans; Oxford returned HTTP 404. No fabricated transcription applied. |
| 6 | `advocate-vn` | `A.json` | `MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD` | `MULTI_POS_HETERONYM` | **`HOLD_SCHEMA_REPRESENTATION`** | `/ˈæd.və.keɪt/` / `/ˈæd.və.keɪt/` | `/ˈæd.və.keɪt/` / `/ˈæd.və.keɪt/` | Confirmed multi-POS heteronym in Cambridge & Oxford (verb:UK=/ˈæd.və.keɪt/,US=/ˈæd.və.keɪt/; noun:UK=/ˈæd.və.kət/,US=/ˈæd.və.kət/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| 7 | `affiliate-n` | `A.json` | `MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD` | `MULTI_POS_HETERONYM` | **`HOLD_SCHEMA_REPRESENTATION`** | `/əˈfɪl.i.ət/` / `/əˈfɪl.i.ət/` | `/əˈfɪl.i.ət/` / `/əˈfɪl.i.ət/` | Confirmed multi-POS heteronym in Cambridge & Oxford (verb:UK=/əˈfɪl.i.eɪt/,US=/əˈfɪl.i.eɪt/; noun:UK=/əˈfɪl.i.ət/,US=/əˈfɪl.i.ət/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| 8 | `agenda-item-n` | `A.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/əˈdʒen.də ˈaɪ.təm/` / `/əˈdʒen.də ˈaɪ.təm/` | `/əˈdʒen.də ˈaɪ.təm/` / `/əˈdʒen.də ˈaɪ.təm/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 9 | `aggregate-nv` | `A.json` | `MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD` | `MULTI_POS_HETERONYM` | **`HOLD_SCHEMA_REPRESENTATION`** | `/ˈæɡ.rə.ɡət/` / `/ˈæɡ.rə.ɡət/` | `/ˈæɡ.rə.ɡət/` / `/ˈæɡ.rə.ɡət/` | Confirmed multi-POS heteronym in Cambridge & Oxford (noun:UK=/ˈæɡ.rɪ.ɡət/,US=/ˈæɡ.rə.ɡət/; adjective:UK=/ˈæɡ.rɪ.ɡət/,US=/ˈæɡ.rə.ɡət/; verb:UK=/ˈæɡ.rɪ.ɡeɪt/,US=/ˈæɡ.rə.ɡeɪt/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| 10 | `aisle-seat-n` | `A.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/ˈaɪl siːt/` / `/ˈaɪl siːt/` | `/ˈaɪl siːt/` / `/ˈaɪl siːt/` | Cambridge entry lacks both written IPA spans and audio; Oxford returned HTTP 404. |
| 11 | `applicant-pool-n` | `A.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ˈæp.lɪ.kənt puːl/` / `/ˈæp.lɪ.kənt puːl/` | `/ˈæp.lɪ.kənt puːl/` / `/ˈæp.lɪ.kənt puːl/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 12 | `attribute-nv` | `A.json` | `MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD` | `MULTI_POS_HETERONYM` | **`HOLD_SCHEMA_REPRESENTATION`** | `/əˈtrɪb.juːt/` / `/əˈtrɪb.juːt/` | `/əˈtrɪb.juːt/` / `/əˈtrɪb.juːt/` | Confirmed multi-POS heteronym in Cambridge & Oxford (noun:UK=/ˈæt.rɪ.bjuːt/,US=/ˈæt.rɪ.bjuːt/; noun:UK=/ˈætrɪbjuːt/,US=-; verb:UK=/əˈtrɪbjuːt/,US=-). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| 13 | `audit-trail-n` | `A.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`VERIFIED_NO_CHANGE`** | `/ˈɔː.dɪt treɪl/` / `/ˈɔː.dɪt treɪl/` | `/ˈɔː.dɪt treɪl/` / `/ˈɔː.dɪt treɪl/` | Cambridge CBED has audio only (no written IPA), but direct Oxford noun entry confirms UK & US /ˈɔːdɪt treɪl/, matching runtime /ˈɔː.dɪt treɪl/ identically. |
| 14 | `bill-of-lading-n` | `B.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`VERIFIED_NO_CHANGE`** | `/ˌbɪl əv ˈleɪ.dɪŋ/` / `/ˌbɪl əv ˈleɪ.dɪŋ/` | `/ˌbɪl əv ˈleɪ.dɪŋ/` / `/ˌbɪl əv ˈleɪ.dɪŋ/` | Cambridge CBED has audio only (no written IPA), but direct Oxford noun entry confirms UK & US /ˌbɪl əv ˈleɪdɪŋ/, matching runtime /ˌbɪl əv ˈleɪ.dɪŋ/ identically. |
| 15 | `billable-adj` | `B.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`VERIFIED_NO_CHANGE`** | `/ˈbɪ.lə.bəl/` / `/ˈbɪ.lə.bəl/` | `/ˈbɪ.lə.bəl/` / `/ˈbɪ.lə.bəl/` | Live Cambridge CBED confirms UK /ˈbɪləbl/ and Oxford confirms adjective UK & US /ˈbɪləbl/; matches runtime /ˈbɪ.lə.bəl/ under dot-boundary/syllabic-/l/ equivalence. |
| 16 | `breakout-session-n` | `B.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/ˈbreɪk.aʊt ˈseʃ.ən/` / `/ˈbreɪk.aʊt ˈseʃ.ən/` | `/ˈbreɪk.aʊt ˈseʃ.ən/` / `/ˈbreɪk.aʊt ˈseʃ.ən/` | Cambridge entry lacks both written IPA spans and audio; Oxford returned HTTP 404. |
| 17 | `building-inspection-n` | `B.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ˈbɪl.dɪŋ ɪnˈspek.ʃən/` / `/ˈbɪl.dɪŋ ɪnˈspek.ʃən/` | `/ˈbɪl.dɪŋ ɪnˈspek.ʃən/` / `/ˈbɪl.dɪŋ ɪnˈspek.ʃən/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 18 | `building-maintenance-n` | `B.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ˈbɪl.dɪŋ ˈmeɪn.tən.əns/` / `/ˈbɪl.dɪŋ ˈmeɪn.tən.əns/` | `/ˈbɪl.dɪŋ ˈmeɪn.tən.əns/` / `/ˈbɪl.dɪŋ ˈmeɪn.tən.əns/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 19 | `bulk-discount-n` | `B.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/bʌlk ˈdɪs.kaʊnt/` / `/bʌlk ˈdɪs.kaʊnt/` | `/bʌlk ˈdɪs.kaʊnt/` / `/bʌlk ˈdɪs.kaʊnt/` | Cambridge entry displays pronunciation audio only without written IPA spans; Oxford returned HTTP 404. No fabricated transcription applied. |
| 20 | `cancellation-fee-n` | `C.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ˌkæn.səˈleɪ.ʃən fiː/` / `/ˌkæn.səˈleɪ.ʃən fiː/` | `/ˌkæn.səˈleɪ.ʃən fiː/` / `/ˌkæn.səˈleɪ.ʃən fiː/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 21 | `capacity-utilization-n` | `C.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/kəˈpæs.ə.ti ˌju.tə.ləˈzeɪ.ʃən/` / `/kəˈpæs.ə.ti ˌju.tə.ləˈzeɪ.ʃən/` | `/kəˈpæs.ə.ti ˌju.tə.ləˈzeɪ.ʃən/` / `/kəˈpæs.ə.ti ˌju.tə.ləˈzeɪ.ʃən/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 22 | `cash-advance-n` | `C.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/kæʃ ədˈvæns/` / `/kæʃ ədˈvæns/` | `/kæʃ ədˈvæns/` / `/kæʃ ədˈvæns/` | Cambridge entry displays pronunciation audio only without written IPA spans; Oxford returned HTTP 404. No fabricated transcription applied. |
| 23 | `checkup-n` | `C.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`VERIFIED_NO_CHANGE`** | `/ˈtʃek.ʌp/` / `/ˈtʃek.ʌp/` | `/ˈtʃek.ʌp/` / `/ˈtʃek.ʌp/` | Phase 16C missed Cambridge cald4-us section. Live Cambridge cald4-us checkup [noun] displays UK & US /ˈtʃek.ʌp/ (exact byte match with runtime); Oxford check-up [noun] confirms /ˈtʃek ʌp/. |
| 24 | `connecting-flight-n` | `C.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `REDIRECT_OR_MISSING_ENTRY` | **`HOLD_NO_STANDALONE_ENTRY`** | `/kəˈnek.tɪŋ flaɪt/` / `/kəˈnek.tɪŋ flaɪt/` | `/kəˈnek.tɪŋ flaɪt/` / `/kəˈnek.tɪŋ flaɪt/` | Cambridge redirected to unrelated base verb (https://dictionary.cambridge.org/dictionary/english/connect?q=connecting-flight); Oxford returned HTTP 404. No standalone entry for complete compound. |
| 25 | `consignment-agreement-n` | `C.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/kənˈsaɪn.mənt əˈɡriː.mənt/` / `/kənˈsaɪn.mənt əˈɡriː.mənt/` | `/kənˈsaɪn.mənt əˈɡriː.mənt/` / `/kənˈsaɪn.mənt əˈɡriː.mənt/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 26 | `criteria-n` | `C.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/kraɪ.ˈtɪ.ri.ə/` / `/kraɪ.ˈtɪ.ri.ə/` | `/kraɪ.ˈtɪ.ri.ə/` / `/kraɪ.ˈtɪ.ri.ə/` | Cambridge entry lacks both written IPA spans and audio; Oxford returned HTTP 404. |
| 27 | `customs-n` | `C.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`VERIFIED_NO_CHANGE`** | `/ˈkʌs.təmz/` / `/ˈkʌs.təmz/` | `/ˈkʌs.təmz/` / `/ˈkʌs.təmz/` | Live Cambridge CBED confirms UK /ˈkʌstəmz/, CACD confirms US /ˈkʌs·təmz/, and Oxford confirms noun UK & US /ˈkʌstəmz/, matching runtime /ˈkʌs.təmz/ identically. |
| 28 | `customs-clearance-n` | `C.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/ˈkʌs.təmz ˈklɪr.əns/` / `/ˈkʌs.təmz ˈklɪr.əns/` | `/ˈkʌs.təmz ˈklɪr.əns/` / `/ˈkʌs.təmz ˈklɪr.əns/` | Cambridge entry displays pronunciation audio only without written IPA spans; Oxford returned HTTP 404. No fabricated transcription applied. |
| 29 | `customs-declaration-n` | `C.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/ˈkʌs.təmz ˌdek.ləˈreɪ.ʃən/` / `/ˈkʌs.təmz ˌdek.ləˈreɪ.ʃən/` | `/ˈkʌs.təmz ˌdek.ləˈreɪ.ʃən/` / `/ˈkʌs.təmz ˌdek.ləˈreɪ.ʃən/` | Cambridge entry displays pronunciation audio only without written IPA spans; Oxford returned HTTP 404. No fabricated transcription applied. |
| 30 | `cycle-count-n` | `C.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/ˈsaɪ.kəl kaʊnt/` / `/ˈsaɪ.kəl kaʊnt/` | `/ˈsaɪ.kəl kaʊnt/` / `/ˈsaɪ.kəl kaʊnt/` | Cambridge entry displays pronunciation audio only without written IPA spans; Oxford returned HTTP 404. No fabricated transcription applied. |
| 31 | `delegate-v` | `D.json` | `MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD` | `MULTI_POS_HETERONYM` | **`HOLD_SCHEMA_REPRESENTATION`** | `/ˈdel.ə.ɡeɪt/` / `/ˈdel.ə.ɡeɪt/` | `/ˈdel.ə.ɡeɪt/` / `/ˈdel.ə.ɡeɪt/` | Confirmed multi-POS heteronym in Cambridge & Oxford (noun:UK=/ˈdel.ɪ.ɡət/,US=/ˈdel.ə.ɡət/; verb:UK=/ˈdel.ɪ.ɡeɪt/,US=/ˈdel.ə.ɡeɪt/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| 32 | `discount-nv` | `D.json` | `MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD` | `MULTI_POS_HETERONYM` | **`HOLD_SCHEMA_REPRESENTATION`** | `/ˈdɪs.kaʊnt/` / `/ˈdɪs.kaʊnt/` | `/ˈdɪs.kaʊnt/` / `/ˈdɪs.kaʊnt/` | Confirmed multi-POS heteronym in Cambridge & Oxford (noun:UK=/ˈdɪs.kaʊnt/,US=/ˈdɪs.kaʊnt/; verb:UK=/dɪˈskaʊnt/,US=/dɪˈskaʊnt/; adjective:UK=/ˈdɪs.kaʊnt/,US=/ˈdɪs.kaʊnt/). Current single {uk,us} schema and renderer (assets/js/modules/shared.js:314) cannot safely represent distinct POS readings simultaneously. |
| 33 | `itinerary-change-n` | `I.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/aɪˈtɪn.ə.rer.i tʃeɪndʒ/` / `/aɪˈtɪn.ə.rer.i tʃeɪndʒ/` | `/aɪˈtɪn.ə.rer.i tʃeɪndʒ/` / `/aɪˈtɪn.ə.rer.i tʃeɪndʒ/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 34 | `kickoff-n` | `K.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`CORRECTED`** | `/ˈkɪk.ɔːf/` / `/ˈkɪk.ɔːf/` | `/ˈkɪk.ɒf/` / `/ˈkɪk.ɑːf/` | Phase 16C missed Cambridge cald4-us section. Live Cambridge cald4-us kickoff [noun] directly provides UK /ˈkɪk.ɒf/ and US /ˈkɪk.ɑːf/ (correcting runtime /ˈkɪk.ɔːf/; note cacd secondary US /ˈkɪkˌɔf/ documented). |
| 35 | `maintenance-log-n` | `M.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ˈmeɪn.tən.əns lɔːɡ/` / `/ˈmeɪn.tən.əns lɔːɡ/` | `/ˈmeɪn.tən.əns lɔːɡ/` / `/ˈmeɪn.tən.əns lɔːɡ/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 36 | `offsite-adj` | `O.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `REDIRECT_OR_MISSING_ENTRY` | **`CORRECTED`** | `/ˌɔːfˈsaɪt/` / `/ˌɔːfˈsaɪt/` | `/ˌɒfˈsaɪt/` / `/ˌɑːfˈsaɪt/` | Cambridge offsite redirects cleanly to the exact same standalone adjective headword off-site (off-site?q=offsite). Live Cambridge cald4 off-site [adjective, adverb] directly provides UK /ˌɒfˈsaɪt/ and US /ˌɑːfˈsaɪt/ (correcting runtime /ˌɔːfˈsaɪt/). |
| 37 | `packaging-line-n` | `P.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ˈpæk.ɪ.dʒɪŋ ˌlaɪn/` / `/ˈpæk.ɪ.dʒɪŋ ˌlaɪn/` | `/ˈpæk.ɪ.dʒɪŋ ˌlaɪn/` / `/ˈpæk.ɪ.dʒɪŋ ˌlaɪn/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 38 | `packing-list-n` | `P.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `AUDIO_ONLY_NO_WRITTEN_IPA` | **`HOLD_NO_WRITTEN_IPA`** | `/ˈpæk.ɪŋ lɪst/` / `/ˈpæk.ɪŋ lɪst/` | `/ˈpæk.ɪŋ lɪst/` / `/ˈpæk.ɪŋ lɪst/` | Cambridge entry displays pronunciation audio only without written IPA spans; Oxford returned HTTP 404. No fabricated transcription applied. |
| 39 | `pay-stub-n` | `P.json` | `CAMBRIDGE_NO_WRITTEN_IPA` | `TRANSCRIPTION_CONVENTION_CONFLICT` | **`HOLD_SOURCE_CONFLICT`** | `/peɪ stʌb/` / `/peɪ stʌb/` | `/peɪ stʌb/` / `/peɪ stʌb/` | Cambridge CBED is audio-only (no written IPA); Oxford noun displays primary stress /ˈpeɪ stʌb/ vs runtime unstressed /peɪ stʌb/. |
| 40 | `roof-leak-n` | `R.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ruːf liːk/` / `/ruːf liːk/` | `/ruːf liːk/` / `/ruːf liːk/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |
| 41 | `warranty-claim-n` | `W.json` | `CAMBRIDGE_REDIRECT_NO_STANDALONE_ENTRY` | `NO_STANDALONE_HEADWORD` | **`HOLD_NO_STANDALONE_ENTRY`** | `/ˈwɔːr.ən.ti kleɪm/` / `/ˈwɔːr.ən.ti kleɪm/` | `/ˈwɔːr.ən.ti kleɪm/` / `/ˈwɔːr.ən.ti kleɪm/` | Cambridge redirected to dictionary homepage (no standalone entry); Oxford returned HTTP 404. |

---

## 7. Checksums, Shards & Mutable QA Hash Updates

### Modified Shards (2)

| Shard | Old SHA-1 | New SHA-1 | Old SHA-256 | New SHA-256 | Records Corrected |
|---|---|---|---|---|---|
| `K.json` | `e05d3be6d7db6fd6c1abd43a871098bc80c8f9f3` | `e5cc96fe5af5d2cb6c31a5c2eb1d0e3da2c8036c` | `47be78208e9fe3ad2bdcaa44e69b9c81e4fcc07250b88d6ae77e4e54eb3b633f` | `3911b50883274e4fae3f3492d129d084b04d95a3442285f9386e750c809c9718` | 1 |
| `O.json` | `a4f64e0b12bb9d662a751d8ac34610f0b41eaaee` | `ef8b85f2980721a348dc56ff9fcd40913ce2ab3f` | `903cc219d110f75c24d5a64414a57bdf6c7bbcaed26a540218d09a70b9cc4be9` | `2925a58254c9e3705035c5aee52876f7cb61ca715228d770e784fe5b5c83f63e` | 1 |

- **Unmodified Shards:** `24` (including `P.json`, untouched)
- **Manifest (`91/91` self-excluded entries):** SHA-1 `342b753c37b25810932a5269cc77ce62c0092061` → `0ebb8a167c4585481ab91d31c9f5dca4bda8cdcf`
- **`data/**` (92 files):** SHA-256 `d4d275df0ed701d483157ae25cb6d1f88106089f36e93ebc7d3869befae8900e` → `1ff96ebe2ed403f9fb144bd64d6b60864678a8781fc9ca44a57ea5b74dffc55b`
- **`data/vocabulary` (65 files):** SHA-256 `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` → `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588`
- **`audio/**` (13 files):** SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (unchanged)

### Mutable QA Hash Updates (11 Assertions / 11 Files)

| File | Line | Old Hash | New Hash |
|---|---|---|---|
| `qa/verify_data_integrity.mjs` | 12 | `d4d275df0ed701d483157ae25cb6d1f88106089f36e93ebc7d3869befae8900e` | `1ff96ebe2ed403f9fb144bd64d6b60864678a8781fc9ca44a57ea5b74dffc55b` |
| `qa/test_phase6a_part5.mjs` | 35 | `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` |
| `qa/test_phase6b1_reading_pilot.mjs` | 146 | `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` |
| `qa/test_phase6b2_reading_batch1.mjs` | 148 | `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` |
| `qa/test_phase6b3_reading_batch2.mjs` | 150 | `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` |
| `qa/test_phase6b4_reading_batch3.mjs` | 152 | `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` |
| `qa/test_phase6b5_reading_batch4.mjs` | 162 | `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` |
| `qa/test_phase6b6_reading_batch5.mjs` | 164 | `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` |
| `qa/test_phase6b7_reading_final.mjs` | 150 | `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 277 | `342b753c37b25810932a5269cc77ce62c0092061` | `0ebb8a167c4585481ab91d31c9f5dca4bda8cdcf` |
| `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | 219 | `342b753c37b25810932a5269cc77ce62c0092061` | `0ebb8a167c4585481ab91d31c9f5dca4bda8cdcf` |

Historical staging guards touched: **0**. `P.json` assertion at `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:282`: **untouched**.

---

## 8. Dataset Invariants & Protected Baselines

- **Total Records / Unique IDs:** `2454` / `2454`
- **Total Senses:** `2619`
- **Total Examples:** `2620`
- **Multi-Sense Example Coverage:** `158/158`
- **Byte-Identical UK/US (All 2,454):** `1139` → `1137`
- **Byte-Identical UK/US (Cohort 933):** `722` → `720`
- **Out-of-Scope Record Changes:** `0` | **Non-IPA Field Changes:** `0`
- **Protected Cohorts Untouched:** Wave A `140/140` (`137` corrected / `199` edits + `3` HOLD), Wave B `158/158` (`51` corrected / `95` edits + `84` VNC + `23` HOLD), Wave C `340/340` (`84` corrected / `109` edits + `248` VNC + `8` HOLD), Phase 16C valid/variant-policy `254/254`, Phase 13/13C `31/31`, Phase 16A `16/16` + `coerce-v`, Phase 16B `3` VNC + `11` HOLD, Mandatory HOLDs `4/4`, `date-nv`, runtime JS/CSS/HTML (`0` changes), `sw.js` (`toeic-workspace-shell-v2.96.18-r27`), prior reports (`0` changes), learner/SRS/governance (`0` changes).

---

## 9. Verification Results

- `node qa/verify_data_integrity.mjs`: **PASS** (`DATA: count=92`, `MANIFEST: entries=91 matches=91 self_excluded=true`, `AUDIO: count=13`)
- `npm run build`: **PASS**
- `npm run lint`: **PASS** (`runtimeFilesChecked=25`, `qaFilesChecked=71`, `coreJsonChecked=5`, `warnings=0`, `errors=0`)
- **QA Suites:** **28/28 PASS** (`1..14` PASS, `15..22` PASS, `23..28` PASS)

---

## 10. Recomputed Full 933-Record Aggregate (Verified from Individual Ledgers)

Recomputed directly from all 5 disjoint cohort ledgers (`16C` 254 + `16D` 140 + `16E` 158 + `16F` 340 + `16G` 41 = **933** rows, **933** unique IDs, **0** duplicates, **0** missing, **0** extra):

| Wave / Cohort | Total | CORRECTED | VERIFIED_NO_CHANGE | HOLD | UK Edits | US Edits | Total Field Edits |
|---|---|---|---|---|---|---|---|
| `16C_BASELINE` | 254 | 0 | 254 | 0 | 0 | 0 | 0 |
| `16D_WAVE_A` | 140 | 137 | 0 | 3 | 114 | 85 | 199 |
| `16E_WAVE_B` | 158 | 51 | 84 | 23 | 47 | 48 | 95 |
| `16F_WAVE_C` | 340 | 84 | 248 | 8 | 53 | 56 | 109 |
| `16G_CONFLICT_41` | 41 | 2 | 5 | 34 | 2 | 2 | 4 |
| **TOTAL** | **933** | **274** | **591** | **68** | **216** | **191** | **407** |

### Aggregate HOLD Breakdown (68 Total)

- `HOLD_NO_DIRECT_SOURCE`: **23**
- `HOLD_NO_STANDALONE_ENTRY`: **15**
- `HOLD_SOURCE_CONFLICT`: **11**
- `HOLD_NO_WRITTEN_IPA`: **10**
- `HOLD_SCHEMA_REPRESENTATION`: **6**
- `Cambridge Dictionary lists cooling under adjective headword only (no standalone noun entry matching cooling-n POS).`: **1**
- `Phase 16C evidence matched verb lemma dine (/daɪn/) rather than headword dining.`: **1**
- `Phase 16C evidence matched verb lemma dispatch (/dɪˈspætʃ/) rather than headword dispatching.`: **1**

---

## 11. Git, CI, Pages & Release Status

- **Local Git:** `LOCAL_GIT_UNAVAILABLE`
- **GitHub Actions CI:** `NOT_EXECUTED`
- **GitHub Pages Deploy:** `NOT_EXECUTED`
- **Release Tag / Publish:** `NOT_EXECUTED`

Phase 6C.3.8.16G stops here per scope boundaries.
