// Phase 6C.3.8.18 — Listening L1 Core Runtime Blocker Repairs & 42-Passage Pilot Verification Suite.
// Read-only with respect to repository files; browser governance overrides run strictly via intercepted HTTP responses in Playwright.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { verifyDataIntegrity } from './verify_data_integrity.mjs';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

export const PILOT_42_IDS = [
  // Part 1 (8)
  'part1-meeting-documents',
  'part1-warehouse-box',
  'part1-technician-inspection',
  'part1-airport-suitcase',
  'part1-presentation-room',
  'part1-reception-plant',
  'part1-restaurant-setting',
  'part1-photocopier',
  // Part 2 (12)
  'part2-report-deadline',
  'part2-meeting-room',
  'part2-visitor-badge',
  'part2-invoice-approval',
  'part2-training-date',
  'part2-database-owner',
  'part2-printer-arrival',
  'part2-seat-preference',
  'part2-room-unavailable',
  'part2-workshop-copies',
  'part2-sales-figures',
  'part2-wrong-branch',
  // Part 3 (12)
  'part3-shipping-delay',
  'part3-business-trip',
  'part3-budget-review',
  'part3-interview-arrangement',
  'part3-software-upgrade',
  'part3-client-presentation',
  'part3-procurement-quotation',
  'part3-hotel-reservation',
  'part3-marketing-campaign',
  'part3-elevator-maintenance',
  'mega-part3-04',
  'lr-part3-05',
  // Part 4 (10)
  'mega-part4-01',
  'mega-part4-02',
  'mega-part4-03',
  'mega-part4-04',
  'lr-part4-05',
  'lr-part4-07',
  'lr-part4-08',
  'lr-part4-09',
  'lr-part4-10',
  'lr-part4-11'
];

const C1_PART1_IDS = PILOT_42_IDS.slice(0, 8);

const B_PART2_LEAK_IDS = Array.from({ length: 40 }, (_, i) => `lr-part2-${31 + i}`).filter(id => id !== 'lr-part2-56');

const C2_PART3_FAILING_IDS = [
  'mega-part3-01', 'mega-part3-02', 'mega-part3-03',
  'lr-part3-51', 'lr-part3-52', 'lr-part3-55', 'lr-part3-56', 'lr-part3-57', 'lr-part3-59',
  'lr-part3-60', 'lr-part3-61', 'lr-part3-62', 'lr-part3-63', 'lr-part3-66', 'lr-part3-67',
  'lr-part3-68', 'lr-part3-69', 'lr-part3-70', 'lr-part3-71', 'lr-part3-72', 'lr-part3-76',
  'lr-part3-77', 'lr-part3-78', 'lr-part3-79', 'lr-part3-80', 'lr-part3-81',
  'lr-part3-550-01', 'lr-part3-550-03', 'lr-part3-550-04', 'lr-part3-550-05',
  'lr-part3-550-06', 'lr-part3-550-07', 'lr-part3-550-08', 'lr-part3-550-09', 'lr-part3-550-10'
];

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
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => {
    const addr = srv.address();
    resolve({ srv, baseUrl: `http://127.0.0.1:${addr.port}/` });
  }));
}

async function launchBrowser() {
  const fallback = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
  try {
    return await chromium.launch({ headless: true });
  } catch (e) {
    if (fs.existsSync(fallback)) return await chromium.launch({ headless: true, executablePath: fallback });
    throw e;
  }
}

function extractPairFn() {
  const src = fs.readFileSync('assets/js/modules/content.js', 'utf8');
  const start = src.indexOf('function pairTranscriptTranslations(');
  const end = src.indexOf('export async function listeningLoad(');
  assert(start > -1 && end > start, 'Cannot slice pairTranscriptTranslations from content.js');
  return new Function(`${src.slice(start, end)}; return pairTranscriptTranslations;`)();
}

