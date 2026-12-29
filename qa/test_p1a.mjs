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
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

async function openFreshContext(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => {
    if (!sessionStorage.getItem('onb')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'P1A', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true }));
      sessionStorage.setItem('onb', '1');
    }
  });
  return ctx;
}

async function readStatRows(pg) {
  return pg.evaluate(() => {
    const out = {};
    document.querySelectorAll('[data-stat-src]').forEach(el => {
      out[el.dataset.statSrc] = {
        status: el.dataset.statStatus,
        text: el.innerText.replace(/\s+/g, ' ').trim()
      };
    });
    return out;
  });
}

async function main() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  const results = {};
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // 1. All 6 sources succeed
    {
      const ctx = await openFreshContext(browser);
      const pg = await ctx.newPage();
      await pg.goto(baseUrl + '#/data');
      await pg.waitForFunction(() => {
        const els = [...document.querySelectorAll('[data-stat-src]')];
        return els.length === 6 && els.every(e => e.dataset.statStatus === 'loaded');
      });
      const rows = await readStatRows(pg);
      assert(rows['Từ vựng (chính)'].text.includes('2.454'), `vocab mismatch: ${rows['Từ vựng (chính)'].text}`);
      assert(rows['Ngữ pháp'].text.includes('154 bài'), `grammar mismatch: ${rows['Ngữ pháp'].text}`);
      assert(rows['Động từ bất quy tắc'].text.includes('150 từ'), `verbs mismatch: ${rows['Động từ bất quy tắc'].text}`);
      assert(rows['Bài nghe'].text.includes('337 tổng') && rows['Bài nghe'].text.includes('0 đạt chuẩn phát hành') && rows['Bài nghe'].text.includes('91 chờ duyệt độc lập') && rows['Bài nghe'].text.includes('240 chưa phân loại') && rows['Bài nghe'].text.includes('6 đã cách ly'), `listening mismatch: ${rows['Bài nghe'].text}`);
      assert(!rows['Bài nghe'].text.includes('243 hoạt động'), `listening must not show 243 hoạt động: ${rows['Bài nghe'].text}`);
      assert(rows['Bài đọc'].text.includes('127 hoạt động / 162 tổng'), `reading mismatch: ${rows['Bài đọc'].text}`);
      assert(rows['Câu hỏi Part 5'].text.includes('3.897 hoạt động / 4.003 tổng'), `part5 mismatch: ${rows['Câu hỏi Part 5'].text}`);
      assert.equal(await pg.locator('[data-act=dataretry]').count(), 0);
      results['1_all_sources_loaded'] = 'PASS';
      await ctx.close();
    }

    // 2. Single source failure (listening 500) -> no fake 243/337, others loaded + retry recovers
    {
      const ctx = await openFreshContext(browser);
      const pg = await ctx.newPage();
      let failListening = true;
      let lisFetchCount = 0;
      await pg.route('**/data/listening/listening-library*.json*', route => {
        lisFetchCount++;
        if (failListening) return route.fulfill({ status: 500, body: 'Server Error' });
        return route.continue();
      });
      await pg.goto(baseUrl + '#/data');
      await pg.waitForFunction(() => {
        const els = [...document.querySelectorAll('[data-stat-src]')];
        return els.length === 6 && els.every(e => !['idle', 'loading'].includes(e.dataset.statStatus));
      });
      const rows = await readStatRows(pg);
      assert.equal(rows['Bài nghe'].status, 'error');
      assert(rows['Bài nghe'].text.includes('Không tải được'));
      assert(!rows['Bài nghe'].text.includes('243') && !rows['Bài nghe'].text.includes('337'), `Fake fallback shown for failed listening: ${rows['Bài nghe'].text}`);
      assert.equal(rows['Từ vựng (chính)'].status, 'loaded');
      assert.equal(rows['Ngữ pháp'].status, 'loaded');
      assert.equal(rows['Động từ bất quy tắc'].status, 'loaded');
      assert.equal(rows['Bài đọc'].status, 'loaded');
      assert.equal(rows['Câu hỏi Part 5'].status, 'loaded');
      assert.equal(await pg.locator('[data-act=dataretry]').count(), 1);
      results['2_single_fail_no_fake'] = 'PASS';

      // 8. Repeated open/close #/data <-> #/dashboard must NOT trigger duplicate/infinite fetches
      const beforeNavCount = lisFetchCount;
      for (let i = 0; i < 4; i++) {
        await pg.evaluate(() => { location.hash = '#/dashboard'; });
        await pg.waitForSelector('[data-eval-group="graded"]');
        await pg.evaluate(() => { location.hash = '#/data'; });
        await pg.waitForSelector('[data-act=dataretry]');
      }
      assert.equal(lisFetchCount, beforeNavCount, `Infinite or repeated failed fetches occurred on reopen: ${beforeNavCount} -> ${lisFetchCount}`);
      results['8_no_infinite_or_dup_fetch_on_reopen'] = 'PASS';

      // 7. Retry after error recovers cleanly
      failListening = false;
      await pg.click('[data-act=dataretry]');
      await pg.waitForFunction(() => document.querySelector('[data-stat-src="Bài nghe"]')?.dataset?.statStatus === 'loaded');
      const afterRetry = await readStatRows(pg);
      assert(afterRetry['Bài nghe'].text.includes('337 tổng') && afterRetry['Bài nghe'].text.includes('0 đạt chuẩn phát hành') && afterRetry['Bài nghe'].text.includes('91 chờ duyệt độc lập') && afterRetry['Bài nghe'].text.includes('240 chưa phân loại'));
      assert.equal(await pg.locator('[data-act=dataretry]').count(), 0);
      results['7_retry_recovers'] = 'PASS';
      await ctx.close();
    }

    // 3. Multiple failures + 4. Only 1 succeeds (verbs only)
    {
      const ctx = await openFreshContext(browser);
      const pg = await ctx.newPage();
      await pg.route(/\/data\/.*\.json/, route => {
        const u = route.request().url();
        if (u.includes('irregular-verbs.json') || u.includes('categories.json') || u.includes('robot-library.json')) return route.continue();
        return route.fulfill({ status: 503, body: 'Unavailable' });
      });
      await pg.goto(baseUrl + '#/data');
      await pg.waitForFunction(() => {
        const els = [...document.querySelectorAll('[data-stat-src]')];
        return els.length === 6 && els.every(e => !['idle', 'loading'].includes(e.dataset.statStatus));
      });
      const rows = await readStatRows(pg);
      assert.equal(rows['Động từ bất quy tắc'].status, 'loaded');
      assert(rows['Động từ bất quy tắc'].text.includes('150 từ'));
      for (const k of ['Từ vựng (chính)', 'Ngữ pháp', 'Bài nghe', 'Bài đọc', 'Câu hỏi Part 5']) {
        assert.equal(rows[k].status, 'error', `${k} should be error`);
        assert(rows[k].text.includes('Không tải được'));
      }
      const fullTxt = await pg.innerText('#main');
      for (const fakeNum of ['2.454', '154 bài', '243', '337', '127', '162', '3.897', '4.003']) {
        assert(!fullTxt.includes(fakeNum), `Hardcoded fake number leaked when failed: ${fakeNum}`);
      }
      results['3_4_multi_fail_and_single_ok'] = 'PASS';
      await ctx.close();
    }

    // 5. Offline WITH partial cache (grammar + manifest cached online, rest uncached)
    {
      const ctx = await openFreshContext(browser);
      const pg = await ctx.newPage();
      await pg.goto(baseUrl + '#/grammar');
      await pg.waitForSelector('.gf-wrap');
      await ctx.setOffline(true);
      await pg.evaluate(() => { location.hash = '#/data'; });
      await pg.waitForFunction(() => {
        const els = [...document.querySelectorAll('[data-stat-src]')];
        return els.length === 6 && els.every(e => !['idle', 'loading'].includes(e.dataset.statStatus));
      });
      const rows = await readStatRows(pg);
      assert.equal(rows['Ngữ pháp'].status, 'cache');
      assert(rows['Ngữ pháp'].text.includes('154 bài') && rows['Ngữ pháp'].text.includes('Từ bộ nhớ đệm'));
      assert.equal(rows['Bài nghe'].status, 'error');
      assert.equal(rows['Bài đọc'].status, 'error');
      assert.equal(rows['Câu hỏi Part 5'].status, 'error');
      assert((await pg.innerText('#main')).includes('Đang ngoại tuyến'));
      results['5_offline_with_partial_cache'] = 'PASS';
      await ctx.setOffline(false);
      await ctx.close();
    }

    // 6. Offline WITHOUT cache
    {
      const ctx = await openFreshContext(browser);
      const pg = await ctx.newPage();
      await pg.goto(baseUrl + '#/settings');
      await pg.waitForSelector('#main h1');
      await ctx.setOffline(true);
      await pg.evaluate(() => { location.hash = '#/data'; });
      await pg.waitForFunction(() => {
        const els = [...document.querySelectorAll('[data-stat-src]')];
        return els.length === 6 && els.every(e => !['idle', 'loading'].includes(e.dataset.statStatus));
      });
      const rows = await readStatRows(pg);
      for (const k of Object.keys(rows)) {
        assert.equal(rows[k].status, 'error', `Offline without cache should mark ${k} error`);
      }
      const txt = await pg.innerText('#main');
      assert(txt.includes('Đang ngoại tuyến'));
      for (const fakeNum of ['2.454', '154 bài', '150 từ', '243', '127', '3.897']) {
        assert(!txt.includes(fakeNum), `Offline without cache leaked fake number ${fakeNum}`);
      }
      results['6_offline_without_cache'] = 'PASS';
      await ctx.setOffline(false);
      await ctx.close();
    }

    // 9. Malformed payload -> unknown state
    {
      const ctx = await openFreshContext(browser);
      const pg = await ctx.newPage();
      await pg.route('**/data/manifest.json*', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
      await pg.goto(baseUrl + '#/data');
      await pg.waitForFunction(() => {
        const els = [...document.querySelectorAll('[data-stat-src]')];
        return els.length === 6 && els.every(e => !['idle', 'loading'].includes(e.dataset.statStatus));
      });
      const rows = await readStatRows(pg);
      assert.equal(rows['Từ vựng (chính)'].status, 'unknown');
      assert(rows['Từ vựng (chính)'].text.includes('Chưa xác định'));
      results['9_malformed_json_unknown'] = 'PASS';
      await ctx.close();
    }

    console.log('P1A_TESTS_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
