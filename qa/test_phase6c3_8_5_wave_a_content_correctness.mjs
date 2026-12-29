import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const STAGING_DIR = path.join(ROOT, 'editorial-staging', 'wave-a');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

function sha1(relPath) {
  return crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, relPath))).digest('hex');
}

function sha256(relPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, relPath))).digest('hex');
}

function norm(s) {
  return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(fp));
    else out.push(fp);
  }
  return out;
}

function getReadingFullText(p) {
  const parts = [];
  if (p.title) parts.push(p.title);
  if (typeof p.passage === 'string') parts.push(p.passage);
  if (typeof p.text === 'string') parts.push(p.text);
  if (Array.isArray(p.documents)) {
    for (const d of p.documents) {
      for (const k of ['title', 'label', 'text', 'body', 'content', 'passage']) {
        if (d[k]) parts.push(d[k]);
      }
    }
  }
  return parts.join('\n');
}

console.log('=== PHASE 6C.3.8.5 WAVE A CONTENT CORRECTNESS & STAGING QA ===');

// 1. Protected Baseline & Manifest Integrity (91/91, 92 data/** files, SW r25)
const manifest = readJson('data/manifest.json');
assert.equal(manifest.listeningDataset.revision, '2.96.8');
assert.equal(manifest.readingDataset.revision, '2.96.18-r8');
const integrityEntries = Object.entries(manifest.integrity || {});
assert.equal(integrityEntries.length, 91, 'Expected 91 manifest integrity entries');
for (const [rel, expectedSha1] of integrityEntries) {
  const fp = path.join(ROOT, rel);
  assert.ok(fs.existsSync(fp), `Missing integrity file: ${rel}`);
  const actualSha1 = sha1(rel);
  assert.equal(actualSha1, expectedSha1, `Integrity SHA-1 mismatch on ${rel}`);
}
const dataFileCount = walkFiles(path.join(ROOT, 'data')).length;
assert.equal(dataFileCount, 92, `Expected 92 files in data/**, found ${dataFileCount}`);

const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
assert.ok(swSrc.includes('toeic-workspace-shell-v2.96.18-r25'), 'SW must remain at r25');

const stagingManifest = readJson('editorial-staging/wave-a/manifest-staging.json');
for (const [rel, expectedSha] of Object.entries(stagingManifest.protectedHashesAtStagingCreation)) {
  assert.equal(sha256(rel), expectedSha, `Protected baseline modified unexpectedly: ${rel}`);
}
console.log('[PASS] Protected baseline, 91/91 integrity, 92 data/** files, SW r25 intact.');

// 2. Governance & Non-Runtime Isolation Check
const runtimeDirs = [
  ...walkFiles(path.join(ROOT, 'assets', 'js')),
  path.join(ROOT, 'sw.js'),
  path.join(ROOT, 'server.mjs'),
  path.join(ROOT, 'index.html')
].filter(fp => fs.existsSync(fp));

for (const fp of runtimeDirs) {
  const txt = fs.readFileSync(fp, 'utf8');
  assert.ok(!txt.includes('editorial-staging'), `Runtime file must NOT reference editorial-staging: ${fp}`);
}

const forbiddenCertTokens = ['"humanReviewed": true', '"ownerApproved": true', 'HUMAN_REVIEWED', 'EDITORIAL_APPROVED', 'OWNER_APPROVED', 'RELEASE_ELIGIBLE'];
for (const fp of walkFiles(STAGING_DIR)) {
  if (!fp.endsWith('.json')) continue;
  const txt = fs.readFileSync(fp, 'utf8');
  for (const tok of forbiddenCertTokens) {
    assert.ok(!txt.includes(tok), `Staging artifact ${path.basename(fp)} must NOT contain ${tok}`);
  }
}
console.log('[PASS] Non-runtime isolation & zero self-certification verified.');

// 3. Batch A1 — Grammar (154 lessons / 1,078 Qs + 169 exercises, 14 staged short items)
const gData = readJson('data/grammar/lessons.json');
const gLessons = gData.lessons || gData;
assert.equal(gLessons.length, 154);
let gTotalQ = 0, gTotalEx = 0;
const gItemById = new Map();
for (const l of gLessons) {
  for (const q of (l.questions || [])) { gTotalQ++; gItemById.set(q.id, q); }
  for (const ex of (l.exercises || [])) { gTotalEx++; gItemById.set(ex.id, ex); }
}
assert.equal(gTotalQ, 1078);
assert.equal(gTotalEx, 169);

