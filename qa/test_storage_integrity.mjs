import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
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
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, baseUrl: `http://127.0.0.1:${srv.address().port}/` })));
}

async function launchBrowser() {
  const fallbackExe = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
  try { return await chromium.launch({ headless: true }); }
  catch (e) {
    if (fs.existsSync(fallbackExe)) return await chromium.launch({ headless: true, executablePath: fallbackExe });
    throw e;
  }
}

async function run() {
  const { srv, baseUrl } = await startServer();
  let browser;
  const results = {};
  try {
    browser = await launchBrowser();
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({ onboarded: true, learnerName: 'QA Tester', avatar: 'fox', size: 100, buddy: false, anim: false }));
    });
    const errs = [];
    pg.on('pageerror', e => errs.push(String(e)));

    await pg.goto(baseUrl + '#/data');
    await pg.waitForSelector('[data-act=export]');

    // 1. store.js: exportAllStore single-tx + restoreAllStore replace + versionchange reset openP
    const storeRes = await pg.evaluate(async () => {
      const store = await import('./assets/js/data/store.js');
      await store.idb.set('test.k1', { a: 1 });
      await store.idb.set('test.k2', { b: 2 });
      const snap = await store.exportAllStore();
      await store.restoreAllStore({ 'test.k1': { a: 99 } }, { replace: true });
      const afterReplace = await store.exportAllStore();
      // Restore snapshot to test rollback
      await store.restoreAllStore(snap, { replace: true });
      const afterRollback = await store.exportAllStore();
      // Check keys and cleanup
      await store.idb.del('test.k1');
      await store.idb.del('test.k2');
      return {
        hadBoth: snap['test.k1']?.a === 1 && snap['test.k2']?.b === 2,
        replaceClearedK2: afterReplace['test.k1']?.a === 99 && afterReplace['test.k2'] === undefined,
        rollbackRestoredBoth: afterRollback['test.k1']?.a === 1 && afterRollback['test.k2']?.b === 2
      };
    });
    assert.equal(storeRes.hadBoth, true);
    assert.equal(storeRes.replaceClearedK2, true);
    assert.equal(storeRes.rollbackRestoredBoth, true);
    results['1_store_atomic_export_replace_rollback'] = 'PASS';

    // 2. importBackup schema rejection preserves existing IDB state
    const badBackupRes = await pg.evaluate(async () => {
      const prog = await import('./assets/js/data/progress.js');
      const { ctx } = await import('./assets/js/modules/screens.js');
      ctx.progress.words['keep-me'] = { box: 3, seen: 2, right: 2, independentRight: 2, lastResult: 1, due: Date.now() + 86400000 };
      await prog.writeProgress(ctx.progress);

      // Dispatch invalid backup file (corrupt words entry)
      const inp = document.querySelector('#imp');
      const badJson = JSON.stringify({ app: 'toeic-dictionary', version: 2, progress: { words: { bad: 'not-an-obj' }, days: {}, totals: {} } });
      const dt = new DataTransfer();
      dt.items.add(new File([badJson], 'bad.json', { type: 'application/json' }));
      inp.files = dt.files;
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 200));

      const after = await prog.loadProgress();
      return { kept: after.words?.['keep-me']?.box === 3 };
    });
    assert.equal(badBackupRes.kept, true, 'Invalid backup wiped or mutated existing progress!');
    results['2_import_rejects_invalid_schema_safely'] = 'PASS';

    // 3. REV-001: Hide Speak button before answering on vi2en/def2en/fill vocab items in Unified Review
    await pg.goto(baseUrl + '#/review');
    await pg.waitForSelector('#main');
    const revLeakRes = await pg.evaluate(async () => {
      const { setSession, states } = await import('./assets/js/modules/sessions.js');
      const { redraw } = await import('./assets/js/modules/screens.js');
      setSession('review', {
        state: states.ACTIVE,
        cursor: 0,
        answered: false,
        curInput: '',
        stats: { totalUnique: 2, completedKeys: [], firstRight: 0, firstWrong: 0, recovered: 0, totalAttempts: 0, wrongLabels: [], sourceWrongs: {} },
        queue: [
          {
            itemType: 'vocab', wordId: 'allergy-n', word: 'allergy', phonetic: '/ˈæl.ər.dʒi/',
            meaning: 'dị ứng', mode: 'fill', dir: 'fill', prompt: 'Điền từ tiếng Anh phù hợp:',
            mask: 'a _ _ _ _ _ y', choices: []
          },
          {
            itemType: 'vocab', wordId: 'audit-n', word: 'audit', phonetic: '/ˈɔː.dɪt/',
            meaning: 'kiểm toán', mode: 'abcd', dir: 'vi2en', prompt: 'Chọn từ tiếng Anh có nghĩa là: “kiểm toán”',
            choices: ['audit', 'budget', 'contract', 'deposit'], answerIndex: 0, perm: [0, 1, 2, 3]
          }
        ]
      });
      redraw();
      const fillPlayBefore = document.querySelectorAll('[data-act=rplay]').length;
      const fillPhonVisible = document.querySelector('#main')?.innerText.includes('/ˈæl.ər.dʒi/');

      // Switch cursor to vi2en
      const { getSession } = await import('./assets/js/modules/sessions.js');
      const r = getSession('review');
      r.cursor = 1;
      setSession('review', r);
      redraw();
      const vi2enPlayBefore = document.querySelectorAll('[data-act=rplay]').length;
      return { fillPlayBefore, fillPhonVisible, vi2enPlayBefore };
    });
    assert.equal(revLeakRes.fillPlayBefore, 0, 'Speak button leaked target word on fill item before answer!');
    assert.equal(revLeakRes.fillPhonVisible, false, 'Phonetic leaked target word on fill item before answer!');
    assert.equal(revLeakRes.vi2enPlayBefore, 0, 'Speak button leaked target word on vi2en item before answer!');
    results['3_rev001_no_pre_answer_audio_leak'] = 'PASS';

    // 4. ROAD-001: Interactive PRE-A1 Foundation tabs render real alphabet, listening, and reading data
    await pg.goto(baseUrl + '#/roadmap');
    await pg.waitForSelector('#main');
    await pg.click('[data-act=rtab][data-arg="Nền tảng PRE-A1"]');
    await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('apple'), { timeout: 10000 });
    await pg.click('[data-act=fsub][data-arg="Nghe ngắn (36 bài)"]');
    await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('A Name and a Classroom'), { timeout: 10000 });
    await pg.click('[data-act=fsub][data-arg="Đọc ngắn (23 bài)"]');
    await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('A Name Card'), { timeout: 10000 });
    await pg.click('[data-act=fans] >> nth=0');
    await pg.waitForSelector('.chip.ok');
    results['4_road001_foundation_interactive_tabs'] = 'PASS';

    // 5. READ-001: Reading state persists across full reload
    await pg.goto(baseUrl + '#/reading');
    await pg.waitForSelector('#rd-q');
    await pg.click('[data-act=rdans] >> nth=0');
    await pg.waitForTimeout(200);
    await pg.reload({ waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('#rd-q');
    const rdPersisted = await pg.evaluate(() => !!document.querySelector('#rd-q .opt.sel'));
    assert.equal(rdPersisted, true, 'Reading selected answer did not persist across reload!');
    results['5_read001_reading_session_persists'] = 'PASS';

    assert.equal(errs.length, 0, `Page errors: ${errs.join('; ')}`);
    console.log('STORAGE_INTEGRITY_AND_FLOWS_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

run().catch(err => { console.error(err); process.exit(1); });
