import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { verifyDataIntegrity } from './verify_data_integrity.mjs';

const APPROVED_ALLOWLIST = [
  'assistant-n', 'cost-v', 'key-adj', 'rent-nv', 'support-v',
  'complete-v', 'contact-v', 'exchange-v', 'handle-v', 'junior-adj',
  'material-n', 'process-v', 'produce-v', 'register-v', 'reserve-v',
  'review-v', 'senior-adj', 'shelter-nv', 'standard-n', 'transport-v',
  'uniform-n', 'vegetarian-adj', 'backup-n', 'bargain-n', 'cause-v',
];

const EXPECTED_VOCAB_TOTAL = 2454;
const EXPECTED_UNIQUE_IDS = 2454;
const EXPECTED_SENSE_TOTAL = 2619;
const EXPECTED_EXAMPLE_TOTAL = 2575; // 2550 post-P0 + 25 newly added P1 Batch 1 examples
const EXPECTED_CHANGED_SHARDS = ['A', 'B', 'C', 'E', 'H', 'J', 'K', 'M', 'P', 'R', 'S', 'T', 'U', 'V'];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const normText = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const sha1 = buf => crypto.createHash('sha1').update(buf).digest('hex');

// 1. Cross-check against Phase 6C.3.8.14 plan (must all be in P1, zero in P0, exclude date-nv)
const plan = fs.readFileSync('docs/reports/PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md', 'utf8');
const s4 = plan.indexOf('## 4. P0'), s5 = plan.indexOf('## 5. P1'), s6 = plan.indexOf('## 6. Valid');
const p0Ids = [...new Set([...plan.slice(s4, s5).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
const p1Ids = [...new Set([...plan.slice(s5, s6).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
assert.equal(p0Ids.length, 40);
assert.equal(p1Ids.length, 70);
assert.equal(new Set(APPROVED_ALLOWLIST).size, 25);

const p0Set = new Set(p0Ids);
const p1Set = new Set(p1Ids);
for (const id of APPROVED_ALLOWLIST) {
  assert.ok(p1Set.has(id), `${id} not in authoritative P1 list`);
  assert.ok(!p0Set.has(id), `${id} must not overlap completed P0 list`);
  assert.notEqual(id, 'date-nv', 'P2 date-nv must remain excluded');
}

// 2. Load all 26 runtime Vocabulary shards
const byId = new Map();
const idCounts = new Map();
let totalRecords = 0, totalSenses = 0, totalExamples = 0;

for (const L of LETTERS) {
  const shard = JSON.parse(fs.readFileSync(`data/vocabulary/${L}.json`, 'utf8'));
  assert.equal(shard.total, shard.words.length, `${L}.json total mismatch`);
  for (const w of shard.words) {
    totalRecords++;
    totalSenses += (w.senses || []).length;
    totalExamples += (w.examples || []).length;
    idCounts.set(w.id, (idCounts.get(w.id) || 0) + 1);
    byId.set(w.id, { letter: L, word: w });
  }
}

assert.equal(totalRecords, EXPECTED_VOCAB_TOTAL);
assert.equal(byId.size, EXPECTED_UNIQUE_IDS);
assert.equal(totalSenses, EXPECTED_SENSE_TOTAL);
assert.equal(totalExamples, EXPECTED_EXAMPLE_TOTAL);

// 3. Validate all 25 P1 Batch 1 targets AND all 40 completed P0 records
function validateRecord(id) {
  assert.equal(idCounts.get(id), 1, `${id} must exist exactly once`);
  const { word } = byId.get(id);
  assert.ok(word.senses.length >= 2, `${id} must remain multi-sense`);
  assert.ok(word.examples.length >= word.senses.length, `${id} missing examples`);
  assert.equal(word.examples[0].sense_index, 0, `${id}: examples[0].sense_index must be 0`);

  const covered = new Set();
  const seenEn = new Set();
  for (let i = 0; i < word.examples.length; i++) {
    const ex = word.examples[i];
    assert.ok(ex && typeof ex.en === 'string' && ex.en.trim().length >= 12, `${id}: example[${i}].en invalid`);
    assert.ok(typeof ex.vi === 'string' && ex.vi.trim().length >= 8, `${id}: example[${i}].vi invalid`);
    assert.ok(Number.isInteger(ex.sense_index) && ex.sense_index >= 0 && ex.sense_index < word.senses.length, `${id}: example[${i}].sense_index out of bounds`);
    covered.add(ex.sense_index);

    const nEn = normText(ex.en);
    assert.ok(!seenEn.has(nEn), `${id}: duplicate normalized EN example`);
    seenEn.add(nEn);

    // Match learn.js:129 maskTargetWord regex strictly on newly added examples;
    // allow silent-e drop (e.g., pre-existing cause-v "caused") on preserved E0.
    const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const strictMaskRe = new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, 'i');
    const stem = word.word.endsWith('e') ? word.word.slice(0, -1) : word.word;
    const stemMaskRe = new RegExp(`\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:e|es|ed|ing|s)?\\b`, 'i');
    if (i > 0 && APPROVED_ALLOWLIST.includes(id)) {
      assert.ok(strictMaskRe.test(ex.en), `${id}: new example[${i}].en fails learn.js maskTargetWord for "${word.word}": ${ex.en}`);
    } else {
      assert.ok(strictMaskRe.test(ex.en) || stemMaskRe.test(ex.en), `${id}: example[${i}].en missing headword/inflection "${word.word}": ${ex.en}`);
    }
  }
  for (let si = 0; si < word.senses.length; si++) {
    assert.ok(covered.has(si), `${id}: missing coverage for sense_index ${si}`);
  }
}

for (const id of APPROVED_ALLOWLIST) {
  const { letter } = byId.get(id);
  assert.ok(EXPECTED_CHANGED_SHARDS.includes(letter), `Unexpected shard ${letter} for ${id}`);
  validateRecord(id);
}
for (const id of p0Ids) validateRecord(id);

// Verify transfer-nv still intact with 3 examples
const tr = byId.get('transfer-nv').word;
assert.equal(tr.examples.length, 3);
assert.equal(tr.examples[0].sense_index, 0);
assert.equal(tr.examples[1].sense_index, 1);
assert.equal(tr.examples[2].sense_index, 1);

// 4. Verify manifest integrity & data tree integrity
const integ = verifyDataIntegrity();
assert.equal(integ.ok, true, `verifyDataIntegrity failed: ${JSON.stringify(integ)}`);
const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
for (const L of EXPECTED_CHANGED_SHARDS) {
  const key = `data/vocabulary/${L}.json`;
  assert.equal(sha1(fs.readFileSync(key)), manifest.integrity[key], `Manifest SHA-1 mismatch on ${key}`);
}

// 5. Full record-level snapshot diff when /tmp/pre_6c3814c_snapshot.json exists
let snapshotChecked = false;
if (fs.existsSync('/tmp/pre_6c3814c_snapshot.json')) {
  const snap = JSON.parse(fs.readFileSync('/tmp/pre_6c3814c_snapshot.json', 'utf8'));
  const allowSet = new Set(APPROVED_ALLOWLIST);
  let changedRecords = 0;
  for (const L of LETTERS) {
    const before = JSON.parse(snap.rawByLetter[L]).words;
    const after = JSON.parse(fs.readFileSync(`data/vocabulary/${L}.json`, 'utf8')).words;
    assert.equal(before.length, after.length);
    for (let i = 0; i < before.length; i++) {
      const bw = before[i], aw = after[i];
      assert.equal(bw.id, aw.id);
      assert.deepEqual(aw.phonetic, bw.phonetic, `IPA changed on ${bw.id}`);
      if (JSON.stringify(bw) !== JSON.stringify(aw)) {
        assert.ok(allowSet.has(bw.id), `Out-of-scope record modified: ${bw.id}`);
        changedRecords++;
        for (const k of new Set([...Object.keys(bw), ...Object.keys(aw)])) {
          if (k === 'examples') continue;
          assert.deepEqual(aw[k], bw[k], `Forbidden field "${k}" modified on ${bw.id}`);
        }
      }
    }
  }
  assert.equal(changedRecords, 25);
  snapshotChecked = true;
}

// 6. Verify SW r27 & protected non-batch IDs
const swSrc = fs.readFileSync('sw.js', 'utf8');
assert.ok(swSrc.includes("new URL('./data/', self.registration.scope)"));
assert.ok(swSrc.includes('v2.96.18-r27'));
for (const keptId of ['dogmatic-a', 'impromptu-adj', 'commute-vn', 'date-nv', 'emergency-nadj', 'repair-nv', 'per-diem-n', 'perdiem-n']) {
  assert.equal(idCounts.get(keptId), 1, `Protected/deferred record missing/duplicated: ${keptId}`);
}

console.log(JSON.stringify({
  status: 'PHASE_6C_3_8_14C_PASS',
  p1Batch1Verified: APPROVED_ALLOWLIST.length,
  p0Preserved: p0Ids.length,
  totalRecords,
  uniqueIds: byId.size,
  totalSenses,
  totalExamples,
  snapshotOutOfScopeChecked: snapshotChecked,
  dataTreeSha256: integ.DATA_TREE_SHA256,
  manifestMatches: integ.MANIFEST_INTEGRITY_MATCH_COUNT,
}, null, 2));
