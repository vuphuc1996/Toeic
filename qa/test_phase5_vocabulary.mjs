import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { chromium } from 'playwright';
import { EXPECTED_DATA_TREE_FILE_COUNT, EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT, verifyDataIntegrity } from './verify_data_integrity.mjs';

const EXPECTED_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const EXPECTED_TOTAL_WORDS = 2454;
const EXPECTED_MANIFEST_KEYS = EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT;
const EXPECTED_DATA_FILES = EXPECTED_DATA_TREE_FILE_COUNT;
const EXPECTED_PROTECTED = {
  'data/grammar': { count: 1, sha256: 'ced8f40a0bd95f7a695896348ba46eb90b1e64b245f6d2c687f723d4225acd57' },
  'data/practice': { count: 1, sha256: 'ce2b4930dd0b0fe7a3dd610c2cb6146c61dc4b75a28448e12866a43e4b06c361' },
  'data/readings': { count: 2, sha256: '8517c0bf6899275af445046969dcc43b13bc5bf1bb9a468fdff5c1df05dde551' },
  'data/listening': { count: 3, sha256: '3acd1fe022c2b47262c2a441538ffbcc2378412fcf45f8e5d97e2f77a6f5b10e' },
  'data/ielts': { count: 4, sha256: 'f1dad3b1e1b6fea709ab81057e8e70cafa957389e8d36a517b78be99884fb41d' },
  'data/learning-path': { count: 11, sha256: 'a1a24f8c21a83615a5ebce03400189dba2028f8f24cc6d5345faf4c3fc52c751' },
  'data/robot': { count: 1, sha256: '96ed76c6909d2a4a35721f7bb1d450cf0a50069920ed061eb587d4224b22ba89' },
  'data/verbs': { count: 1, sha256: '577acf27b31f28f4a5c0eea6c06919d9078ccadb1741bd118b584aa87df18090' },
  'assets/listening': { count: 13, sha256: 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1' },
};

const BANNED_TIPS_RE = /hãy học từ này thường xuyên|luyện tập mỗi ngày|từ vựng quan trọng trong toeic cần nhớ|ghi nhớ từ này bằng cách đặt câu|hãy luyện tập thường xuyên|đây là từ vựng toeic|cần ghi nhớ kỹ|từ thường gặp trong bài thi toeic\.?$/i;
const IPA_FMT_RE = /^\/[^\/]+\/$/;
const IPA_BAD_SEQ_RE = /\/\/|\.\.|ːː|\s\s|ˈˈ|ˌˌ/;
const IPA_US_ONLY_RE = /[ɚɝ]|oʊ|t̬/;
const VI_GLOSS_RE = /\([^)]*[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ][^)]*\)/;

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
      res.writeHead(404); res.end('Not found'); return;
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

function checkManifestSha1() {
  const integ = verifyDataIntegrity();
  assert.equal(integ.ok, true, `verifyDataIntegrity failed: ${JSON.stringify(integ)}`);
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const entries = Object.entries(manifest.integrity || {});
  assert.equal(entries.length, EXPECTED_MANIFEST_KEYS, `Expected ${EXPECTED_MANIFEST_KEYS} manifest.integrity entries, got ${entries.length}`);
  for (const [fp, expectedSha1] of entries) {
    assert(fs.existsSync(fp), `Manifest file missing: ${fp}`);
    const actualSha1 = crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex');
    assert.equal(actualSha1, expectedSha1, `Manifest SHA-1 mismatch for ${fp}: got ${actualSha1}, expected ${expectedSha1}`);
  }
  return entries.length;
}

