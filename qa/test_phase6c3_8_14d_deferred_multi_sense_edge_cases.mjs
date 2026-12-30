import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { verifyDataIntegrity } from './verify_data_integrity.mjs';

const TARGET_IDS = ['repair-nv', 'emergency-nadj'];
const EXPECTED_CHANGED_SHARDS = ['E', 'R'];
const EXPECTED_VOCAB_TOTAL = 2454;
const EXPECTED_UNIQUE_IDS = 2454;
const EXPECTED_SENSE_TOTAL = 2619;
const EXPECTED_EXAMPLE_TOTAL = 2577; // 2575 post-14C + 2 new S0 examples

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const normText = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const sha1 = buf => crypto.createHash('sha1').update(buf).digest('hex');

// 1. Reconcile previously completed P0 (40) and P1 Batch 1 (25) IDs
const plan = fs.readFileSync('docs/reports/PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md', 'utf8');
const s4 = plan.indexOf('## 4. P0'), s5 = plan.indexOf('## 5. P1');
const p0Ids = [...new Set([...plan.slice(s4, s5).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
assert.equal(p0Ids.length, 40);

const rep14c = fs.readFileSync('docs/reports/PHASE_6C_3_8_14C_P1_MULTI_SENSE_EXAMPLE_BATCH1.md', 'utf8');
const c3 = rep14c.indexOf('## 3. Before / After'), c4 = rep14c.indexOf('## 4. Sense-by-Sense');
const p1Batch1Ids = [...new Set([...rep14c.slice(c3, c4).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
assert.equal(p1Batch1Ids.length, 25);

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

// 3. Structural & Flashcards validation for the 2 deferred targets
for (const id of TARGET_IDS) {
  assert.equal(idCounts.get(id), 1, `${id} must exist once`);
  const { letter, word } = byId.get(id);
  assert.ok(EXPECTED_CHANGED_SHARDS.includes(letter), `Unexpected shard ${letter} for ${id}`);
  assert.equal(word.senses.length, 2, `${id} must have 2 senses`);
  assert.ok(word.examples.length >= 2, `${id} must cover both senses`);
  assert.equal(word.examples[0].sense_index, 0, `${id}: examples[0].sense_index must be 0`);

  const covered = new Set();
  const seenEn = new Set();
  const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const maskRe = new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, 'i');

  for (let i = 0; i < word.examples.length; i++) {
    const ex = word.examples[i];
    assert.ok(ex && typeof ex.en === 'string' && ex.en.trim().length >= 12);
    assert.ok(typeof ex.vi === 'string' && ex.vi.trim().length >= 8);
    assert.ok(Number.isInteger(ex.sense_index) && ex.sense_index >= 0 && ex.sense_index < word.senses.length);
    covered.add(ex.sense_index);
    const nEn = normText(ex.en);
    assert.ok(!seenEn.has(nEn), `${id}: duplicate example`);
    seenEn.add(nEn);
    assert.ok(maskRe.test(ex.en), `${id}: example[${i}].en fails learn.js maskTargetWord: ${ex.en}`);
  }
  assert.equal(covered.has(0) && covered.has(1), true, `${id} must cover senses 0 and 1`);
}

// 4. Target-specific POS & semantic guarantees
const rep = byId.get('repair-nv').word;
assert.equal(rep.senses[0].pos, 'n');
assert.equal(rep.senses[1].pos, 'v');
assert.equal(rep.examples.length, 2);
assert.match(rep.examples[0].en, /\b(?:the|a|under)\s+repair\b/i, 'repair-nv S0 must use repair as noun');
assert.equal(rep.examples[0].sense_index, 0);
assert.equal(rep.examples[1].en, 'The maintenance team will repair the elevator controls after the replacement parts arrive.');
assert.equal(rep.examples[1].sense_index, 1);

const em = byId.get('emergency-nadj').word;
assert.equal(em.senses[0].pos, 'n');
assert.equal(em.senses[1].pos, 'adj');
assert.equal(em.examples.length, 2);
assert.match(em.examples[0].en, /\ban\s+emergency\b/i, 'emergency-nadj S0 must use emergency as standalone noun');
assert.equal(em.examples[0].sense_index, 0);
assert.equal(em.examples[1].en, 'Call the emergency number if assistance is required.');
assert.equal(em.examples[1].sense_index, 1);

// 5. Confirm all 40 P0 + 25 P1 Batch 1 entries remain intact & covered
for (const id of [...p0Ids, ...p1Batch1Ids]) {
  const { word } = byId.get(id);
  assert.equal(word.examples[0].sense_index, 0, `${id} regression on examples[0]`);
  const cov = new Set(word.examples.map(e => e.sense_index));
  for (let si = 0; si < word.senses.length; si++) {
    assert.ok(cov.has(si), `${id} regression on sense ${si}`);
  }
}

// 6. Verify manifest & data tree integrity
const integ = verifyDataIntegrity();
assert.equal(integ.ok, true, `verifyDataIntegrity failed: ${JSON.stringify(integ)}`);
const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
for (const L of EXPECTED_CHANGED_SHARDS) {
  const key = `data/vocabulary/${L}.json`;
  assert.equal(sha1(fs.readFileSync(key)), manifest.integrity[key]);
}

// 7. Snapshot out-of-scope proof when /tmp/pre_6c3814d_snapshot.json exists
let snapshotChecked = false;
if (fs.existsSync('/tmp/pre_6c3814d_snapshot.json')) {
  const snap = JSON.parse(fs.readFileSync('/tmp/pre_6c3814d_snapshot.json', 'utf8'));
  const allowSet = new Set(TARGET_IDS);
  let changedRecords = 0;
  for (const L of LETTERS) {
    const before = JSON.parse(snap.rawByLetter[L]).words;
    const after = JSON.parse(fs.readFileSync(`data/vocabulary/${L}.json`, 'utf8')).words;
    assert.equal(before.length, after.length);
    for (let i = 0; i < before.length; i++) {
      const bw = before[i], aw = after[i];
      assert.equal(bw.id, aw.id);
      assert.deepEqual(aw.phonetic, bw.phonetic);
      if (JSON.stringify(bw) !== JSON.stringify(aw)) {
        assert.ok(allowSet.has(bw.id), `Out-of-scope record changed: ${bw.id}`);
        changedRecords++;
        for (const k of new Set([...Object.keys(bw), ...Object.keys(aw)])) {
          if (k === 'examples') continue;
          assert.deepEqual(aw[k], bw[k], `Forbidden field "${k}" modified on ${bw.id}`);
        }
      }
    }
  }
  assert.equal(changedRecords, 2);
  snapshotChecked = true;
}

// 8. SW r27 & protected non-batch IDs
const swSrc = fs.readFileSync('sw.js', 'utf8');
assert.ok(swSrc.includes("new URL('./data/', self.registration.scope)"));
assert.ok(swSrc.includes('v2.96.18-r27'));
for (const keptId of ['dogmatic-a', 'impromptu-adj', 'commute-vn', 'date-nv', 'per-diem-n', 'perdiem-n']) {
  assert.equal(idCounts.get(keptId), 1);
}

console.log(JSON.stringify({
  status: 'PHASE_6C_3_8_14D_PASS',
  targetsVerified: TARGET_IDS.length,
  p0Preserved: p0Ids.length,
  p1Batch1Preserved: p1Batch1Ids.length,
  totalRecords,
  uniqueIds: byId.size,
  totalSenses,
  totalExamples,
  snapshotOutOfScopeChecked: snapshotChecked,
  dataTreeSha256: integ.DATA_TREE_SHA256,
  manifestMatches: integ.MANIFEST_INTEGRITY_MATCH_COUNT,
}, null, 2));
