import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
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

function buildApprovedListeningFixture() {
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const lsRel = manifest.listeningDataset?.path || 'data/listening/listening-library.json';
  const raw = JSON.parse(fs.readFileSync(lsRel, 'utf8'));
  const listeningBody = JSON.stringify({
    ...raw,
    listening: (raw.listening || []).map(it =>
      it?.editorialStatus === 'reserve-pending-independent-review' || it?.editorialStatus === 'archived-duplicate'
        ? it
        : { ...it, editorialStatus: 'approved' }
    )
  });
  manifest.integrity[lsRel] = crypto.createHash('sha1').update(listeningBody, 'utf8').digest('hex');
  return {
    listeningBody,
    manifestBody: JSON.stringify(manifest)
  };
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

    // A. Progressive Flashcards (Study 1 -> Quiz 1 -> Next) + Wrong-Must-Retry + Reload + Fill Norm + Buddy Non-Leak + Summary Card
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');
      await pg.click('[data-act=fstart]');
      await pg.waitForSelector('[data-act=fnext]');

      // Word 1: Verify front has NO Vietnamese meaning automatically, then transition to Word 1 quiz
      const w1Study = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        return { flow: f.flow, len: f.items.length, meaningOpen: f.items[0].meaningOpen, hasMeaningPanel: !!document.querySelector('[data-fc-meaning]') };
      });
      assert.equal(w1Study.flow, 'progressive');
      assert.equal(w1Study.len, 10);
      assert.equal(w1Study.meaningOpen, false);
      assert.equal(w1Study.hasMeaningPanel, false);
      assert((await pg.innerText('#main')).includes('Từ 1 / 10'), 'Expected Từ 1 / 10');

      await pg.click('[data-act=fnext]');
      await pg.waitForSelector('[data-act=fquizans],[data-act=ffillsub]');

      // Answer Word 1 INTENTIONALLY WRONG -> verify immediate retry & reload persistence
      const firstInfo = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const it = f.items[f.i].quiz;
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
      assert(fbWrongTxt.includes('Chưa đúng') && fbWrongTxt.includes('làm lại'), 'Wrong feedback did not announce retry');

      // Reload mid-quiz & assert state persists (cursor at 0, wrongCount=1, firstWrong=1, answered=true)
      await pg.reload();
      await pg.waitForSelector('[data-quiz-feedback]');
      const afterReload = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const slot = f.items[f.i];
        return { i: f.i, wrongCount: slot.quiz.wrongCount, firstWrong: f.stats.firstWrong, answered: slot.quiz.answered };
      });
      assert.equal(afterReload.i, 0);
      assert.equal(afterReload.wrongCount, 1);
      assert.equal(afterReload.firstWrong, 1);
      assert.equal(afterReload.answered, true);
      await pg.click('[data-act=fqcont]');

      // Word 1 retry is now open -> Verify Buddy chat during unanswered quiz does NOT leak answer/meaning
      await pg.click('.fab');
      await pg.waitForSelector('.chat input');
      await pg.fill('.chat input', 'giải thích từ này');
      await pg.press('.chat input', 'Enter');
      await pg.waitForTimeout(350);
      const curAnsWord = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const q = f.items[f.i].quiz;
        return { word: q.word, meaning: q.meaning };
      });
      const buddyChatTxt = await pg.innerText('.chat .conv');
      assert(!buddyChatTxt.toLowerCase().includes(curAnsWord.word.toLowerCase()), `Buddy leaked unanswered word "${curAnsWord.word}" in chat!`);
      assert(!buddyChatTxt.toLowerCase().includes(curAnsWord.meaning.toLowerCase()), `Buddy leaked unanswered meaning "${curAnsWord.meaning}" in chat!`);
      await pg.click('.chat [data-a=close]');

      // Answer Word 1 retry correctly -> advance to Word 2
      const w1RetryInfo = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const q = getSession('flashcards').items[0].quiz;
        return { mode: q.mode, word: q.word, ansIdx: q.answerIndex, perm: q.perm };
      });
      if (w1RetryInfo.mode === 'fill') {
        await pg.fill('[data-in=ffill]', w1RetryInfo.word);
        await pg.click('[data-act=ffillsub]');
      } else {
        await pg.click(`[data-act=fquizans][data-arg="${w1RetryInfo.perm.indexOf(w1RetryInfo.ansIdx)}"]`);
      }
      await pg.waitForSelector('[data-act=fqcont]');
      await pg.click('[data-act=fqcont]');

      // Select the first eligible remaining slot (index >= 1, >= 4 ASCII letters, non-empty meaning) and seed Level 3 SRS fixture deterministically
      const fillSeed = await pg.evaluate(async () => {
        const { getSession, setSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const fixture = { box: 4, seen: 4, right: 3, wrong: 0, lastResult: 1 };
        const checked = [];
        for (let idx = 1; idx < f.items.length; idx++) {
          const slot = f.items[idx];
          const count = (String(slot?.word || '').match(/[a-zA-Z]/g) || []).length;
          const meaningPresent = !!String(slot?.meaning || '').trim();
          checked.push({ index: idx, word: slot?.word ?? null, letterCount: count, meaningPresent });
          if (count >= 4 && meaningPresent) {
            slot.srsBefore = { ...fixture };
            setSession('flashcards', f);
            return {
              seeded: true,
              targetIndex: idx,
              word: slot.word,
              letterCount: count,
              meaningPresent,
              srsBefore: slot.srsBefore,
              checked
            };
          }
        }
        return {
          seeded: false,
          targetIndex: -1,
          word: null,
          letterCount: 0,
          meaningPresent: false,
          srsBefore: null,
          checked
        };
      });
      assert(
        fillSeed.seeded,
        `No eligible Flashcards slot found for fill-in SRS fixture among remaining slots: ${JSON.stringify(fillSeed.checked)}`
      );

      let checkedFillNorm = false;
      for (let i = 1; i < 10; i++) {
        await pg.waitForSelector('[data-act=fnext]');
        assert((await pg.innerText('#main')).includes(`Từ ${i + 1} / 10`), `Expected Từ ${i + 1} / 10`);
        await pg.click('[data-act=fnext]');
        await pg.waitForSelector('[data-act=fquizans],[data-act=ffillsub]');
        const qInfo = await pg.evaluate(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const f = getSession('flashcards');
          const slot = f.items[f.i];
          const it = slot.quiz;
          return {
            mode: it.mode,
            word: it.word,
            ansIdx: it.answerIndex,
            perm: it.perm,
            srsBefore: slot.srsBefore || null,
            letterCount: (String(it.word || '').match(/[a-zA-Z]/g) || []).length
          };
        });
        if (i === fillSeed.targetIndex) {
          assert.equal(
            qInfo.mode,
            'fill',
            `Expected mode="fill" at targetIndex=${fillSeed.targetIndex}: ${JSON.stringify({
              targetIndex: fillSeed.targetIndex,
              word: qInfo.word,
              mode: qInfo.mode,
              srsBefore: qInfo.srsBefore,
              letterCount: qInfo.letterCount
            })}`
          );
        }
        if (qInfo.mode === 'fill') {
          const isNormCheck = i === fillSeed.targetIndex || !checkedFillNorm;
          const inputVal = isNormCheck ? `  ${qInfo.word.toUpperCase()}  ` : qInfo.word;
          await pg.fill('[data-in=ffill]', inputVal);
          await pg.click('[data-act=ffillsub]');
          await pg.waitForSelector('[data-act=fqcont]');
          const fillResult = await pg.evaluate(async () => {
            const { getSession } = await import('./assets/js/modules/sessions.js');
            const f = getSession('flashcards');
            const slot = f.items[f.i];
            return {
              correct: !!slot.quiz?.lastResult?.correct,
              mode: slot.quiz?.mode,
              word: slot.quiz?.word,
              wrongCount: slot.quiz?.wrongCount || 0
            };
          });
          assert(
            fillResult.correct,
            `Fill-in answer rejected after normalization for input="${inputVal}": ${JSON.stringify(fillResult)}`
          );
          if (isNormCheck) checkedFillNorm = true;
          await pg.click('[data-act=fqcont]');
        } else {
          const rightDi = qInfo.perm.indexOf(qInfo.ansIdx);
          await pg.click(`[data-act=fquizans][data-arg="${rightDi}"]`);
          await pg.waitForSelector('[data-act=fqcont]');
          await pg.click('[data-act=fqcont]');
        }
      }
      console.log('FILL_FIXTURE_VERIFIED', JSON.stringify({
        seeded: fillSeed.seeded,
        targetIndex: fillSeed.targetIndex,
        word: fillSeed.word,
        letterCount: fillSeed.letterCount,
        meaningPresent: fillSeed.meaningPresent,
        srsBefore: fillSeed.srsBefore,
        checkedFillNorm
      }));

      await pg.waitForSelector('.summary-card');
      const sumTxt = await pg.innerText('.summary-card');
      assert(sumTxt.includes('Đúng độc lập lần 1') && sumTxt.includes('9'), `Expected firstRightIndependent=9 in summary: ${sumTxt}`);
      assert(sumTxt.includes('Sai lần 1 · Đã sửa đúng') && sumTxt.includes('1 sai · 1 sửa'), `Expected firstWrong=1 & recovered=1 in summary: ${sumTxt}`);
      assert(
        checkedFillNorm,
        `Did not test fill-in case/whitespace normalization: ${JSON.stringify({
          seeded: fillSeed.seeded,
          targetIndex: fillSeed.targetIndex,
          word: fillSeed.word,
          letterCount: fillSeed.letterCount,
          srsBefore: fillSeed.srsBefore
        })}`
      );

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
      const { listeningBody, manifestBody } = buildApprovedListeningFixture();
      await ctx.route('**/data/manifest.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: manifestBody })
      );
      await ctx.route('**/data/listening/listening-library*.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: listeningBody })
      );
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

    // C. Verify sw.js includes review-bank.js, loading.js & r15 cache version + responsive mobile 320x740 & tablet 768x1024 on active quiz/review/buddy
    {
      const swTxt = fs.readFileSync('sw.js', 'utf8');
      const swVerMatch = swTxt.match(/toeic-workspace-shell-v2\.96\.18-r(\d+)/);
      assert(swVerMatch && Number(swVerMatch[1]) >= 21, 'sw.js cache version must be >= r21');
      assert(swTxt.includes('./assets/js/modules/review-bank.js'), 'sw.js SHELL_ASSETS missing review-bank.js');
      assert(swTxt.includes('./assets/js/modules/grammar-overrides.js'), 'sw.js SHELL_ASSETS missing grammar-overrides.js');
      assert(swTxt.includes('./assets/js/ui/loading.js'), 'sw.js SHELL_ASSETS missing loading.js');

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