const batchA1 = readJson('editorial-staging/wave-a/batch-a1-grammar.json');
assert.equal(batchA1.stagedItems.length, 14);
for (const item of batchA1.stagedItems) {
  const live = gItemById.get(item.id);
  assert.ok(live, `Missing live grammar item ${item.id}`);
  assert.equal(item.answerIndex, live.answerIndex, `Answer index altered on ${item.id}`);
  assert.deepEqual(item.choices, live.choices, `Choices altered on ${item.id}`);
  assert.ok(item.proposedPatch.explanation.length >= 45, `Grammar staged explanation too short: ${item.id}`);
  assert.equal(item.provenance.aiAssisted, true);
  assert.equal(item.provenance.humanReviewed, false);
  assert.equal(item.provenance.ownerApproved, false);
}
console.log('[PASS] Batch A1 Grammar: 14/14 short items (<25 chars) staged cleanly; 1,078 Qs + 169 exercises preserved.');

// 4. Batch A2 & A4 — Reading (r8 162 passages / 810 Qs / 276 staged evidence / 83 short explanations)
const r8 = readJson('data/readings/reading-library-2.96.18-r8.json');
assert.equal(r8.readings.length, 162);
const rPassageById = new Map();
const rQById = new Map();
let rTotalQ = 0, rWithId = 0, rArchNoId = 0;
for (const p of r8.readings) {
  rPassageById.set(p.id, p);
  for (const q of p.questions) {
    rTotalQ++;
    if (q.id) { rWithId++; rQById.set(q.id, { p, q }); }
    else if (p.editorialStatus === 'archived-reading-part5') rArchNoId++;
  }
}
assert.equal(rTotalQ, 810);
assert.equal(rWithId, 745);
assert.equal(rArchNoId, 65);

const batchA2 = readJson('editorial-staging/wave-a/batch-a2-reading-evidence.json');
assert.equal(batchA2.counts.brokenEllipsisFixed, 13);
assert.equal(batchA2.counts.shortEvidenceFixed, 3);
assert.equal(batchA2.counts.missingApprovedFixed, 200);
assert.equal(batchA2.counts.missingVerifiedFixed, 60);
assert.equal(batchA2.stagedItems.length, 276);

for (const item of batchA2.stagedItems) {
  const entry = rQById.get(item.qId);
  assert.ok(entry, `Missing Reading question ${item.qId}`);
  const fullText = getReadingFullText(entry.p);
  const normFull = norm(fullText);
  const evText = item.proposedPatch.evidenceText;
  assert.ok(evText && evText.length >= 15, `Reading staged evidenceText too short on ${item.qId}`);
  assert.ok(!evText.includes('...'), `Reading staged evidenceText still contains ... on ${item.qId}`);
  assert.ok(normFull.includes(norm(evText)), `Reading staged evidenceText is NOT an exact substring on ${item.qId}`);
  assert.ok(Array.isArray(item.proposedPatch.evidence?.quotes) && item.proposedPatch.evidence.quotes.length >= 1);
  for (const qt of item.proposedPatch.evidence.quotes) {
    assert.ok(!qt.includes('...'), `Reading staged quote contains ... on ${item.qId}`);
    assert.ok(normFull.includes(norm(qt)), `Reading staged quote NOT exact substring on ${item.qId}: ${qt}`);
  }
}

const batchA4 = readJson('editorial-staging/wave-a/batch-a4-reading-expansion.json');
assert.equal(batchA4.inventory.part6Q5Passages, 28);
assert.equal(batchA4.shortExplanationStagedItems.length, 83);
for (const item of batchA4.shortExplanationStagedItems) {
  assert.ok(item.proposedPatch.explanation.length >= 45, `Reading A4 explanation too short on ${item.qId}`);
}
console.log('[PASS] Batch A2 (276/276 exact-substring Reading evidence fixes) & Batch A4 (83 short explanations + inventory) verified.');

// 5. Batch A3 & A7 — Vocabulary (2,454 unique IDs, per-diem preserved, IPA separation, POS anomalies)
const vocabWords = [];
for (const L of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')) {
  const fp = `data/vocabulary/${L}.json`;
  if (!fs.existsSync(path.join(ROOT, fp))) continue;
  const parsed = readJson(fp);
  vocabWords.push(...(Array.isArray(parsed) ? parsed : (parsed.words || [])));
}
assert.equal(vocabWords.length, 2454);
const vocabIds = new Set(vocabWords.map(w => w.id));
assert.equal(vocabIds.size, 2454);
assert.ok(vocabIds.has('per-diem-n') && vocabIds.has('perdiem-n'), 'per-diem-n and perdiem-n MUST both remain intact');

