import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { chromium } from 'playwright';
import { EXPECTED_DATA_TREE_FILE_COUNT, EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT, verifyDataIntegrity } from './verify_data_integrity.mjs';

globalThis.addEventListener = () => {};
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const memStore = new Map();
globalThis.localStorage = { getItem: k => memStore.get(k) ?? null, setItem: (k, v) => memStore.set(k, String(v)), removeItem: k => memStore.delete(k) };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = {
  documentElement: { dataset: {}, classList: { toggle() {} } },
  querySelector: () => null,
  querySelectorAll: () => [],
  getElementById: () => null,
  createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, addEventListener() {} }),
};

const { formatExplanationHtml } = await import('../assets/js/modules/shared.js');

const EXPECTED_TOTAL_PASSAGES = 162;
const EXPECTED_TOTAL_QUESTIONS = 810;
const EXPECTED_P6_PASSAGES = 28;
const EXPECTED_P7_PASSAGES = 121;
const EXPECTED_P5_ARCHIVED = 13;
const EXPECTED_BATCH1_PASSAGES = 15;
const EXPECTED_BATCH1_QUESTIONS = 75;
const EXPECTED_PILOT_PASSAGES = 10;
const EXPECTED_PILOT_QUESTIONS = 50;
const EXPECTED_MANIFEST_KEYS = EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT;
const EXPECTED_DATA_FILES = EXPECTED_DATA_TREE_FILE_COUNT;

const PILOT_6B1_IDS = new Set([
  'lr-part6-550-01',
  'lr-part6-550-02',
  'lr-part6-cafeteria-menu',
  'lr-part6-invoice-clarification',
  'lr-part6-policy-remote-stipend',
  'lr-part7-550-01',
  'lr-part7-550-06',
  'lr-part7-museum-schedule',
  'lr-part7-chat-booth-setup',
  'lr-part7-triple-office-catering'
]);

const BATCH1_6B2_IDS = new Set([
  'lr-part6-550-03',
  'lr-part6-550-04',
  'lr-part6-software-renewal',
  'lr-part6-bank-card-security',
  'lr-part6-warehouse-inventory-email',
  'lr-part7-550-02',
  'lr-part7-550-03',
  'lr-part7-550-04',
  'lr-part7-550-07',
  'lr-part7-550-08',
  'lr-part7-gym-promo',
  'lr-part7-article-solar-factory',
  'lr-part7-product-manual-printer',
  'lr-part7-double-travel-itinerary',
  'lr-part7-triple-conference-refund'
]);

const BATCH2_6B3_IDS = new Set([
  'lr-part6-warehouse-safety-memo',
  'lr-part6-employee-survey',
  'lr-part6-hotel-spa-promo',
  'mega-part6-green-office',
  'lr-part6-branch-opening',
  'lr-part7-550-05',
  'lr-part7-museum-membership',
  'lr-part7-clinic-lab-results',
  'lr-part7-product-review',
  'lr-part7-invoice-dispute-email',
  'lr-part7-job-posting-qa-lead',
  'lr-part7-double-catering-order',
  'lr-part7-double-warranty-service',
  'lr-part7-article-port-expansion',
  'lr-part7-triple-office-relocation'
]);

const BATCH3_6B4_IDS = new Set([
  'mega-part6-software-upgrade',
  'lr-part6-onboarding-01',
  'lr-part6-client-apology',
  'lr-part6-survey-invite',
  'lr-part6-warehouse-policy',
  'lr-part7-parking-rules',
  'lr-part7-coworking-membership',
  'lr-part7-courier-rates',
  'mega-part7-invoice-discrepancy',
  'lr-part7-expense-policy',
  'lr-part7-article-ev-delivery',
  'lr-part7-memo-cybersecurity',
  'lr-part7-double-03',
  'lr-part7-double-05',
  'lr-part7-double-expo-schedule'
]);