function checkVocabularyData() {
  const ids = new Set();
  const tips = new Set();
  let totalWords = 0;
  let ukDiffUs = 0;
  let multiSense = 0;
  let viGlossCollocEntries = 0;
  let totalCollocations = 0;

  for (const L of EXPECTED_LETTERS) {
    const filePath = path.join('data/vocabulary', `${L}.json`);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.equal(data.letter, L, `Letter mismatch in ${filePath}`);
    assert.equal(data.total, data.words.length, `Total mismatch in ${filePath}`);

    for (const w of data.words) {
      totalWords++;
      assert(w.id && typeof w.id === 'string', `Missing id in ${filePath}`);
      assert(!ids.has(w.id), `Duplicate word id: ${w.id}`);
      ids.add(w.id);

      for (const field of ['word', 'phonetic', 'senses', 'examples', 'topics', 'cefr_level', 'tips', 'collocations']) {
        assert(w[field] !== undefined && w[field] !== null, `Missing field ${field} on ${w.id}`);
      }

      const us = String(w.phonetic.us || '').trim();
      const uk = String(w.phonetic.uk || '').trim();
      assert(IPA_FMT_RE.test(us), `Invalid US IPA on ${w.id}: ${us}`);
      assert(IPA_FMT_RE.test(uk), `Invalid UK IPA on ${w.id}: ${uk}`);
      assert(!IPA_BAD_SEQ_RE.test(uk), `Malformed UK IPA sequence on ${w.id}: ${uk}`);
      assert(!IPA_US_ONLY_RE.test(uk), `US-only IPA symbol left in UK IPA on ${w.id}: ${uk}`);
      if (uk !== us) ukDiffUs++;

      const tip = String(w.tips || '').trim();
      assert(tip.length >= 10, `Tip too short on ${w.id}: ${JSON.stringify(tip)}`);
      assert(!BANNED_TIPS_RE.test(tip), `Banned boilerplate tip on ${w.id}: ${tip}`);
      assert(!tips.has(tip), `Duplicate tip on ${w.id}: ${tip}`);
      tips.add(tip);

      assert(Array.isArray(w.collocations) && w.collocations.length >= 1, `Empty collocations on ${w.id}`);
      let hasViGloss = false;
      for (const col of w.collocations) {
        assert(typeof col === 'string' && col.trim().length > 0, `Invalid collocation on ${w.id}: ${JSON.stringify(col)}`);
        totalCollocations++;
        if (VI_GLOSS_RE.test(col)) hasViGloss = true;
      }
      if (hasViGloss) viGlossCollocEntries++;

      assert(Array.isArray(w.senses) && w.senses.length >= 1, `Empty senses on ${w.id}`);
      if (w.senses.length > 1) {
        multiSense++;
        const viSeen = new Set();
        const enSeen = new Set();
        for (const s of w.senses) {
          const vi = String(s.meaning_vi || '').trim().toLowerCase();
          const en = String(s.definition_en || '').trim().toLowerCase();
          assert(vi.length > 0, `Empty meaning_vi on ${w.id}`);
          assert(en.length > 0, `Empty definition_en on ${w.id}`);
          assert(!viSeen.has(vi), `Duplicate meaning_vi across senses on ${w.id}: ${s.meaning_vi}`);
          assert(!enSeen.has(en), `Duplicate definition_en across senses on ${w.id}: ${s.definition_en}`);
          viSeen.add(vi);
          enSeen.add(en);
        }
      }
    }
  }

  assert.equal(totalWords, EXPECTED_TOTAL_WORDS, `Expected ${EXPECTED_TOTAL_WORDS} words, got ${totalWords}`);
  assert.equal(tips.size, EXPECTED_TOTAL_WORDS, `Expected ${EXPECTED_TOTAL_WORDS} unique tips, got ${tips.size}`);
  assert(viGlossCollocEntries >= 981, `Expected >= 981 entries with Vietnamese collocation glosses, got ${viGlossCollocEntries}`);
  return { totalWords, ukDiffUs, uniqueTips: tips.size, totalCollocations, viGlossCollocEntries, multiSense };
}

function checkProtectedDirs() {
  const dataInfo = dirSha256Unix('data');
  assert.equal(dataInfo.count, EXPECTED_DATA_FILES, `Expected ${EXPECTED_DATA_FILES} files under data/, got ${dataInfo.count}`);
  for (const [dir, exp] of Object.entries(EXPECTED_PROTECTED)) {
    const info = dirSha256Unix(dir);
    assert.equal(info.count, exp.count, `Protected file count changed for ${dir}: got ${info.count}, expected ${exp.count}`);
    assert.equal(info.sha256, exp.sha256, `Protected SHA-256 changed for ${dir}: got ${info.sha256}, expected ${exp.sha256}`);
  }
  return Object.keys(EXPECTED_PROTECTED).length;
}

