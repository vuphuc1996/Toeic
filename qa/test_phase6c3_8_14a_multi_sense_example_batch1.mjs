import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { verifyDataIntegrity } from './verify_data_integrity.mjs';

const APPROVED_ALLOWLIST = [
  'transfer-nv',
  'award-v',
  'balance-v',
  'delay-v',
  'deposit-v',
  'design-v',
  'executive-n',
  'finance-v',
  'forecast-v',
  'guide-v',
  'increase-v',
  'interview-v',
  'label-v',
  'license-v',
  'limit-v',
  'measure-v',
  'minimum-n',
  'network-v',
  'partner-v',
  'permit-v',
  'profit-v',
  'progress-v',
  'project-v',
  'within-adv',
];

const EXPECTED_VOCAB_TOTAL = 2454;
const EXPECTED_UNIQUE_IDS = 2454;
const EXPECTED_SENSE_TOTAL = 2619;
const EXPECTED_EXAMPLE_TOTAL = 2534; // 2510 pre-batch + 24 newly added S0 examples
const EXPECTED_CHANGED_SHARDS = ['A', 'B', 'D', 'E', 'F', 'G', 'I', 'L', 'M', 'N', 'P', 'T', 'W'];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const normText = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const sha1 = buf => crypto.createHash('sha1').update(buf).digest('hex');

// 1. Cross-check allowlist directly against Phase 6C.3.8.14 report Section 7 table
const planMd = fs.readFileSync('docs/reports/PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md', 'utf8');
const sec7Start = planMd.indexOf('## 7. Recommended First Implementation Batch');
const sec8Start = planMd.indexOf('## 8. Editorial Quality Standards');
assert.ok(sec7Start !== -1 && sec8Start > sec7Start, 'Section 7 missing from Phase 6C.3.8.14 report');
const sec7Ids = [...planMd.slice(sec7Start, sec8Start).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]);
assert.equal(sec7Ids.length, 24, `Expected 24 IDs in Section 7, found ${sec7Ids.length}`);
assert.deepEqual(sec7Ids, APPROVED_ALLOWLIST, 'Allowlist diverges from Phase 6C.3.8.14 report Section 7');

// 2. Load all 26 runtime Vocabulary shards
const byId = new Map();
const idCounts = new Map();
let totalRecords = 0;
let totalSenses = 0;
let totalExamples = 0;

for (const L of LETTERS) {
  const fp = `data/vocabulary/${L}.json`;
  const shard = JSON.parse(fs.readFileSync(fp, 'utf8'));
  assert.ok(Array.isArray(shard.words), `${fp} must contain words array`);
  assert.equal(shard.total, shard.words.length, `${fp} total mismatch`);
  for (const w of shard.words) {
    totalRecords++;
    totalSenses += (w.senses || []).length;
    totalExamples += (w.examples || []).length;
    idCounts.set(w.id, (idCounts.get(w.id) || 0) + 1);
    byId.set(w.id, { letter: L, word: w });
  }
}

assert.equal(totalRecords, EXPECTED_VOCAB_TOTAL, 'Total Vocabulary records changed');
assert.equal(byId.size, EXPECTED_UNIQUE_IDS, 'Unique Vocabulary IDs changed');
assert.equal(totalSenses, EXPECTED_SENSE_TOTAL, 'Total senses count changed');
assert.equal(totalExamples, EXPECTED_EXAMPLE_TOTAL, 'Total examples count mismatch');

// 3. Validate every single approved target record
for (const id of APPROVED_ALLOWLIST) {
  assert.equal(idCounts.get(id), 1, `Approved target ${id} must exist exactly once`);
  const { letter, word } = byId.get(id);
  assert.ok(EXPECTED_CHANGED_SHARDS.includes(letter), `Unexpected shard ${letter} for ${id}`);
  assert.ok(Array.isArray(word.senses) && word.senses.length >= 2, `${id} must remain multi-sense`);
  assert.ok(Array.isArray(word.examples) && word.examples.length >= word.senses.length, `${id} must have >= ${word.senses.length} examples`);

  // Primary example alignment for Flashcards / progress.js / buddy.js
  assert.equal(word.examples[0].sense_index, 0, `${id}: examples[0].sense_index must be 0`);

  const coveredSenses = new Set();
  const seenEn = new Set();
  for (let i = 0; i < word.examples.length; i++) {
    const ex = word.examples[i];
    assert.ok(ex && typeof ex === 'object', `${id}: example[${i}] must be object`);
    assert.equal(typeof ex.en, 'string', `${id}: example[${i}].en must be string`);
    assert.equal(typeof ex.vi, 'string', `${id}: example[${i}].vi must be string`);
    assert.ok(ex.en.trim().length >= 12, `${id}: example[${i}].en too short`);
    assert.ok(ex.vi.trim().length >= 8, `${id}: example[${i}].vi too short`);
    assert.ok(Number.isInteger(ex.sense_index), `${id}: example[${i}].sense_index must be integer`);
    assert.ok(ex.sense_index >= 0 && ex.sense_index < word.senses.length, `${id}: example[${i}].sense_index out of bounds`);
    coveredSenses.add(ex.sense_index);

    const nEn = normText(ex.en);
    assert.ok(!seenEn.has(nEn), `${id}: duplicate normalized EN example: ${ex.en}`);
    seenEn.add(nEn);

    // Confirm headword or standard inflected form appears in EN example
    const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, 'i');
    assert.ok(re.test(ex.en), `${id}: example[${i}].en does not contain headword/inflection "${word.word}": ${ex.en}`);
  }

  for (let si = 0; si < word.senses.length; si++) {
    assert.ok(coveredSenses.has(si), `${id}: missing example coverage for sense_index ${si}`);
  }
}

