import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { verifyDataIntegrity } from './verify_data_integrity.mjs';

const TARGET_ID = 'complement-nv';
const EXPECTED_VOCAB_TOTAL = 2454;
const EXPECTED_UNIQUE_IDS = 2454;
const EXPECTED_SENSE_TOTAL = 2619;
const EXPECTED_EXAMPLE_TOTAL = 2603; // 2602 post-14E + 1 new S0 noun example

const BATCH1_ALLOWLIST = [
  'assistant-n', 'cost-v', 'key-adj', 'rent-nv', 'support-v',
  'complete-v', 'contact-v', 'exchange-v', 'handle-v', 'junior-adj',
  'material-n', 'process-v', 'produce-v', 'register-v', 'reserve-v',
  'review-v', 'senior-adj', 'shelter-nv', 'standard-n', 'transport-v',
  'uniform-n', 'vegetarian-adj', 'backup-n', 'bargain-n', 'cause-v',
];

const BATCH2_ALLOWLIST = [
  'challenge-nv', 'commercial-adj', 'contract-v', 'encounter-nv', 'lead-v',
  'monitor-v', 'objective-n', 'professional-adj', 'quote-v', 'release-v',
  'retail-n', 'terminal-n', 'upgrade-v', 'worldwide-adj', 'year-end-n',
  'advisory-adj', 'affiliate-n', 'benchmark-n', 'channel-nv', 'delegate-v',
  'dispute-nv', 'exempt-adj', 'in-house-adj', 'overhead-n', 'recall-v',
];

const EDGE2_ALLOWLIST = ['repair-nv', 'emergency-nadj'];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const normText = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const sha1 = buf => crypto.createHash('sha1').update(buf).digest('hex');

