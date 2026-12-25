import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const EXPECTED_TARGET_IDS = [
  'mega-part2-01', 'mega-part2-02', 'mega-part2-03', 'mega-part2-04',
  ...Array.from({ length: 26 }, (_, i) => `lr-part2-${String(i + 5).padStart(2, '0')}`)
];
const GENERIC_P2 = 'Choose the most appropriate response.';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg'
};

function startServer() {
  const root = process.cwd();
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/') u = '/index.html';
    const fp = path.join(root, decodeURIComponent(u));
    if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

function dirTreeDouble(dir) {
  const files = [];
  (function walk(d) {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile()) files.push(full.split(path.sep).join('/'));
    }
  })(dir);
  files.sort();
  return { count: files.length, sha256: sha256(Buffer.from(files.map(f => `${sha256(fs.readFileSync(f))}  ${f}\n`).join(''))) };
}

async function main() {
  const lisBuf = fs.readFileSync('data/listening/listening-library.json');
  const lis = JSON.parse(lisBuf.toString('utf8')).listening || [];
  const byId = new Map(lis.map(x => [x.id, x]));

  // === GLOBAL INVENTORY & STATUS ===
  assert.equal(lis.length, 337);
  let totalQ = 0, totalSeg = 0, hasQId = 0, missingQId = 0;
  const counts = { approved: 0, verified: 0, reserve: 0, missing: 0, quarantined: 0, other: 0 };
  for (const r of lis) {
    const st = typeof r.editorialStatus === 'string' ? r.editorialStatus.trim() : '';
    if (!st) counts.missing++;
    else if (st === 'approved') counts.approved++;
    else if (st === 'verified') counts.verified++;
    else if (st === 'reserve-pending-independent-review') counts.reserve++;
    else if (st === 'archived-duplicate') counts.quarantined++;
    else counts.other++;
    totalSeg += (r.segments || []).length;
    for (const q of (r.questions || [])) {
      totalQ++;
      if (q && typeof q.id === 'string' && q.id.trim()) hasQId++;
      else missingQId++;
    }
  }
  assert.equal(totalQ, 710);
  assert.equal(totalSeg, 647);
  assert.deepEqual(counts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });
  assert.equal(hasQId, 46);
  assert.equal(missingQId, 664);

  // === TARGET INTEGRITY, PRINTED STEM, TRANSLATION, ANSWER INTEGRITY ===
  assert.equal(EXPECTED_TARGET_IDS.length, 30);
  assert.equal(new Set(EXPECTED_TARGET_IDS).size, 30);

  const viRegex = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  for (const id of EXPECTED_TARGET_IDS) {
    const r = byId.get(id);
    assert(r, `Missing target ${id}`);
    assert.equal(r.part, 'Part 2');
    assert.equal(r.editorialStatus, undefined, `${id} must remain missing`);
    assert.equal(r.segments.length, 1);
    assert.equal(r.questions.length, 1);

    const q = r.questions[0];
    const segText = r.segments[0].text;
    assert.equal(typeof q.question, 'string', `${id} must retain question field`);
    assert.equal(q.prompt, undefined, `${id} must not introduce prompt field`);
    assert.equal(q.question, GENERIC_P2, `${id} must use generic Part 2 instruction`);
    assert.notEqual(norm(q.question), norm(segText), `${id} printed stem still leaks audio`);

    const tr = String(r.transcriptTranslation || '');
    assert(viRegex.test(tr), `${id} translation must be Vietnamese`);
    assert(!tr.includes(' - '), `${id} translation still contains " - " answer spoiler: ${tr}`);
    assert(!tr.includes(' — '), `${id} translation contains " — " separator: ${tr}`);
    assert(/[?.!]$/.test(tr), `${id} translation should end with sentence punctuation: ${tr}`);

    // Answer choice must not be copied verbatim into translation
    const ansChoiceNorm = norm(q.choices[q.answerIndex]);
    if (ansChoiceNorm.length > 8) {
      assert(!norm(tr).includes(ansChoiceNorm), `${id} translation contains verbatim answer choice`);
    }
    assert.equal(Array.isArray(q.choices) && q.choices.length === 3, true);
    assert(Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < 3);
    assert.equal(q.id, undefined, `${id} must not backfill q.id in Wave C`);
  }

  // Zero remaining exact question === seg0 leaks across ALL 145 Part 2 passages
  const allP2 = lis.filter(x => x.part === 'Part 2');
  assert.equal(allP2.length, 145);
  const remainingStemLeaks = allP2.filter(x => norm(x.questions[0].question || x.questions[0].prompt || '') === norm(x.segments[0].text));
  assert.equal(remainingStemLeaks.length, 0, `Remaining Part 2 printed stem leaks: ${remainingStemLeaks.map(x => x.id).join(',')}`);

  // Confirm Wave B Part 1 & Part 3 fixes preserved
  assert.equal(byId.get('part1-photocopier').title, 'Operating a photocopier');
  assert.equal(byId.get('part1-technician-inspection').title, 'Inspecting an outdoor air conditioner');
  assert.equal(byId.get('lr-part3-51').segments.length, 4);

  // Confirm manifest SHA-1 & all 88 integrity entries + protected audio dir
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  assert.equal(manifest.version, '2.96.6');
  const lisSha1 = sha1(lisBuf);
  assert.equal(manifest.integrity['data/listening/listening-library.json'], lisSha1);
  for (const [rel, exp] of Object.entries(manifest.integrity || {})) {
    assert.equal(sha1(fs.readFileSync(rel)), exp, `Manifest integrity mismatch for ${rel}`);
  }
  const audioTree = dirTreeDouble('assets/listening');
  assert.equal(audioTree.count, 13);
  assert.equal(audioTree.sha256, 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1');

  // === RUNTIME RELEASE ALLOWLIST & REVIEW BANK READABILITY (CHROMIUM) ===
  const { srv, port } = await startServer();
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});
    const ctx = await browser.newContext();
    const pg = await ctx.newPage();
    await pg.goto(`http://127.0.0.1:${port}/index.html#/data`);
    await pg.waitForLoadState('domcontentloaded');

    const rtCheck = await pg.evaluate(async () => {
      const { LISTENING_RELEASE_STATUSES, isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
      const { listeningLibrary } = await import('./assets/js/data/loader.js');
      const { recordQuestionReview, getQuestionReviewBank, buildUnifiedReviewQueue } = await import('./assets/js/modules/review-bank.js');

      const lib = await listeningLibrary();
      const k = 'listening:lr-part2-05:q0';
      recordQuestionReview(k, {
        kind: 'listening',
        sourceId: 'lr-part2-05',
        prompt: 'Choose the most appropriate response.',
        choices: ['In the supply closet down the hall.', 'No, I prefer black ink.', 'Yes, it was delivered yesterday.'],
        answerIndex: 0
      }, false);
      const bank = getQuestionReviewBank();
      const built = buildUnifiedReviewQueue({}, [], { limit: 12 });
      return {
        allowlist: [...LISTENING_RELEASE_STATUSES].sort(),
        eligibleCount: lib.filter(isListeningReleaseEligible).length,
        hasKey: Boolean(bank.items[k]),
        inQueue: (built.queue || []).some(x => x.reviewKey === k)
      };
    });

    assert.deepEqual(rtCheck.allowlist, ['approved', 'verified']);
    assert.equal(rtCheck.eligibleCount, 0);
    assert.equal(rtCheck.hasKey, true);
    assert.equal(rtCheck.inQueue, true);
    await ctx.close();
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log(JSON.stringify({
    status: 'PASS',
    targetsVerified: EXPECTED_TARGET_IDS.length,
    remainingPart2StemLeaks: 0,
    passages: lis.length,
    questions: totalQ,
    segments: totalSeg,
    qIds: { hasQId, missingQId },
    manifestSha1: lisSha1,
    manifestEntriesOk: Object.keys(manifest.integrity).length,
    releaseAllowlist: ['approved', 'verified'],
    eligibleCount: 0,
    reviewBankOk: true
  }));
}

main().catch(err => {
  console.error('PHASE_6C_3_3_WAVE_C_FAIL', err);
  process.exit(1);
});