const BATCH4_6B5_IDS = new Set([
  'mega-part7-office-relocation',
  'mega-part7-hotel-conference',
  'mega-part7-warranty-policy',
  'mega-part7-warehouse-safety',
  'mega-part7-recruitment-ad',
  'mega-part7-airline-schedule',
  'mega-part7-customer-survey',
  'mega-part7-library-membership',
  'lr-part7-double-01',
  'lr-part7-double-02',
  'lr-part7-double-04',
  'lr-part7-double-06',
  'lr-part7-double-07',
  'lr-part7-double-maintenance-email',
  'lr-part7-double-training-workshop'
]);

const BATCH5_6B6_IDS = new Set([
  'mega-part7-training-workshop',
  'lr-part7-utility-notice',
  'lr-part7-newsletter-awards',
  'lr-part7-product-recall',
  'lr-part7-it-phishing',
  'lr-part7-press-expansion',
  'lr-part7-training-feedback',
  'lr-part7-supplier-award',
  'lr-part7-warehouse-automation',
  'lr-part7-hotel-loyalty-update',
  'lr-part7-clinic-telehealth',
  'lr-part7-rail-maintenance',
  'lr-part7-office-parking-permit',
  'lr-part7-double-ad-and-review',
  'lr-part7-double-hotel-conference'
]);

const FINAL_6B7_IDS = new Set([
  'lr-part7-library-room-booking',
  'lr-part7-warranty-claim-form',
  'lr-part7-job-posting-supply-analyst',
  'lr-part7-shuttle-schedule-notice'
]);

