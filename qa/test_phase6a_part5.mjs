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

const EXPECTED_TOTAL = 4003;
const EXPECTED_ACTIVE = 3897;
const EXPECTED_VERIFIED = 508;
const EXPECTED_APPROVED = 3389;
const EXPECTED_ARCHIVED = 106;
const EXPECTED_WORD_IDS = 118;
const EXPECTED_MANIFEST_KEYS = EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT;
const EXPECTED_DATA_FILES = EXPECTED_DATA_TREE_FILE_COUNT;

const EXPECTED_PROTECTED = {
  'data/vocabulary': { count: 65, sha256: '0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3' },
  'data/grammar': { count: 1, sha256: 'ced8f40a0bd95f7a695896348ba46eb90b1e64b245f6d2c687f723d4225acd57' },
  'data/readings': { count: 2, sha256: '8517c0bf6899275af445046969dcc43b13bc5bf1bb9a468fdff5c1df05dde551' },
  'data/listening': { count: 3, sha256: '3acd1fe022c2b47262c2a441538ffbcc2378412fcf45f8e5d97e2f77a6f5b10e' },
  'data/ielts': { count: 4, sha256: 'f1dad3b1e1b6fea709ab81057e8e70cafa957389e8d36a517b78be99884fb41d' },
  'data/learning-path': { count: 11, sha256: 'a1a24f8c21a83615a5ebce03400189dba2028f8f24cc6d5345faf4c3fc52c751' },
  'data/robot': { count: 1, sha256: '96ed76c6909d2a4a35721f7bb1d450cf0a50069920ed061eb587d4224b22ba89' },
  'data/verbs': { count: 1, sha256: '577acf27b31f28f4a5c0eea6c06919d9078ccadb1741bd118b584aa87df18090' },
  'assets/listening': { count: 13, sha256: 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1' },
};

const FAKE_WORDS_RE = /\b(launchs|eligiblely|behalfs|behalfed)\b/i;
const BAD_STEM_RE = /\b(officials needs|workshop must be delivered|the it department|the hr coordinator)\b/;
const BAD_VI_RE = /(đã thực hiện công việc|Hạng mục này phải được xử lý|last weekend|two days ago|yesterday afternoon|the it department|the hr coordinator)/i;
const BOILERPLATE_TIP_RE = /Mẹo 5 giây: Xác định từ loại và cấu trúc ngữ pháp quanh chỗ trống/;
const BOILERPLATE_OPT_RE = /Không phù hợp về ngữ pháp hoặc ngữ cảnh câu|Các phương án khác không phù hợp|Vì câu cần loại từ này|Đây là đáp án đúng về ngữ pháp|Áp dụng điểm ngữ pháp/i;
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
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const entries = Object.entries(manifest.integrity || {});
  assert.equal(entries.length, EXPECTED_MANIFEST_KEYS, `Expected ${EXPECTED_MANIFEST_KEYS} manifest entries`);
  for (const [fp, expectedSha1] of entries) {
    assert(fs.existsSync(fp), `Missing manifest file: ${fp}`);
    const actualSha1 = crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex');
    assert.equal(actualSha1, expectedSha1, `Manifest SHA-1 mismatch for ${fp}`);
  }
  return { dataSha256: dataInfo.sha256, manifestCount: entries.length };
}

