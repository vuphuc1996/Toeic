import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { verifyDataIntegrity } from './verify_data_integrity.mjs';

const FINAL_P1_ALLOWLIST = [
  'attribute-nv', 'bias-nv', 'compost-n', 'consent-n', 'contemporary-nv',
  'debate-nv', 'franchise-n', 'interim-adj', 'mandate-n', 'overhaul-n',
  'subcontract-v', 'tender-n',
  'aggregate-nv', 'breach-nv', 'per-diem-n', 'retrofit-nv', 'sublease-n',
];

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

const EDGE3_ALLOWLIST = ['repair-nv', 'emergency-nadj', 'complement-nv'];

const EXPECTED_VOCAB_TOTAL = 2454;
const EXPECTED_UNIQUE_IDS = 2454;
const EXPECTED_SENSE_TOTAL = 2619;
const EXPECTED_EXAMPLE_TOTAL = 2620; // 2603 post-14F + 17 final P1 additions
const EXPECTED_CHANGED_SHARDS = ['A', 'B', 'C', 'D', 'F', 'I', 'M', 'O', 'P', 'R', 'S', 'T'];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const normText = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const sha1 = buf => crypto.createHash('sha1').update(buf).digest('hex');

// 1. Reconcile all 70 original P1 IDs across 14C (25), 14D (2), 14E (25), 14F (1), and 14G (17)
const plan = fs.readFileSync('docs/reports/PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md', 'utf8');
const s4 = plan.indexOf('## 4. P0'), s5 = plan.indexOf('## 5. P1'), s6 = plan.indexOf('## 6. Valid');
const p0Ids = [...new Set([...plan.slice(s4, s5).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
const p1Ids = [...new Set([...plan.slice(s5, s6).matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(m => m[1]))];
assert.equal(p0Ids.length, 40);
assert.equal(p1Ids.length, 70);

const reconciledDone = new Set([...BATCH1_ALLOWLIST, ...BATCH2_ALLOWLIST, ...EDGE3_ALLOWLIST, ...FINAL_P1_ALLOWLIST]);
assert.equal(reconciledDone.size, 70);
for (const id of p1Ids) assert.ok(reconciledDone.has(id), `Original P1 ID missing from partition: ${id}`);
for (const id of FINAL_P1_ALLOWLIST) {
  assert.ok(!new Set(p0Ids).has(id), `${id} overlaps P0`);
  assert.notEqual(id, 'date-nv', 'P2 date-nv must remain excluded');
}

// 2. Load all 26 runtime Vocabulary shards and verify 100% multi-sense coverage across all 158 entries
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
      assert.equal(w.examples[0].sense_index, 0, `Multi-sense ${w.id} examples[0].sense_index must be 0`);
      const cov = new Set((w.examples || []).map(e => e.sense_index));
      for (let si = 0; si < w.senses.length; si++) {
        assert.ok(cov.has(si), `Uncovered sense_index ${si} remaining on ${w.id}`);
      }
    }
  }
}

assert.equal(totalRecords, EXPECTED_VOCAB_TOTAL);
assert.equal(byId.size, EXPECTED_UNIQUE_IDS);
assert.equal(totalSenses, EXPECTED_SENSE_TOTAL);
assert.equal(totalExamples, EXPECTED_EXAMPLE_TOTAL);
assert.equal(multiSenseCount, 158);

// 3. Validate all 17 final targets strictly (including learn.js maskTargetWord)
const finalSet = new Set(FINAL_P1_ALLOWLIST);
function validateRecord(id, strictNewMask) {
  assert.equal(idCounts.get(id), 1, `${id} must exist exactly once`);
  const { word } = byId.get(id);
  assert.ok(word.senses.length >= 2);
  assert.ok(word.examples.length >= word.senses.length);
  assert.equal(word.examples[0].sense_index, 0);

  const seenEn = new Set();
  const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const strictMaskRe = new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, 'i');
  const stem = word.word.endsWith('e') ? word.word.slice(0, -1) : word.word;
  const stemMaskRe = new RegExp(`\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:e|es|ed|ing|s)?\\b`, 'i');

  for (let i = 0; i < word.examples.length; i++) {
    const ex = word.examples[i];
    assert.ok(ex && typeof ex.en === 'string' && ex.en.trim().length >= 12);
    assert.ok(typeof ex.vi === 'string' && ex.vi.trim().length >= 8);
    assert.ok(Number.isInteger(ex.sense_index) && ex.sense_index >= 0 && ex.sense_index < word.senses.length);
    const nEn = normText(ex.en);
    assert.ok(!seenEn.has(nEn), `${id}: duplicate EN example`);
    seenEn.add(nEn);
    if (strictNewMask && i > 0) {
      assert.ok(strictMaskRe.test(ex.en), `${id}: new example[${i}].en fails learn.js maskTargetWord: ${ex.en}`);
    } else {
      assert.ok(strictMaskRe.test(ex.en) || stemMaskRe.test(ex.en), `${id}: example[${i}].en missing headword "${word.word}"`);
    }
  }
}

