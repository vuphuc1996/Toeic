import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'qa/screenshots/ux-polish/after');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json'
};

function startServer() {
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const full = path.join(ROOT, rel);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(full).pipe(res);
    });
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({ srv, baseUrl: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

function resolveChromium() {
  const candidates = [
    '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
    '/ms-playwright/chromium-1247/chrome-linux64/chrome'
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

async function seedOnboarded(page) {
  await page.addInitScript(() => {
    localStorage.setItem('toeic.prefs.v2', JSON.stringify({
      onboarded: true,
      learnerName: 'Minh Anh',
      avatar: 'fox',
      buddy: true,
      anim: false,
      remind: false,
      size: 100,
      col: false,
      mini: false
    }));
  });
}

function localKeyOffset(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function main() {
  const { srv, baseUrl } = await startServer();
  const executablePath = resolveChromium();
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });

  const report = {
    executedAt: new Date().toISOString(),
    viewportsTested: [],
    overflowFailures: [],
    dictionarySplitChecks: [],
    sidebarFitChecks: [],
    ttsDisclosureCheck: null,
    chartEmptyCheck: null,
    chartPopulatedCheck: null,
    extremeStressCheck: null,
    touchTargetWarnings: [],
    consoleErrors: [],
    pageErrors: [],
    screenshots: []
  };

  try {
    // 1. Key screenshots + structural checks
    const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await desktopCtx.newPage();
    p.on('pageerror', e => report.pageErrors.push(e.message));
    p.on('console', m => { if (m.type() === 'error') report.consoleErrors.push(m.text()); });
    await seedOnboarded(p);

    // Dashboard empty state @ 1440x900
    await p.goto(`${baseUrl}#/dashboard`, { waitUntil: 'networkidle' });
    await p.waitForSelector('.grid.dash', { timeout: 10000 });
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT_DIR, 'dashboard_desktop_1440.png'), fullPage: false });
    report.screenshots.push('dashboard_desktop_1440.png');

    // Check sidebar fit at 1440x900 and 1366x768
    for (const [w, h] of [[1440, 900], [1366, 768]]) {
      await p.setViewportSize({ width: w, height: h });
      await p.waitForTimeout(100);
      const sb = await p.evaluate(() => {
        const nav = document.querySelector('.sb');
        const items = [...document.querySelectorAll('.sb .nv')];
        const last = items[items.length - 1];
        return {
          navScrollHeight: nav ? nav.scrollHeight : 0,
          navClientHeight: nav ? nav.clientHeight : 0,
          clippedBottom: last ? Math.round(last.getBoundingClientRect().bottom - window.innerHeight) : 0,
          itemCount: items.length
        };
      });
      report.sidebarFitChecks.push({ viewport: `${w}x${h}`, ...sb });
    }
    await p.setViewportSize({ width: 1440, height: 900 });

    // Empty chart + null skill bar checks
    report.chartEmptyCheck = await p.evaluate(() => {
      const week = document.querySelector('.week');
      const weekEmpty = document.querySelector('.week-empty');
      const todayEl = document.querySelector('.week .today');
      const emptyBars = document.querySelectorAll('.bar.is-empty').length;
      const kvRows = [...document.querySelectorAll('.kv-row')].map(el => el.textContent.replace(/\s+/g, ' ').trim());
      return {
        hasWeekIsEmpty: !!week?.classList.contains('is-empty'),
        hasWeekEmptyText: !!weekEmpty && weekEmpty.textContent.trim().length > 0,
        hasTodayHighlight: !!todayEl,
        emptySkillBars: emptyBars,
        kvRows
      };
    });
    assert.equal(report.chartEmptyCheck.hasWeekIsEmpty, true, 'Empty 7-day chart must have .is-empty');
    assert.equal(report.chartEmptyCheck.hasWeekEmptyText, true, 'Empty 7-day chart must show empty state text');
    assert.equal(report.chartEmptyCheck.hasTodayHighlight, true, '7-day chart must highlight today');
    assert.ok(report.chartEmptyCheck.emptySkillBars >= 2, 'Null L and R skills must render .bar.is-empty');
    assert.ok(report.chartEmptyCheck.kvRows.some(t => t.includes('Nghe') && t.includes('bài')), 'Nghe row must show bài unit');
    assert.ok(report.chartEmptyCheck.kvRows.some(t => t.includes('Đọc') && t.includes('bài')), 'Đọc row must show bài unit');

    // Desktop 1920x1080 dashboard screenshot
    await p.setViewportSize({ width: 1920, height: 1080 });
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT_DIR, 'dashboard_desktop_1920.png'), fullPage: false });
    report.screenshots.push('dashboard_desktop_1920.png');
    await p.setViewportSize({ width: 1440, height: 900 });

    // Listening @ 1440x900 + TTS disclosure check
    await p.goto(`${baseUrl}#/listening`, { waitUntil: 'networkidle' });
    await p.waitForSelector('[data-tts-disclosure="1"]', { timeout: 10000 });
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT_DIR, 'listening_desktop_1440.png'), fullPage: false });
    report.screenshots.push('listening_desktop_1440.png');

    report.ttsDisclosureCheck = await p.evaluate(() => {
      const discs = [...document.querySelectorAll('[data-tts-disclosure]')];
      const first = discs[0];
      const title = first?.querySelector('.tts-disc-title')?.textContent?.trim() || '';
      const desc = first?.querySelector('.tts-disc-desc')?.textContent?.trim() || '';
      const meta = first?.querySelector('.tts-meta-body')?.textContent?.trim() || '';
      const summary = first?.querySelector('.tts-meta > summary');
      const sumRect = summary?.getBoundingClientRect();
      const mainText = document.querySelector('#main')?.textContent || '';
      return {
        disclosureCount: discs.length,
        title,
        desc,
        meta,
        summaryHeight: sumRect ? Math.round(sumRect.height) : 0,
        hasOldPhrase: mainText.includes('không phải file thu âm đề thi TOEIC thật'),
        hasOldSubPhrase: mainText.includes('giọng đọc tổng hợp trình duyệt (Web Speech TTS)')
      };
    });
    assert.equal(report.ttsDisclosureCheck.disclosureCount, 1, 'TTS disclosure must not be duplicated on Listening screen');
    assert.equal(report.ttsDisclosureCheck.title, 'Giọng đọc tổng hợp');
    assert.equal(report.ttsDisclosureCheck.desc, 'Âm thanh được tạo bởi trình duyệt, không phải bản thu âm TOEIC chính thức. Giọng đọc phụ thuộc vào thiết bị và trình duyệt.');
    assert.equal(report.ttsDisclosureCheck.meta, 'Web Speech API · Synthetic TTS');
    assert.equal(report.ttsDisclosureCheck.hasOldPhrase, false, 'Old verbose TTS phrase must be removed');
    assert.equal(report.ttsDisclosureCheck.hasOldSubPhrase, false, 'Duplicate TTS subtitle must be removed');

    // Grammar @ 1366x768
    await p.setViewportSize({ width: 1366, height: 768 });
    await p.goto(`${baseUrl}#/grammar`, { waitUntil: 'networkidle' });
    await p.waitForSelector('.page-h', { timeout: 10000 });
    await p.waitForTimeout(450);
    await p.screenshot({ path: path.join(OUT_DIR, 'grammar_desktop_1366.png'), fullPage: false });
    report.screenshots.push('grammar_desktop_1366.png');

    await desktopCtx.close();

    // 2. Populated dashboard & over-100% goal ratio (TEST_ONLY seeded in browser)
    {
      const popCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const pp = await popCtx.newPage();
      await seedOnboarded(pp);
      await pp.goto(`${baseUrl}#/dashboard`, { waitUntil: 'networkidle' });
      const days = {
        [localKeyOffset(6)]: 5,
        [localKeyOffset(5)]: 12,
        [localKeyOffset(4)]: 40,
        [localKeyOffset(3)]: 0,
        [localKeyOffset(2)]: 18,
        [localKeyOffset(1)]: 8,
        [localKeyOffset(0)]: 27
      };
      await pp.evaluate(async ({ daysMap }) => {
        await new Promise((resolve, reject) => {
          const req = indexedDB.open('toeic-vocabulary-phase1', 2);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains('workspace')) db.createObjectStore('workspace');
          };
          req.onerror = () => reject(req.error);
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction('workspace', 'readwrite');
            tx.objectStore('workspace').put({
              savedAt: Date.now(),
              words: {
                w1: { box: 3, seen: 2, next: Date.now() - 1000 },
                w2: { box: 6, seen: 5, next: Date.now() + 86400000 },
                w3: { box: 2, seen: 2, next: Date.now() - 5000 }
              },
              days: daysMap,
              totals: { sessions: 10, wordsSeen: 42, reviews: 128 },
              grammar: { g1: true, g2: true, g3: true },
              grammarScore: { g1: { good: 6, total: 7 }, g2: { good: 7, total: 7 } },
              listeningDone: {},
              listeningScore: {},
              readingDone: { r1: true, r2: true },
              readingScore: { r1: { correct: 4, total: 5 }, r2: { correct: 5, total: 5 } },
              roadmap: { rm1: true },
              speakingDone: {},
              mockHistory: [{ good: 18, total: 20, at: Date.now() }]
            }, 'tw.progress.v1');
            tx.oncomplete = () => { db.close(); resolve(); };
            tx.onerror = () => reject(tx.error);
          };
        });
      }, { daysMap: days });
      await pp.reload({ waitUntil: 'networkidle' });
      await pp.waitForSelector('.ring-pct', { timeout: 10000 });
      await pp.waitForTimeout(350);
      report.chartPopulatedCheck = await pp.evaluate(() => ({
        ringPct: document.querySelector('.ring-pct')?.textContent?.trim() || '',
        ringAria: document.querySelector('.ring')?.getAttribute('aria-label') || '',
        weekEmpty: !!document.querySelector('.week.is-empty'),
        todayActive: !!document.querySelector('.week .today'),
        barCount: document.querySelectorAll('.week i').length,
        emptyBarCount: document.querySelectorAll('.bar.is-empty').length,
        hasNaN: (document.querySelector('#main')?.textContent || '').includes('NaN')
      }));
      assert.equal(report.chartPopulatedCheck.ringPct, '135%', 'Over-100% daily goal must render 135%');
      assert.equal(report.chartPopulatedCheck.weekEmpty, false);
      assert.equal(report.chartPopulatedCheck.todayActive, true);
      assert.equal(report.chartPopulatedCheck.hasNaN, false, 'Populated dashboard must never display NaN');
      await pp.screenshot({ path: path.join(OUT_DIR, 'dashboard_populated_1440.png'), fullPage: true });
      report.screenshots.push('dashboard_populated_1440.png');
      await pp.setViewportSize({ width: 390, height: 844 });
      await pp.waitForTimeout(150);
      await pp.screenshot({ path: path.join(OUT_DIR, 'dashboard_populated_mobile_390.png'), fullPage: true });
      report.screenshots.push('dashboard_populated_mobile_390.png');
      await popCtx.close();
    }

    // 3. iPad Portrait & Landscape (HIGH PRIORITY) + Dictionary split-pane side-by-side proof
    const dismissPwaIfOpen = async (page) => {
      const dlg = page.locator('dialog.pwa-mobile-notice[open]');
      if (await dlg.count()) {
        const btn = dlg.locator('footer button, header button').last();
        if (await btn.count()) await btn.click().catch(() => {});
        else await page.keyboard.press('Escape').catch(() => {});
        await page.waitForTimeout(200);
      }
    };
    for (const [label, w, h] of [
      ['ipad_portrait_768', 768, 1024],
      ['ipad_landscape_1024', 1024, 768]
    ]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true });
      const tp = await ctx.newPage();
      await seedOnboarded(tp);

      await tp.goto(`${baseUrl}#/dashboard`, { waitUntil: 'networkidle' });
      await tp.waitForSelector('.grid.dash', { timeout: 10000 });
      await tp.waitForTimeout(300);
      await dismissPwaIfOpen(tp);
      await tp.screenshot({ path: path.join(OUT_DIR, `dashboard_${label}.png`), fullPage: false });
      report.screenshots.push(`dashboard_${label}.png`);

      await tp.goto(`${baseUrl}#/dictionary`, { waitUntil: 'networkidle' });
      await tp.waitForSelector('.dict-split .item', { timeout: 15000 });
      await dismissPwaIfOpen(tp);
      await tp.locator('.dict-split .item').first().click();
      await tp.waitForTimeout(250);
      const splitInfo = await tp.evaluate(() => {
        const res = document.querySelector('.dict-split > :first-child')?.getBoundingClientRect();
        const pane = document.querySelector('.dict-split .pane')?.getBoundingClientRect();
        return {
          res: res ? { left: Math.round(res.left), right: Math.round(res.right), top: Math.round(res.top), width: Math.round(res.width) } : null,
          pane: pane ? { left: Math.round(pane.left), right: Math.round(pane.right), top: Math.round(pane.top), width: Math.round(pane.width) } : null,
          sideBySide: !!(res && pane && pane.left >= res.right - 2 && Math.abs(pane.top - res.top) < 40)
        };
      });
      report.dictionarySplitChecks.push({ viewport: `${w}x${h}`, ...splitInfo });
      assert.equal(splitInfo.sideBySide, true, `Dictionary split-pane must be side-by-side at ${w}x${h}`);
      if (label === 'ipad_portrait_768') {
        await tp.screenshot({ path: path.join(OUT_DIR, 'dictionary_ipad_portrait_768.png'), fullPage: false });
        report.screenshots.push('dictionary_ipad_portrait_768.png');
      }
      if (label === 'ipad_landscape_1024') {
        await tp.goto(`${baseUrl}#/reading`, { waitUntil: 'networkidle' });
        await tp.waitForSelector('.page-h', { timeout: 10000 });
        await tp.waitForTimeout(200);
        await tp.screenshot({ path: path.join(OUT_DIR, 'reading_ipad_landscape_1024.png'), fullPage: false });
        report.screenshots.push('reading_ipad_landscape_1024.png');
      }
      await ctx.close();
    }

    // 4. Mobile screenshots
    {
      const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
      const mp = await mCtx.newPage();
      await seedOnboarded(mp);
      await mp.goto(`${baseUrl}#/dashboard`, { waitUntil: 'networkidle' });
      await mp.waitForSelector('.grid.dash', { timeout: 10000 });
      await mp.waitForTimeout(300);
      await dismissPwaIfOpen(mp);
      await mp.screenshot({ path: path.join(OUT_DIR, 'dashboard_mobile_390.png'), fullPage: false });
      report.screenshots.push('dashboard_mobile_390.png');

      await mp.goto(`${baseUrl}#/settings`, { waitUntil: 'networkidle' });
      await mp.waitForSelector('.page-h', { timeout: 10000 });
      await mp.waitForTimeout(200);
      await mp.screenshot({ path: path.join(OUT_DIR, 'settings_mobile_390.png'), fullPage: false });
      report.screenshots.push('settings_mobile_390.png');
      await mCtx.close();
    }

    // 5. Full 13-viewport overflow sweep × 6 routes
    const viewports = [
      [320, 740], [360, 800], [390, 844], [430, 932],
      [768, 1024], [820, 1180], [1024, 768], [1180, 820],
      [1280, 720], [1366, 768], [1440, 900], [1600, 900], [1920, 1080]
    ];
    const routes = ['dashboard', 'dictionary', 'listening', 'reading', 'grammar', 'settings'];
    const sweepCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const sp = await sweepCtx.newPage();
    await seedOnboarded(sp);
    for (const [w, h] of viewports) {
      await sp.setViewportSize({ width: w, height: h });
      for (const r of routes) {
        await sp.goto(`${baseUrl}#/${r}`, { waitUntil: 'networkidle' });
        await sp.waitForSelector('#main', { timeout: 10000 });
        await sp.waitForTimeout(60);
        const ov = await sp.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          overflow: document.documentElement.scrollWidth - window.innerWidth
        }));
        if (ov.overflow > 1) {
          report.overflowFailures.push({ viewport: `${w}x${h}`, route: r, ...ov });
        }
      }
      report.viewportsTested.push(`${w}x${h}`);
    }

    // 6. TEST_ONLY extreme string stress test at 320px and 768px
    await sp.setViewportSize({ width: 320, height: 740 });
    await sp.goto(`${baseUrl}#/dashboard`, { waitUntil: 'networkidle' });
    report.extremeStressCheck = await sp.evaluate(() => {
      const card = document.createElement('section');
      card.className = 'card stack';
      card.setAttribute('data-test-only', '1');
      card.innerHTML = `
        <h3 class="wrap">TEST_ONLY_Long_Heading_${'Supercalifragilistic'.repeat(4)}</h3>
        <p class="wrap">Mixed EN/VI: https://example.com/${'long-token-segment/'.repeat(8)} — Kiểm tra xuống dòng với chuỗi rất dài không khoảng trắng.</p>
        <div class="row"><span class="badge">TEST_ONLY_Badge_${'X'.repeat(40)}</span></div>
      `;
      document.querySelector('#main')?.prepend(card);
      const overflow320 = document.documentElement.scrollWidth - window.innerWidth;
      card.remove();
      return { overflow320 };
    });
    assert.ok(report.extremeStressCheck.overflow320 <= 1, `Extreme token overflow at 320px: ${report.extremeStressCheck.overflow320}`);

    // Touch target check on Listening + Dashboard
    await sp.setViewportSize({ width: 390, height: 844 });
    await sp.goto(`${baseUrl}#/listening`, { waitUntil: 'networkidle' });
    report.touchTargetWarnings = await sp.evaluate(() => {
      const els = [...document.querySelectorAll('.btn, .chip, .tts-meta > summary, .bn a, .bn button')];
      const small = [];
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.height < 43 || r.width < 43) {
          small.push({ tag: el.tagName, cls: el.className, text: (el.textContent || '').trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
        }
      }
      return small;
    });

    await sweepCtx.close();

    assert.equal(report.overflowFailures.length, 0, `Horizontal overflow detected: ${JSON.stringify(report.overflowFailures)}`);
    assert.equal(report.pageErrors.length, 0, `Page errors detected: ${JSON.stringify(report.pageErrors)}`);

    fs.writeFileSync(path.join(OUT_DIR, 'audit_metrics.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ status: 'PASS', screenshots: report.screenshots.length, viewports: report.viewportsTested.length, overflowFailures: report.overflowFailures.length, dictionarySplitChecks: report.dictionarySplitChecks, sidebarFitChecks: report.sidebarFitChecks, touchTargetWarnings: report.touchTargetWarnings.length, ttsDisclosureCheck: report.ttsDisclosureCheck, chartEmptyCheck: report.chartEmptyCheck, chartPopulatedCheck: report.chartPopulatedCheck }, null, 2));
  } finally {
    await browser.close();
    await new Promise(r => srv.close(r));
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