async function runPlaywrightChecks() {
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
      if (!sessionStorage.getItem('p5_onb')) {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'P5 Tester', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true }));
        sessionStorage.setItem('p5_onb', '1');
      }
    });
    const page = await ctx.newPage();
    page.on('pageerror', err => pageErrors.push(String(err)));

    await page.goto(baseUrl + '#/dictionary', { waitUntil: 'networkidle' });
    await page.waitForSelector('input[data-in="dict"]', { timeout: 15000 });
    await page.waitForSelector('.list button.item', { timeout: 15000 });

    // Search for "abolish" (enriched UK IPA, tip, Vietnamese-glossed collocations)
    await page.fill('input[data-in="dict"]', 'abolish');
    await page.waitForSelector('button.item[data-arg="abolish-v"]', { timeout: 10000 });
    await page.click('button.item[data-arg="abolish-v"]');
    await page.waitForSelector('article[aria-label="Chi tiết từ: abolish"]', { timeout: 10000 });

    const abolishText = await page.textContent('article[aria-label="Chi tiết từ: abolish"]');
    assert(abolishText.includes('UK /əˈbɒ.lɪʃ/'), `Expected UK IPA for abolish, got: ${abolishText}`);
    assert(abolishText.includes('Mẹo ghi nhớ'), 'Missing Mẹo ghi nhớ section for abolish');
    assert(abolishText.includes('Cụm từ thường đi kèm'), 'Missing Cụm từ thường đi kèm section for abolish');
    assert(abolishText.includes('bãi bỏ khoản phí'), 'Missing Vietnamese collocation gloss for abolish');

    // Search by Vietnamese collocation gloss (accented)
    await page.fill('input[data-in="dict"]', 'bãi bỏ khoản phí');
    await page.waitForSelector('button.item[data-arg="abolish-v"]', { timeout: 10000 });

    // Search by Vietnamese collocation gloss (accent-folded)
    await page.fill('input[data-in="dict"]', 'bai bo khoan phi');
    await page.waitForSelector('button.item[data-arg="abolish-v"]', { timeout: 10000 });

    // Add abolish-v to review & verify SRS persistence across reload
    await page.waitForSelector('article[aria-label="Chi tiết từ: abolish"] button[data-act="addrev"][data-arg="abolish-v"]', { timeout: 10000 });
    await page.click('article[aria-label="Chi tiết từ: abolish"] button[data-act="addrev"][data-arg="abolish-v"]');
    await page.waitForTimeout(300);

    // Search for "schedule" (42 hits across dictionary; filter letter S to view schedule-nv directly)
    await page.click('details.filter-box > summary');
    await page.waitForSelector('button[data-act="dletter"][data-arg="S"]', { timeout: 10000 });
    await page.click('button[data-act="dletter"][data-arg="S"]');
    await page.waitForTimeout(300);
    await page.fill('input[data-in="dict"]', 'schedule');
    await page.waitForSelector('button.item[data-arg="schedule-nv"]', { timeout: 10000 });
    await page.click('button.item[data-arg="schedule-nv"]');
    await page.waitForSelector('article[aria-label="Chi tiết từ: schedule"]', { timeout: 10000 });
    const schedText = await page.textContent('article[aria-label="Chi tiết từ: schedule"]');
    assert(schedText.includes('UK /ˈʃed.juːl/'), `Expected UK IPA /ˈʃed.juːl/ for schedule, got: ${schedText}`);

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('input[data-in="dict"]', { timeout: 15000 });
    await page.waitForSelector('.list button.item', { timeout: 15000 });
    await page.fill('input[data-in="dict"]', 'abolish');
    await page.waitForSelector('button.item[data-arg="abolish-v"]', { timeout: 10000 });
    await page.click('button.item[data-arg="abolish-v"]');
    await page.waitForSelector('article[aria-label="Chi tiết từ: abolish"]', { timeout: 10000 });
    const persistedText = await page.textContent('article[aria-label="Chi tiết từ: abolish"]');
    assert(persistedText.includes('Đang trong bộ ôn tập'), 'Expected abolish-v to persist in IndexedDB progress.words after reload');

    // Smoke-check flashcards & mock routes with 0 page errors
    await page.goto(baseUrl + '#/flashcards', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    await page.goto(baseUrl + '#/mock', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join(' | ')}`);
    await ctx.close();
  } finally {
    await browser.close();
    srv.close();
  }
}

const manifestCount = checkManifestSha1();
const vocabStats = checkVocabularyData();
const protectedCount = checkProtectedDirs();
await runPlaywrightChecks();

console.log('PHASE5_VOCABULARY_STATS', JSON.stringify({ manifestCount, protectedCount, ...vocabStats }));
console.log('PHASE5_VOCABULARY_PASS');