const EXPECTED_PROTECTED = {
  'data/vocabulary': { count: 65, sha256: 'e18d4cf9a2b4b4aeca76c2b0b5aa36c73a5dfbb87bf734c1001683bb2617c5df' },
  'data/grammar': { count: 1, sha256: 'ced8f40a0bd95f7a695896348ba46eb90b1e64b245f6d2c687f723d4225acd57' },
  'data/practice': { count: 1, sha256: 'ce2b4930dd0b0fe7a3dd610c2cb6146c61dc4b75a28448e12866a43e4b06c361' },
  'data/listening': { count: 3, sha256: '3acd1fe022c2b47262c2a441538ffbcc2378412fcf45f8e5d97e2f77a6f5b10e' },
  'data/ielts': { count: 4, sha256: 'f1dad3b1e1b6fea709ab81057e8e70cafa957389e8d36a517b78be99884fb41d' },
  'data/learning-path': { count: 11, sha256: 'a1a24f8c21a83615a5ebce03400189dba2028f8f24cc6d5345faf4c3fc52c751' },
  'data/robot': { count: 1, sha256: '96ed76c6909d2a4a35721f7bb1d450cf0a50069920ed061eb587d4224b22ba89' },
  'data/verbs': { count: 1, sha256: '577acf27b31f28f4a5c0eea6c06919d9078ccadb1741bd118b584aa87df18090' },
  'assets/listening': { count: 13, sha256: 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1' },
};

const BOILERPLATE_OPT_RE = /không phù hợp với ngữ cảnh|không phù hợp về ngữ pháp hoặc ngữ cảnh câu|các phương án khác không phù hợp|vì câu cần loại từ này|đây là đáp án đúng về ngữ pháp/i;
const HARDCODED_CHOICE_LETTER_RE = /(?:^|\s)[A-D][\.:]\s|(?:Đáp án|đáp án|Chọn|chọn|Phương án|phương án|Lựa chọn|lựa chọn)\s+[A-D]\b/;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function startServer() {
  const root = process.cwd();
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/') u = '/index.html';
    const fp = path.join(root, decodeURIComponent(u));
    if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

function dirSha256Unix(dir) {
  const count = Number(execSync(`find "${dir}" -type f | wc -l`, { encoding: 'utf8' }).trim());
  const sha256 = execSync(`find "${dir}" -type f | LC_ALL=C sort | xargs -r sha256sum | sha256sum | awk '{print $1}'`, { encoding: 'utf8' }).trim();
  return { count, sha256 };
}

function permutations4() {
  const res = [];
  const p = (arr, cur = []) => {
    if (!arr.length) { res.push(cur); return; }
    for (let i = 0; i < arr.length; i++) p(arr.filter((_, j) => j !== i), [...cur, arr[i]]);
  };
  p([0, 1, 2, 3]);
  return res;
}

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkProtectedAndManifest() {
  const integ = verifyDataIntegrity();
  assert.equal(integ.ok, true, `verifyDataIntegrity failed: ${JSON.stringify(integ)}`);
  const dataInfo = dirSha256Unix('data');
  assert.equal(dataInfo.count, EXPECTED_DATA_FILES, `Expected ${EXPECTED_DATA_FILES} files under data/, got ${dataInfo.count}`);
  for (const [dir, exp] of Object.entries(EXPECTED_PROTECTED)) {
    const info = dirSha256Unix(dir);
    assert.equal(info.count, exp.count, `Protected file count changed for ${dir}: ${info.count}`);
    assert.equal(info.sha256, exp.sha256, `Protected SHA-256 changed for ${dir}: ${info.sha256}`);
  }
  const readingInfo = dirSha256Unix('data/readings');
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const entries = Object.entries(manifest.integrity || {});
  assert.equal(entries.length, EXPECTED_MANIFEST_KEYS, `Expected ${EXPECTED_MANIFEST_KEYS} manifest entries`);
  for (const [fp, expectedSha1] of entries) {
    assert(fs.existsSync(fp), `Missing manifest file: ${fp}`);
    const actualSha1 = crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex');
    assert.equal(actualSha1, expectedSha1, `Manifest SHA-1 mismatch for ${fp}`);
  }
  return {
    dataSha256: dataInfo.sha256,
    readingsSha256: readingInfo.sha256,
    readingsSha1: manifest.integrity['data/readings/reading-library.json']
  };
}

function checkBatch1DataAndFormatting() {
  const raw = JSON.parse(fs.readFileSync('data/readings/reading-library.json', 'utf8'));
  const readings = raw.readings || [];
  assert.equal(readings.length, EXPECTED_TOTAL_PASSAGES);
  const totalQuestions = readings.reduce((sum, r) => sum + (r.questions || []).length, 0);
  assert.equal(totalQuestions, EXPECTED_TOTAL_QUESTIONS);

  assert.equal(readings.filter(r => r.part === 'Part 6').length, EXPECTED_P6_PASSAGES);
  assert.equal(readings.filter(r => r.part === 'Part 7').length, EXPECTED_P7_PASSAGES);
  assert.equal(readings.filter(r => r.editorialStatus === 'archived-reading-part5').length, EXPECTED_P5_ARCHIVED);

  let batch1Count = 0;
  let batch1P6 = 0;
  let batch1P7 = 0;
  let batch1Questions = 0;
  let pilotCount = 0;
  let pilotQuestions = 0;
  let enrichedTotal = 0;
  let remainingApprovedVerified = 0;
  let remainingApproved = 0;
  let remainingVerified = 0;
  let remainingApprovedPart6 = 0;
  let remainingApprovedPart7 = 0;
  let remainingVerifiedPart6 = 0;
  let remainingVerifiedPart7 = 0;
  const remainingVerifiedIds = [];
  const pendingIds = new Set();
  const enrichedIds = new Set();
  let permChecks = 0;
  const seenReasons = new Set();
  const all24 = permutations4();

  for (const r of readings) {
    const isPilot = PILOT_6B1_IDS.has(r.id);
    const isBatch1 = BATCH1_6B2_IDS.has(r.id);
    const isBatch2 = BATCH2_6B3_IDS.has(r.id);
    const isBatch3 = BATCH3_6B4_IDS.has(r.id);
    const isBatch4 = BATCH4_6B5_IDS.has(r.id);
    const isBatch5 = BATCH5_6B6_IDS.has(r.id);
    const isFinal = FINAL_6B7_IDS.has(r.id);
    assert([isPilot, isBatch1, isBatch2, isBatch3, isBatch4, isBatch5, isFinal].filter(Boolean).length <= 1, `Passage cannot overlap batches: ${r.id}`);

    const questions = r.questions || [];
    const hasAllEnrichedFields = questions.length > 0 && questions.every(q =>
      typeof q.singleAnswerReason === 'string' &&
      q.singleAnswerReason.trim().length > 0 &&
      Array.isArray(q.optionExplanations) &&
      q.optionExplanations.length === 4
    );

    if (isPilot) pilotCount++;
    if (isBatch1) {
      batch1Count++;
      assert(['approved', 'verified'].includes(r.editorialStatus), `Ineligible status on Batch 1 ${r.id}: ${r.editorialStatus}`);
      if (r.part === 'Part 6') batch1P6++;
      if (r.part === 'Part 7') batch1P7++;
    }

    if (isPilot || isBatch1 || isBatch2 || isBatch3 || isBatch4 || isBatch5 || isFinal) {
      assert(hasAllEnrichedFields, `Expected enriched passage ${r.id} to have complete explanations`);
      enrichedTotal++;
      enrichedIds.add(r.id);
    } else if (['approved', 'verified'].includes(r.editorialStatus)) {
      assert(!hasAllEnrichedFields, `Pending passage ${r.id} must not be treated as enriched`);
      remainingApprovedVerified++;
      pendingIds.add(r.id);
      if (r.editorialStatus === 'approved') {
        remainingApproved++;
        if (r.part === 'Part 6') remainingApprovedPart6++;
        else if (r.part === 'Part 7') remainingApprovedPart7++;
        else assert.fail(`Unexpected part for pending approved passage ${r.id}: ${r.part}`);
      } else {
        remainingVerified++;
        remainingVerifiedIds.push(r.id);
        if (r.part === 'Part 6') remainingVerifiedPart6++;
        else if (r.part === 'Part 7') remainingVerifiedPart7++;
        else assert.fail(`Unexpected part for pending verified passage ${r.id}: ${r.part}`);
      }
    }

    if (r.id === 'lr-part7-550-05') {
      assert.equal(r.editorialStatus, 'verified', 'lr-part7-550-05 must preserve editorialStatus=verified');
      assert.equal(r.part, 'Part 7', 'lr-part7-550-05 must preserve Part 7');
    }

    for (const [qi, q] of questions.entries()) {
      assert(Array.isArray(q.choices) && q.choices.length === 4, `Bad choices on ${r.id}#${qi}`);
      assert(Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < 4, `Invalid answerIndex on ${r.id}#${qi}`);
      assert(String(q.explanation || '').trim().length > 0, `Missing legacy explanation on ${r.id}#${qi}`);

      if (isPilot || isBatch1 || isBatch2 || isBatch3 || isBatch4 || isBatch5 || isFinal) {
        if (isPilot) pilotQuestions++;
        if (isBatch1) batch1Questions++;

        const reason = String(q.singleAnswerReason || '').trim();
        assert(reason.length >= 30 && reason.length <= 1200, `Invalid singleAnswerReason length on ${r.id}#${qi}: ${reason.length}`);
        assert(!seenReasons.has(reason.toLowerCase()), `Duplicate singleAnswerReason across items on ${r.id}#${qi}`);
        seenReasons.add(reason.toLowerCase());
        assert(!BOILERPLATE_OPT_RE.test(reason), `Boilerplate singleAnswerReason on ${r.id}#${qi}`);
        assert(!HARDCODED_CHOICE_LETTER_RE.test(reason), `Letter leak in singleAnswerReason on ${r.id}#${qi}: ${reason}`);

        assert(Array.isArray(q.optionExplanations) && q.optionExplanations.length === 4, `Expected 4 optionExplanations on ${r.id}#${qi}`);
        assert.equal(new Set(q.optionExplanations.map(x => String(x).trim().toLowerCase())).size, 4, `Duplicate optionExplanations on ${r.id}#${qi}`);
        for (const [oi, opt] of q.optionExplanations.entries()) {
          const o = String(opt || '').trim();
          assert(o.length >= 25 && o.length <= 400, `Invalid optionExplanation length on ${r.id}#${qi}[${oi}]: ${o.length}`);
          assert(!BOILERPLATE_OPT_RE.test(o), `Boilerplate optionExplanation on ${r.id}#${qi}[${oi}]: ${o}`);
          assert(!HARDCODED_CHOICE_LETTER_RE.test(o), `Letter leak in optionExplanation on ${r.id}#${qi}[${oi}]: ${o}`);
        }

        if (isBatch1) {
          for (const perm of all24) {
            const html = formatExplanationHtml(q, { perm, userChoice: perm[0], dedupeLetterLines: true });
            const lines = [...html.matchAll(/<div class="exp-line">([\s\S]*?)<\/div>/g)].map(m => stripTags(m[1]));
            assert.equal(lines.length, 4, `Expected 4 exp-line rows for ${r.id}#${qi}`);
            for (let di = 0; di < 4; di++) {
              const oi = perm[di];
              assert(lines[di].includes(q.optionExplanations[oi]), `Permutation mismatch on ${r.id}#${qi} perm=${perm}`);
            }
            const decoded = stripTags(html);
            assert(decoded.includes(q.singleAnswerReason), `singleAnswerReason missing in rendered HTML on ${r.id}#${qi}`);
            permChecks++;
          }
        }
      } else {
        assert.equal(q.singleAnswerReason, undefined, `Out-of-scope passage unexpectedly enriched: ${r.id}#${qi}`);
        assert.equal(q.optionExplanations, undefined, `Out-of-scope passage unexpectedly enriched: ${r.id}#${qi}`);
      }
    }
  }

  for (const id of enrichedIds) {
    assert(!pendingIds.has(id), `Enriched passage ${id} must not be counted as pending`);
  }

  assert.equal(pilotCount, EXPECTED_PILOT_PASSAGES);
  assert.equal(pilotQuestions, EXPECTED_PILOT_QUESTIONS);
  assert.equal(batch1Count, EXPECTED_BATCH1_PASSAGES);
  assert.equal(batch1P6, 5);
  assert.equal(batch1P7, 10);
  assert.equal(batch1Questions, EXPECTED_BATCH1_QUESTIONS);
  assert.equal(enrichedTotal, EXPECTED_PILOT_PASSAGES + EXPECTED_BATCH1_PASSAGES + 64);
  assert.equal(permChecks, EXPECTED_BATCH1_QUESTIONS * 24);
  assert.equal(remainingApprovedVerified, 0);
  assert.equal(remainingApproved, 0);
  assert.equal(remainingVerified, 0);
  assert.equal(remainingApprovedPart6, 0);
  assert.equal(remainingApprovedPart7, 0);
  assert.equal(remainingVerifiedPart6, 0);
  assert.equal(remainingVerifiedPart7, 0);
  assert.deepEqual(remainingVerifiedIds, []);

  return {
    totalPassages: readings.length,
    totalQuestions,
    pilotCount,
    pilotQuestions,
    batch1Count,
    batch1P6,
    batch1P7,
    batch1Questions,
    enrichedTotal,
    permChecks,
    remainingApprovedVerified,
    remainingApproved,
    remainingVerified,
    remainingApprovedPart6,
    remainingApprovedPart7,
    remainingVerifiedPart6,
    remainingVerifiedPart7,
    remainingVerifiedIds
  };
}

async function runPlaywrightBatch1UiAndBank() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
    ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
    : undefined;
  const browser = await chromium.launch(execPath ? { executablePath: execPath } : {});
  const pageErrors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
    await ctx.addInitScript(() => {
      if (!sessionStorage.getItem('p6b2_seeded')) {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({
          learnerName: 'P6B2 Batch1 Tester', avatar: 'owl', size: 100, buddy: true, anim: true, onboarded: true
        }));
        localStorage.setItem('tw.progress.v1', JSON.stringify({
          words: {}, days: {}, totals: { sessions: 0, wordsSeen: 0, reviews: 0 },
          grammar: {}, grammarScore: {}, grammarPartial: {}, grammarExercises: {},
          listeningDone: {}, listeningScore: {}, readingDone: {}, readingScore: {},
          roadmap: {}, roadmapScore: {}, roadmapAns: {}, roadmapSel: null,
          foundationAns: {}, speakingDone: {}, p5Wrong: {}, mockWrong: {}, mockHistory: [], mockTests: [], placement: null
        }));
        sessionStorage.setItem('p6b2_seeded', '1');
      }
    });
    const page = await ctx.newPage();
    page.on('pageerror', err => pageErrors.push(String(err)));

    // 1. Test #/reading Part 6 Batch 1 passage (lr-part6-550-03)
    await page.goto(baseUrl + '#/reading', { waitUntil: 'networkidle' });
    await page.waitForSelector('button[data-act="rpart"][data-arg="Part 6"]', { timeout: 15000 });
    await page.click('button[data-act="rpart"][data-arg="Part 6"]');
    await page.waitForSelector('select[data-ch="rdjump"]', { timeout: 15000 });
    const p6OptVal = await page.evaluate(() => {
      const sel = document.querySelector('select[data-ch="rdjump"]');
      const opt = [...sel.options].find(o => o.textContent.includes('New Employee Onboarding'));
      return opt ? opt.value : '';
    });
    assert(p6OptVal !== '', 'Could not find Part 6 Batch 1 passage lr-part6-550-03 in dropdown');
    await page.selectOption('select[data-ch="rdjump"]', p6OptVal);
    await page.waitForFunction(() => document.querySelector('#rd-passage')?.textContent.includes('Updated Onboarding Checklist'));

    for (let qi = 0; qi < 5; qi++) {
      await page.click(`#rd-q button[data-act="rdqi"][data-arg="${qi}"]`);
      await page.click('#rd-q button.opt[data-act="rdans"]:first-of-type');
    }
    await page.click('button[data-act="rdconfirm"]');
    await page.waitForSelector('#rd-q .exp-line .sm.mut', { timeout: 10000 });

    const p6Dom = await page.evaluate(() => ({
      lines: document.querySelectorAll('#rd-q .exp-line .sm.mut').length,
      detail: document.querySelector('#rd-q .exp-detail')?.textContent || ''
    }));
    assert.equal(p6Dom.lines, 4, `Expected 4 per-option explanations on Batch 1 Part 6, got ${p6Dom.lines}`);
    assert(p6Dom.detail.length >= 30, `Expected non-empty singleAnswerReason on Batch 1 Part 6 DOM`);

    // 2. Test #/reading Part 7 Triple Passage Batch 1 (lr-part7-triple-conference-refund)
    await page.click('button[data-act="rpart"][data-arg="Part 7"]');
    await page.waitForFunction(() => {
      const sel = document.querySelector('select[data-ch="rdjump"]');
      return sel && [...sel.options].some(o => o.textContent.includes('Triple Passage: Summit Brochure'));
    });
    const p7OptVal = await page.evaluate(() => {
      const sel = document.querySelector('select[data-ch="rdjump"]');
      const opt = [...sel.options].find(o => o.textContent.includes('Triple Passage: Summit Brochure'));
      return opt ? opt.value : '';
    });
    assert(p7OptVal !== '', 'Could not find Part 7 Batch 1 passage lr-part7-triple-conference-refund in dropdown');
    await page.selectOption('select[data-ch="rdjump"]', p7OptVal);
    await page.waitForFunction(() => document.querySelector('#rd-passage')?.textContent.includes('FinTech Asia Summit'));

    for (let qi = 0; qi < 5; qi++) {
      await page.click(`#rd-q button[data-act="rdqi"][data-arg="${qi}"]`);
      await page.click('#rd-q button.opt[data-act="rdans"]:first-of-type');
    }
    await page.click('button[data-act="rdconfirm"]');
    await page.waitForSelector('#rd-q .exp-line .sm.mut', { timeout: 10000 });
    await page.click('#rd-q button[data-act="rdqi"][data-arg="1"]');
    await page.waitForSelector('#rd-q .exp-detail', { timeout: 10000 });

    const p7Dom = await page.evaluate(() => ({
      lines: document.querySelectorAll('#rd-q .exp-line .sm.mut').length,
      detail: document.querySelector('#rd-q .exp-detail')?.textContent || ''
    }));
    assert.equal(p7Dom.lines, 4, `Expected 4 per-option explanations on Batch 1 Part 7, got ${p7Dom.lines}`);
    assert(p7Dom.detail.includes('Document 1') && p7Dom.detail.includes('Document 2'), `Expected multi-doc evidence on Batch 1 Part 7 Q2 DOM: ${p7Dom.detail}`);

    // 3. Verify Review Bank snapshots and #/review UI rendering
    await page.waitForTimeout(300);
    const bankSnapshot = await page.evaluate(async () => {
      const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
      const bank = getQuestionReviewBank();
      const s = bank.items['reading:lr-part7-triple-conference-refund:rd-lr-part7-triple-conference-refund-q2'];
      return { count: Object.keys(bank.items || {}).length, sample: s };
    });
    assert(bankSnapshot.count >= 10, `Expected >= 10 Review Bank items, got ${bankSnapshot.count}`);
    assert(Boolean(bankSnapshot.sample?.singleAnswerReason), 'Batch 1 Review Bank snapshot missing singleAnswerReason');
    assert(Array.isArray(bankSnapshot.sample?.choiceExplanations) && bankSnapshot.sample.choiceExplanations.length === 4, 'Batch 1 Review Bank snapshot missing 4 choiceExplanations');

    await page.goto(baseUrl + '#/review', { waitUntil: 'networkidle' });
    await page.waitForSelector('button[data-act="rstart"][data-arg="all"]', { timeout: 10000 });
    await page.click('button[data-act="rstart"][data-arg="all"]');
    await page.waitForSelector('button.opt[data-act="rquizans"]', { timeout: 10000 });
    await page.click('button.opt[data-act="rquizans"][data-arg="0"]');
    await page.waitForSelector('[data-rv-feedback] .exp-line .sm.mut', { timeout: 10000 });
    const rvDom = await page.evaluate(() => ({
      lines: document.querySelectorAll('[data-rv-feedback] .exp-line .sm.mut').length,
      detail: document.querySelector('[data-rv-feedback] .exp-detail p')?.textContent || ''
    }));
    assert.equal(rvDom.lines, 4);
    assert(rvDom.detail.length >= 30);

    // 4. Verify Mock Test renderer formatting on Batch 1 Double/Triple Passage items
    await page.goto(baseUrl + '#/mocktest', { waitUntil: 'networkidle' });
    const mockCheck = await page.evaluate(async () => {
      const loader = await import('./assets/js/data/loader.js');
      const shared = await import('./assets/js/modules/shared.js');
      const readings = await loader.readingLibrary();
      const dbl = (readings || []).find(x => x.id === 'lr-part7-550-07');
      const q0 = dbl.questions[0];
      const html = shared.formatExplanationHtml(q0, {
        perm: [3, 1, 2, 0],
        userChoice: 1,
        includeTip: true,
        dedupeLetterLines: true
      });
      const div = document.createElement('div');
      div.innerHTML = html;
      return {
        lines: div.querySelectorAll('.exp-line .sm.mut').length,
        detail: div.querySelector('.exp-detail p')?.textContent || ''
      };
    });
    assert.equal(mockCheck.lines, 4);
    assert(mockCheck.detail.includes('Document 1') && mockCheck.detail.includes('Document 2'));

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join(' | ')}`);
    await ctx.close();
  } finally {
    await browser.close();
    srv.close();
  }
}

const integ = checkProtectedAndManifest();
const stats = checkBatch1DataAndFormatting();
await runPlaywrightBatch1UiAndBank();

console.log('PHASE6B2_READING_BATCH1_STATS', JSON.stringify({ ...integ, ...stats }));
console.log('PHASE6B2_READING_BATCH1_PASS');