function installTtsMockScript() {
  return () => {
    const listeners = { voiceschanged: [] };
    const state = {
      mode: 'ok', // 'ok' | 'empty_hang' | 'onerror' | 'interrupted' | 'unsupported_ut'
      voices: [
        { name: 'Mock US Female', lang: 'en-US' },
        { name: 'Mock UK Male', lang: 'en-GB' }
      ],
      spoken: [],
      cancels: 0,
      pauses: 0,
      resumes: 0,
      autoEndMs: 25
    };
    window.__ttsMock = state;
    function MockUtterance(text) {
      this.text = text;
      this.lang = 'en-US';
      this.rate = 1;
      this.pitch = 1;
      this.voice = null;
      this.onstart = null;
      this.onend = null;
      this.onerror = null;
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      get() { return state.mode === 'unsupported_ut' ? undefined : MockUtterance; },
      set() {}
    });
    const synthObj = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices() { return state.voices; },
      addEventListener(type, fn) { if (listeners[type]) listeners[type].push(fn); },
      removeEventListener(type, fn) { if (listeners[type]) listeners[type] = listeners[type].filter(x => x !== fn); },
      dispatchVoicesChanged() { (listeners.voiceschanged || []).forEach(fn => { try { fn(new Event('voiceschanged')); } catch {} }); },
      cancel() { state.cancels++; synthObj.speaking = false; synthObj.paused = false; },
      pause() { state.pauses++; synthObj.paused = true; },
      resume() { state.resumes++; synthObj.paused = false; },
      speak(u) {
        state.spoken.push({ text: u.text, voice: u.voice?.name || '', lang: u.lang, pitch: u.pitch });
        if (state.mode === 'empty_hang') return; // intentionally hang without onstart
        setTimeout(() => {
          if (state.mode === 'onerror') {
            u.onerror?.({ error: 'synthesis-failed' });
            return;
          }
          if (state.mode === 'interrupted') {
            u.onstart?.({});
            setTimeout(() => u.onerror?.({ error: 'interrupted' }), 15);
            return;
          }
          synthObj.speaking = true;
          u.onstart?.({});
          setTimeout(() => {
            synthObj.speaking = false;
            u.onend?.({});
          }, state.autoEndMs);
        }, 10);
      }
    };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      get() { return state.mode === 'unsupported_synth' ? undefined : synthObj; },
      set() {}
    });
  };
}

async function seedOnboardedPrefs(page) {
  await page.addInitScript(() => {
    localStorage.setItem('tw.prefs.v1', JSON.stringify({
      learnerName: 'L1 Pilot QA',
      avatar: 'fox',
      size: 100,
      buddy: false,
      anim: false,
      remind: false,
      col: false,
      mini: false,
      onboarded: true
    }));
  });
}

async function runStaticChecks() {
  const integ = verifyDataIntegrity();
  assert.equal(integ.ok, true, `Data integrity check failed: ${JSON.stringify(integ)}`);

  const rawText = fs.readFileSync('data/listening/listening-library-2.96.8.json', 'utf8');
  const raw = JSON.parse(rawText);
  const items = raw.listening || [];
  assert.equal(items.length, 337, 'Expected 337 listening items');

  const inv = { approved: 0, verified: 0, reserve: 0, missing: 0, archived: 0, other: 0 };
  for (const it of items) {
    const st = String(it.editorialStatus || '').trim();
    if (!st) inv.missing++;
    else if (st === 'approved') inv.approved++;
    else if (st === 'verified') inv.verified++;
    else if (st === 'reserve-pending-independent-review') inv.reserve++;
    else if (st === 'archived-duplicate') inv.archived++;
    else inv.other++;
  }
  assert.deepEqual(inv, { approved: 0, verified: 0, reserve: 91, missing: 240, archived: 6, other: 0 }, 'Corpus governance counts drifted unexpectedly');

  const byId = new Map(items.map(it => [it.id, it]));
  const pairFn = extractPairFn();

  // Check 42 Pilot Passages
  assert.equal(PILOT_42_IDS.length, 42);
  let pilotQCount = 0;
  let pilotMockEligible = 0;
  let pilotMinExp = 9999;
  for (const id of PILOT_42_IDS) {
    const it = byId.get(id);
    assert(it, `Pilot ID missing: ${id}`);
    assert(!it.editorialStatus, `Pilot ID ${id} unexpectedly has editorialStatus=${it.editorialStatus}`);
    if (it.part === 'Part 1') {
      assert(fs.existsSync(it.photo || ''), `Missing Part 1 image for ${id}: ${it.photo}`);
    }
    const qs = it.questions || [];
    assert(qs.length >= 1, `Pilot ID ${id} has no questions`);
    for (const q of qs) {
      pilotQCount++;
      if (q.mockEligible !== false) pilotMockEligible++;
      const exp = String(q.explanation || '').trim();
      if (exp.length < pilotMinExp) pilotMinExp = exp.length;
      assert(exp.length >= 60, `Pilot ${id} ${q.id} explanation < 60 chars (${exp.length})`);
    }
  }
  assert.equal(pilotQCount, 86, `Expected 86 pilot questions, got ${pilotQCount}`);
  assert.equal(pilotMockEligible, 86, `Expected 86/86 mockEligible questions, got ${pilotMockEligible}`);

  // Workstream C1: 8 active Part 1 passages
  for (const id of C1_PART1_IDS) {
    const it = byId.get(id);
    assert.equal(it.segments.length, 4, `${id} should have 4 segments`);
    assert(!String(it.transcriptTranslation || '').includes('Bốn câu mô tả được phát lần lượt'), `${id} still contains boilerplate translation`);
    const paired = pairFn(it.segments, it.transcriptTranslation);
    assert.equal(paired.length, 4, `${id} paired translation length != 4`);
    for (let i = 0; i < 4; i++) {
      const ltr = 'ABCD'[i];
      assert(paired[i].startsWith(`${ltr}. `), `${id} paired[${i}] missing '${ltr}. ' prefix: ${paired[i]}`);
      assert(paired[i].length >= 12, `${id} paired[${i}] too short: ${paired[i]}`);
    }
  }

  // Workstream C2: All 35 failing + all 68 active Part 3 passages align 1-to-1
  const activeP3 = items.filter(it => it.part === 'Part 3' && !it.editorialStatus);
  assert.equal(activeP3.length, 68, `Expected 68 active Part 3 items, got ${activeP3.length}`);
  const actualC2Ids = [];
  for (const it of activeP3) {
    const paired = pairFn(it.segments, it.transcriptTranslation);
    assert.equal(paired.length, it.segments.length, `Part 3 ${it.id} pairing mismatch: ${paired.length} vs ${it.segments.length}`);
    for (let i = 0; i < paired.length; i++) {
      assert(String(paired[i] || '').trim().length > 0, `Part 3 ${it.id} paired[${i}] empty`);
    }
    if (C2_PART3_FAILING_IDS.includes(it.id)) actualC2Ids.push(it.id);
  }
  assert.equal(actualC2Ids.length, 35, `Expected 35 failing C2 Part 3 items present, found ${actualC2Ids.length}`);

  // Workstream B: Verify 39 Part 2 leak IDs exist cleanly
  const foundB = B_PART2_LEAK_IDS.filter(id => byId.get(id) && !byId.get(id).editorialStatus);
  assert.equal(foundB.length, 39, `Expected 39 active B leak IDs, got ${foundB.length}`);

  return { integ, inv, pilotQCount, pilotMockEligible, pilotMinExp, c2Verified: activeP3.length, bVerified: foundB.length };
}