// 1. Load P0 baseline IDs from plan
const plan = fs.readFileSync('docs/reports/PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md', 'utf8');
const s4 = plan.indexOf('## 4. P0'), s5 = plan.indexOf('## 5. P1');
const p0Ids = [...new Set([...plan.slice(s4, s5).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
assert.equal(p0Ids.length, 40);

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

// 3. Validate target complement-nv thoroughly
assert.equal(idCounts.get(TARGET_ID), 1, `${TARGET_ID} must exist exactly once`);
const { letter, word } = byId.get(TARGET_ID);
assert.equal(letter, 'C');
assert.equal(word.senses.length, 2);
assert.equal(word.senses[0].pos, 'n');
assert.equal(word.senses[1].pos, 'v');
assert.equal(word.examples.length, 2);
assert.equal(word.examples[0].sense_index, 0, 'examples[0] must map to sense_index 0');
assert.equal(word.examples[1].sense_index, 1, 'examples[1] must map to sense_index 1');

// Confirm noun usage at S0 and preserved verb sentence verbatim at S1
assert.match(word.examples[0].en, /\b(?:a|the)\s+(?:[a-z]+\s+)?complement\b/i, 'S0 must demonstrate noun complement');
assert.equal(word.examples[1].en, 'The two services complement each other.');
assert.equal(word.examples[1].vi, 'Hai dịch vụ bổ trợ cho nhau.');

const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const strictMaskRe = new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, 'i');
const seenEn = new Set();
const covered = new Set();
for (let i = 0; i < word.examples.length; i++) {
  const ex = word.examples[i];
  assert.ok(ex && typeof ex.en === 'string' && ex.en.trim().length >= 12);
  assert.ok(typeof ex.vi === 'string' && ex.vi.trim().length >= 8);
  assert.ok(Number.isInteger(ex.sense_index) && ex.sense_index >= 0 && ex.sense_index < word.senses.length);
  covered.add(ex.sense_index);
  const nEn = normText(ex.en);
  assert.ok(!seenEn.has(nEn), 'Duplicate EN example on complement-nv');
  seenEn.add(nEn);
  assert.ok(strictMaskRe.test(ex.en), `example[${i}].en fails learn.js maskTargetWord: ${ex.en}`);
}
assert.equal(covered.has(0) && covered.has(1), true);

// 4. Confirm all previous batches preserved & covered (40 P0 + 25 B1 + 25 B2 + 2 edge cases)
for (const id of [...p0Ids, ...BATCH1_ALLOWLIST, ...BATCH2_ALLOWLIST, ...EDGE2_ALLOWLIST]) {
  assert.equal(idCounts.get(id), 1);
  const w = byId.get(id).word;
  assert.equal(w.examples[0].sense_index, 0, `${id} regression on examples[0].sense_index`);
  const cov = new Set(w.examples.map(e => e.sense_index));
  for (let si = 0; si < w.senses.length; si++) {
    assert.ok(cov.has(si), `${id} regression on sense ${si}`);
  }
}

// 5. Verify all 31 IPA Batch 1 corrections preserved byte-for-byte
const ipaProv = JSON.parse(fs.readFileSync('docs/reports/PHASE_6C_3_8_13_VOCAB_IPA_PROVENANCE.json', 'utf8'));
for (const item of (ipaProv.records || ipaProv.applied || [])) {
  const w = byId.get(item.id)?.word;
  assert.ok(w, `Missing IPA record ${item.id}`);
  if (item.after) assert.deepEqual(w.phonetic, item.after, `IPA drifted on ${item.id}`);
}

// 6. Verify manifest integrity & data tree integrity
const integ = verifyDataIntegrity();
assert.equal(integ.ok, true, `verifyDataIntegrity failed: ${JSON.stringify(integ)}`);
const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
assert.equal(sha1(fs.readFileSync('data/vocabulary/C.json')), manifest.integrity['data/vocabulary/C.json']);

// 7. Full 2,454-record snapshot diff when /tmp/pre_6c3814f_snapshot.json exists
let snapshotChecked = false;
if (fs.existsSync('/tmp/pre_6c3814f_snapshot.json')) {
  const snap = JSON.parse(fs.readFileSync('/tmp/pre_6c3814f_snapshot.json', 'utf8'));
  let changedRecords = 0;
  for (const L of LETTERS) {
    const before = JSON.parse(snap.rawByLetter[L]).words;
    const after = JSON.parse(fs.readFileSync(`data/vocabulary/${L}.json`, 'utf8')).words;
    assert.equal(before.length, after.length);
    for (let i = 0; i < before.length; i++) {
      const bw = before[i], aw = after[i];
      assert.equal(bw.id, aw.id);
      if (JSON.stringify(bw) !== JSON.stringify(aw)) {
        assert.equal(bw.id, TARGET_ID, `Out-of-scope record modified: ${bw.id}`);
        changedRecords++;
        for (const k of new Set([...Object.keys(bw), ...Object.keys(aw)])) {
          if (k === 'examples') continue;
          assert.deepEqual(aw[k], bw[k], `Forbidden field "${k}" modified on ${bw.id}`);
        }
      }
    }
  }
  assert.equal(changedRecords, 1);
  snapshotChecked = true;
}

// 8. SW r27 & protected IDs intact
const swSrc = fs.readFileSync('sw.js', 'utf8');
assert.ok(swSrc.includes("new URL('./data/', self.registration.scope)"));
assert.ok(swSrc.includes('v2.96.18-r27'));
for (const keptId of ['dogmatic-a', 'impromptu-adj', 'commute-vn', 'date-nv', 'per-diem-n', 'perdiem-n']) {
  assert.equal(idCounts.get(keptId), 1);
}

console.log(JSON.stringify({
  status: 'PHASE_6C_3_8_14F_PASS',
  targetId: TARGET_ID,
  p0Preserved: p0Ids.length,
  p1Batch1Preserved: BATCH1_ALLOWLIST.length,
  p1Batch2Preserved: BATCH2_ALLOWLIST.length,
  deferredEdgeCasesPreserved: EDGE2_ALLOWLIST.length,
  totalRecords,
  uniqueIds: byId.size,
  totalSenses,
  totalExamples,
  snapshotOutOfScopeChecked: snapshotChecked,
  dataTreeSha256: integ.DATA_TREE_SHA256,
  manifestMatches: integ.MANIFEST_INTEGRITY_MATCH_COUNT,
}, null, 2));
