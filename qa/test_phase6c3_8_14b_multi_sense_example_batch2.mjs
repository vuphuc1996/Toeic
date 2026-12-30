import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { verifyDataIntegrity } from './verify_data_integrity.mjs';

const EXPECTED_VOCAB_TOTAL = 2454;
const EXPECTED_UNIQUE_IDS = 2454;
const EXPECTED_SENSE_TOTAL = 2619;
const EXPECTED_EXAMPLE_TOTAL = 2550; // 2534 post-Batch-1 + 16 newly added S0 examples
const EXPECTED_CHANGED_SHARDS = ['P', 'R', 'S', 'T', 'W'];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const normText = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const sha1 = buf => crypto.createHash('sha1').update(buf).digest('hex');

// 1. Derive exact allowlist programmatically: Original 40 P0 minus 24 Batch 1 completed
const plan14 = fs.readFileSync('docs/reports/PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md', 'utf8');
const s4Start = plan14.indexOf('## 4. P0');
const s5Start = plan14.indexOf('## 5. P1');
assert.ok(s4Start !== -1 && s5Start > s4Start, 'Missing Section 4/5 in Phase 6C.3.8.14 report');
const original40 = [...new Set([...plan14.slice(s4Start, s5Start).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
assert.equal(original40.length, 40, `Expected 40 original P0 IDs, got ${original40.length}`);

const rep14a = fs.readFileSync('docs/reports/PHASE_6C_3_8_14A_P0_MULTI_SENSE_EXAMPLE_BATCH1.md', 'utf8');
const s3Start = rep14a.indexOf('## 3. Before / After');
const s4aStart = rep14a.indexOf('## 4. Sense Coverage');
assert.ok(s3Start !== -1 && s4aStart > s3Start, 'Missing Section 3/4 in Phase 6C.3.8.14A report');
const batch1Ids = [...new Set([...rep14a.slice(s3Start, s4aStart).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
assert.equal(batch1Ids.length, 24, `Expected 24 Batch 1 IDs, got ${batch1Ids.length}`);

const b1Set = new Set(batch1Ids);
const p0Set = new Set(original40);
for (const id of batch1Ids) assert.ok(p0Set.has(id), `Batch 1 ID not in original 40: ${id}`);
const batch2Ids = original40.filter(id => !b1Set.has(id));
assert.equal(batch2Ids.length, 16, `Expected 16 Batch 2 IDs, got ${batch2Ids.length}`);
assert.ok(batch2Ids.every(id => !b1Set.has(id)), 'Batch 2 overlaps Batch 1');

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

// 3. Helper checking structural + Flashcards alignment for all 40 P0 entries (Batch 1 + Batch 2)
function validateMultiSenseP0(id) {
  assert.equal(idCounts.get(id), 1, `${id} must exist exactly once`);
  const { word } = byId.get(id);
  assert.ok(Array.isArray(word.senses) && word.senses.length >= 2, `${id} must remain multi-sense`);
  assert.ok(Array.isArray(word.examples) && word.examples.length >= word.senses.length, `${id} missing examples`);
  // Matches progress.js:221 + learn.js:80 Flashcards selection logic
  const fcEx = word.examples[0] || word.examples.find(e => e && (e.sense_index === 0 || e.sense_index === undefined)) || null;
  assert.ok(fcEx, `${id}: Flashcards primary example missing`);
  assert.equal(fcEx.sense_index, 0, `${id}: examples[0].sense_index must be 0`);

  const covered = new Set();
  const seenEn = new Set();
  for (let i = 0; i < word.examples.length; i++) {
    const ex = word.examples[i];
    assert.ok(ex && typeof ex === 'object', `${id}: example[${i}] invalid`);
    assert.equal(typeof ex.en, 'string', `${id}: example[${i}].en not string`);
    assert.equal(typeof ex.vi, 'string', `${id}: example[${i}].vi not string`);
    assert.ok(ex.en.trim().length >= 12, `${id}: example[${i}].en too short`);
    assert.ok(ex.vi.trim().length >= 8, `${id}: example[${i}].vi too short`);
    assert.ok(Number.isInteger(ex.sense_index), `${id}: example[${i}].sense_index not integer`);
    assert.ok(ex.sense_index >= 0 && ex.sense_index < word.senses.length, `${id}: example[${i}].sense_index out of bounds`);
    covered.add(ex.sense_index);

    const nEn = normText(ex.en);
    assert.ok(!seenEn.has(nEn), `${id}: duplicate normalized EN example: ${ex.en}`);
    seenEn.add(nEn);

    const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.ok(new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, 'i').test(ex.en), `${id}: example[${i}].en missing headword/inflection "${word.word}"`);
  }
  for (let si = 0; si < word.senses.length; si++) {
    assert.ok(covered.has(si), `${id}: uncovered sense_index ${si}`);
  }
  return word;
}

// Validate all 16 Batch 2 targets + all 24 Batch 1 entries
for (const id of batch2Ids) {
  const { letter } = byId.get(id);
  assert.ok(EXPECTED_CHANGED_SHARDS.includes(letter), `Unexpected shard ${letter} for ${id}`);
  validateMultiSenseP0(id);
}
for (const id of batch1Ids) {
  validateMultiSenseP0(id);
}

// Explicit semantic/POS checks for key Batch 2 records
const s0PosPatterns = {
  'potential-adj': /\bpotential\s+(customers?|clients?|buyers?|risks?)\b/i,
  'range-v': /\brange\s+(widely|from)\b/i,
  'rate-v': /\brate\s+the\b|\brated\b|\bto rate\b/i,
  'refund-v': /\bto refund\b|\bwill refund\b|\brefunded\b/i,
  'request-v': /\brequest\s+a\b|\bto request\b/i,
  'research-v': /\bresearching\b|\bto research\b|\bresearched\b/i,
  'result-v': /\bresult\s+(in|from)\b/i,
  'risk-v': /\brisk\s+[a-z]+ing\b/i,
  'sample-v': /\bto sample\b|\bsampled\b/i,
  'staff-v': /\bto staff\b|\bstaffed\b/i,
  'stock-v': /\bstores?\s+stock\b|\bto stock\b/i,
  'survey-v': /\bsurveyed\b|\bto survey\b/i,
  'target-v': /\btargets\b|\bto target\b|\btargeted\b/i,
  'trade-v': /\btrade\s+[a-z]+\s+goods\b|\bto trade\b/i,
  'waste-v': /\bwastes\b|\bto waste\b|\bwasted\b/i,
  'wholesale-n': /\bon wholesale\b|\bin wholesale\b/i,
};
for (const [id, re] of Object.entries(s0PosPatterns)) {
  const ex0 = byId.get(id).word.examples[0].en;
  assert.match(ex0, re, `${id}: S0 POS pattern failed on "${ex0}"`);
}

// Verify transfer-nv Batch 1 preservation
const tr = byId.get('transfer-nv').word;
assert.equal(tr.examples.length, 3, 'transfer-nv must retain 3 examples');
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

// 5. Full record-level snapshot diff when /tmp/pre_6c3814b_snapshot.json is present
let snapshotChecked = false;
const snapPath = '/tmp/pre_6c3814b_snapshot.json';
if (fs.existsSync(snapPath)) {
  const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8'));
  const allowSet = new Set(batch2Ids);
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
        for (const k of new Set([...Object.keys(bw), ...Object.keys(aw)])) {
          if (k === 'examples') continue;
          assert.deepEqual(aw[k], bw[k], `Forbidden field "${k}" modified on ${bw.id}`);
        }
      }
    }
  }
  assert.equal(changedRecords, 16, `Expected exactly 16 changed records, got ${changedRecords}`);
  snapshotChecked = true;
}

// 6. Verify SW r27 & protected non-batch records
const swSrc = fs.readFileSync('sw.js', 'utf8');
assert.ok(swSrc.includes("new URL('./data/', self.registration.scope)"), 'sw.js must exclude ./data/');
assert.ok(swSrc.includes('v2.96.18-r27'), 'sw.js version must remain r27');
for (const keptId of ['dogmatic-a', 'impromptu-adj', 'commute-vn', 'per-diem-n', 'perdiem-n', 'bank-n', 'dire-a', 'hour-n']) {
  assert.equal(idCounts.get(keptId), 1, `Protected record missing/duplicated: ${keptId}`);
}

console.log(JSON.stringify({
  status: 'PHASE_6C_3_8_14B_PASS',
  originalP0Reconciled: original40.length,
  batch1Preserved: batch1Ids.length,
  batch2Verified: batch2Ids.length,
  threeSenseInBatch2: batch2Ids.filter(id => byId.get(id).word.senses.length >= 3).length,
  totalRecords,
  uniqueIds: byId.size,
  totalSenses,
  totalExamples,
  snapshotOutOfScopeChecked: snapshotChecked,
  dataTreeSha256: integ.DATA_TREE_SHA256,
  manifestMatches: integ.MANIFEST_INTEGRITY_MATCH_COUNT,
}, null, 2));