function permutations4() {
  const res = [];
  const p = (arr, cur = []) => {
    if (!arr.length) { res.push(cur); return; }
    for (let i = 0; i < arr.length; i++) {
      p(arr.filter((_, j) => j !== i), [...cur, arr[i]]);
    }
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

function checkPart5DataAndFormatting() {
  const raw = JSON.parse(fs.readFileSync('data/practice/part5-sentence-completion.json', 'utf8'));
  const items = raw.items || raw.questions || [];
  assert.equal(items.length, EXPECTED_TOTAL, `Expected ${EXPECTED_TOTAL} items, got ${items.length}`);

  const ids = new Set();
  for (const q of items) {
    assert(q.id && !ids.has(q.id), `Duplicate or missing id: ${q.id}`);
    ids.add(q.id);
  }

  const active = items.filter(q => q.editorialStatus !== 'archived-duplicate');
  const archived = items.filter(q => q.editorialStatus === 'archived-duplicate');
  const verified = active.filter(q => q.editorialStatus === 'verified');
  const approved = active.filter(q => q.editorialStatus === 'approved');

  assert.equal(active.length, EXPECTED_ACTIVE);
  assert.equal(archived.length, EXPECTED_ARCHIVED);
  assert.equal(verified.length, EXPECTED_VERIFIED);
  assert.equal(approved.length, EXPECTED_APPROVED);

  let wordIdCount = 0;
  const stemSet = new Set();
  const toks = [];

  for (const q of active) {
    if (q.wordId) wordIdCount++;
    assert(typeof q.sentence === 'string' && (q.sentence.match(/_____/g) || []).length === 1, `Invalid blank on ${q.id}`);
    assert(!BAD_STEM_RE.test(q.sentence), `Defective stem left on ${q.id}: ${q.sentence}`);
    const ns = q.sentence.toLowerCase().replace(/\s+/g, ' ').trim();
    assert(!stemSet.has(ns), `Exact duplicate active stem on ${q.id}`);
    stemSet.add(ns);

    assert(Array.isArray(q.choices) && q.choices.length === 4, `Bad choices on ${q.id}`);
    assert.equal(new Set(q.choices.map(c => String(c).toLowerCase().trim())).size, 4, `Duplicate choices on ${q.id}`);
    for (const c of q.choices) assert(!FAKE_WORDS_RE.test(c), `Non-word distractor on ${q.id}: ${c}`);
    assert(Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < 4, `Invalid answerIndex on ${q.id}`);

    const vi = String(q.translationVi || '').trim();
    assert(vi.length >= q.sentence.length * 0.55 && !BAD_VI_RE.test(vi), `Invalid translationVi on ${q.id}: ${vi}`);

    const reason = String(q.singleAnswerReason || '').trim();
    assert(reason.length >= 24, `Short singleAnswerReason on ${q.id}: ${reason}`);
    assert(!BOILERPLATE_OPT_RE.test(reason), `Boilerplate singleAnswerReason on ${q.id}: ${reason}`);
    assert(!HARDCODED_CHOICE_LETTER_RE.test(reason), `Letter leak in singleAnswerReason on ${q.id}: ${reason}`);

    const tip = String(q.tip || '').trim();
    assert(tip.length >= 22, `Short tip on ${q.id}: ${tip}`);
    assert(!BOILERPLATE_TIP_RE.test(tip), `Boilerplate tip on ${q.id}: ${tip}`);
    assert(!HARDCODED_CHOICE_LETTER_RE.test(tip), `Letter leak in tip on ${q.id}: ${tip}`);

    assert(Array.isArray(q.optionExplanations) && q.optionExplanations.length === 4, `Missing optionExplanations on ${q.id}`);
    assert.equal(new Set(q.optionExplanations.map(o => String(o).trim().toLowerCase())).size, 4, `Duplicate optionExplanations on ${q.id}`);
    for (const opt of q.optionExplanations) {
      const o = String(opt || '').trim();
      assert(o.length >= 20, `Short optionExplanation on ${q.id}: ${o}`);
      assert(!BOILERPLATE_OPT_RE.test(o), `Boilerplate optionExplanation on ${q.id}: ${o}`);
      assert(!HARDCODED_CHOICE_LETTER_RE.test(o), `Letter leak in optionExplanation on ${q.id}: ${o}`);
    }

    toks.push(new Set(q.sentence.toLowerCase().replace(/_____/g, ' ').replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean)));
  }
  assert.equal(wordIdCount, EXPECTED_WORD_IDS, `wordId count drifted: ${wordIdCount}`);

  // Verify 0 same-answer near-duplicates (Jaccard >= 0.75)
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      let inter = 0;
      for (const w of toks[i]) if (toks[j].has(w)) inter++;
      const jac = inter / (toks[i].size + toks[j].size - inter);
      if (jac >= 0.75) {
        const ai = active[i].choices[active[i].answerIndex].toLowerCase();
        const aj = active[j].choices[active[j].answerIndex].toLowerCase();
        assert.notEqual(ai, aj, `Same-answer near-duplicate (${jac.toFixed(3)}): ${active[i].id} & ${active[j].id} -> ${ai}`);
      }
    }
  }

  // Verify formatExplanationHtml across all 24 permutations for Part 5 items
  const all24 = permutations4();
  for (const sampleId of ['p5-new-001', 'p5-new-809', 'p5-sc-1472', 'p5-sc-1523']) {
    const q = active.find(x => x.id === sampleId);
    assert(q, `Missing sample ${sampleId}`);
    for (const perm of all24) {
      const html = formatExplanationHtml(q, { perm, userChoice: perm[0], includeTip: true, dedupeLetterLines: true });
      const lines = [...html.matchAll(/<div class="exp-line">([\s\S]*?)<\/div>/g)].map(m => stripTags(m[1]));
      assert.equal(lines.length, 4, `Expected 4 exp-line rows for ${sampleId}`);
      for (let di = 0; di < 4; di++) {
        const oi = perm[di];
        assert(lines[di].includes(q.optionExplanations[oi]), `Permutation explanation mismatch on ${sampleId} perm=${perm}`);
      }
      const decodedHtml = stripTags(html);
      assert(decodedHtml.includes(q.singleAnswerReason), `singleAnswerReason missing in rendered HTML on ${sampleId}`);
      assert(html.includes('Mẹo nhanh:'), `Tip label missing in rendered HTML on ${sampleId}`);
      assert(decodedHtml.includes(q.tip), `Tip text missing in rendered HTML on ${sampleId}`);
    }
  }

  return { total: items.length, active: active.length, verified: verified.length, approved: approved.length, archived: archived.length };
}