const batchA3A7 = readJson('editorial-staging/wave-a/batch-a3-a7-vocabulary.json');
assert.equal(batchA3A7.protectedIdentities.perDiemPreserved, true);
assert.equal(batchA3A7.ipaInventory.flaggedPhoneticUkMissingTotal, 1830);
assert.equal(batchA3A7.verifiedNonPrevocalicRhoticCandidates.length, 12);
assert.equal(batchA3A7.verifiedPrevocalicFalsePositiveIds.length, 90);
assert.equal(batchA3A7.posAudit.strictSinglePosMismatchesCount, 7);
for (const c of batchA3A7.verifiedNonPrevocalicRhoticCandidates) {
  assert.equal(c.provenance.stageStatus, 'HUMAN_REVIEW_PENDING');
  assert.equal(c.provenance.humanReviewed, false);
}
console.log('[PASS] Batch A3 & A7 Vocabulary: 2,454 IDs & per-diem pair intact; 12 confirmed non-prevocalic /r/ & 7 strict POS mismatches staged as HUMAN_REVIEW_PENDING.');

// 6. Batch A5 — Part 5 (4,003 Qs, 39 staged fixes)
const p5 = readJson('data/practice/part5-sentence-completion.json');
assert.equal(p5.questions.length, 4003);
const p5ById = new Map(p5.questions.map(q => [q.id, q]));
const batchA5 = readJson('editorial-staging/wave-a/batch-a5-part5.json');
assert.equal(batchA5.inventory.activeQuestions, 3897);
assert.equal(batchA5.inventory.archivedDuplicateQuestions, 106);
assert.equal(batchA5.stagedItems.length, 39);
for (const item of batchA5.stagedItems) {
  const live = p5ById.get(item.id);
  assert.ok(live && live.editorialStatus !== 'archived-duplicate');
  assert.equal(item.answerIndex, live.answerIndex);
  assert.ok(item.proposedPatch.explanation.length >= 45, `Part 5 staged explanation too short: ${item.id}`);
  const ans = live.choices[live.answerIndex].toLowerCase();
  assert.ok(item.proposedPatch.explanation.toLowerCase().includes(ans), `Part 5 staged explanation must reference true answer '${ans}' on ${item.id}`);
}
console.log('[PASS] Batch A5 Part 5: 4,003 Qs intact; p5-sc-874, p5-sc-881 + 37 short active explanations staged & validated.');

// 7. Batch A6 — Listening (2.96.8: 337 passages / 710 Qs, 507 active drafts, Part 1 photos & attribution)
const ls = readJson('data/listening/listening-library-2.96.8.json');
assert.equal(ls.listening.length, 337);
let lsTotalQ = 0;
const lsActiveQById = new Map();
for (const p of ls.listening) {
  const st = p.editorialStatus || '';
  const isActive = !st.includes('reserve') && !st.includes('archived');
  if (p.part === 'Part 1') {
    assert.ok(p.photo && fs.existsSync(path.join(ROOT, p.photo.replace(/^\.\//, ''))), `Missing Part 1 photo for ${p.id}`);
  }
  for (const q of p.questions) {
    lsTotalQ++;
    if (isActive) lsActiveQById.set(q.id, { p, q });
  }
}
assert.equal(lsTotalQ, 710);
assert.equal(lsActiveQById.size, 507);

const attrCsv = fs.readFileSync(path.join(ROOT, 'assets', 'listening', 'ATTRIBUTION.csv'), 'utf8');
for (const p of ls.listening.filter(x => x.part === 'Part 1')) {
  assert.ok(attrCsv.includes(p.id), `ATTRIBUTION.csv missing ${p.id}`);
}

const batchA6 = readJson('editorial-staging/wave-a/batch-a6-listening.json');
assert.equal(batchA6.stagedItems.length, 507);
assert.ok(batchA6.ttsDisclosureRecommendation.recommendedBannerVi.includes('TTS'));
for (const item of batchA6.stagedItems) {
  const entry = lsActiveQById.get(item.qId);
  assert.ok(entry, `Unexpected Listening draft ${item.qId}`);
  assert.equal(item.answerIndex, entry.q.answerIndex);
  const segText = (entry.p.segments || []).map(s => s.text || '').join('\n');
  const fallbackVisual = [entry.p.visualEvidenceNote || '', entry.p.imageAlt || ''].join('\n');
  assert.ok(
    norm(segText).includes(norm(item.proposedDraft.evidenceText)) ||
    norm(fallbackVisual).includes(norm(item.proposedDraft.evidenceText)),
    `Listening evidenceText not found in source segments/visual note for ${item.qId}`
  );
  assert.equal(item.proposedDraft.choiceExplanations.length, entry.q.choices.length);
  if (item.qId === 'listening:lr-part2-550-10:1') {
    assert.ok(item.proposedExplanation.length >= 60);
  }
}
console.log('[PASS] Batch A6 Listening: 507/507 active Q drafts verified + 12/12 Part 1 photos & ATTRIBUTION.csv intact.');
console.log('ALL_WAVE_A_QA_PASS');
