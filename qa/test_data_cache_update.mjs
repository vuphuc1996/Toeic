import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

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
  '.jpeg': 'image/jpeg'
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
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => {
    const addr = srv.address();
    resolve({ srv, baseUrl: `http://127.0.0.1:${addr.port}/` });
  }));
}

async function run() {
  const { srv, baseUrl } = await startServer();
  let browser;
  const results = {};
  try {
    const fallbackExe = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
    const launchOpts = { headless: true };
    try {
      browser = await chromium.launch(launchOpts);
    } catch (e) {
      if (fs.existsSync(fallbackExe)) browser = await chromium.launch({ ...launchOpts, executablePath: fallbackExe });
      else throw e;
    }

    // 1. Stale sessionStorage tw.revs + stale cached shard -> loader revalidates manifest & reloads changed shard
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.addInitScript(() => {
        sessionStorage.setItem('tw.revs', JSON.stringify({
          'data/vocabulary/A.json': '0000000000000000000000000000000000000000',
          'data/vocabulary/V.json': '1111111111111111111111111111111111111111'
        }));
        sessionStorage.setItem('tw.cache:data/vocabulary/A.json', JSON.stringify({
          schemaVersion: '1.0', letter: 'A', total: 1, words: [{ id: 'stale-a', word: 'staleword', senses: [] }]
        }));
      });

      const cacheProbe = await pg.goto(baseUrl + '#/dictionary');
      assert(cacheProbe && cacheProbe.ok(), 'Failed to open dictionary');
      await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('2.454'), { timeout: 15000 });

      const dictCheck = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const m = await loader.manifest();
        const aWords = await loader.letterWords('A');
        const vWords = await loader.letterWords('V');
        const tWords = await loader.letterWords('T');
        const iWords = await loader.letterWords('I');
        const revs = JSON.parse(sessionStorage.getItem('tw.revs') || '{}');
        return {
          totalWords: m.totalWords,
          manifestSrc: loader.dataSourceKind('data/manifest.json'),
          aHasStale: aWords.some(w => w.id === 'stale-a'),
          aHasAllergy: aWords.some(w => w.id === 'allergy-n'),
          aRevUpdated: revs['data/vocabulary/A.json'] === m.integrity['data/vocabulary/A.json'],
          valetUk: vWords.find(w => w.id === 'valet-n')?.phonetic?.uk,
          teleUk: tWords.find(w => w.id === 'teleconference-n')?.phonetic?.uk,
          inaugUk: iWords.find(w => w.id === 'inauguration-n')?.phonetic?.uk,
          cachedStaleRemoved: sessionStorage.getItem('tw.cache:data/vocabulary/A.json') === null
        };
      });

      assert.equal(dictCheck.totalWords, 2454);
      assert.equal(dictCheck.manifestSrc, 'network');
      assert.equal(dictCheck.aHasStale, false, 'Stale shard A.json was not evicted!');
      assert.equal(dictCheck.aHasAllergy, true, 'New Batch 4 word allergy-n missing!');
      assert.equal(dictCheck.aRevUpdated, true, 'tw.revs was not updated to new SHA-1!');
      assert.equal(dictCheck.cachedStaleRemoved, true, 'Stale sessionStorage shard was not cleared!');
      assert.equal(dictCheck.valetUk, '/ˈvæl.eɪ/');
      assert.equal(dictCheck.teleUk, '/ˌtel.ɪˈkɒn.fər.əns/');
      assert.equal(dictCheck.inaugUk, '/ɪˌnɔː.ɡjəˈreɪ.ʃən/');
      assert.equal(errs.length, 0, `Page errors: ${errs.join('; ')}`);
      results['1_stale_rev_eviction_and_reload'] = 'PASS';

      // 2. Test reload cache mode directly via fetch spy when tw.revs mismatches
      const modeCheck = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        sessionStorage.setItem('tw.revs', JSON.stringify({ 'data/vocabulary/B.json': 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef' }));
        const seen = [];
        const origFetch = window.fetch.bind(window);
        window.fetch = (input, init) => {
          seen.push({ url: String(input), cache: init?.cache });
          return origFetch(input, init);
        };
        try {
          await loader.manifest();
          await loader.letterWords('B');
        } finally {
          window.fetch = origFetch;
        }
        return seen;
      });
      const mReq = modeCheck.find(x => x.url.includes('data/manifest.json'));
      const bReq = modeCheck.find(x => x.url.includes('data/vocabulary/B.json'));
      assert.equal(mReq?.cache, 'no-cache', `Manifest expected no-cache, got ${mReq?.cache}`);
      assert.equal(bReq?.cache, 'reload', `Stale shard expected reload, got ${bReq?.cache}`);
      results['2_fetch_cache_modes_verified'] = 'PASS';

      // 3. Offline fallback uses cached data in memory without throwing
      await ctx.setOffline(true);
      const offRes = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const m = await loader.manifest();
        const cats = await loader.categories();
        return {
          totalWords: m.totalWords,
          manifestSrc: loader.dataSourceKind('data/manifest.json'),
          catsCount: (cats.categories || []).length
        };
      });
      assert.equal(offRes.totalWords, 2454);
      assert.equal(offRes.manifestSrc, 'cache');
      assert.equal(offRes.catsCount, 32);
      results['3_offline_uses_warm_cache'] = 'PASS';

      // 4. Online again: verify new word allergy-n is searchable & SRS progress persists
      await ctx.setOffline(false);
      await pg.evaluate(async () => {
        const prog = await import('./assets/js/data/progress.js');
        const p = await prog.loadProgress();
        p.words = p.words || {};
        p.words['allergy-n'] = { seen: 1, right: 1, independentRight: 1, assistedRight: 0, wrong: 0, box: 2, lastResult: 1, updatedAt: Date.now() };
        await prog.writeProgress(p);
      });
      await pg.reload({ waitUntil: 'domcontentloaded' });
      await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('2.454'), { timeout: 15000 });
      const srsCheck = await pg.evaluate(async () => {
        const prog = await import('./assets/js/data/progress.js');
        const p = await prog.loadProgress();
        return p.words?.['allergy-n'] || null;
      });
      assert(srsCheck && srsCheck.box === 2 && srsCheck.independentRight === 1, 'SRS progress lost after reload!');
      results['4_srs_progress_persists_across_update'] = 'PASS';

      await ctx.close();
    }

    console.log('DATA_CACHE_UPDATE_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

run().catch(err => { console.error(err); process.exit(1); });