async function runPlaywrightSrsAndUi() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
    ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
    : undefined;
  const browser = await chromium.launch(execPath ? { executablePath: execPath } : {});
  const pageErrors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
    // Seed pre-existing Part 5 SRS records (p5Wrong + questionReviewBank) to verify zero SRS loss
    await ctx.addInitScript(() => {
      if (!sessionStorage.getItem('p6a_seeded')) {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'P6A Tester', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true }));
        localStorage.setItem('tw.progress.v1', JSON.stringify({
          words: { 'abolish-v': { seen: 2, right: 2, wrong: 0, box: 2, due: Date.now() + 86400000, last: Date.now() } },
          days: {},
          totals: { sessions: 1, wordsSeen: 1, reviews: 2 },
          grammar: {}, grammarScore: {}, grammarPartial: {}, grammarExercises: {},
          listeningDone: {}, listeningScore: {}, readingDone: {}, readingScore: {},
          roadmap: {}, roadmapScore: {}, roadmapAns: {}, roadmapSel: null,
          foundationAns: {}, speakingDone: {},
          p5Wrong: { 'p5-sc-1463': Date.now() - 3600000 },
          mockWrong: {}, mockHistory: [], mockTests: [], placement: null
        }));
        const seedBank = {
          version: 2,
          items: {
            'part5:p5-sc-001': {
              id: 'part5:p5-sc-001', kind: 'part5', sourceId: 'p5-sc-001', sourceTitle: 'Part 5',
              part: 'Part 5', topic: 'HR', prompt: 'The HR manager asked all new employees to _____ the orientation form by Friday.',
              choices: ['complete', 'completed', 'completing', 'completion'], answerIndex: 0,
              seen: 3, right: 3, wrong: 0, box: 4, due: Date.now() + 6 * 86400000, last: Date.now() - 86400000, lastResult: 1, wrongInCurrentRun: false
            }
          },
          archivedItems: {}, vocabTelemetry: {}, history: [], sessions: [], migrations: [],
          totals: { attempts: 3, correct: 3, wrong: 0, recovered: 0 }
        };
        localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify({ questionReviewBank: seedBank }));
        localStorage.setItem('tw.sessions.pending.v1', '1');
        sessionStorage.setItem('p6a_seeded', '1');
      }
    });
    const page = await ctx.newPage();
    page.on('pageerror', err => pageErrors.push(String(err)));

    // 1. Open #/mocktest, run Part 5 Random (20 questions), answer several, submit & verify Review DOM
    await page.goto(baseUrl + '#/mocktest', { waitUntil: 'networkidle' });
    await page.waitForSelector('button[data-act="mstart"]', { timeout: 15000 });
    await page.click('button[data-act="mstart"]');
    await page.waitForSelector('button.opt[data-act="ans"]', { timeout: 15000 });

    // Answer first 3 questions (including at least 1 intentionally or naturally answered) then submit
    for (let k = 0; k < 3; k++) {
      await page.click('button.opt[data-act="ans"][data-arg="0"]');
      if (k < 2) await page.click('button[data-act="mnext"]');
    }
    await page.click('button[data-act="msubmit"]');
    await page.waitForSelector('button[data-act="mconfirm"]', { timeout: 10000 });
    await page.click('button[data-act="mconfirm"]');
    await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
    await page.waitForSelector('.exp-line', { timeout: 15000 });

    const reviewCardText = await page.textContent('section.card.q');
    const expLineCount = await page.locator('.exp-line').count();
    assert.equal(expLineCount, 4, `Expected 4 rendered .exp-line items in Mock Test review, got ${expLineCount}`);
    assert(reviewCardText.includes('Mẹo nhanh:'), 'Expected Mẹo nhanh tip to render in Mock Test review DOM');
    // Every .exp-line should contain its per-option explanation child div (.sm.mut)
    const expDetailCount = await page.locator('.exp-line .sm.mut').count();
    assert.equal(expDetailCount, 4, `Expected 4 per-option explanation blocks in Mock Test review DOM, got ${expDetailCount}`);
    assert((await page.locator('.exp-detail').count()) >= 1, 'Expected .exp-detail singleAnswerReason/explanation block');

    await page.waitForTimeout(400);

    // 2. Verify SRS preservation & persistence across page.reload()
    const readStore = async () => page.evaluate(async () => {
      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open('toeic-vocabulary-phase1');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      const getVal = key => new Promise(resolve => {
        try {
          const tx = db.transaction('workspace', 'readonly');
          const r = tx.objectStore('workspace').get(key);
          r.onsuccess = () => resolve(r.result || null);
          r.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      const prog = (await getVal('progress')) || JSON.parse(localStorage.getItem('tw.progress.v1') || '{}');
      const sess = (await getVal('sessions')) || JSON.parse(localStorage.getItem('tw.sessions.mirror.v1') || '{}');
      const bank = sess?.questionReviewBank || {};
      return { prog, bankKeys: Object.keys(bank.items || {}), bankItems: bank.items || {} };
    });

    const srsStateBeforeReload = await readStore();
    assert(srsStateBeforeReload.bankKeys.includes('part5:p5-sc-001'), 'Seeded mastered part5:p5-sc-001 SRS entry must remain intact');
    const newP5Key = srsStateBeforeReload.bankKeys.find(k => k.startsWith('part5:') && k !== 'part5:p5-sc-001');
    assert(Boolean(newP5Key), 'Newly answered Part 5 questions must be recorded in questionReviewBank');
    assert(Array.isArray(srsStateBeforeReload.bankItems[newP5Key]?.choiceExplanations) && srsStateBeforeReload.bankItems[newP5Key].choiceExplanations.length === 4, 'Part 5 review snapshot must include 4 choiceExplanations');
    assert(Boolean(srsStateBeforeReload.bankItems[newP5Key]?.singleAnswerReason), 'Part 5 review snapshot must include singleAnswerReason');
    assert(Boolean(srsStateBeforeReload.prog?.p5Wrong?.['p5-sc-1463']), 'Seeded p5Wrong[p5-sc-1463] entry must be preserved');

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const srsAfterReload = await readStore();
    assert(Boolean(srsAfterReload.prog?.p5Wrong?.['p5-sc-1463']), 'p5Wrong[p5-sc-1463] must persist across reload');
    assert(srsAfterReload.bankKeys.includes('part5:p5-sc-001') && srsAfterReload.bankKeys.includes(newP5Key), 'Part 5 questionReviewBank entries must persist across reload');

    // Verify #/review, #/flashcards, #/grammar routes work cleanly with 0 errors
    await page.goto(baseUrl + '#/review', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    await page.goto(baseUrl + '#/flashcards', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    await page.goto(baseUrl + '#/grammar', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join(' | ')}`);
    await ctx.close();
  } finally {
    await browser.close();
    srv.close();
  }
}

const integ = checkProtectedAndManifest();
const p5Stats = checkPart5DataAndFormatting();
await runPlaywrightSrsAndUi();

console.log('PHASE6A_PART5_STATS', JSON.stringify({ ...integ, ...p5Stats }));
console.log('PHASE6A_PART5_PASS');