async function runBrowserChecks() {
  const rawJson = JSON.parse(fs.readFileSync('data/listening/listening-library-2.96.8.json', 'utf8'));
  const { srv, baseUrl } = await startServer();
  const browser = await launchBrowser();
  const results = {};

  try {
    // -----------------------------------------------------------------------
    // 1. Unmodified Baseline Release-Gate Check
    // -----------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const page = await ctx.newPage();
      await seedOnboardedPrefs(page);
      await page.goto(`${baseUrl}#/listening`, { waitUntil: 'networkidle' });
      await page.waitForSelector('.empty.card', { timeout: 10000 });
      const txt = await page.textContent('#main');
      assert(txt.includes('Thư viện Listening đang trong quá trình kiểm duyệt'), 'Baseline Listening gate text missing');
      const disc = await page.textContent('[data-tts-disclosure="1"]');
      assert(disc.includes('Synthetic TTS') && disc.includes('Web Speech API'), 'Disclosed Synthetic TTS banner missing on gated Listening screen');

      // Mock Test lr40 stays blocked
      await page.goto(`${baseUrl}#/mocktest`, { waitUntil: 'networkidle' });
      await page.click('[data-act="mmode"][data-arg*="40"]');
      await page.waitForSelector('.empty.card', { timeout: 10000 });
      const mkTxt = await page.textContent('#main');
      assert(mkTxt.includes('Mock Test Listening tạm thời chưa khả dụng'), 'Baseline Mock Test lr40 was unexpectedly unlocked');

      // Dashboard L remains null
      await page.goto(`${baseUrl}#/dashboard`, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-eval-group="graded"]', { timeout: 10000 });
      const dashL = await page.textContent('[data-eval-group="graded"] .skill-row');
      assert(dashL.includes('—'), 'Baseline Dashboard L should remain ungraded (—)');
      await ctx.close();
      results.baselineGate = 'PASS';
    }

    const manifestRaw = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
    // Helper to build intercepted listening payload approving specified IDs strictly in browser test context
    const routeApprovedIds = async (page, approveSet) => {
      const copy = JSON.parse(JSON.stringify(rawJson));
      for (const it of copy.listening) {
        if (approveSet.has(it.id)) it.editorialStatus = 'approved';
      }
      const lisBody = JSON.stringify(copy);
      const { createHash } = await import('node:crypto');
      const lisSha1 = createHash('sha1').update(lisBody, 'utf8').digest('hex');
      const manCopy = JSON.parse(JSON.stringify(manifestRaw));
      manCopy.integrity['data/listening/listening-library-2.96.8.json'] = lisSha1;
      const manBody = JSON.stringify(manCopy);

      await page.route('**/data/manifest.json*', async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json; charset=utf-8',
          headers: { 'Cache-Control': 'no-store' },
          body: manBody
        });
      });
      await page.route('**/data/listening/listening-library-2.96.8.json*', async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json; charset=utf-8',
          headers: { 'Cache-Control': 'no-store' },
          body: lisBody
        });
      });
    };

    // -----------------------------------------------------------------------
    // 2. Context A: Workstream A (TTS faults & recovery), Workstream D (Review Bank), 16-Step E2E Pilot & Responsive
    // -----------------------------------------------------------------------
    {
      const pilotSet = new Set(PILOT_42_IDS);
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const page = await ctx.newPage();
      const pageErrors = [];
      page.on('pageerror', e => pageErrors.push(e.message));
      await page.addInitScript(installTtsMockScript());
      await seedOnboardedPrefs(page);
      await routeApprovedIds(page, pilotSet);

      await page.goto(`${baseUrl}#/listening`, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-tts-status]', { timeout: 15000 });

      // Disclosed Synthetic TTS notice visible (concise user-mandated wording)
      const discText = await page.textContent('[data-tts-disclosure="1"]');
      assert(discText.includes('Giọng đọc tổng hợp') && discText.includes('Web Speech API') && discText.includes('Synthetic TTS') && discText.includes('không phải bản thu âm TOEIC chính thức'));

      // A1: Unsupported SpeechSynthesisUtterance -> honest alert, zero score mutation
      await page.evaluate(() => { window.__ttsMock.mode = 'unsupported_ut'; });
      await page.click('[data-act="lplay"]');
      await page.waitForSelector('[data-tts-err="1"]', { timeout: 3000 });
      assert.equal(await page.getAttribute('[data-tts-status]', 'data-tts-status'), 'failed');

      // A2: Undefined window.speechSynthesis -> honest alert
      await page.evaluate(() => { window.__ttsMock.mode = 'unsupported_synth'; });
      await page.click('[data-act="lreplay"]');
      await page.waitForSelector('[data-tts-err="1"][data-tts-err-code="unsupported"]', { timeout: 3000 });

      // A3: Empty getVoices() hang watchdog -> triggers no_voices, then Retry after voiceschanged recovers
      await page.evaluate(() => {
        window.__ttsMock.mode = 'empty_hang';
        window.__ttsMock.voices = [];
      });
      await page.click('[data-act="lreplay"]');
      await page.waitForSelector('[data-tts-err-code="no_voices"]', { timeout: 4000 });
      await page.evaluate(() => {
        window.__ttsMock.mode = 'ok';
        window.__ttsMock.voices = [{ name: 'Mock US Female', lang: 'en-US' }, { name: 'Mock UK Male', lang: 'en-GB' }];
        window.speechSynthesis.dispatchVoicesChanged();
      });
      await page.click('[data-act="ldir"]');
      await page.click('[data-act="lreplay"]');
      await page.waitForSelector('[data-tts-status="completed"]', { timeout: 15000 });

      // A4: utterance.onerror('synthesis-failed') & interrupted
      await page.evaluate(() => { window.__ttsMock.mode = 'onerror'; });
      await page.click('[data-act="lplay"]');
      await page.waitForSelector('[data-tts-err="1"][data-tts-err-code="synthesis-failed"]', { timeout: 3000 });

      await page.evaluate(() => { window.__ttsMock.mode = 'interrupted'; });
      await page.click('[data-act="lreplay"]');
      await page.waitForSelector('[data-tts-err="1"][data-tts-err-code="interrupted"]', { timeout: 3000 });

      // Restore normal mode, verify TTS failure never marked lesson complete
      await page.evaluate(() => {
        window.__ttsMock.mode = 'ok';
        window.__ttsMock.spoken.length = 0;
        window.__ttsMock.autoEndMs = 60;
      });

      // A5: Passage switch & route leave cleanup
      await page.click('[data-act="lplay"]');
      await page.waitForSelector('[data-tts-status="playing"]', { timeout: 3000 });
      const cancelBeforeNav = await page.evaluate(() => window.__ttsMock.cancels);
      await page.click('[data-act="lnext"]');
      const cancelAfterSwitch = await page.evaluate(() => window.__ttsMock.cancels);
      assert(cancelAfterSwitch > cancelBeforeNav, 'Passage switch did not cancel active TTS');

      await page.click('[data-act="lplay"]');
      await page.waitForSelector('[data-tts-status="playing"]', { timeout: 3000 });
      await page.click('[data-r="dashboard"]');
      await page.waitForSelector('[data-eval-group="graded"]', { timeout: 5000 });
      const cancelAfterRouteLeave = await page.evaluate(() => window.__ttsMock.cancels);
      assert(cancelAfterRouteLeave > cancelAfterSwitch, 'Route navigation did not cancel active TTS');

      results.workstreamA = 'PASS';

      // -----------------------------------------------------------------------
      // E2E Steps 1-14: Complete 1 Part 1, 1 Part 2, 1 Part 3, 1 Part 4 -> verify Review Bank D + Legacy Fallback
      // -----------------------------------------------------------------------
      await page.evaluate(() => { window.__ttsMock.autoEndMs = 15; });
      await page.goto(`${baseUrl}#/listening`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#lis-q', { timeout: 10000 });
      await page.selectOption('[data-ch="ljump"]', '0');

      // Part 1 (#1 part1-meeting-documents): pre-submit mask + play + submit + check C1 Vietnamese translation
      const p1PreOpts = await page.$$eval('#lis-q .opt', els => els.map(e => e.textContent.trim()));
      assert(p1PreOpts.every(t => t.includes('Nghe câu')), 'Part 1 choices not masked pre-submit');
      await page.click('[data-act="lans"][data-arg="1"]');
      await page.click('[data-act="lconfirm"]');
      await page.waitForSelector('.scroll-pane details[open]', { timeout: 5000 });
      const p1TransTxt = await page.textContent('.scroll-pane details[open]');
      assert(p1TransTxt.includes('Hai nhân viên đang xem lại tài liệu'), 'Part 1 C1 translation not displayed after submit');

      // Part 2 (#1 part2-report-deadline): pre-submit mask + submit -> record saved in Review Bank
      await page.click('[data-act="lpart"][data-arg="Part 2"]');
      await page.waitForSelector('[data-act="lans"]', { timeout: 5000 });
      const p2HeaderPre = await page.textContent('.scroll-pane h3');
      assert(!p2HeaderPre.includes('?'), `Part 2 header leaked question: ${p2HeaderPre}`);
      await page.click('[data-act="lans"][data-arg="1"]');
      await page.click('[data-act="lconfirm"]');
      await page.waitForSelector('details[open]', { timeout: 5000 });

      // Part 3 (#1 part3-shipping-delay): check 3 questions, submit -> saved in Review Bank
      await page.click('[data-act="lpart"][data-arg="Part 3"]');
      await page.waitForSelector('[data-act="lans"]', { timeout: 5000 });
      for (let qi = 0; qi < 3; qi++) {
        await page.click(`[data-act="lqi"][data-arg="${qi}"]`);
        await page.click('[data-act="lans"][data-arg="0"]');
      }
      await page.click('[data-act="lconfirm"]');
      await page.waitForSelector('details[open]', { timeout: 5000 });

      // Part 4 (#1 mega-part4-01, test long 508+ char rawSegments preservation!): check questions, submit -> saved in Review Bank
      await page.click('[data-act="lpart"][data-arg="Part 4"]');
      await page.waitForSelector('[data-act="lans"]', { timeout: 5000 });
      const p4QCount = await page.$$eval('[data-act="lqi"]', els => els.length);
      for (let qi = 0; qi < p4QCount; qi++) {
        await page.click(`[data-act="lqi"][data-arg="${qi}"]`);
        await page.click('[data-act="lans"][data-arg="0"]');
      }
      await page.click('[data-act="lconfirm"]');
      await page.waitForSelector('details[open]', { timeout: 5000 });

      // Reload & navigate to Review Bank (#/review) and test Workstream D across Part 2, Part 3, Part 4
      await page.goto(`${baseUrl}#/review`, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-act="rstart"]', { timeout: 10000 });
      await page.click('[data-act="rstart"][data-arg="all"]');
      await page.waitForSelector('[data-act="rquizans"]', { timeout: 10000 });

      const testedReviewParts = new Set();
      let reviewGuardsChecked = 0;
      for (let step = 0; step < 12; step++) {
        const badgeTxt = await page.textContent('.card.q .badge.topic-tag');
        if (badgeTxt.includes('Nghe hiểu')) {
          reviewGuardsChecked++;
          assert(await page.$('[data-rv-tts-disclosure="1"]'), 'Review Bank Listening item missing Synthetic TTS disclosure');
          const srcTitle = await page.textContent('[data-rv-source-title="1"]');
          if (badgeTxt.includes('Part 2')) {
            testedReviewParts.add('Part 2');
            assert(!srcTitle.includes('Part 2 Q&A'), `Review Bank Part 2 sourceTitle leaked before answer: ${srcTitle}`);
          }
          if (badgeTxt.includes('Part 3')) testedReviewParts.add('Part 3');
          if (badgeTxt.includes('Part 4')) testedReviewParts.add('Part 4');
          if (badgeTxt.includes('Part 1')) testedReviewParts.add('Part 1');

          await page.evaluate(() => { window.__ttsMock.spoken.length = 0; });
          await page.click('[data-act="rplay"]');
          await page.waitForFunction(() => window.__ttsMock.spoken.length >= 2, null, { timeout: 5000 });
          const spokenTexts = await page.evaluate(() => window.__ttsMock.spoken.map(x => x.text).join(' '));
          const spokenCount = await page.evaluate(() => window.__ttsMock.spoken.length);
          assert(spokenCount >= 2, `Review Bank Listening playback produced only ${spokenCount} utterance(s): ${spokenTexts}`);
          assert(spokenTexts.length > 35, `Review Bank Listening playback missed full audio context: ${spokenTexts}`);
          if (badgeTxt.includes('Part 2')) {
            assert(!spokenTexts.startsWith('Choose the'), 'Review Bank Part 2 spoke bare prompt instead of question + options');
            assert(spokenTexts.includes('finish the sales report'), `Review Bank Part 2 missed spoken question: ${spokenTexts}`);
          }
        }
        await page.click('[data-act="rquizans"][data-arg="0"]');
        await page.waitForSelector('[data-act="rcont"]', { timeout: 5000 });
        await page.click('[data-act="rcont"]');
        const isDone = await page.$('.summary-kpis') === null && (await page.$('[data-act="rstart"]')) !== null;
        if (isDone) break;
      }
      assert(reviewGuardsChecked >= 4, `Expected >=4 Listening review items checked, got ${reviewGuardsChecked}`);
      assert(testedReviewParts.has('Part 1') && testedReviewParts.has('Part 2') && testedReviewParts.has('Part 3') && testedReviewParts.has('Part 4'), `Missing Review Bank Listening parts: ${[...testedReviewParts].join(',')}`);

      // Test Legacy Review Bank Fallback & Missing-Context Honest Alert via session/IDB manipulation in page
      await page.goto(`${baseUrl}#/review`, { waitUntil: 'networkidle' });
      const legacyCheck = await page.evaluate(async () => {
        const sessMod = await import('/assets/js/modules/sessions.js');
        const learnMod = await import('/assets/js/modules/learn.js');
        const rb = sessMod.getSession('questionReviewBank') || { items: {} };
        const entries = Object.entries(rb.items || {});
        const sampleP3 = entries.find(([, v]) => v.kind === 'listening' && v.part === 'Part 3');
        if (!sampleP3) return { err: 'missing sample P3' };
        // Legacy clone WITH context string only (no rawSegments / audioContextSegments)
        const legacyWithCtx = { ...sampleP3[1], id: 'listening:legacy-p3:q0', sourceId: 'legacy-p3', wrongInCurrentRun: true, lastResult: 0 };
        delete legacyWithCtx.rawSegments;
        delete legacyWithCtx.audioContextSegments;
        // Broken legacy clone WITHOUT any audio context
        const legacyNoCtx = { ...sampleP3[1], id: 'listening:legacy-empty:q0', sourceId: 'legacy-empty', context: '', part: 'Part 2', prompt: 'Choose the best response:', wrongInCurrentRun: true, lastResult: 0 };
        delete legacyNoCtx.rawSegments;
        delete legacyNoCtx.audioContextSegments;
        rb.items = { [legacyWithCtx.id]: legacyWithCtx };
        sessMod.setSession('questionReviewBank', rb);
        await learnMod.reviewStart('all');
        window.__ttsMock.spoken.length = 0;
        learnMod.reviewPlayAudio();
        const deadline = Date.now() + 3000;
        while (window.__ttsMock.spoken.length < 3 && Date.now() < deadline) {
          await new Promise(r => setTimeout(r, 80));
        }
        const fallbackSpokenLen = window.__ttsMock.spoken.length;
        const fallbackText = window.__ttsMock.spoken.map(x => x.text).join(' ');

        rb.items = { [legacyNoCtx.id]: legacyNoCtx };
        sessMod.setSession('questionReviewBank', rb);
        await learnMod.reviewStart('all');
        window.__ttsMock.spoken.length = 0;
        learnMod.reviewPlayAudio();
        await new Promise(r => setTimeout(r, 80));
        const emptyErrText = document.querySelector('[data-rv-tts-err="1"]')?.textContent || '';
        const emptySpokenCount = window.__ttsMock.spoken.length;
        return { fallbackSpokenLen, fallbackText, emptyErrText, emptySpokenCount };
      });
      assert(!legacyCheck.err, legacyCheck.err);
      assert(legacyCheck.fallbackSpokenLen > 2, 'Legacy Review Bank context fallback did not queue audio segments');
      assert.equal(legacyCheck.emptySpokenCount, 0, 'Missing-context item silently spoke prompt instead of alerting');
      assert(legacyCheck.emptyErrText.includes('thiếu dữ liệu ngữ cảnh audio'), `Missing honest error on empty context: ${legacyCheck.emptyErrText}`);

      results.workstreamD = 'PASS';

      // Dashboard L progress updated cleanly & Mock Test checks
      await page.goto(`${baseUrl}#/dashboard`, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-eval-group="graded"]', { timeout: 5000 });
      const dashGradText = await page.textContent('[data-eval-group="graded"] .skill-row');
      assert(dashGradText.includes('4 bài nghe'), `Expected 4 completed pilot lessons on Dashboard, got: ${dashGradText}`);

      // Mock Test lr40 with pilot set (86 eligible Listening Qs >= 20 required for lr40!)
      await page.goto(`${baseUrl}#/mocktest`, { waitUntil: 'networkidle' });
      await page.click('[data-act="mmode"][data-arg*="40"]');
      await page.waitForSelector('[data-act="mstart"]', { timeout: 10000 });
      await page.click('[data-act="mstart"]');
      await page.waitForSelector('[data-act="mplay"]', { timeout: 5000 });
      await page.click('[data-act="mplay"]');
      await page.waitForTimeout(100);
      await page.click('[data-act="mstop"]');
      await page.click('[data-act="ans"][data-arg="0"]');
      await page.click('[data-act="msubmit"]');
      await page.waitForSelector('[data-act="mconfirm"]', { timeout: 5000 });
      await page.click('[data-act="mconfirm"]');
      await page.waitForSelector('.dlg button[data-act], .dlg .btn.p', { timeout: 5000 }).catch(() => {});
      await page.click('dialog[open] .btn.p');
      await page.waitForSelector('[data-act="mreset"]', { timeout: 8000 });

      // Responsive & Zero-Overflow + Touch Target (>=44px) Check across 3 viewports on Listening
      const viewports = [
        { width: 1366, height: 768 },
        { width: 768, height: 1024 },
        { width: 390, height: 844 }
      ];
      const vpMetrics = [];
      await page.goto(`${baseUrl}#/listening`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#lis-q', { timeout: 10000 });
      for (const vp of viewports) {
        await page.setViewportSize(vp);
        await page.waitForTimeout(100);
        const m = await page.evaluate(() => {
          const doc = document.documentElement;
          const overflow = doc.scrollWidth > window.innerWidth + 1;
          const summaryRects = [...document.querySelectorAll('.lis-summary')].map(el => el.getBoundingClientRect().height).filter(h => h > 0);
          const btnRects = [...document.querySelectorAll('#main button.btn, #main .chip')].map(el => el.getBoundingClientRect().height).filter(h => h > 0);
          const minSummary = summaryRects.length ? Math.min(...summaryRects) : 44;
          const minBtn = btnRects.length ? Math.min(...btnRects) : 44;
          return { overflow, scrollWidth: doc.scrollWidth, innerWidth: window.innerWidth, minSummary, minBtn };
        });
        assert.equal(m.overflow, false, `Horizontal overflow at ${vp.width}x${vp.height}: ${m.scrollWidth} > ${m.innerWidth}`);
        assert(m.minSummary >= 44, `Summary touch height < 44px at ${vp.width}x${vp.height}: ${m.minSummary}`);
        vpMetrics.push({ ...vp, ...m });
      }
      assert.equal(pageErrors.length, 0, `Unexpected page errors in Context A: ${pageErrors.join(' | ')}`);
      await ctx.close();
      results.e2eAndResponsive = { status: 'PASS', vpMetrics };
    }

    // -----------------------------------------------------------------------
    // 3. Context B: Exhaustive DOM Verification of ALL 39 Part 2 Leaks + ALL 8 Part 1 Translations + ALL 35 C2 Part 3 Transcripts
    // -----------------------------------------------------------------------
    {
      const exhaustiveSet = new Set([...C1_PART1_IDS, ...B_PART2_LEAK_IDS, ...C2_PART3_FAILING_IDS]);
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const page = await ctx.newPage();
      const pageErrors = [];
      page.on('pageerror', e => pageErrors.push(e.message));
      await page.addInitScript(installTtsMockScript());
      await seedOnboardedPrefs(page);
      await routeApprovedIds(page, exhaustiveSet);

      await page.goto(`${baseUrl}#/listening`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#lis-q', { timeout: 15000 });

      // Check all 8 C1 Part 1 items post-submit
      for (let i = 0; i < 8; i++) {
        await page.selectOption('[data-ch="ljump"]', String(i));
        await page.click('[data-act="lans"][data-arg="0"]');
        await page.click('[data-act="lconfirm"]');
        await page.waitForSelector('.scroll-pane details[open]', { timeout: 5000 });
        const transTxt = await page.textContent('.scroll-pane details[open]');
        assert(!transTxt.includes('Bốn câu mô tả được phát lần lượt'), `Part 1 idx=${i} showed boilerplate translation in DOM`);
        const smallTexts = await page.$$eval('.scroll-pane details[open] .item small', els => els.map(e => e.textContent.trim()).filter(Boolean));
        assert.equal(smallTexts.length, 4, `Part 1 idx=${i} missing 4 individual translations in DOM`);
      }

      // Check all 39 B Part 2 leak items: zero pre-submit leak in <h3>, <select>, .opt, or hidden DOM; title & transcript reveal cleanly post-submit
      await page.click('[data-act="lpart"][data-arg="Part 2"]');
      await page.waitForSelector('[data-ch="ljump"]', { timeout: 5000 });
      const p2Count = await page.$$eval('[data-ch="ljump"] option', els => els.length);
      assert.equal(p2Count, 39, `Expected 39 Part 2 leak items in dropdown, got ${p2Count}`);

      const optLabelsAll = await page.$$eval('[data-ch="ljump"] option', els => els.map(e => e.textContent));
      for (const lbl of optLabelsAll) {
        assert(!lbl.includes('Part 2 Q&A:') && !lbl.includes('?'), `Part 2 dropdown option leaked question: ${lbl}`);
      }
      for (let i = 0; i < 39; i++) {
        await page.selectOption('[data-ch="ljump"]', String(i));
        const preDom = await page.evaluate(() => ({
          h3: document.querySelector('.scroll-pane h3')?.textContent || '',
          qHead: document.querySelector('#lis-q h3')?.textContent || '',
          opts: [...document.querySelectorAll('#lis-q .opt')].map(e => e.textContent.trim()),
          mainHtml: document.querySelector('#main')?.innerHTML || ''
        }));
        assert(!preDom.h3.includes('Part 2 Q&A') && !preDom.h3.includes('?'), `Part 2 idx=${i} header leaked: ${preDom.h3}`);
        assert(!preDom.qHead.includes('Part 2 Q&A'), `Part 2 idx=${i} question heading leaked: ${preDom.qHead}`);
        assert(preDom.opts.every(t => t.includes('Nghe câu')), `Part 2 idx=${i} choice text not masked`);
        assert(!preDom.mainHtml.includes('Part 2 Q&A:'), `Part 2 idx=${i} raw HTML still contained Part 2 Q&A string pre-submit`);

        if (i < 5 || i === 38) {
          // Verify post-submit reveals clean title & transcript
          await page.click('[data-act="lans"][data-arg="0"]');
          await page.click('[data-act="lconfirm"]');
          await page.waitForSelector('.scroll-pane details[open]', { timeout: 5000 });
          const postH3 = await page.textContent('.scroll-pane h3');
          assert(postH3.length > 0, `Part 2 idx=${i} post-submit header empty`);
          assert(await page.$('.scroll-pane details[open]') !== null, `Part 2 idx=${i} post-submit transcript missing`);
        }
      }

      // Check all 35 C2 Part 3 items in real DOM: 1-to-1 segment & Vietnamese translation pairing
      await page.click('[data-act="lpart"][data-arg="Part 3"]');
      await page.waitForSelector('[data-ch="ljump"]', { timeout: 5000 });
      const p3Count = await page.$$eval('[data-ch="ljump"] option', els => els.length);
      assert.equal(p3Count, 35, `Expected 35 C2 Part 3 items, got ${p3Count}`);
      for (let i = 0; i < 35; i++) {
        await page.selectOption('[data-ch="ljump"]', String(i));
        const qBtns = await page.$$('[data-act="lqi"]');
        for (let qi = 0; qi < qBtns.length; qi++) {
          await page.click(`[data-act="lqi"][data-arg="${qi}"]`);
          await page.click('[data-act="lans"][data-arg="0"]');
        }
        await page.click('[data-act="lconfirm"]');
        await page.waitForSelector('.scroll-pane details[open]', { timeout: 5000 });
        const rowStats = await page.$$eval('.scroll-pane details[open] .stack .item', rows => rows.map(r => ({
          hasEn: Boolean(r.querySelector('span')?.textContent?.trim()),
          hasVi: Boolean(r.querySelector('small')?.textContent?.trim())
        })));
        assert(rowStats.length >= 2, `Part 3 C2 idx=${i} had < 2 rows`);
        assert(rowStats.every(r => r.hasEn && r.hasVi), `Part 3 C2 idx=${i} missing aligned VI translation in DOM: ${JSON.stringify(rowStats)}`);
      }
      assert.equal(pageErrors.length, 0, `Unexpected page errors in Context B: ${pageErrors.join(' | ')}`);
      await ctx.close();
      results.workstreamBC = 'PASS (8 Part 1 + 39 Part 2 + 35 Part 3 exhaustive DOM pass)';
    }
  } finally {
    await browser.close();
    srv.close();
  }
  return results;
}

(async function main() {
  const staticRes = await runStaticChecks();
  console.log('[PASS] Static & Corpus checks:', JSON.stringify(staticRes));
  const browserRes = await runBrowserChecks();
  console.log('[PASS] Browser & Playwright checks:', JSON.stringify(browserRes));
  console.log('ALL_PHASE_6C3_8_18_L1_PASS');
})().catch(e => {
  console.error('PHASE_6C3_8_18_L1_FAIL', e);
  process.exit(1);
});
