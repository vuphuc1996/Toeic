import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { chromium } from 'playwright';

// Pre-Master-Task baseline SHA256s: 640de4fbca22c519274c1e67c2a50f64e4c62d3772c3884ed08b3542742e2690 -> b8cf1ba41fb570b239f165f2904893c43ae20bfc7ec38588c86aac9d4b922c52
const BASELINE_DATA_SHA256 = '9facb4a66245d0aaf06608539bf3fb403ba4b1982b447f2905b9ec1cd84c2708';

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

async function onboardedContext(browser, width = 1366, height = 768) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024 });
  await ctx.addInitScript(() => {
    if (!sessionStorage.getItem('fc_qa_onb')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({
        learnerName: 'Progressive QA', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true
      }));
      sessionStorage.setItem('fc_qa_onb', '1');
    }
    const spoken = [];
    window.__ttsSpoken = spoken;
    window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = 'en-US'; this.rate = 1; this.pitch = 1; };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [{ name: 'Mock US', lang: 'en-US' }],
        speak: (u) => { spoken.push(u.text); },
        cancel: () => {}
      }
    });
  });
  return ctx;
}

async function main() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  const checks = {};
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // Block 1: Checks 1-15 & 17 (Front no-auto-meaning, Meaning-on-demand, TTS, Sense0, Study->Quiz transition, Hints, Independent vs Assisted, Wrong->Retry, Reload idempotence, Double-click lock, Mid-study/Mid-quiz reload, 10-word completion, Single-source review bank)
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');
      await pg.click('[data-act=fstart]');
      await pg.waitForSelector('.fc-study');

      // Check 1: Front has English word, IPA, POS/CEFR, audio button, "Xem nghĩa tiếng Việt" button, NO automatic meaning
      const c1 = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const slot = f.items[0];
        const cardTxt = document.querySelector('.fc-study')?.innerText || '';
        return {
          hasWord: cardTxt.includes(slot.word),
          hasMeaningPanel: !!document.querySelector('[data-fc-meaning]'),
          hasMeaningText: !!(slot.meaning && cardTxt.includes(slot.meaning)),
          hasSpeakBtn: !!document.querySelector('.fc-study [data-act=speak]'),
          flipText: document.querySelector('.fc-study [data-act=flip]')?.innerText || '',
          nextText: document.querySelector('[data-act=fnext]')?.innerText || ''
        };
      });
      assert(c1.hasWord && c1.hasSpeakBtn, `Front missing word or audio btn: ${JSON.stringify(c1)}`);
      assert.equal(c1.hasMeaningPanel, false, 'Front leaked [data-fc-meaning] automatically!');
      assert.equal(c1.hasMeaningText, false, 'Front leaked Vietnamese meaning automatically!');
      assert(c1.flipText.includes('Xem nghĩa tiếng Việt'), `Expected Xem nghĩa tiếng Việt, got ${c1.flipText}`);
      checks['01_front_no_auto_meaning'] = 'PASS';

      // Check 4: Audio TTS button works
      await pg.click('.fc-study [data-act=speak]');
      await pg.waitForFunction(() => window.__ttsSpoken.length >= 1);
      const ttsLen = await pg.evaluate(() => window.__ttsSpoken.length);
      assert(ttsLen >= 1, 'TTS speak button did not call speechSynthesis.speak');
      checks['04_audio_tts_stub'] = 'PASS';

      // Check 2 & 3 & 5 & 13: Open meaning -> hide -> reopen -> reload mid-study
      await pg.click('[data-act=flip]');
      await pg.waitForSelector('[data-fc-meaning]');
      const c2 = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const slot = getSession('flashcards').items[0];
        const panelTxt = document.querySelector('[data-fc-meaning]')?.innerText || '';
        const flipBtn = document.querySelector('[data-act=flip]');
        const nextBtn = document.querySelector('[data-act=fnext]');
        return {
          hasMeaning: slot.meaning ? panelTxt.includes(slot.meaning) : true,
          ariaExpanded: flipBtn?.getAttribute('aria-expanded'),
          flipText: flipBtn?.innerText || '',
          nextText: nextBtn?.innerText || '',
          meaningOpen: slot.meaningOpen
        };
      });
      assert(c2.hasMeaning && c2.ariaExpanded === 'true' && c2.flipText.includes('Ẩn nghĩa tiếng Việt'), `Open meaning failed: ${JSON.stringify(c2)}`);
      assert(c2.nextText.includes('Tiếp tục học từ này'), `CTA label mismatch: ${c2.nextText}`);
      checks['02_open_meaning_on_demand'] = 'PASS';

      // Hide then reopen
      await pg.click('[data-act=flip]');
      assert.equal(await pg.locator('[data-fc-meaning]').count(), 0, 'Hide meaning failed');
      await pg.click('[data-act=flip]');
      await pg.waitForSelector('[data-fc-meaning]');
      checks['03_hide_reopen_meaning'] = 'PASS';

      // Check 5: Verify sense_index === 0 example priority in wordMeta / loaded word
      const senseCheck = await pg.evaluate(async () => {
        const { wordById } = await import('./assets/js/data/progress.js');
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const slot = getSession('flashcards').items[0];
        const raw = await wordById(slot.wordId);
        const s0Ex = (raw?.examples || []).find(e => e && (e.sense_index === 0 || e.sense_index === undefined)) || raw?.examples?.[0] || null;
        return { matchesSense0: !s0Ex || slot.example?.en === s0Ex.en };
      });
      assert.equal(senseCheck.matchesSense0, true, 'Example did not prefer sense_index === 0');
      checks['05_bilingual_sense0_example'] = 'PASS';

      // Check 13: Reload mid-study preserves meaningOpen: true
      await pg.reload();
      await pg.waitForSelector('[data-fc-meaning]');
      const midStudyReload = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        return { i: f.i, step: f.items[0].step, meaningOpen: f.items[0].meaningOpen };
      });
      assert.equal(midStudyReload.i, 0);
      assert.equal(midStudyReload.step, 'study');
      assert.equal(midStudyReload.meaningOpen, true);
      checks['13_reload_mid_study'] = 'PASS';

      // Check 6 & 12a: Double-click [data-act=fnext] -> immediately transitions to Word 1 quiz (NOT Word 2!) and markSeen runs only once
      await pg.evaluate(() => {
        const b = document.querySelector('[data-act=fnext]');
        b.click();
        b.click();
      });
      await pg.waitForSelector('[data-act=fquizans]');
      const afterFnext = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const f = getSession('flashcards');
        const wid = f.items[0].wordId;
        return {
          i: f.i,
          step: f.items[0].step,
          seen: ctx.progress.words[wid]?.seen || 0,
          diffLevel: f.items[0].quiz.difficultyLevel,
          dir: f.items[0].quiz.dir
        };
      });
      assert.equal(afterFnext.i, 0, 'fnext jumped to Word 2 instead of Word 1 quiz!');
      assert.equal(afterFnext.step, 'quiz');
      assert.equal(afterFnext.seen, 1, `Double-clicking fnext incremented seen to ${afterFnext.seen}`);
      assert.equal(afterFnext.diffLevel, 1);
      assert.equal(afterFnext.dir, 'en2vi');
      checks['06_study_to_quiz_1by1'] = 'PASS';

      // Check 8: In-quiz hint button [data-act=fqhint] before answering -> reveals meaning, does NOT auto-select or lock inputs
      await pg.waitForSelector('[data-act=fqhint]');
      await pg.click('[data-act=fqhint]');
      await pg.waitForSelector('[data-quiz-hint]');
      const hintCheck = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const q = f.items[0].quiz;
        const hintTxt = document.querySelector('[data-quiz-hint]')?.innerText || '';
        const opts = [...document.querySelectorAll('[data-act=fquizans]')];
        return {
          hintUsed: q.hintUsed,
          hintOpen: q.hintOpen,
          answered: q.answered,
          hasMeaning: q.meaning ? hintTxt.includes(q.meaning) : true,
          allOptsEnabled: opts.length === 4 && opts.every(o => !o.disabled),
          nonePressed: opts.every(o => o.getAttribute('aria-pressed') !== 'true')
        };
      });
      assert(hintCheck.hintUsed && hintCheck.hintOpen && !hintCheck.answered && hintCheck.hasMeaning && hintCheck.allOptsEnabled && hintCheck.nonePressed, `Hint behavior failed: ${JSON.stringify(hintCheck)}`);

      // Check 14a: Reload mid-quiz preserves hintUsed/hintOpen/perm
      const permBeforeReload = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        return getSession('flashcards').items[0].quiz.perm;
      });
      await pg.reload();
      await pg.waitForSelector('[data-quiz-hint]');
      const reloadHintState = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const q = getSession('flashcards').items[0].quiz;
        return { hintUsed: q.hintUsed, hintOpen: q.hintOpen, perm: q.perm };
      });
      assert.equal(reloadHintState.hintUsed, true);
      assert.equal(reloadHintState.hintOpen, true);
      assert.deepEqual(reloadHintState.perm, permBeforeReload);

      // Answer Word 1 right WITH hintUsed=true (double-click to test Check 12b lock)
      const w1AnsDi = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const q = getSession('flashcards').items[0].quiz;
        return q.perm.indexOf(q.answerIndex);
      });
      await pg.evaluate((di) => {
        const b = document.querySelector(`[data-act=fquizans][data-arg="${di}"]`);
        b.click();
        b.click();
      }, w1AnsDi);
      await pg.waitForSelector('[data-quiz-feedback]');
      const assistedSrs = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const f = getSession('flashcards');
        const wid = f.items[0].wordId;
        const rec = ctx.progress.words[wid];
        return {
          totalAttempts: f.stats.totalAttempts,
          firstRightAssisted: f.stats.firstRightAssisted,
          firstRightIndependent: f.stats.firstRightIndependent,
          box: rec.box,
          assistedRight: rec.assistedRight || 0,
          independentRight: rec.independentRight || 0,
          seen: rec.seen
        };
      });
      assert.equal(assistedSrs.totalAttempts, 1, 'Double-click scored twice!');
      assert.equal(assistedSrs.firstRightAssisted, 1);
      assert.equal(assistedSrs.firstRightIndependent, 0);
      assert.equal(assistedSrs.box, 0, 'Assisted answer must NEVER promote SRS box!');
      assert.equal(assistedSrs.assistedRight, 1);
      assert.equal(assistedSrs.independentRight, 0);
      checks['08_inquiz_hint_assisted_srs'] = 'PASS';
      checks['11_reload_seen_idempotence'] = 'PASS';
      checks['12_double_click_idempotence'] = 'PASS';

      // Check 14b: Reload after answering preserves feedback & next button; then advance to Word 2
      await pg.reload();
      await pg.waitForSelector('[data-act=fqcont]');
      await pg.click('[data-act=fqcont]');
      await pg.waitForSelector('.fc-study');
      checks['14_reload_mid_quiz'] = 'PASS';

      // Word 2 (Check 9 & Check 10): Independent right vs Wrong -> mandatory retry
      // Let's fail Word 2 first, verify must-retry stays on Word 2, drops/stays box 0, then answer right -> recovered
      await pg.click('[data-act=fnext]');
      await pg.waitForSelector('[data-act=fquizans]');
      const w2WrongDi = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const q = getSession('flashcards').items[1].quiz;
        return q.perm.findIndex(oi => oi !== q.answerIndex);
      });
      await pg.click(`[data-act=fquizans][data-arg="${w2WrongDi}"]`);
      await pg.waitForSelector('[data-act=fqcont]');
      const w2ContTxt = await pg.innerText('[data-act=fqcont]');
      assert(w2ContTxt.includes('Làm lại từ này'), `Expected Làm lại từ này button, got ${w2ContTxt}`);
      await pg.click('[data-act=fqcont]');
      await pg.waitForSelector('[data-act=fquizans]');
      const stayedOnW2 = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        return { i: f.i, wrongCount: f.items[1].quiz.wrongCount, answered: f.items[1].quiz.answered };
      });
      assert.equal(stayedOnW2.i, 1);
      assert.equal(stayedOnW2.wrongCount, 1);
      assert.equal(stayedOnW2.answered, false);
      const w2RightDi = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const q = getSession('flashcards').items[1].quiz;
        return q.perm.indexOf(q.answerIndex);
      });
      await pg.click(`[data-act=fquizans][data-arg="${w2RightDi}"]`);
      await pg.waitForSelector('[data-act=fqcont]');
      const w2SrsCheck = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
        const f = getSession('flashcards');
        const w2Wid = f.items[1].wordId;
        const rec = ctx.progress.words[w2Wid];
        const vt = getQuestionReviewBank().vocabTelemetry?.[w2Wid];
        return { w2Wid, rec, vt };
      });
      assert.equal(w2SrsCheck.rec.recoveredCount, 1, `Word 2 recoveredCount expected 1, got ${JSON.stringify(w2SrsCheck.rec)}`);
      assert.equal(w2SrsCheck.rec.independentRight || 0, 0, 'Recovered word must NOT increment independentRight!');
      assert.equal(w2SrsCheck.rec.assistedRight || 0, 0);
      assert.equal(w2SrsCheck.rec.lastQuality, 1);
      assert.equal(w2SrsCheck.rec.lastRecovered, true);
      assert.equal(w2SrsCheck.rec.lastClassification, 'recovered');
      assert.equal(w2SrsCheck.vt.recovered, 1);
      assert.equal(w2SrsCheck.vt.independentRight || 0, 0);
      await pg.click('[data-act=fqcont]');
      checks['10_wrong_mandatory_retry'] = 'PASS';

      // Words 3..10: Answer independently without hints (Word 3 tests Check 9 independent SRS increment)
      for (let idx = 2; idx < 10; idx++) {
        await pg.waitForSelector('[data-act=fnext]');
        await pg.click('[data-act=fnext]');
        await pg.waitForSelector('[data-act=fquizans]');
        const rightDi = await pg.evaluate(async (i) => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const q = getSession('flashcards').items[i].quiz;
          return q.perm.indexOf(q.answerIndex);
        }, idx);
        await pg.click(`[data-act=fquizans][data-arg="${rightDi}"]`);
        await pg.waitForSelector('[data-act=fqcont]');
        if (idx === 2) {
          const w3Srs = await pg.evaluate(async () => {
            const { getSession } = await import('./assets/js/modules/sessions.js');
            const { ctx } = await import('./assets/js/modules/screens.js');
            const f = getSession('flashcards');
            const rec = ctx.progress.words[f.items[2].wordId];
            return { box: rec.box, indep: rec.independentRight || 0, due: rec.due };
          });
          assert.equal(w3Srs.box, 1, 'Independent right did not advance SRS box to 1');
          assert.equal(w3Srs.indep, 1);
          assert(w3Srs.due > Date.now());
          checks['09_independent_right_srs'] = 'PASS';
        }
        await pg.click('[data-act=fqcont]');
      }

      // Check 15: Summary Card stats breakdown
      await pg.waitForSelector('.summary-card');
      const sumData = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
        const f = getSession('flashcards');
        const bank = getQuestionReviewBank();
        const bankKeys = Object.keys(bank.items || {});
        return {
          summary: f.summary,
          txt: document.querySelector('.summary-card')?.innerText || '',
          hasVocabInBankItems: bankKeys.some(k => k.startsWith('vocab:')),
          vocabTelCount: Object.keys(bank.vocabTelemetry || {}).length
        };
      });
      assert.equal(sumData.summary.totalChecked, 10);
      assert.equal(sumData.summary.firstRightIndependent, 8);
      assert.equal(sumData.summary.firstRightAssisted, 1);
      assert.equal(sumData.summary.firstWrong, 1);
      assert.equal(sumData.summary.recovered, 1);
      assert.equal(sumData.summary.totalAttempts, 11);
      assert(sumData.txt.includes('Đúng độc lập lần 1') && sumData.txt.includes('Đúng có gợi ý'));
      checks['15_completion_summary_10_words'] = 'PASS';

      // Check 17: Review bank single source
      assert.equal(sumData.hasVocabInBankItems, false, 'vocab:* leaked into questionReviewBank.items!');
      assert.equal(sumData.vocabTelCount, 10, `Expected 10 vocabTelemetry entries, got ${sumData.vocabTelCount}`);
      checks['17_review_bank_single_source'] = 'PASS';

      assert.equal(errs.length, 0, `Errors in Block 1: ${errs.join('; ')}`);
      await ctx.close();
    }

    // Block 2: Checks 7, 16, 18 (SRS Progressive Difficulty Levels 1-4 & Step-down, Legacy Compat, Buddy 6-state stats & tailored advice)
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      await pg.goto(baseUrl + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');

      // Check 7: selectVocabDifficulty levels 1..4 + regression
      const diffAudit = await pg.evaluate(async () => {
        const { selectVocabDifficulty } = await import('./assets/js/modules/learn.js');
        const wGood = {
          id: 'w1', word: 'negotiate', pos: 'v', cefr: 'B2',
          meaning: 'đàm phán, thương lượng',
          definition: 'to discuss something formally in order to reach an agreement'
        };
        const wNoDef = { id: 'w2', word: 'contract', pos: 'n', cefr: 'B1', meaning: 'hợp đồng', definition: 'contract' };
        const wShort = { id: 'w3', word: 'aim', pos: 'v', cefr: 'A2', meaning: 'nhằm mục tiêu', definition: 'to try or plan to achieve something' };
        return {
          unseen: selectVocabDifficulty(wGood, null),
          viewedOnly: selectVocabDifficulty(wGood, { box: 0, seen: 5, right: 0, wrong: 0 }),
          box1: selectVocabDifficulty(wGood, { box: 1, right: 1, wrong: 0, lastResult: 1 }),
          recentFailHighBox: selectVocabDifficulty(wGood, { box: 4, right: 5, wrong: 1, lastResult: 0 }),
          box2: selectVocabDifficulty(wGood, { box: 2, right: 1, wrong: 0, lastResult: 1 }),
          box3: selectVocabDifficulty(wGood, { box: 3, right: 2, wrong: 1, lastResult: 1 }),
          box4: selectVocabDifficulty(wGood, { box: 4, right: 3, wrong: 0, lastResult: 1 }),
          box4ShortFallback: selectVocabDifficulty(wShort, { box: 4, right: 3, wrong: 0, lastResult: 1 }),
          box5: selectVocabDifficulty(wGood, { box: 5, right: 4, wrong: 0, lastResult: 1 }),
          box5NoDefFallback: selectVocabDifficulty(wNoDef, { box: 5, right: 5, wrong: 0, lastResult: 1 })
        };
      });
      assert.equal(diffAudit.unseen.dir, 'en2vi');
      assert.equal(diffAudit.viewedOnly.dir, 'en2vi');
      assert.equal(diffAudit.box1.dir, 'en2vi');
      assert.equal(diffAudit.recentFailHighBox.dir, 'en2vi');
      assert.equal(diffAudit.box2.dir, 'vi2en');
      assert.equal(diffAudit.box3.dir, 'vi2en');
      assert.equal(diffAudit.box4.dir, 'fill');
      assert.equal(diffAudit.box4ShortFallback.dir, 'vi2en');
      assert.equal(diffAudit.box5.dir, 'def2en');
      assert.equal(diffAudit.box5NoDefFallback.dir, 'fill');
      checks['07_srs_progressive_difficulty'] = 'PASS';

      // Check 16: Legacy batch-10 saved session compatibility
      const legacyOk = await pg.evaluate(async () => {
        const { setSession } = await import('./assets/js/modules/sessions.js');
        const { vocabPool, wordById } = await import('./assets/js/data/progress.js');
        const { redraw } = await import('./assets/js/modules/screens.js');
        const pool = await vocabPool();
        const ws = (await Promise.all(pool.slice(0, 2).map(x => wordById(x.id)))).filter(Boolean);
        setSession('flashcards', {
          state: 'active', phase: 'cards', ids: ws.map(w => w.id), words: ws, i: 0, flip: false, answers: {}
        });
        redraw();
        return document.querySelector('#main')?.innerText || '';
      });
      assert(legacyOk.includes('Thẻ 1 / 2'), `Legacy session failed to render cleanly: ${legacyOk}`);
      checks['16_legacy_session_compat'] = 'PASS';

      // Check 18: Buddy 6-state stats & tailored advice
      const buddyCheck = await pg.evaluate(async () => {
        const { buildBuddyReportData } = await import('./assets/js/ui/buddy.js');
        const viewedOnlyRep = buildBuddyReportData({
          words: {
            v1: { box: 0, seen: 3, right: 0, wrong: 0, last: Date.now() },
            a1: { box: 0, seen: 1, right: 1, wrong: 0, assistedRight: 1, independentRight: 0, lastResult: 1 }
          },
          days: {}, grammar: {}, listeningDone: {}, readingDone: {}, roadmap: {}, mockHistory: []
        }, null, {});
        const mixedRep = buildBuddyReportData({
          words: {
            v1: { box: 0, seen: 1, right: 0, wrong: 0 },
            a1: { box: 1, seen: 1, right: 1, wrong: 0, assistedRight: 1, independentRight: 0, lastResult: 1 },
            i1: { box: 3, seen: 3, right: 3, wrong: 0, independentRight: 3, lastResult: 1 },
            m1: { box: 5, seen: 5, right: 5, wrong: 0, independentRight: 5, lastResult: 1 },
            w1: { box: 1, seen: 2, right: 0, wrong: 2, lastResult: 0 }
          },
          days: {}, grammar: {}, listeningDone: {}, readingDone: {}, roadmap: {}, mockHistory: []
        }, null, {});
        return {
          viewedNotMastered: viewedOnlyRep.s.mastered === 0 && viewedOnlyRep.vocabBreakdown.assisted === 1 && viewedOnlyRep.vocabBreakdown.viewedOnly === 1,
          assistedNotCelebrated: viewedOnlyRep.strengths.length === 0 && viewedOnlyRep.improvements.some(x => x.includes('gợi ý')),
          sixStates: mixedRep.vocabBreakdown
        };
      });
      assert(buddyCheck.viewedNotMastered && buddyCheck.assistedNotCelebrated, `Buddy misclassified viewedOnly/assisted: ${JSON.stringify(buddyCheck)}`);
      assert.equal(buddyCheck.sixStates.viewedOnly, 1);
      assert.equal(buddyCheck.sixStates.tested, 4);
      assert.equal(buddyCheck.sixStates.independent, 2);
      assert.equal(buddyCheck.sixStates.assisted, 1);
      assert.equal(buddyCheck.sixStates.mastered, 1);
      assert.equal(buddyCheck.sixStates.weak, 1);
      checks['18_buddy_6_states_and_advice'] = 'PASS';

      await ctx.close();
    }

    // Block 3: Check 20 — Responsive layout & >= 44px touch targets across 320, 390, 768, 1024, 1366
    {
      for (const [w, h] of [[320, 740], [390, 844], [768, 1024], [1024, 768], [1366, 768]]) {
        const ctx = await onboardedContext(browser, w, h);
        const pg = await ctx.newPage();
        await pg.goto(baseUrl + '#/flashcards');
        await pg.waitForSelector('[data-act=fstart]');
        if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) {
          await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
        }
        await pg.click('[data-act=fstart]');
        await pg.waitForSelector('.fc-study');

        const assertViewportClean = async (stage) => {
          const res = await pg.evaluate(() => ({
            ov: document.documentElement.scrollWidth - innerWidth,
            small: [...document.querySelectorAll('#main .btn,#main .chip')].filter(el => {
              const rc = el.getBoundingClientRect();
              return rc.width && (rc.width < 43.5 || rc.height < 43.5);
            }).map(el => el.innerText.trim() || el.dataset.act)
          }));
          assert.equal(res.ov, 0, `Overflow on ${stage} at ${w}x${h}: ${res.ov}px`);
          assert.equal(res.small.length, 0, `Small touch targets (<44px) on ${stage} at ${w}x${h}: ${JSON.stringify(res.small)}`);
        };

        await assertViewportClean('study_front');
        await pg.click('[data-act=flip]');
        await pg.waitForSelector('[data-fc-meaning]');
        await assertViewportClean('study_meaning_open');
        await pg.click('[data-act=fnext]');
        await pg.waitForSelector('[data-act=fqhint]');
        await pg.click('[data-act=fqhint]');
        await pg.waitForSelector('[data-quiz-hint]');
        await assertViewportClean('quiz_with_hint');
        await ctx.close();
      }
      checks['20_responsive_320_to_1366'] = 'PASS';
    }

    // Block 4: Check 19 — data/** SHA256 unchanged
    const curDataSha = execSync('find data -type f | LC_ALL=C sort | xargs sha256sum | sha256sum', { encoding: 'utf8' }).trim().split(/\s+/)[0];
    assert.equal(curDataSha, BASELINE_DATA_SHA256, `data/** SHA256 changed! Got ${curDataSha}`);
    checks['19_data_sha256_unchanged'] = 'PASS';

    console.log('FLASHCARD_LEARNING_FLOW_PASS', JSON.stringify(checks, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
