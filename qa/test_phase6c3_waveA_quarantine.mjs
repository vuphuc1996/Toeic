import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const TARGET_IDS = [
  'batch025-part2-client-appointment',
  'batch025-part2-equipment-status',
  'lr-part2-550-01',
  'lr-part4-550-04',
  'lr-part2-56',
  'part2-visitor-parking'
];
const V2_PARTNERS = [
  'batch025-part2-client-appointment-v2',
  'batch025-part2-equipment-status-v2'
];
const RETAINED_ALL = [
  ...V2_PARTNERS,
  'mega-part2-01',
  'mega-part4-02',
  'lr-part2-550-10',
  'batch027-part2-parking-access'
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json'
};

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const rel = (req.url || '/').split('?')[0] === '/' ? 'index.html' : (req.url || '/').split('?')[0].replace(/^\/+/, '');
      const fp = path.join(ROOT, rel);
      if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.statusCode = 404;
        return res.end('Not Found');
      }
      const ext = path.extname(fp).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      res.end(fs.readFileSync(fp));
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, baseUrl: 'http://127.0.0.1:' + server.address().port }));
  });
}

async function launchChromium() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    return await chromium.launch({
      headless: true,
      executablePath: '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell'
    });
  }
}

async function main() {
  // 1. Static JSON & Manifest SHA-1 assertions
  const libBuf = fs.readFileSync(path.join(ROOT, 'data/listening/listening-library.json'));
  const libSha1 = crypto.createHash('sha1').update(libBuf).digest('hex');
  const lib = JSON.parse(libBuf.toString('utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));

  assert.equal(manifest.version, '2.96.6');
  assert.equal(manifest.integrity['data/listening/listening-library.json'], libSha1, 'Manifest Listening SHA-1 mismatch');

  const items = lib.listening;
  assert.equal(items.length, 337);
  const totalQ = items.reduce((s, it) => s + (it.questions || []).length, 0);
  const totalSeg = items.reduce((s, it) => s + (it.segments || []).length, 0);
  assert.equal(totalQ, 710);
  assert.equal(totalSeg, 562);

  // Exact six quarantined IDs; no other record quarantined
  const quarantinedItems = items.filter(it => it.editorialStatus === 'archived-duplicate');
  assert.deepEqual(
    quarantinedItems.map(it => it.id).sort(),
    [...TARGET_IDS].sort(),
    'Quarantined ID set must match exact six owner-approved targets'
  );

  // Retained partners and lr-part2-50 / lr-part2-22 remain unquarantined
  for (const id of V2_PARTNERS) {
    const rec = items.find(it => it.id === id);
    assert(rec, 'Missing v2 partner: ' + id);
    assert.equal(rec.editorialStatus, 'reserve-pending-independent-review');
  }
  for (const id of RETAINED_ALL) {
    const rec = items.find(it => it.id === id);
    assert(rec, 'Missing retained partner: ' + id);
    assert.notEqual(rec.editorialStatus, 'archived-duplicate');
  }
  for (const id of ['lr-part2-50', 'lr-part2-22']) {
    const rec = items.find(it => it.id === id);
    assert(rec, 'Missing protected Part 2 record: ' + id);
    assert.equal(rec.editorialStatus, undefined, id + ' must remain missing/unquarantined in Wave A');
  }

  // Exact status counts
  const counts = { approved: 0, verified: 0, reserve: 0, missing: 0, quarantined: 0, other: 0 };
  for (const it of items) {
    const st = typeof it.editorialStatus === 'string' ? it.editorialStatus.trim() : '';
    if (!st) counts.missing++;
    else if (st === 'approved') counts.approved++;
    else if (st === 'verified') counts.verified++;
    else if (st === 'reserve-pending-independent-review') counts.reserve++;
    else if (st === 'archived-duplicate') counts.quarantined++;
    else counts.other++;
  }
  assert.deepEqual(counts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });

  // 2. Runtime browser checks (shared helpers, /data, /listening, /mocktest, Review Bank history)
  const { server, baseUrl } = await startServer();
  let browser;
  try {
    browser = await launchChromium();
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const pageErrors = [];
    page.on('pageerror', e => pageErrors.push(String(e)));

    await page.goto(baseUrl + '/#/data', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('[data-stat-src="Bài nghe"]')?.dataset?.statStatus === 'loaded', { timeout: 10000 });
    const lisStatTxt = await page.innerText('[data-stat-src="Bài nghe"]');
    assert(lisStatTxt.includes('337 tổng'), 'Missing 337 total: ' + lisStatTxt);
    assert(lisStatTxt.includes('0 đạt chuẩn phát hành'), 'Missing 0 releaseEligible: ' + lisStatTxt);
    assert(lisStatTxt.includes('91 chờ duyệt độc lập (reserve)'), 'Missing 91 reserve: ' + lisStatTxt);
    assert(lisStatTxt.includes('240 chưa phân loại (missing)'), 'Missing 240 missing: ' + lisStatTxt);
    assert(lisStatTxt.includes('6 đã cách ly (quarantined)'), 'Missing 6 quarantined: ' + lisStatTxt);
    assert(!lisStatTxt.includes('trạng thái khác'), 'Quarantined must NOT appear as trạng thái khác: ' + lisStatTxt);

    // shared.js helper assertions
    const helperRes = await page.evaluate(async (targetIds) => {
      const { LISTENING_RELEASE_STATUSES, isListeningReleaseEligible, summarizeListeningInventory } = await import('./assets/js/modules/shared.js');
      const { listeningLibrary } = await import('./assets/js/data/loader.js');
      const lib = await listeningLibrary();
      const inv = summarizeListeningInventory(lib);
      const targetEligible = targetIds.map(id => {
        const rec = lib.find(x => x.id === id);
        return { id, status: rec?.editorialStatus, eligible: isListeningReleaseEligible(rec) };
      });
      return {
        allowlist: [...LISTENING_RELEASE_STATUSES],
        inv,
        targetEligible,
        approvedEligible: isListeningReleaseEligible({ id: 'syn-a', editorialStatus: 'approved' }),
        verifiedEligible: isListeningReleaseEligible({ id: 'syn-v', editorialStatus: 'verified' }),
        quarantinedEligible: isListeningReleaseEligible({ id: 'syn-q', editorialStatus: 'archived-duplicate' }),
        reserveEligible: isListeningReleaseEligible({ id: 'syn-r', editorialStatus: 'reserve-pending-independent-review' }),
        missingEligible: isListeningReleaseEligible({ id: 'syn-m' })
      };
    }, TARGET_IDS);

    assert.deepEqual(helperRes.allowlist.sort(), ['approved', 'verified']);
    assert.deepEqual(helperRes.inv, { total: 337, releaseEligible: 0, approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });
    for (const te of helperRes.targetEligible) {
      assert.equal(te.status, 'archived-duplicate');
      assert.equal(te.eligible, false, te.id + ' must be excluded from release eligibility');
    }
    assert.equal(helperRes.approvedEligible, true);
    assert.equal(helperRes.verifiedEligible, true);
    assert.equal(helperRes.quarantinedEligible, false);
    assert.equal(helperRes.reserveEligible, false);
    assert.equal(helperRes.missingEligible, false);

    // Practice & Mock Test exclusion checks
    await page.goto(baseUrl + '/#/listening', { waitUntil: 'load' });
    await page.waitForFunction(() => (document.body.innerText || '').includes('chưa có bài nghe được phê duyệt'), { timeout: 10000 });
    await page.goto(baseUrl + '/#/mocktest', { waitUntil: 'load' });
    await page.getByRole('button', { name: 'TOEIC L&R Rút gọn (40 câu)' }).click();
    await page.waitForFunction(() => (document.body.innerText || '').includes('0/20 câu Listening'), { timeout: 10000 });

    // Review Bank historical readability check for quarantined Listening records + non-Listening intact
    const rbCheck = await page.evaluate(async () => {
      const { recordQuestionReview, getQuestionReviewBank, buildUnifiedReviewQueue } = await import('./assets/js/modules/review-bank.js');
      const k1 = 'listening:batch025-part2-client-appointment:1';
      const k2 = 'listening:lr-part2-56:q0';
      const kG = 'grammar:demo-001:q0';
      recordQuestionReview(k1, { kind: 'listening', sourceId: 'batch025-part2-client-appointment', prompt: 'Historical quarantined v1', choices: ['A','B','C'], answerIndex: 0 }, false);
      recordQuestionReview(k2, { kind: 'listening', sourceId: 'lr-part2-56', prompt: 'Historical quarantined near-dup', choices: ['A','B','C'], answerIndex: 0 }, false);
      recordQuestionReview(kG, { kind: 'grammar', sourceId: 'demo-001', prompt: 'Historical grammar item', choices: ['A','B','C','D'], answerIndex: 1 }, false);
      const bank = getQuestionReviewBank();
      const built = buildUnifiedReviewQueue({}, [], { limit: 12 });
      const qKeys = (built.queue || []).map(x => x.reviewKey);
      return {
        hasK1: Boolean(bank.items[k1]),
        hasK2: Boolean(bank.items[k2]),
        hasKG: Boolean(bank.items[kG]),
        k1InQueue: qKeys.includes(k1),
        k2InQueue: qKeys.includes(k2),
        kGInQueue: qKeys.includes(kG)
      };
    });
    assert.deepEqual(rbCheck, { hasK1: true, hasK2: true, hasKG: true, k1InQueue: true, k2InQueue: true, kGInQueue: true });
    assert.equal(pageErrors.length, 0, 'Unexpected page errors: ' + pageErrors.join('; '));
    await ctx.close();
  } finally {
    if (browser) await browser.close();
    server.close();
  }

  console.log(JSON.stringify({ status: 'PASS', quarantinedCount: 6, inventory: counts, manifestSha1: libSha1, rbCheckOk: true }, null, 2));
}

main().catch(err => {
  console.error('FAIL:', err);
  process.exit(1);
});