for (const id of FINAL_P1_ALLOWLIST) {
  const { letter } = byId.get(id);
  assert.ok(EXPECTED_CHANGED_SHARDS.includes(letter), `Unexpected shard ${letter} for ${id}`);
  validateRecord(id, true);
}
for (const id of [...p0Ids, ...BATCH1_ALLOWLIST, ...BATCH2_ALLOWLIST, ...EDGE3_ALLOWLIST]) {
  validateRecord(id, false);
}

// 4. Verify all 31 IPA Batch 1 corrections preserved byte-for-byte
const ipaProv = JSON.parse(fs.readFileSync('docs/reports/PHASE_6C_3_8_13_VOCAB_IPA_PROVENANCE.json', 'utf8'));
for (const item of (ipaProv.records || ipaProv.applied || [])) {
  const w = byId.get(item.id)?.word;
  assert.ok(w, `Missing IPA record ${item.id}`);
  if (item.after) assert.deepEqual(w.phonetic, item.after, `IPA drifted on ${item.id}`);
}

// 5. Verify manifest integrity & data tree integrity
const integ = verifyDataIntegrity();
assert.equal(integ.ok, true, `verifyDataIntegrity failed: ${JSON.stringify(integ)}`);
const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
for (const L of EXPECTED_CHANGED_SHARDS) {
  const key = `data/vocabulary/${L}.json`;
  assert.equal(sha1(fs.readFileSync(key)), manifest.integrity[key], `Manifest SHA-1 mismatch on ${key}`);
}

// 6. Full 2,454-record snapshot diff when /tmp/pre_6c3814g_snapshot.json exists
let snapshotChecked = false;
if (fs.existsSync('/tmp/pre_6c3814g_snapshot.json')) {
  const snap = JSON.parse(fs.readFileSync('/tmp/pre_6c3814g_snapshot.json', 'utf8'));
  let changedRecords = 0;
  for (const L of LETTERS) {
    const before = JSON.parse(snap.rawByLetter[L]).words;
    const after = JSON.parse(fs.readFileSync(`data/vocabulary/${L}.json`, 'utf8')).words;
    assert.equal(before.length, after.length);
    for (let i = 0; i < before.length; i++) {
      const bw = before[i], aw = after[i];
      assert.equal(bw.id, aw.id);
      if (JSON.stringify(bw) !== JSON.stringify(aw)) {
        assert.ok(finalSet.has(bw.id), `Out-of-scope record modified: ${bw.id}`);
        changedRecords++;
        for (const k of new Set([...Object.keys(bw), ...Object.keys(aw)])) {
          if (k === 'examples') continue;
          assert.deepEqual(aw[k], bw[k], `Forbidden field "${k}" modified on ${bw.id}`);
        }
        assert.deepEqual(aw.examples[0], bw.examples[0], `Existing E0 altered on ${bw.id}`);
        assert.equal(aw.examples.length, bw.examples.length + 1);
      }
    }
  }
  assert.equal(changedRecords, 17);
  snapshotChecked = true;
}

// 7. Verify P2 date-nv untouched & SW r27 & protected IDs intact
const dateRec = byId.get('date-nv').word;
assert.match(dateRec.examples[1].en, /lunch date/i, 'P2 date-nv must remain untouched in 14G');
const swSrc = fs.readFileSync('sw.js', 'utf8');
assert.ok(swSrc.includes("new URL('./data/', self.registration.scope)"));
assert.ok(swSrc.includes('v2.96.18-r27'));
for (const keptId of ['dogmatic-a', 'impromptu-adj', 'commute-vn', 'date-nv', 'per-diem-n', 'perdiem-n']) {
  assert.equal(idCounts.get(keptId), 1);
}

console.log(JSON.stringify({
  status: 'PHASE_6C_3_8_14G_PASS',
  originalP1Reconciled: p1Ids.length,
  finalP1Targets: FINAL_P1_ALLOWLIST.length,
  p0Preserved: p0Ids.length,
  p1Batch1Preserved: BATCH1_ALLOWLIST.length,
  p1Batch2Preserved: BATCH2_ALLOWLIST.length,
  edgeCasesPreserved: EDGE3_ALLOWLIST.length,
  multiSenseEntriesComplete: multiSenseCount,
  totalRecords,
  uniqueIds: byId.size,
  totalSenses,
  totalExamples,
  snapshotOutOfScopeChecked: snapshotChecked,
  dataTreeSha256: integ.DATA_TREE_SHA256,
  manifestMatches: integ.MANIFEST_INTEGRITY_MATCH_COUNT,
}, null, 2));
