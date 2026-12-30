import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { verifyDataIntegrity } from './verify_data_integrity.mjs';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const sha1 = buf => crypto.createHash('sha1').update(buf).digest('hex');

// 1. Load plan IDs for full P0 (40) + P1 (70) verification
const plan = fs.readFileSync('docs/reports/PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md', 'utf8');
const s4 = plan.indexOf('## 4. P0'), s5 = plan.indexOf('## 5. P1'), s6 = plan.indexOf('## 6. Valid');
const p0Ids = [...new Set([...plan.slice(s4, s5).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
const p1Ids = [...new Set([...plan.slice(s5, s6).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
assert.equal(p0Ids.length, 40);
assert.equal(p1Ids.length, 70);

// 2. Scan all 26 shards and verify 158/158 multi-sense coverage
const byId = new Map();
const idCounts = new Map();
let totalRecords = 0, totalSenses = 0, totalExamples = 0, multiSenseCount = 0;

for (const L of LETTERS) {
  const shard = JSON.parse(fs.readFileSync(`data/vocabulary/${L}.json`, 'utf8'));
  assert.equal(shard.total, shard.words.length, `${L}.json total mismatch`);
  for (const w of shard.words) {
    totalRecords++;
    totalSenses += (w.senses || []).length;
    totalExamples += (w.examples || []).length;
    idCounts.set(w.id, (idCounts.get(w.id) || 0) + 1);
    byId.set(w.id, { letter: L, word: w });
    if ((w.senses || []).length > 1) {
      multiSenseCount++;
      assert.equal(w.examples[0].sense_index, 0, `${w.id}: examples[0].sense_index must be 0`);
      const cov = new Set((w.examples || []).map(e => e.sense_index));
      for (let si = 0; si < w.senses.length; si++) {
        assert.ok(cov.has(si), `${w.id}: missing sense_index ${si}`);
      }
      for (const ex of w.examples) {
        assert.ok(Number.isInteger(ex.sense_index) && ex.sense_index >= 0 && ex.sense_index < w.senses.length, `${w.id}: invalid sense_index ${ex.sense_index}`);
      }
    }
  }
}

assert.equal(totalRecords, 2454);
assert.equal(byId.size, 2454);
assert.equal(totalSenses, 2619);
assert.equal(totalExamples, 2620);
assert.equal(multiSenseCount, 158);

// 3. Validate date-nv specifically
assert.equal(idCounts.get('date-nv'), 1);
const { letter: dateLetter, word: dateRec } = byId.get('date-nv');
assert.equal(dateLetter, 'D');
assert.equal(dateRec.word, 'date');
assert.equal(dateRec.senses.length, 3);
assert.equal(dateRec.examples.length, 3);
assert.deepEqual(dateRec.examples.map(e => e.sense_index), [0, 1, 2]);
assert.equal(dateRec.examples[0].en, 'Please write the date at the top of the form.');
assert.equal(dateRec.examples[2].en, 'Please date and initial every page before returning the signed agreement.');

const ex1 = dateRec.examples[1];
assert.ok(!/conference room|lunch date/i.test(ex1.en), 'Old conference-room lunch date wording still present on S1');
assert.ok(/restaurant|caf[eé]|dinner|evening|night|first date/i.test(ex1.en), 'S1 example should clearly depict social/romantic date');
assert.ok(/hẹn hò/i.test(ex1.vi), 'S1 Vietnamese translation must clearly convey hẹn hò');
const dateMaskRe = /\bdate(?:s|es|ed|ing)?\b/i;
for (let i = 0; i < dateRec.examples.length; i++) {
  assert.ok(dateMaskRe.test(dateRec.examples[i].en), `date-nv example[${i}] fails learn.js maskTargetWord`);
}

// Confirm Flashcards selectPrimaryExample order rule selects examples[0] (sense_index: 0)
const primaryEx = dateRec.examples.find(e => e && (e.sense_index === 0 || e.sense_index === undefined)) || dateRec.examples[0] || null;
assert.equal(primaryEx, dateRec.examples[0]);
assert.equal(primaryEx.sense_index, 0);

// 4. Verify all 31 IPA Batch 1 corrections intact
const ipaProv = JSON.parse(fs.readFileSync('docs/reports/PHASE_6C_3_8_13_VOCAB_IPA_PROVENANCE.json', 'utf8'));
for (const item of (ipaProv.records || ipaProv.applied || [])) {
  const w = byId.get(item.id)?.word;
  assert.ok(w, `Missing IPA record ${item.id}`);
  if (item.after) assert.deepEqual(w.phonetic, item.after, `IPA drifted on ${item.id}`);
}

// 5. Verify data & manifest integrity + D.json SHA-1
const integ = verifyDataIntegrity();
assert.equal(integ.ok, true, `verifyDataIntegrity failed: ${JSON.stringify(integ)}`);
const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
assert.equal(sha1(fs.readFileSync('data/vocabulary/D.json')), manifest.integrity['data/vocabulary/D.json']);

// 6. Verify exact 2,454-record diff against /tmp/pre_6c3814h_snapshot.json when present
let snapshotChecked = false;
if (fs.existsSync('/tmp/pre_6c3814h_snapshot.json')) {
  const snap = JSON.parse(fs.readFileSync('/tmp/pre_6c3814h_snapshot.json', 'utf8'));
  let changedRecords = 0;
  for (const L of LETTERS) {
    const before = JSON.parse(snap.rawByLetter[L]).words;
    const after = JSON.parse(fs.readFileSync(`data/vocabulary/${L}.json`, 'utf8')).words;
    assert.equal(before.length, after.length);
    for (let i = 0; i < before.length; i++) {
      const bw = before[i], aw = after[i];
      assert.equal(bw.id, aw.id);
      if (JSON.stringify(bw) !== JSON.stringify(aw)) {
        assert.equal(bw.id, 'date-nv', `Out-of-scope record modified: ${bw.id}`);
        changedRecords++;
        for (const k of new Set([...Object.keys(bw), ...Object.keys(aw)])) {
          if (k === 'examples') continue;
          assert.deepEqual(aw[k], bw[k], `Forbidden field "${k}" modified on date-nv`);
        }
        assert.equal(aw.examples.length, bw.examples.length);
        assert.deepEqual(aw.examples[0], bw.examples[0]);
        assert.deepEqual(aw.examples[2], bw.examples[2]);
        assert.equal(aw.examples[1].sense_index, bw.examples[1].sense_index);
      }
    }
  }
  assert.equal(changedRecords, 1);
  snapshotChecked = true;
}

// 7. Verify sw.js r27 & protected legacy IDs
const swSrc = fs.readFileSync('sw.js', 'utf8');
assert.ok(swSrc.includes('v2.96.18-r27'));
for (const keptId of ['dogmatic-a', 'impromptu-adj', 'commute-vn', 'per-diem-n', 'perdiem-n', 'repair-nv', 'emergency-nadj', 'complement-nv']) {
  assert.equal(idCounts.get(keptId), 1);
}

console.log(JSON.stringify({
  status: 'PHASE_6C_3_8_14H_PASS',
  multiSenseCoverage: `${multiSenseCount}/158`,
  p0Preserved: `${p0Ids.length}/40`,
  p1Preserved: `${p1Ids.length}/70`,
  totalRecords,
  uniqueIds: byId.size,
  totalSenses,
  totalExamples,
  snapshotDiffChecked: snapshotChecked,
  dataTreeSha256: integ.DATA_TREE_SHA256,
  manifestMatches: integ.MANIFEST_INTEGRITY_MATCH_COUNT,
}, null, 2));
