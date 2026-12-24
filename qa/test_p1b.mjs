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

async function openContext(browser, width = 1280, height = 800) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024 });
  await ctx.addInitScript(() => {
    if (!sessionStorage.getItem('onb')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'Grammar Tester', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true }));
      sessionStorage.setItem('onb', '1');
    }
  });
  return ctx;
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

    // 1..5 Desktop Grammar split-pane: all 5 questions, no pre-answer leak, right/wrong + explanation, grammarDone total=5
    {
      const ctx = await openContext(browser, 1280, 800);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/grammar');
      await pg.waitForSelector('#gram-quiz [data-gram-q]');

      const initInfo = await pg.evaluate(async () => {
        const { grammarLessons } = await import('./assets/js/data/loader.js');
        const ls = await grammarLessons();
        const l0 = ls[0];
        return {
          id: l0.id,
          headerText: document.querySelector('#gram-quiz')?.innerText || '',
          qCount: document.querySelectorAll('#gram-quiz [data-gram-q]').length,
          okChipsBefore: document.querySelectorAll('#gram-quiz .chip.ok, #gram-quiz .chip.bad').length,
          expBefore: document.querySelectorAll('#gram-quiz [data-gram-exp]').length,
          qs: l0.questions.map(q => ({ ans: q.answerIndex, exp: q.explanation }))
        };
      });
      assert.equal(initInfo.qCount, 7, `Expected 7 questions rendered, got ${initInfo.qCount}`);
      assert(initInfo.headerText.includes('Bài tập nhanh (7 câu)') && initInfo.headerText.includes('Đã trả lời 0/7 câu'));
      assert.equal(initInfo.okChipsBefore, 0, 'Answer style leaked before selecting choice');
      assert.equal(initInfo.expBefore, 0, 'Explanation leaked before selecting choice');
      results['1_2_all_7_questions_no_pre_leak'] = 'PASS';

      // Pick RIGHT on Q1 (qi=0)
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${initInfo.id}:0:${initInfo.qs[0].ans}"]`);
      await pg.waitForSelector('#gram-quiz [data-gram-q="0"] .badge-ok');
      const q1Check = await pg.evaluate(() => ({
        badge: document.querySelector('#gram-quiz [data-gram-q="0"] .badge-ok')?.textContent || '',
        okCnt: document.querySelectorAll('#gram-quiz [data-gram-q="0"] .chip.ok').length,
        badCnt: document.querySelectorAll('#gram-quiz [data-gram-q="0"] .chip.bad').length,
        exp: document.querySelector('#gram-quiz [data-gram-exp="0"]')?.textContent || ''
      }));
      assert(q1Check.badge.includes('Đúng') && q1Check.okCnt === 1 && q1Check.badCnt === 0);
      assert(q1Check.exp.includes('C.') && q1Check.exp.includes('reviews') && q1Check.exp.includes('Đáp án đúng'), `Q1 explanation missing or letter not remapped to C: ${q1Check.exp}`);
      results['3_right_feedback_and_exp'] = 'PASS';

      // Pick WRONG on Q4 (qi=3) and RIGHT on Q2, Q3, Q5 (qi=1,2,4)
      const q4Wrong = [0, 1, 2, 3].find(i => i !== initInfo.qs[3].ans);
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${initInfo.id}:3:${q4Wrong}"]`);
      await pg.waitForSelector('#gram-quiz [data-gram-q="3"] .badge-err');
      const q4Check = await pg.evaluate(() => ({
        badge: document.querySelector('#gram-quiz [data-gram-q="3"] .badge-err')?.textContent || '',
        okCnt: document.querySelectorAll('#gram-quiz [data-gram-q="3"] .chip.ok').length,
        badCnt: document.querySelectorAll('#gram-quiz [data-gram-q="3"] .chip.bad').length,
        exp: document.querySelector('#gram-quiz [data-gram-exp="3"]')?.textContent || ''
      }));
      assert(q4Check.badge.includes('Sai') && q4Check.okCnt === 1 && q4Check.badCnt === 1);
      assert(q4Check.exp.includes('D.') && q4Check.exp.includes('Đáp án đúng') && q4Check.exp.includes('trật tự'), `Q4 explanation missing or letter not remapped to D: ${q4Check.exp}`);
      results['4_wrong_feedback_and_q4_exp'] = 'PASS';

      // Answer Q2, Q3, Q5, Q6, Q7 right and click Đánh dấu đã học -> score must be 6/7
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${initInfo.id}:1:${initInfo.qs[1].ans}"]`);
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${initInfo.id}:2:${initInfo.qs[2].ans}"]`);
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${initInfo.id}:4:${initInfo.qs[4].ans}"]`);
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${initInfo.id}:5:${initInfo.qs[5].ans}"]`);
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${initInfo.id}:6:${initInfo.qs[6].ans}"]`);
      await pg.click('[data-act=gdone]');
      try {
        await pg.waitForFunction((lid) => {
          const row = [...document.querySelectorAll('#gres button[data-act="gsel"]')].find(el => el.dataset.arg === lid);
          if (!row) return false;
          const badge = row.querySelector('.badge-warn');
          return row.getAttribute('data-status') === 'warn' && !!badge && badge.textContent.includes('6/7');
        }, initInfo.id, { timeout: 10000 });
      } catch (waitErr) {
        const diag = await pg.evaluate(async (lid) => {
          const { ctx } = await import('./assets/js/modules/screens.js');
          const row = [...document.querySelectorAll('#gres button[data-act="gsel"]')].find(el => el.dataset.arg === lid);
          const curRow = document.querySelector('#gres [aria-current="true"]');
          return {
            lessonId: lid,
            lessonRowDom: row ? row.outerHTML : null,
            currentRowDom: curRow ? curRow.outerHTML : null,
            currentSelArg: curRow?.getAttribute('data-arg') || null,
            grammarScore: ctx.progress?.grammarScore?.[lid] || null,
            grammarDone: ctx.progress?.grammar?.[lid] || null,
            grammarPartial: ctx.progress?.grammarPartial?.[lid] || null
          };
        }, initInfo.id).catch(e => ({ diagError: String(e) }));
        throw new Error(`Timed out waiting for 6/7 badge on #gres row (${initInfo.id}): ${waitErr.message}\nDiagnostics: ${JSON.stringify(diag)}`);
      }
      const doneCheck = await pg.evaluate(async (lid) => {
        const { ctx } = await import('./assets/js/modules/screens.js');
        const row = [...document.querySelectorAll('#gres button[data-act="gsel"]')].find(el => el.dataset.arg === lid);
        const badgeEl = row?.querySelector('.badge-ok, .badge-warn, .badge-err');
        return {
          score: ctx.progress?.grammarScore?.[lid],
          status: row?.getAttribute('data-status') || '',
          ariaCurrent: row?.getAttribute('aria-current') || '',
          badge: badgeEl?.textContent || ''
        };
      }, initInfo.id);
      assert.deepEqual(doneCheck.score, { correct: 6, total: 7 }, `Expected 6/7 grammarScore, got ${JSON.stringify(doneCheck)}`);
      assert.equal(doneCheck.status, 'warn', `Expected data-status="warn" on lesson row, got ${JSON.stringify(doneCheck)}`);
      assert.equal(doneCheck.ariaCurrent, 'true', `Expected aria-current="true" on lesson row, got ${JSON.stringify(doneCheck)}`);
      assert(doneCheck.badge.includes('6/7'), `Expected 6/7 badge in lesson list, got ${doneCheck.badge}`);
      results['5_score_6_of_7_persisted'] = 'PASS';

      assert.equal(errs.length, 0, `Grammar desktop errors: ${errs.join('; ')}`);
      await ctx.close();
    }

    // 6. Edge cases: <5 questions, sentence/prompt fallback, empty explanation (must NOT fabricate)
    {
      const ctx = await openContext(browser, 1280, 800);
      const pg = await ctx.newPage();
      await pg.route('**/data/grammar/lessons.json*', async route => {
        const resp = await route.fetch();
        const json = await resp.json();
        json.lessons[0].questions = [
          { sentence: 'Fallback sentence stem [__].', choices: ['One', 'Two'], answerIndex: 0, explanation: '' },
          { prompt: 'Fallback prompt stem [__].', choices: ['Alpha', 'Beta', 'Gamma'], answerIndex: 2 }
        ];
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(json) });
      });
      await pg.goto(baseUrl + '#/grammar');
      await pg.waitForSelector('#gram-quiz [data-gram-q]');
      const edgeInit = await pg.evaluate(() => ({
        count: document.querySelectorAll('#gram-quiz [data-gram-q]').length,
        q1Txt: document.querySelector('#gram-quiz [data-gram-q="0"]')?.innerText || '',
        q2Txt: document.querySelector('#gram-quiz [data-gram-q="1"]')?.innerText || ''
      }));
      assert.equal(edgeInit.count, 2);
      assert(edgeInit.q1Txt.includes('Fallback sentence stem'));
      assert(edgeInit.q2Txt.includes('Fallback prompt stem'));

      const lid = await pg.evaluate(() => document.querySelector('#gram-quiz [data-act=gans]').dataset.arg.split(':')[0]);
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${lid}:0:0"]`);
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${lid}:1:2"]`);
      await pg.waitForSelector('#gram-quiz [data-gram-q="1"] .badge-ok');
      const expNodes = await pg.locator('#gram-quiz [data-gram-exp]').count();
      assert.equal(expNodes, 0, 'Empty/missing explanation must NOT fabricate explanation block');
      await pg.click('[data-act=gdone]');
      await pg.waitForFunction((targetId) => {
        const row = [...document.querySelectorAll('#gres button[data-act="gsel"]')].find(el => el.dataset.arg === targetId);
        if (!row) return false;
        const badge = row.querySelector('.badge-ok');
        return row.getAttribute('data-status') === 'ok' && !!badge && badge.textContent.includes('100%');
      }, lid, { timeout: 10000 });
      const edgeScore = await pg.evaluate(async id => (await import('./assets/js/modules/screens.js')).ctx.progress.grammarScore[id], lid);
      assert.deepEqual(edgeScore, { correct: 2, total: 2 });
      results['6_lt5_sentence_prompt_no_fake_exp'] = 'PASS';
      await ctx.close();
    }

    // 7. Mobile (390x844 + 320x740) modal & touch-target & zero overflow check
    for (const [w, h] of [[390, 844], [320, 740], [768, 1024]]) {
      const ctx = await openContext(browser, w, h);
      const pg = await ctx.newPage();
      await pg.goto(baseUrl + '#/grammar');
      await pg.waitForSelector('#gres button.item');
      if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) {
        await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
        await pg.waitForSelector('dialog[open]', { state: 'detached', timeout: 2000 });
      }
      await pg.click('#gres button.item >> nth=0');
      if (w < 768) {
        await pg.waitForSelector('dialog.gram-dlg[open] #gram-quiz');
        const lid = await pg.evaluate(() => document.querySelector('dialog.gram-dlg #gram-quiz [data-act=gans]').dataset.arg.split(':')[0]);
        await pg.click(`dialog.gram-dlg #gram-quiz [data-act=gans][data-arg="${lid}:4:0"]`);
        await pg.waitForSelector('dialog.gram-dlg #gram-quiz [data-gram-exp="4"]');
      } else {
        await pg.waitForSelector('#gram-quiz [data-gram-q="4"]');
      }
      const geom = await pg.evaluate((isMobile) => {
        const root = isMobile ? document.querySelector('dialog.gram-dlg') : document.querySelector('#main');
        const small = [...root.querySelectorAll('#gram-quiz .chip')].filter(c => {
          const r = c.getBoundingClientRect();
          return r.width < 43.5 || r.height < 43.5;
        }).length;
        return {
          ov: document.documentElement.scrollWidth - innerWidth,
          dlgOv: isMobile ? (root.scrollWidth - root.clientWidth) : 0,
          qCount: root.querySelectorAll('#gram-quiz [data-gram-q]').length,
          small
        };
      }, w < 768);
      assert.equal(geom.qCount, 7, `${w}x${h}: expected 7 questions`);
      assert.equal(geom.ov, 0, `${w}x${h}: horizontal overflow ${geom.ov}`);
      assert(geom.dlgOv <= 1, `${w}x${h}: modal overflow ${geom.dlgOv}`);
      assert.equal(geom.small, 0, `${w}x${h}: ${geom.small} quiz chips smaller than 44px`);
      results[`7_responsive_${w}x${h}`] = 'PASS';
      await ctx.close();
    }

    console.log('P1B_TESTS_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
