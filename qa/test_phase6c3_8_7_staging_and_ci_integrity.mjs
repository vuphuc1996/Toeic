import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  EXPECTED_AUDIO_COUNT,
  EXPECTED_AUDIO_SHA256,
  EXPECTED_DATA_TREE_FILE_COUNT,
  EXPECTED_DATA_TREE_SHA256,
  EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT,
  EXPECTED_MANIFEST_INTEGRITY_MATCH_COUNT,
  computeAggregateTreeSha256,
  verifyDataIntegrity
} from './verify_data_integrity.mjs';

const ROOT = process.cwd();

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

function sha1(rel) {
  return crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
}

function sha256(rel) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
}

function norm(s) {
  return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

console.log('=== PHASE 6C.3.8.7 STAGING CORRECTIONS & CI INTEGRITY QA ===');

// A. Grammar (1/1 typo correction)
const corrA1 = readJson('editorial-staging/wave-a/corrections-6c3-8-7/correction-a1-grammar.json');
assert.equal(corrA1.correctedCount, 1);
const ex2Fix = corrA1.corrections.find(x => x.id === 'prepositions-time-ex-2');
assert.ok(ex2Fix, 'Missing prepositions-time-ex-2 correction');
assert.ok(!ex2Fix.correctedExplanation.includes('ngày/thứ thể'), 'Old typo still present');
assert.ok(ex2Fix.correctedExplanation.includes('ngày/thứ cụ thể'), 'Corrected wording missing');
assert.equal(ex2Fix.provenance.humanReviewed, false);
assert.equal(ex2Fix.provenance.ownerApproved, false);
console.log('[PASS] A. Grammar 1/1 typo fix verified.');

// B. Reading evidence (13/13 inadequate evidence fixes + multi-doc + answer support)
const r8 = readJson('data/readings/reading-library-2.96.18-r8.json');
const r8ByQId = new Map();
for (const p of r8.readings) for (const q of p.questions) if (q.id) r8ByQId.set(q.id, { p, q });

const corrB = readJson('editorial-staging/wave-a/corrections-6c3-8-7/correction-b-reading-evidence.json');
assert.equal(corrB.correctedCount, 13);
assert.equal(corrB.corrections.length, 13);
assert.equal(corrB.preExistingSourceQuirksDocumentedSeparately[0].qId, 'mega-rd-03-q2');
for (const item of corrB.corrections) {
  const entry = r8ByQId.get(item.qId);
  assert.ok(entry, `Missing Reading r8 qId ${item.qId}`);
  const pNorm = norm(entry.p.passage);
  assert.ok(Array.isArray(item.correctedPatch.sourceEvidence) && item.correctedPatch.sourceEvidence.length >= 2, `${item.qId} must provide multi-part sourceEvidence`);
  for (const se of item.correctedPatch.sourceEvidence) {
    assert.ok(pNorm.includes(norm(se.quote)), `Verbatim quote mismatch on ${item.qId}: ${se.quote}`);
  }
  assert.ok(pNorm.includes(norm(item.correctedPatch.evidenceText)), `evidenceText mismatch on ${item.qId}`);
  assert.equal(item.provenance.humanReviewed, false);
}
console.log('[PASS] B. Reading evidence 13/13 multi-source/purpose corrections verified.');

// C. Vocabulary (12 rejected classifications, 2,271 IDs preserved, 90 not double-counted, per-diem intact)
const corrC = readJson('editorial-staging/wave-a/corrections-6c3-8-7/correction-c-vocabulary-disposition.json');
assert.equal(corrC.phoneticValuesModified, false);
assert.equal(corrC.idsDeletedOrRenamed, false);
assert.equal(corrC.rejectedWaveABlanketClassification.rejectedCount, 12);
assert.equal(corrC.backlogSummary.uniquePhoneticBacklogIdsCount, 2271);
assert.equal(corrC.backlogSummary.prevocalicRPairsTrackedSeparatelyCount, 90);
assert.equal(corrC.backlogSummary.prevocalicDoubleCountedInto2271, false);
assert.deepEqual(corrC.backlogSummary.protectedLegacyPairsPreserved, ['per-diem-n', 'perdiem-n']);
console.log('[PASS] C. Vocabulary IPA rejection & deduplicated backlog invariants verified.');

// D. Reading explanations (9/9 punctuation fixes)
const corrD = readJson('editorial-staging/wave-a/corrections-6c3-8-7/correction-d-reading-explanations.json');
assert.equal(corrD.correctedCount, 9);
assert.equal(corrD.corrections.length, 9);
for (const item of corrD.corrections) {
  assert.ok(!/\."\.|\.\."/.test(item.correctedExplanation), `Duplicate period still present on ${item.qId}`);
  assert.ok(item.correctedExplanation.endsWith('."'), `Expected clean quote closure on ${item.qId}`);
  assert.equal(item.provenance.humanReviewed, false);
}
console.log('[PASS] D. Reading explanations 9/9 punctuation fixes verified.');

// E. Part 5 (29 weak echo rewrites, 2 passed, 8 caveat, 3,897 semantic backlog explicit)
const corrE = readJson('editorial-staging/wave-a/corrections-6c3-8-7/correction-e-part5-explanations.json');
const p5 = readJson('data/practice/part5-sentence-completion.json');
const p5Map = new Map(p5.questions.map(q => [q.id, q]));
assert.equal(corrE.stagedCounts.rewrittenWeakEchoes, 29);
assert.equal(corrE.stagedCounts.retainedPassed, 2);
assert.equal(corrE.stagedCounts.retainedPassedWithCaveat, 8);
assert.equal(corrE.fullDatasetSemanticBacklog.activeQuestionsPendingFullSemanticSolving, 3897);
assert.equal(corrE.fullDatasetSemanticBacklog.activeQuestionIds.length, 3897);
for (const item of corrE.items) {
  const live = p5Map.get(item.id);
  assert.ok(live);
  assert.equal(item.answerIndex, live.answerIndex);
  if (item.correctedExplanation) {
    assert.ok(!item.correctedExplanation.includes("để đảm bảo đúng ngữ pháp và ngữ nghĩa trong câu '"), `Echo template still present on ${item.id}`);
    assert.ok(item.correctedExplanation.toLowerCase().includes(live.choices[live.answerIndex].toLowerCase()), `Missing answer token on ${item.id}`);
  }
}
console.log('[PASS] E. Part 5 29 rewrites + 2 passed + 8 caveat + 3,897 semantic backlog verified.');

// F. Listening (5/5 evidence fixes + TTS disclosure + Workstream G/H preserved)
const corrF = readJson('editorial-staging/wave-a/corrections-6c3-8-7/correction-f-listening-evidence.json');
const ls = readJson('data/listening/listening-library-2.96.8.json');
const lsMap = new Map();
for (const p of ls.listening) for (const q of p.questions) lsMap.set(q.id, { p, q });
assert.equal(corrF.correctedCount, 5);
assert.equal(corrF.workstreamGHFieldsUntouched, true);
for (const item of corrF.corrections) {
  const { p, q } = lsMap.get(item.qId);
  const segText = norm(p.segments.map(s => s.text).join('\n'));
  assert.ok(segText.includes(norm(item.correctedDraft.evidenceText)), `Listening evidenceText mismatch on ${item.qId}`);
  assert.deepEqual(item.preservedWorkstreamGHFields.choiceIds, q.choiceIds);
  assert.equal(item.preservedWorkstreamGHFields.answerIndex, q.answerIndex);
}
const tts = readJson('editorial-staging/wave-a/corrections-6c3-8-7/correction-f-tts-disclosure.json');
assert.ok(tts.revisedDisclosure.en.toLowerCase().includes('synthesized'));
assert.ok(tts.revisedDisclosure.en.toLowerCase().includes('rather than authentic toeic'));
assert.ok(tts.revisedDisclosure.vi.includes('Web Speech') && tts.revisedDisclosure.vi.includes('không phải file thu âm đề thi TOEIC thật'));
console.log('[PASS] F. Listening 5/5 evidence fixes, Workstream G/H fields, & VI/EN TTS disclosure verified.');

// G. CI Data Integrity Gate (real workspace + 8 synthetic fixture tests)
const liveResult = verifyDataIntegrity({ rootDir: ROOT });
assert.equal(liveResult.ok, true, `Live workspace integrity check failed: ${JSON.stringify(liveResult)}`);
assert.equal(liveResult.DATA_TREE_FILE_COUNT, EXPECTED_DATA_TREE_FILE_COUNT);
assert.equal(liveResult.MANIFEST_INTEGRITY_ENTRY_COUNT, EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT);
assert.equal(liveResult.MANIFEST_INTEGRITY_MATCH_COUNT, EXPECTED_MANIFEST_INTEGRITY_MATCH_COUNT);
assert.equal(liveResult.DATA_TREE_SHA256, EXPECTED_DATA_TREE_SHA256);
assert.equal(liveResult.AUDIO_COUNT, EXPECTED_AUDIO_COUNT);
assert.equal(liveResult.AUDIO_SHA256, EXPECTED_AUDIO_SHA256);

const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const swVerMatch = swSrc.match(/const CACHE_VERSION = '(toeic-workspace-shell-v2\.96\.18-r(\d+))';/);
assert.ok(swVerMatch, 'sw.js must declare toeic-workspace-shell-v2.96.18-r<N> CACHE_VERSION');
assert.ok(Number(swVerMatch[2]) >= 25, `sw.js CACHE_VERSION revision must be >= r25, got r${swVerMatch[2]}`);
const activeSwCacheVersion = swVerMatch[1];

const wfYml = fs.readFileSync(path.join(ROOT, '.github/workflows/qa.yml'), 'utf8');
assert.ok(wfYml.includes('node qa/verify_data_integrity.mjs'), 'qa.yml must invoke verify_data_integrity.mjs');
assert.ok(!wfYml.includes('test "$DATA_COUNT" -eq 89'), 'qa.yml must not retain broken 89 count check');
assert.ok(!wfYml.includes('continue-on-error'), 'qa.yml must not bypass integrity checks');
assert.ok(wfYml.includes(activeSwCacheVersion), `qa.yml must verify active SW CACHE_VERSION (${activeSwCacheVersion})`);

// Helper to create an isolated valid fixture root on disk and mutate it cleanly
function createValidFixtureRoot() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'toeic-ci-fix-'));
  fs.mkdirSync(path.join(tmp, 'data'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'assets/listening'), { recursive: true });
  const aPath = path.join(tmp, 'data/alpha.json');
  const bPath = path.join(tmp, 'data/beta.json');
  fs.writeFileSync(aPath, '{"ok":1}\n');
  fs.writeFileSync(bPath, '{"ok":2}\n');
  const manifestObj = {
    version: 'test',
    integrity: {
      'data/alpha.json': sha1Abs(aPath),
      'data/beta.json': sha1Abs(bPath)
    }
  };
  fs.writeFileSync(path.join(tmp, 'data/manifest.json'), JSON.stringify(manifestObj, null, 2));
  const audioPath = path.join(tmp, 'assets/listening/sample.jpg');
  fs.writeFileSync(audioPath, 'imgbytes');
  const dTree = computeAggregateTreeSha256(tmp, 'data');
  const aTree = computeAggregateTreeSha256(tmp, 'assets/listening');
  return { tmp, expectedOpts: {
    rootDir: tmp,
    expectedDataTreeFileCount: 3, // alpha + beta + manifest
    expectedManifestIntegrityEntryCount: 2,
    expectedManifestIntegrityMatchCount: 2,
    expectedDataTreeSha256: dTree.sha256,
    expectedAudioCount: 1,
    expectedAudioSha256: aTree.sha256
  }};
}
function sha1Abs(fp) { return crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex'); }

const { tmp: fRoot, expectedOpts } = createValidFixtureRoot();
try {
  // 1. Valid 3-tree / 2-manifest fixture (mirrors 92 / 91 semantics)
  const r1 = verifyDataIntegrity(expectedOpts);
  assert.equal(r1.ok, true);

  // 2. Manifest included inside its own integrity entries -> MUST fail
  {
    const mPath = path.join(fRoot, 'data/manifest.json');
    const orig = fs.readFileSync(mPath, 'utf8');
    const m = JSON.parse(orig);
    m.integrity['data/manifest.json'] = sha1Abs(mPath);
    fs.writeFileSync(mPath, JSON.stringify(m));
    const dSha = computeAggregateTreeSha256(fRoot, 'data').sha256;
    const res = verifyDataIntegrity({ ...expectedOpts, expectedDataTreeSha256: dSha });
    assert.equal(res.ok, false);
    assert.equal(res.failedVariable, 'MANIFEST_SELF_REFERENCE');
    fs.writeFileSync(mPath, orig);
  }

  // 3. One missing manifest file -> MUST fail
  {
    const bPath = path.join(fRoot, 'data/beta.json');
    const origB = fs.readFileSync(bPath, 'utf8');
    fs.unlinkSync(bPath);
    const dSha = computeAggregateTreeSha256(fRoot, 'data').sha256;
    const res = verifyDataIntegrity({ ...expectedOpts, expectedDataTreeFileCount: 2, expectedDataTreeSha256: dSha });
    assert.equal(res.ok, false);
    assert.equal(res.failedVariable, 'MISSING_MANIFEST_FILE');
    fs.writeFileSync(bPath, origB);
  }

  // 4. One changed file hash -> MUST fail
  {
    const aPath = path.join(fRoot, 'data/alpha.json');
    const origA = fs.readFileSync(aPath, 'utf8');
    fs.writeFileSync(aPath, '{"ok":999}\n');
    const dSha = computeAggregateTreeSha256(fRoot, 'data').sha256;
    const res = verifyDataIntegrity({ ...expectedOpts, expectedDataTreeSha256: dSha });
    assert.equal(res.ok, false);
    assert.equal(res.failedVariable, 'MANIFEST_ENTRY_SHA1');
    fs.writeFileSync(aPath, origA);
  }

  // 5. One duplicate manifest path -> MUST fail
  {
    const mPath = path.join(fRoot, 'data/manifest.json');
    const origM = fs.readFileSync(mPath, 'utf8');
    const hA = sha1Abs(path.join(fRoot, 'data/alpha.json'));
    const hB = sha1Abs(path.join(fRoot, 'data/beta.json'));
    fs.writeFileSync(mPath, `{"integrity":{"data/alpha.json":"${hA}","data/alpha.json":"${hA}","data/beta.json":"${hB}"}}`);
    const dSha = computeAggregateTreeSha256(fRoot, 'data').sha256;
    const res = verifyDataIntegrity({ ...expectedOpts, expectedDataTreeSha256: dSha });
    assert.equal(res.ok, false);
    assert.equal(res.failedVariable, 'MANIFEST_DUPLICATE_PATHS');
    fs.writeFileSync(mPath, origM);
  }

  // 6. One unexpected non-manifest data file -> MUST fail
  {
    const xPath = path.join(fRoot, 'data/rogue.json');
    fs.writeFileSync(xPath, '{}');
    const dSha = computeAggregateTreeSha256(fRoot, 'data').sha256;
    const res = verifyDataIntegrity({ ...expectedOpts, expectedDataTreeFileCount: 4, expectedDataTreeSha256: dSha });
    assert.equal(res.ok, false);
    assert.equal(res.failedVariable, 'UNEXPECTED_DATA_FILES');
    fs.unlinkSync(xPath);
  }

  // 7. Audio count/checksum mismatch -> MUST fail
  {
    const res = verifyDataIntegrity({ ...expectedOpts, expectedAudioSha256: '0'.repeat(64) });
    assert.equal(res.ok, false);
    assert.equal(res.failedVariable, 'AUDIO_SHA256');
  }

  // 8. Genuine mismatched aggregate data tree hash -> MUST fail
  {
    const res = verifyDataIntegrity({ ...expectedOpts, expectedDataTreeSha256: 'f'.repeat(64) });
    assert.equal(res.ok, false);
    assert.equal(res.failedVariable, 'DATA_TREE_SHA256');
  }
} finally {
  fs.rmSync(fRoot, { recursive: true, force: true });
}
console.log('[PASS] G. CI 92/91 integrity & all 8 fixture tests passed.');

// H. Runtime isolation & protected baseline invariance
assert.ok(!swSrc.includes('editorial-staging'), 'sw.js must remain isolated from editorial-staging');
const protectedSha1 = [
  ['data/manifest.json', '26b5d5d8b37293e9334f4f92719e1509d8a576b9'],
  ['data/readings/reading-library-2.96.18-r8.json', 'a28fdd2d8bf1e327665bc8885a5b51c20c9da3a7'],
  ['data/listening/listening-library-2.96.8.json', 'bb321fb7ceba985f58206a242f3d1aa0d8ed2983'],
  ['data/grammar/lessons.json', 'c7beeb1a1a5b6f302cdfced36302159709430daf'],
  ['data/practice/part5-sentence-completion.json', '7ff9ab7cbc15327b94cff5f61a84c808fca99230'],
  ['data/vocabulary/P.json', '56b7b79e4bf699e4dada0b0c89fea10fadd076ad']
];
for (const [fp, exp] of protectedSha1) {
  assert.equal(sha1(fp), exp, `Protected SHA-1 changed on ${fp}`);
}
const origStagingSha256 = [
  ['editorial-staging/wave-a/batch-a1-grammar.json', '48d320c9222dd2d3ede6decb9cc12b4003beef91b74cf99e89c7a706970bf44e'],
  ['editorial-staging/wave-a/batch-a2-reading-evidence.json', '299d56f1668562163620ea0a5a7c8f5eb60031889f343c6fe2035db7a6268b2c'],
  ['editorial-staging/wave-a/batch-a3-a7-vocabulary.json', '4762347c2440976f97168cac2f1747bcda77f0f8c4a2231fd6490aacf029b220'],
  ['editorial-staging/wave-a/batch-a4-reading-expansion.json', '0019a91d8951a4c1b0dee64d27578998b027ff3ed25aab4e4d2c12cd9d196324'],
  ['editorial-staging/wave-a/batch-a5-part5.json', '6bfd172beca18b895fae88940b24cb47f2edfef0948d28106e8788e0a78a5c30'],
  ['editorial-staging/wave-a/batch-a6-listening.json', '4cab471bad81c579ae712941eb07563fd8e036079691c3a76bfd9a7b101bc3eb'],
  ['editorial-staging/wave-a/manifest-staging.json', '5b7cfba1d7f5bb39c0b9d49193b8bb0f33c8bdd1bd8aa4d5b5f5aff9cd21a227'],
  ['editorial-staging/wave-a/README.md', 'c9fe636194456dff6a2dcc297fc9efb86c3abfd0290ed6a976d58266fb9f31b2']
];
for (const [fp, exp] of origStagingSha256) {
  assert.equal(sha256(fp), exp, `Original Wave A file modified: ${fp}`);
}
console.log('[PASS] H. Runtime isolation, protected hashes, and original Wave A files preserved.');
console.log('ALL_PHASE_6C3_8_7_QA_PASS');