// 4. Dedicated transfer-nv assertions: verb coverage at S0 + both noun examples preserved at S1
const tr = byId.get('transfer-nv').word;
assert.equal(tr.senses[0].pos, 'v', 'transfer-nv S0 must remain verb');
assert.equal(tr.senses[1].pos, 'n', 'transfer-nv S1 must remain noun');
assert.equal(tr.examples.length, 3, 'transfer-nv must retain both noun examples plus 1 new verb example');
assert.equal(tr.examples[0].sense_index, 0);
assert.match(tr.examples[0].en, /\bto transfer\b|\bwill transfer\b|\btransfers?\b|\btransferred\b/i, 'transfer-nv S0 must demonstrate verb usage');
assert.equal(tr.examples[1].en, 'The transfer of funds will appear on the next account statement.');
assert.equal(tr.examples[1].sense_index, 1);
assert.equal(tr.examples[2].en, 'The employee requested a transfer to another branch.');
assert.equal(tr.examples[2].sense_index, 1);

// 5. Verify manifest integrity & data tree integrity
const integ = verifyDataIntegrity();
assert.equal(integ.ok, true, `verifyDataIntegrity failed: ${JSON.stringify(integ)}`);
const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
for (const L of EXPECTED_CHANGED_SHARDS) {
  const key = `data/vocabulary/${L}.json`;
  assert.equal(sha1(fs.readFileSync(key)), manifest.integrity[key], `Manifest SHA-1 mismatch on ${key}`);
}

// 6. Optional full record-level out-of-scope verification when pre-edit snapshot exists in /tmp
let snapshotChecked = false;
const snapPath = '/tmp/pre_6c3814a_snapshot.json';
if (fs.existsSync(snapPath)) {
  const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8'));
  const allowSet = new Set(APPROVED_ALLOWLIST);
  let changedRecords = 0;
  for (const L of LETTERS) {
    const before = JSON.parse(snap.rawByLetter[L]).words;
    const after = JSON.parse(fs.readFileSync(`data/vocabulary/${L}.json`, 'utf8')).words;
    assert.equal(before.length, after.length, `Shard length changed in ${L}`);
    for (let i = 0; i < before.length; i++) {
      const bw = before[i];
      const aw = after[i];
      assert.equal(bw.id, aw.id, `ID order shifted in ${L}[${i}]`);
      if (JSON.stringify(bw) !== JSON.stringify(aw)) {
        assert.ok(allowSet.has(bw.id), `Out-of-scope record modified: ${bw.id}`);
        changedRecords++;
        const keys = new Set([...Object.keys(bw), ...Object.keys(aw)]);
        for (const k of keys) {
          if (k === 'examples') continue;
          assert.deepEqual(aw[k], bw[k], `Forbidden field "${k}" modified on ${bw.id}`);
        }
      }
    }
  }
  assert.equal(changedRecords, 24, `Expected exactly 24 changed records, got ${changedRecords}`);
  snapshotChecked = true;
}

// 7. Confirm SW r27 still excludes data/**
const swSrc = fs.readFileSync('sw.js', 'utf8');
assert.ok(swSrc.includes("new URL('./data/', self.registration.scope)"), 'sw.js must continue excluding ./data/');
assert.ok(swSrc.includes('v2.96.18-r27'), 'sw.js version must remain r27');

// 8. Spot-check protected non-batch IDs exist untouched
for (const keptId of ['dogmatic-a', 'impromptu-adj', 'commute-vn', 'per-diem-n', 'perdiem-n']) {
  assert.equal(idCounts.get(keptId), 1, `Protected record missing/duplicated: ${keptId}`);
}

console.log(JSON.stringify({
  status: 'PHASE_6C_3_8_14A_PASS',
  approvedTargetsVerified: APPROVED_ALLOWLIST.length,
  totalRecords,
  uniqueIds: byId.size,
  totalSenses,
  totalExamples,
  transferNvExamples: tr.examples.length,
  snapshotOutOfScopeChecked: snapshotChecked,
  dataTreeSha256: integ.DATA_TREE_SHA256,
  manifestMatches: integ.MANIFEST_INTEGRITY_MATCH_COUNT,
}, null, 2));
