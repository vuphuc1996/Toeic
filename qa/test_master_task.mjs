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

async function onboardedContext(browser, width = 1366, height = 768) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024 });
  await ctx.addInitScript(() => {
    if (!sessionStorage.getItem('mt_onb')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({
        learnerName: 'Master QA', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true
      }));
      sessionStorage.setItem('mt_onb', '1');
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

    // A. Post-Flashcard 10-word Retrieval Quiz (Mode A + Mode B + Wrong-Must-Retry + Reload + Summary Card)
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');
      await pg.click('[data-act=fstart]');
      await pg.waitForSelector('[data-act=fnext]');

      for (let i = 0; i < 10; i++) {
        assert((await pg.innerText('#main')).includes(`Thẻ ${i + 1} / 10`), `Expected Thẻ ${i + 1} / 10`);
        await pg.click('[data-act=fnext]');
      }

      // Now inside 10-question retrieval quiz
      await pg.waitForSelector('[data-act=fquizans],[data-act=ffillsub]');
      const initQuiz = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        return {
          phase: f.phase,
          items: f.quiz.items.length,
          queueLen: f.quiz.queue.length,
          fillCount: f.quiz.items.filter(x => x.mode === 'fill').length,
          abcdCount: f.quiz.items.filter(x => x.mode === 'abcd').length
        };
      });
      assert.equal(initQuiz.phase, 'quiz');
      assert.equal(initQuiz.items, 10);
      assert.equal(initQuiz.queueLen, 10);
      assert(initQuiz.fillCount >= 2 && initQuiz.abcdCount >= 4, `Expected mixed Mode A/B quiz, got ${JSON.stringify(initQuiz)}`);

      // Answer first question INTENTIONALLY WRONG -> verify retry queued & reload preserved
      await pg.evaluate(() => window.__forcedWrongDone = false);
      const firstInfo = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const it = f.quiz.items[f.quiz.queue[0]];
        return { mode: it.mode, word: it.word, ansIdx: it.answerIndex, perm: it.perm };
      });
      if (firstInfo.mode === 'fill') {
        await pg.fill('[data-in=ffill]', 'wrongwordxyz');
        await pg.click('[data-act=ffillsub]');
      } else {
        const wrongBtnDi = firstInfo.perm.findIndex(oi => oi !== firstInfo.ansIdx);
        await pg.click(`[data-act=fquizans][data-arg="${wrongBtnDi}"]`);
      }
      await pg.waitForSelector('[data-quiz-feedback]');
      const fbWrongTxt = await pg.innerText('[data-quiz-feedback]');
      assert(fbWrongTxt.includes('Chưa đúng') && fbWrongTxt.includes('quay lại'), 'Wrong feedback did not announce retry');

      // Reload mid-quiz & assert state persists (cursor at 0, queueLen=11, firstWrong=1)
      await pg.reload();
      await pg.waitForSelector('[data-quiz-feedback]');
      const afterReload = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        return { queueLen: f.quiz.queue.length, firstWrong: f.quiz.stats.firstWrong, answered: f.quiz.answered };
      });
      assert.equal(afterReload.queueLen, 11, 'Retry item was lost or queue count wrong on reload');
      assert.equal(afterReload.firstWrong, 1);
      assert.equal(afterReload.answered, true);
      await pg.click('[data-act=fqcont]');

      // Verify Buddy chat during unanswered quiz does NOT leak answer
      await pg.click('.fab');
      await pg.waitForSelector('.chat input');
      await pg.fill('.chat input', 'giải thích từ này');
      await pg.press('.chat input', 'Enter');
      await pg.waitForTimeout(350);
      const curAnsWord = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        return f.quiz.items[f.quiz.queue[f.quiz.cursor]].word;
      });
      const buddyChatTxt = await pg.innerText('.chat .conv');
      assert(!buddyChatTxt.toLowerCase().includes(curAnsWord.toLowerCase()), `Buddy leaked unanswered word "${curAnsWord}" in chat!`);
      await pg.click('.chat [data-a=close]');

      // Complete remaining 10 steps cleanly (including Mode B space/case normalization & recovery)
      let steps = 0;
      let checkedFillNorm = false;
      while (steps < 20) {
        const st = await pg.evaluate(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const f = getSession('flashcards');
          if (f.state === 'completed') return { done: true, summary: f.summary };
          const it = f.quiz.items[f.quiz.queue[f.quiz.cursor]];
          return { done: false, mode: it.mode, word: it.word, ansIdx: it.answerIndex, perm: it.perm };
        });
        if (st.done) break;
        if (st.mode === 'fill') {
          const inputVal = !checkedFillNorm ? `  ${st.word.toUpperCase()}  ` : st.word;
          checkedFillNorm = true;
          await pg.fill('[data-in=ffill]', inputVal);
          await pg.click('[data-act=ffillsub]');
        } else {
          const rightDi = st.perm.indexOf(st.ansIdx);
          await pg.click(`[data-act=fquizans][data-arg="${rightDi}"]`);
        }
        await pg.waitForSelector('[data-act=fqcont]');
        await pg.click('[data-act=fqcont]');
        steps++;
      }

      await pg.waitForSelector('.summary-card');
      const sumTxt = await pg.innerText('.summary-card');
      assert(sumTxt.includes('Đúng ngay lần 1') && sumTxt.includes('9'), `Expected firstRight=9 in summary: ${sumTxt}`);
      assert(sumTxt.includes('Sai ở lần 1') && sumTxt.includes('1'), `Expected firstWrong=1 in summary: ${sumTxt}`);
      assert(sumTxt.includes('Đã làm lại & sửa đúng') && sumTxt.includes('1'), `Expected recovered=1 in summary: ${sumTxt}`);
      assert(checkedFillNorm, 'Did not test fill-in case/whitespace normalization');

      // Responsive check on Summary Card at 320px width
      await pg.setViewportSize({ width: 320, height: 740 });
      await pg.waitForTimeout(80);
      const ovSummary = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.equal(ovSummary, 0, `Summary card overflow at 320px: ${ovSummary}`);

      assert.equal(errs.length, 0, `Flashcard Quiz errors: ${errs.join('; ')}`);
      results.flashcards_10word_quiz_retry_reload_summary = 'PASS';
      await ctx.close();
    }

    // B. Multi-source Review Bank Integration (Grammar + Listening Part 1 + Reading + MockTest mockWrong) + Unified Review Engine + Buddy Intelligence
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      // 1) Grammar lesson with wrong answers -> populates questionReviewBank + weakGrammarTopics
      await pg.goto(baseUrl + '#/grammar');
      await pg.waitForSelector('#gram-quiz [data-act=gans]');
      const gramTarget = await pg.evaluate(async () => {
        const { grammarLessons } = await import('./assets/js/data/loader.js');
        const ls = await grammarLessons();
        const l0 = ls[0];
        const q0 = (l0.questions || l0.exercises)[0];
        const wrongCi = [0, 1, 2, 3].find(i => i !== q0.answerIndex);
        return { lid: l0.id, title: l0.title, wrongCi, q1RightCi: (l0.questions || l0.exercises)[1]?.answerIndex ?? 0 };
      });
      await pg.click(`[data-act=gans][data-arg="${gramTarget.lid}:0:${gramTarget.wrongCi}"]`);
      await pg.click(`[data-act=gans][data-arg="${gramTarget.lid}:1:${gramTarget.q1RightCi}"]`);
      await pg.click('[data-act=gdone]');
      await pg.waitForTimeout(100);

      // 2) Listening Part 1 wrong answer -> populates questionReviewBank with isPart1: true + photo
      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('[data-act=lans]');
      const lisWrongCi = await pg.evaluate(async () => {
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const lis = await listeningLibrary();
        const p1 = lis.find(x => x.part === 'Part 1');
        return [0, 1, 2, 3].find(i => i !== p1.questions[0].answerIndex);
      });
      await pg.click(`[data-act=lans][data-arg="${lisWrongCi}"]`);
      await pg.click('[data-act=lconfirm]');
      await pg.waitForTimeout(100);

      // 3) Reading question right answer -> populates questionReviewBank with kind=reading
      await pg.goto(baseUrl + '#/reading');
      await pg.waitForSelector('[data-act=rdans]');
      await pg.click('[data-act=rdans][data-arg="0"]');
      await pg.click('[data-act=rdconfirm]');
      if (await pg.locator('dialog [data-v=ok]').count()) {
        await pg.click('dialog [data-v=ok]');
      }
      await pg.waitForSelector('#rd-q .opt.ok,#rd-q .opt.bad', { timeout: 3000 });
      await pg.waitForTimeout(100);

      // 4) Seed one mastered vocab item + one wrong Part 5 mock item via UI & verify mockWrong persistence
      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mmode]');
      await pg.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('[data-act=ans]');
      await pg.click('[data-act=ans][data-arg="0"]');
      await pg.click('[data-act=msubmit]');
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('.opt.ok', { timeout: 3000 });

      // Check progress.mockWrong / p5Wrong & questionReviewBank populated + mastered vocab seeding
      const bankCheck = await pg.evaluate(async () => {
        const { getQuestionReviewBank, questionReviewStats } = await import('./assets/js/modules/review-bank.js');
        const { loadProgress, writeProgress } = await import('./assets/js/data/progress.js');
        const { vocabPool } = await import('./assets/js/data/progress.js');
        const p = await loadProgress();
        const pool = await vocabPool();
        // Add 1 mastered word (box=6, due far in future) so Tier 4 weighted random check runs
        const masterWord = pool[10];
        p.words[masterWord.id] = { box: 6, seen: 5, right: 5, wrong: 0, last: Date.now() - 10 * 86400000, due: Date.now() + 50 * 86400000 };
        p.mockWrong = { ...(p.mockWrong || {}), 'qa_test_wrong_key': Date.now() };
        await writeProgress(p);
        const reloadedP = await loadProgress();
        const bank = getQuestionReviewBank();
        const kinds = new Set(Object.values(bank.items).map(x => x.kind));
        return {
          totalBank: Object.keys(bank.items).length,
          hasGrammar: kinds.has('grammar'),
          hasListening: kinds.has('listening'),
          hasReading: kinds.has('reading') || kinds.has('part5'),
          hasSpeakingOrWriting: kinds.has('speaking') || kinds.has('writing'),
          mockWrongPreserved: !!reloadedP.mockWrong?.qa_test_wrong_key,
          stats: questionReviewStats()
        };
      });
      assert(bankCheck.hasGrammar && bankCheck.hasListening && bankCheck.hasReading, `Missing expected kinds in bank: ${JSON.stringify(bankCheck)}`);
      assert.equal(bankCheck.hasSpeakingOrWriting, false, 'Ungraded Speaking/Writing must NEVER enter review bank!');
      assert.equal(bankCheck.mockWrongPreserved, true, 'progress.mockWrong was dropped by normalizeProgress!');

      // 5) Unified Review Engine (#/review)
      await pg.goto(baseUrl + '#/review');
      await pg.reload();
      await pg.waitForSelector('[data-act=rstart][data-arg="all"]');
      await pg.click('[data-act=rstart][data-arg="all"]');
      await pg.waitForSelector('[data-act=rquizans],[data-act=rfillsub]');

      const queueAudit = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const r = getSession('review');
        const p1 = r.queue.find(x => x.isPart1);
        const nonP1Q = r.queue.find(x => x.itemType === 'question' && !x.isPart1);
        return {
          len: r.queue.length,
          tiers: r.queue.map(x => x.tier),
          kinds: [...new Set(r.queue.map(x => x.kind))],
          hasTier4MasteredCheck: r.queue.some(x => x.tier === 4),
          p1Unshuffled: p1 ? p1.perm.every((v, i) => v === i) : 'no-p1',
          nonP1HasPerm: nonP1Q ? Array.isArray(nonP1Q.perm) : 'no-q'
        };
      });
      assert(queueAudit.len >= 3, `Unified Review queue unexpectedly short: ${JSON.stringify(queueAudit)}`);
      assert.equal(queueAudit.tiers[0], 1, 'Wrong item (tier 1) was not placed first in queue!');
      assert.equal(queueAudit.hasTier4MasteredCheck, true, 'Mastered vocab failed to resurface in Tier 4 weighted sample!');
      if (queueAudit.p1Unshuffled !== 'no-p1') {
        assert.equal(queueAudit.p1Unshuffled, true, 'Listening Part 1 was shuffled in Unified Review!');
      }

      // Check Part 1 masked options on UI before answering if first/present, and verify reload preserves perms
      const permBeforeReload = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        return getSession('review').queue.map(x => x.perm);
      });
      await pg.reload();
      await pg.waitForSelector('[data-act=rquizans],[data-act=rfillsub]');
      const permAfterReload = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        return getSession('review').queue.map(x => x.perm);
      });
      assert.deepEqual(permAfterReload, permBeforeReload, 'Unified Review permutations changed on reload!');

      // Intentionally answer first review item WRONG to test retry-until-right, then finish all right!
      let rvSteps = 0, provokedWrong = false;
      while (rvSteps < 30) {
        const st = await pg.evaluate(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const r = getSession('review');
          if (r.state === 'completed') return { done: true };
          const it = r.queue[r.cursor];
          return { done: false, mode: it.mode || 'abcd', word: it.word, ansIdx: it.answerIndex, perm: it.perm };
        });
        if (st.done) break;
        if (st.mode === 'fill') {
          await pg.fill('[data-in=rfill]', !provokedWrong ? 'wrongfill' : st.word);
          await pg.click('[data-act=rfillsub]');
          provokedWrong = true;
        } else {
          const targetIdx = !provokedWrong ? st.perm.findIndex(oi => oi !== st.ansIdx) : st.perm.indexOf(st.ansIdx);
          provokedWrong = true;
          await pg.click(`[data-act=rquizans][data-arg="${targetIdx}"]`);
        }
        await pg.waitForSelector('[data-act=rcont]');
        await pg.click('[data-act=rcont]');
        rvSteps++;
      }

      await pg.waitForSelector('.summary-card');
      const rvSumTxt = await pg.innerText('.summary-card');
      assert(rvSumTxt.includes('Hoàn thành phiên Ôn tập tổng hợp') && rvSumTxt.includes('Đã làm lại & sửa đúng'), 'Unified Review summary card missing metrics');

      // 6) Robot Buddy Learning Intelligence (#/buddy report + Chat + 20 Events Accordion + direct jump to weak Grammar lesson)
      await pg.goto(baseUrl + '#/buddy');
      await pg.waitForSelector('.buddy-report');
      const budTxt = await pg.innerText('.buddy-report');
      assert(budTxt.includes(gramTarget.title), `Buddy report did not surface weak grammar lesson "${gramTarget.title}": ${budTxt}`);
      assert(budTxt.includes('Phục hồi sai:'), 'Buddy report missing recovery metrics');

      // Check 20 events in Buddy 2.0 accordion
      const accSummary = await pg.innerText('.buddy-acc-sum');
      assert(accSummary.includes('20 sự kiện đã có handler'), `Expected 20 events in Buddy specs, got: ${accSummary}`);

      // Test asking Buddy Chat about weak grammar
      await pg.click('.fab');
      await pg.waitForSelector('.chat input');
      await pg.fill('.chat input', 'ngữ pháp yếu');
      await pg.press('.chat input', 'Enter');
      await pg.waitForTimeout(350);
      const chatWeakTxt = await pg.innerText('.chat .conv');
      assert(chatWeakTxt.includes(gramTarget.title), `Buddy chat did not report weak grammar topic: ${chatWeakTxt}`);
      await pg.click('.chat [data-a=close]');

      // Click actionable CTA [data-act=opengram] -> navigates directly to #/grammar with weak lesson selected
      await pg.click(`.buddy-report [data-act=opengram][data-arg="${gramTarget.lid}"]`);
      await pg.waitForFunction(() => location.hash.includes('#/grammar'));
      await pg.waitForTimeout(150);
      const gramOpenTxt = await pg.innerText('#main');
      assert(gramOpenTxt.includes(gramTarget.title), 'opengram CTA did not open weak grammar lesson');

      assert.equal(errs.length, 0, `Unified Review/Buddy errors: ${errs.join('; ')}`);
      results.unified_review_mockwrong_and_buddy_intelligence = 'PASS';
      await ctx.close();
    }

    // C. Verify sw.js includes review-bank.js & r12 cache version + responsive mobile 320x740 & tablet 768x1024 on active quiz/review/buddy
    {
      const swTxt = fs.readFileSync('sw.js', 'utf8');
      assert(swTxt.includes('toeic-workspace-shell-v2.96.18-r13'), 'sw.js cache version not bumped to r13');
      assert(swTxt.includes('./assets/js/modules/review-bank.js'), 'sw.js SHELL_ASSETS missing review-bank.js');
      assert(swTxt.includes('./assets/js/modules/grammar-overrides.js'), 'sw.js SHELL_ASSETS missing grammar-overrides.js');

      for (const [w, h] of [[320, 740], [390, 844], [768, 1024], [1366, 768]]) {
        const ctx = await onboardedContext(browser, w, h);
        const pg = await ctx.newPage();
        await pg.goto(baseUrl + '#/buddy');
        await pg.waitForSelector('.buddy-report');
        if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) {
          await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
        }
        const chk = await pg.evaluate(() => ({
          ov: document.documentElement.scrollWidth - innerWidth,
          small: [...document.querySelectorAll('#main .btn,#main .chip')].filter(e => {
            const rc = e.getBoundingClientRect();
            return rc.width && (rc.width < 43.5 || rc.height < 43.5);
          }).length
        }));
        assert.equal(chk.ov, 0, `Buddy report overflow at ${w}x${h}: ${chk.ov}px`);
        assert.equal(chk.small, 0, `Buddy report small touch targets at ${w}x${h}: ${chk.small}`);
        await ctx.close();
      }
      results.sw_r12_and_responsive_audit = 'PASS';
    }

    console.log('MASTER_TASK_E2E_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
