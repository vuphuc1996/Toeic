// Phase 6C.3.8.18E — Dedicated verification harness for qa/listening-pilot-reviewer.html
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const WORKBENCH_REL = 'qa/listening-pilot-reviewer.html';
const WORKBENCH_ABS = path.join(ROOT, WORKBENCH_REL);

const EXPECTED_TTS_IDS = [
  'lr-part3-05',
  'lr-part4-05',
  'lr-part4-07',
  'lr-part4-08',
  'lr-part4-09',
  'lr-part4-10',
  'lr-part4-11',
  'mega-part3-04',
  'mega-part4-01',
  'mega-part4-02',
  'mega-part4-03',
  'part3-budget-review',
  'part3-client-presentation',
  'part3-interview-arrangement'
].sort();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

function startStaticServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const rel = decodeURIComponent(urlPath).replace(/^\/+/, '');
      const fullPath = path.resolve(ROOT, rel);
      if (!fullPath.startsWith(ROOT + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      fs.readFile(fullPath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
      });
    });
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({ srv, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function run() {
  assert.ok(fs.existsSync(WORKBENCH_ABS), 'Missing qa/listening-pilot-reviewer.html');
  const html = fs.readFileSync(WORKBENCH_ABS, 'utf8');

  // Static safety & policy checks
  assert.ok(!html.includes('__EMBEDDED_CONFIG__'), 'Embedded config placeholder was not replaced');
  assert.ok(!/\b(localStorage|sessionStorage|indexedDB|caches\.open|serviceWorker)\b/.test(html), 'Workbench must not touch browser storage or SW');
  assert.ok(!/https?:\/\//i.test(html.replace(/http:\/\/127\.0\.0\.1/g, '')), 'Workbench must not embed remote URLs');
  assert.ok(!/\b(window\.)?(alert|confirm|prompt)\s*\(/.test(html), 'Workbench must not use blocking alert/confirm/prompt');
  assert.ok(html.includes('SYNTHETIC TTS — WEB SPEECH API — NOT AUTHENTIC RECORDED TOEIC AUDIO'), 'Missing Synthetic TTS disclosure');

  // Verify GitHub Pages workflow explicitly excludes qa/
  const workflowSrc = fs.readFileSync(path.join(ROOT, '.github/workflows/qa.yml'), 'utf8');
  assert.ok(workflowSrc.includes('cp index.html sw.js manifest.webmanifest _site/'), 'Pages allowlist copy step changed');
  assert.ok(workflowSrc.includes('cp -r assets data _site/'), 'Pages assets/data copy step changed');
  assert.ok(workflowSrc.includes("'qa'") && workflowSrc.includes('Forbidden path leaked'), 'Pages workflow must forbid qa/ in _site/');
  const indexSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(!indexSrc.includes('qa/') && !indexSrc.includes('listening-pilot-reviewer'), 'index.html must not reference qa/');
  assert.ok(!swSrc.includes('qa/') && swSrc.includes('toeic-workspace-shell-v2.96.18-r27'), 'sw.js must remain r27 and exclude qa/');

  // Reconcile against authoritative Phase 18D markdown & 18B/18C JSON
  const p18d = fs.readFileSync(path.join(ROOT, 'docs/reports/PHASE_6C_3_8_18D_HUMAN_INDEPENDENT_LISTENING_REVIEW.md'), 'utf8');
  const p18c = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/reports/PHASE_6C_3_8_18C_LISTENING_PILOT_INDEPENDENT_REVIEW.json'), 'utf8'));
  const expectedPassageIds = p18c.passageDecisions.map(p => p.id);
  const expectedQuestionIds = p18c.questionDecisions.map(q => q.questionId);
  assert.equal(new Set(expectedPassageIds).size, 42);
  assert.equal(new Set(expectedQuestionIds).size, 86);
  for (const id of expectedPassageIds) assert.ok(p18d.includes(`\`${id}\``), `18D missing passage ${id}`);
  for (const qid of expectedQuestionIds) assert.ok(p18d.includes(`\`${qid}\``), `18D missing question ${qid}`);

  const { srv, baseUrl } = await startStaticServer();
  let browser;
  const externalRequests = [];
  const consoleErrors = [];
  const pageErrors = [];

  try {
    const launchBrowser = async () => {
      const envPath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
      if (envPath && fs.existsSync(envPath)) {
        return chromium.launch({ headless: true, executablePath: envPath });
      }
      try {
        return await chromium.launch({ headless: true });
      } catch {
        const fallback = '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';
        if (fs.existsSync(fallback)) return chromium.launch({ headless: true, executablePath: fallback });
        throw new Error('Chromium executable not found for Playwright');
      }
    };
    browser = await launchBrowser();
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
    const page = await ctx.newPage();

    page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', e => pageErrors.push(String(e)));
    page.on('request', req => {
      const u = req.url();
      if (!u.startsWith(baseUrl) && !u.startsWith('blob:') && !u.startsWith('data:')) {
        externalRequests.push(u);
      }
    });

    await page.goto(`${baseUrl}/${WORKBENCH_REL}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__REVIEW_WORKBENCH__?.getScopeCounts?.().passages === 42);

    const scope = await page.evaluate(() => window.__REVIEW_WORKBENCH__.getScopeCounts());
    assert.deepEqual(scope, { passages: 42, questions: 86, fixes: 8, ttsTargets: 14 });

    // Check default export before any human entry -> NOT_COMPLETED, all NOT_TESTED
    const initExport = await page.evaluate(() => window.__REVIEW_WORKBENCH__.getExportPayload());
    assert.equal(initExport.independenceStatus, 'INDEPENDENT_HUMAN_REVIEW: NOT_COMPLETED');
    assert.equal(initExport.ownerApproval, 'PENDING');
    assert.equal(initExport.listeningReleaseGate, 'LOCKED');
    assert.equal(initExport.passages.length, 42);
    assert.equal(new Set(initExport.passages.map(p => p.id)).size, 42);
    assert.equal(initExport.questions.length, 86);
    assert.equal(new Set(initExport.questions.map(q => q.id)).size, 86);
    assert.equal(initExport.phase18bFindings.length, 8);
    assert.equal(initExport.ttsTargets.length, 14);
    assert.deepEqual(initExport.ttsTargets.map(t => t.id).sort(), EXPECTED_TTS_IDS);
    assert.equal(initExport.summaryCounts.passagesReviewed, 0);
    assert.equal(initExport.summaryCounts.questionsReviewed, 0);
    assert.equal(initExport.summaryCounts.phase18bFindingsReviewed, 0);
    assert.equal(initExport.summaryCounts.ttsTargetsReviewed, 0);
    assert.equal(initExport.summaryCounts.learnerJourneyStatus, 'NOT_TESTED');

    // Verify all 8 Part 1 images exist in DOM & load cleanly on Passages tab
    await page.click('button[data-tab="passages"]');
    const imgChecks = await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('#panel-passages img')];
      const out = [];
      for (const img of imgs) {
        img.loading = 'eager';
        if (!img.complete) {
          await new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
        }
        out.push({ src: img.getAttribute('src'), ok: img.complete && img.naturalWidth > 0 });
      }
      return out;
    });
    assert.equal(imgChecks.length, 8, 'Expected 8 Part 1 images');
    for (const ic of imgChecks) assert.ok(ic.ok, `Image failed to load: ${ic.src}`);

    // Verify Questions tab hides answer keys initially & reveals on click
    await page.click('button[data-tab="questions"]');
    assert.equal(await page.locator('.key-panel').count(), 0, 'Answer keys must be hidden before reveal');
    await page.locator('[data-q-reveal="listening:part3-hotel-reservation:2"]').click();
    assert.equal(await page.locator('.key-panel').count(), 1, 'Expected 1 revealed key panel');
    assert.ok((await page.locator('.key-panel').textContent()).includes('The corporate rate'));

    // Verify no storage mutation (localStorage/sessionStorage/indexedDB untouched)
    const storageCheck = await page.evaluate(async () => {
      const dbs = typeof indexedDB.databases === 'function' ? await indexedDB.databases() : [];
      return { lsLen: localStorage.length, ssLen: sessionStorage.length, dbCount: dbs.length };
    });
    assert.deepEqual(storageCheck, { lsLen: 0, ssLen: 0, dbCount: 0 });

    // Responsive no-overflow checks (desktop, tablet, mobile)
    for (const vp of [{ width: 1366, height: 768 }, { width: 768, height: 1024 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(vp);
      for (const tab of ['overview', 'passages', 'questions', 'fixes', 'tts', 'journey']) {
        await page.click(`button[data-tab="${tab}"]`);
        const ov = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
        assert.ok(ov.sw <= ov.iw + 1, `Horizontal overflow at ${vp.width}x${vp.height} tab=${tab}: ${ov.sw} > ${ov.iw}`);
      }
    }

    // Verify real JSON export button download & parsed schema
    await page.click('button[data-tab="overview"]');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#btn-export')
    ]);
    const dlName = download.suggestedFilename();
    assert.ok(/^listening-pilot-human-review-\d{4}-\d{2}-\d{2}\.json$/.test(dlName), `Unexpected export filename: ${dlName}`);
    const dlPath = await download.path();
    const dlParsed = JSON.parse(fs.readFileSync(dlPath, 'utf8'));
    assert.equal(dlParsed.schema, 'toeic-listening-pilot-human-review/v1');
    assert.equal(dlParsed.independenceStatus, 'INDEPENDENT_HUMAN_REVIEW: NOT_COMPLETED');
    assert.equal(dlParsed.ownerApproval, 'PENDING');
    assert.equal(dlParsed.listeningReleaseGate, 'LOCKED');
    assert.equal(dlParsed.passages.length, 42);
    assert.equal(dlParsed.questions.length, 86);
    assert.equal(dlParsed.phase18bFindings.length, 8);
    assert.equal(dlParsed.ttsTargets.length, 14);

    // Verify two-click session clear resets reviewer input without touching storage
    await page.fill('#rev-name', 'Smoke Test');
    await page.click('#btn-clear');
    assert.equal(await page.inputValue('#rev-name'), 'Smoke Test', 'First click must only arm clear');
    await page.click('#btn-clear');
    assert.equal(await page.inputValue('#rev-name'), '', 'Second click must clear in-memory session');

    // Final storage check after export and clear
    const postStorageCheck = await page.evaluate(async () => {
      const dbs = typeof indexedDB.databases === 'function' ? await indexedDB.databases() : [];
      return { lsLen: localStorage.length, ssLen: sessionStorage.length, dbCount: dbs.length };
    });
    assert.deepEqual(postStorageCheck, { lsLen: 0, ssLen: 0, dbCount: 0 });

    assert.equal(externalRequests.length, 0, `Unexpected remote requests: ${externalRequests.join(', ')}`);
    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join(' | ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join(' | ')}`);

    console.log('LISTENING_PILOT_REVIEW_HARNESS_PASS', JSON.stringify({
      scope,
      part1ImagesLoaded: imgChecks.length,
      exportFilename: dlName,
      exportSchema: dlParsed.schema,
      storageCheck: postStorageCheck,
      externalRequests: 0,
      browserEnglishVoices: initExport.environment.availableEnglishVoices.length,
      ttsState: initExport.environment.ttsState
    }));
  } finally {
    if (browser) await browser.close();
    await new Promise(r => srv.close(r));
  }
}

run().catch(err => {
  console.error('HARNESS_FAILED', err);
  process.exit(1);
});
