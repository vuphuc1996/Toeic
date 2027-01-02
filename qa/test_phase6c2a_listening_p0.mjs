import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { EXPECTED_DATA_TREE_FILE_COUNT, EXPECTED_DATA_TREE_SHA256, EXPECTED_AUDIO_COUNT, EXPECTED_AUDIO_SHA256 } from './verify_data_integrity.mjs';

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

function installTtsStubCode() {
  return () => {
    const spoken = [];
    window.__ttsSpoken = spoken;
    window.SpeechSynthesisUtterance = function (t) {
      this.text = t; this.lang = 'en-US'; this.rate = 1; this.pitch = 1;
    };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [
          { name: 'Mock US Female', lang: 'en-US' },
          { name: 'Mock US Male', lang: 'en-US' }
        ],
        speak: (u) => {
          spoken.push({ text: u.text, lang: u.lang, rate: u.rate });
          setTimeout(() => { try { u.onend && u.onend(); } catch {} }, 8);
        },
        pause: () => {},
        resume: () => {},
        cancel: () => {}
      }
    });
  };
}

async function openOnboardedContext(browser, name = 'Phase6C2A', extraOpts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...extraOpts });
  await ctx.addInitScript((n) => {
    if (!sessionStorage.getItem('onb_6c2a')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({
        learnerName: n, avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true
      }));
      sessionStorage.setItem('onb_6c2a', '1');
    }
  }, name);
  await ctx.addInitScript(installTtsStubCode());
  return ctx;
}

function dirTreeSha256(dir) {
  const files = [];
  (function walk(d) {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else files.push(full.split(path.sep).join('/'));
    }
  })(dir);
  files.sort();
  const lines = files.map(f => {
    const h = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
    return `${h}  ${f}\n`;
  }).join('');
  return {
    count: files.length,
    sha256: crypto.createHash('sha256').update(lines).digest('hex')
  };
}

async function main() {
  const results = {};

  // 1. Real baseline JSON & protected checksum checks
  const rawJson = JSON.parse(fs.readFileSync('data/listening/listening-library.json', 'utf8'));
  const items = rawJson.listening || [];
  let questionsTotal = 0, segmentsTotal = 0, hasQuestion = 0, promptOnly = 0, missingStem = 0;
  const partBreakdown = {};
  const statusCounts = { approved: 0, verified: 0, reserve: 0, missing: 0, quarantined: 0, other: 0 };

  for (const it of items) {
    const st = typeof it?.editorialStatus === 'string' ? it.editorialStatus.trim() : '';
    if (!st) statusCounts.missing++;
    else if (st === 'approved') statusCounts.approved++;
    else if (st === 'verified') statusCounts.verified++;
    else if (st === 'reserve-pending-independent-review') statusCounts.reserve++;
    else if (st === 'archived-duplicate') statusCounts.quarantined++;
    else statusCounts.other++;

    segmentsTotal += (it.segments || []).length;
    partBreakdown[it.part] = partBreakdown[it.part] || { total: 0, hasQuestion: 0, promptOnly: 0 };
    for (const q of (it.questions || [])) {
      questionsTotal++;
      partBreakdown[it.part].total++;
      const qStr = typeof q?.question === 'string' ? q.question.trim() : '';
      const pStr = typeof q?.prompt === 'string' ? q.prompt.trim() : '';
      if (qStr) {
        hasQuestion++;
        partBreakdown[it.part].hasQuestion++;
      } else if (pStr) {
        promptOnly++;
        partBreakdown[it.part].promptOnly++;
      } else {
        missingStem++;
      }
    }
  }

  assert.equal(items.length, 337);
  assert.equal(questionsTotal, 710);
  assert.equal(segmentsTotal, 647);
  assert.equal(hasQuestion, 705);
  assert.equal(promptOnly, 5);
  assert.equal(missingStem, 0);
  assert.deepEqual(statusCounts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });

  const dataHash = dirTreeSha256('data');
  const audioHash = dirTreeSha256('assets/listening');
  assert.equal(dataHash.count, EXPECTED_DATA_TREE_FILE_COUNT);
  assert.equal(dataHash.sha256, EXPECTED_DATA_TREE_SHA256);
  assert.equal(audioHash.count, EXPECTED_AUDIO_COUNT);
  assert.equal(audioHash.sha256, EXPECTED_AUDIO_SHA256);
  results['1_real_baseline_and_checksums'] = { status: 'PASS', partBreakdown, statusCounts };

  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  let browser;

  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // 2. Unmocked real runtime: Quarantine on #/listening, Mock Test preflight on lr40/lr100/lr200 (while part5 works), #/data breakdown
    {
      const ctx = await openOnboardedContext(browser, 'Unmocked6C2A');
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      // #/listening quarantine state
      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('#main .card');
      const lisTxt = await pg.innerText('#main');
      assert(
        lisTxt.includes('Thư viện Listening đang trong quá trình kiểm duyệt') &&
        lisTxt.includes('Hiện chưa có bài nghe được phê duyệt để phát hành.'),
        `Missing expected quarantine message on #/listening: ${lisTxt}`
      );
      assert.equal(await pg.locator('[data-act=lplay]').count(), 0);
      assert.equal(await pg.locator('[data-act=lans]').count(), 0);

      // #/mocktest: part5 works cleanly, lr40/lr100/lr200 preflight reject safely
      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mstart]');
      const p5Txt = await pg.innerText('#main');
      assert(p5Txt.includes('20 câu hỏi'), `Default part5 did not load cleanly: ${p5Txt}`);

      for (const label of ['TOEIC L&R Rút gọn (40 câu)', 'TOEIC L&R Trung bình (100 câu)', 'TOEIC L&R Đầy đủ (200 câu)']) {
        await pg.click(`[data-act=mmode][data-arg="${label}"]`);
        await pg.waitForFunction((lbl) => {
          const t = document.getElementById('main')?.innerText || '';
          return t.includes('Mock Test Listening tạm thời chưa khả dụng') && t.includes('0/');
        }, label);
        assert.equal(await pg.locator('[data-act=mstart]').count(), 0, `${label} must NOT render start button when pool is insufficient`);
        const p5Len = await pg.evaluate(async () => (await import('./assets/js/modules/screens.js')).ctx.p5.length);
        assert.equal(p5Len, 0, `${label} leaked partial questions into ctx.p5`);
      }

      // Recover back to Part 5 from preflight empty action button
      await pg.click('[data-act=mmode][data-arg="part5"]');
      await pg.waitForSelector('[data-act=mstart]');

      // #/data truthful breakdown
      await pg.goto(baseUrl + '#/data');
      await pg.waitForFunction(() => document.querySelector('[data-stat-src="Bài nghe"]')?.dataset?.statStatus === 'loaded');
      const lisStatTxt = await pg.innerText('[data-stat-src="Bài nghe"]');
      assert(lisStatTxt.includes('337 tổng'), `Missing 337 total: ${lisStatTxt}`);
      assert(lisStatTxt.includes('0 đạt chuẩn phát hành'), `Missing 0 releaseEligible: ${lisStatTxt}`);
      assert(lisStatTxt.includes('91 chờ duyệt độc lập (reserve)'), `Missing 91 reserve: ${lisStatTxt}`);
      assert(lisStatTxt.includes('240 chưa phân loại (missing)'), `Missing 240 missing: ${lisStatTxt}`);
      assert(lisStatTxt.includes('6 đã cách ly (quarantined)'), `Missing 6 quarantined: ${lisStatTxt}`);
      assert(!lisStatTxt.includes('trạng thái khác'), `Quarantined items should not be bucketed under trạng thái khác: ${lisStatTxt}`);
      assert(!lisStatTxt.includes('243 hoạt động'), `Misleading "243 hoạt động" still shown: ${lisStatTxt}`);

      // Unit check across all 710 real questions using shared.getListeningQuestionText & summarizeListeningInventory
      const unitCheck = await pg.evaluate(async () => {
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const { getListeningQuestionText, isListeningReleaseEligible, summarizeListeningInventory } = await import('./assets/js/modules/shared.js');
        const lib = await listeningLibrary();
        const inv = summarizeListeningInventory(lib);
        let nonEmpty = 0, totalQ = 0;
        for (const it of lib) {
          for (const q of (it.questions || [])) {
            totalQ++;
            if (getListeningQuestionText(q).length > 0) nonEmpty++;
          }
        }
        return {
          inv,
          eligibleCount: lib.filter(isListeningReleaseEligible).length,
          totalQ,
          nonEmpty
        };
      });
      assert.deepEqual(unitCheck.inv, { total: 337, releaseEligible: 0, approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });
      assert.equal(unitCheck.eligibleCount, 0);
      assert.equal(unitCheck.totalQ, 710);
      assert.equal(unitCheck.nonEmpty, 710);

      assert.equal(errs.length, 0, `Unmocked runtime pageerrors: ${errs.join('; ')}`);
      results['2_unmocked_quarantine_and_inventory'] = 'PASS';
      await ctx.close();
    }

    // 3. Existing Review Bank & Legacy Mock History / Session Preservation
    {
      const ctx = await openOnboardedContext(browser, 'HistoryPreservation');
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/review');
      await pg.waitForSelector('#main');

      const seedOut = await pg.evaluate(async () => {
        const { recordQuestionReview, getQuestionReviewBank, buildUnifiedReviewQueue } = await import('./assets/js/modules/review-bank.js');
        const { emptyProgress, writeProgress, loadProgress, vocabPool } = await import('./assets/js/data/progress.js');
        const { setSession, getSession, flushSessions, states } = await import('./assets/js/modules/sessions.js');
        const { listeningLibrary, readingLibraryActive } = await import('./assets/js/data/loader.js');

        recordQuestionReview('listening:lr-part3-61:0', {
          kind: 'listening',
          sourceId: 'lr-part3-61',
          sourceTitle: 'Legacy Part 3 Item',
          part: 'Part 3',
          prompt: 'What does the woman ask the man to check?',
          choices: ['A budget report', 'A delivery schedule', 'An office printer', 'A hotel reservation'],
          answerIndex: 0
        }, false);

        // Create legacy lr40 mockHistory entry referencing missing/reserve listening ids & p5/reading ids
        const [lis, rds] = await Promise.all([listeningLibrary(), readingLibraryActive()]);
        const lQids = lis.slice(0, 20).map(it => `L:${it.id}:0`);
        const rQids = [];
        for (const r of rds) {
          if (r.editorialStatus !== 'reserve-pending-independent-review' && r.questions?.length) {
            rQids.push(`R:${r.id}:0`);
            if (rQids.length >= 20) break;
          }
        }
        const qids = [...lQids, ...rQids];
        const p = emptyProgress();
        p.listeningDone = { 'lr-part2-31': Date.now() - 10000 };
        p.listeningScore = { 'lr-part2-31': { correct: 1, total: 1 } };
        p.mockHistory = [{
          at: Date.now() - 86400000,
          mode: 'lr40',
          good: 25,
          answered: 40,
          unanswered: 0,
          total: 40,
          durationSec: 600,
          limitSec: 1440,
          qids,
          ans: { 0: 0 },
          perms: qids.map((_, i) => i < 20 && lis[i]?.part === 'Part 2' ? [0, 1, 2] : [0, 1, 2, 3]),
          marked: {}
        }];
        await writeProgress(p);
        await setSession('mocktest', {
          state: states.ACTIVE,
          mode: 'lr40',
          ph: 'answer',
          cur: 0,
          ans: { 0: 0 },
          marked: {},
          qids,
          perms: p.mockHistory[0].perms,
          startedAt: Date.now(),
          elapsedMs: 1000,
          limit: 40,
          timed: true,
          limitSec: 1440
        });
        await flushSessions();

        const loadedP = await loadProgress();
        const bank = getQuestionReviewBank();
        const built = buildUnifiedReviewQueue(loadedP, await vocabPool(), { limit: 12 });
        return {
          bankCount: Object.keys(bank.items).length,
          queueHasLegacyListening: built.queue.some(x => x.sourceId === 'lr-part3-61'),
          hasListeningDone: !!loadedP.listeningDone['lr-part2-31'],
          hasHistory: loadedP.mockHistory.length === 1,
          hasSavedMock: !!getSession('mocktest')?.qids?.length
        };
      });
      assert.deepEqual(seedOut, {
        bankCount: 1,
        queueHasLegacyListening: true,
        hasListeningDone: true,
        hasHistory: true,
        hasSavedMock: true
      });

      // Reload onto #/mocktest -> active legacy lr40 session restores cleanly with allowReserve:true!
      await pg.goto(baseUrl + '#/mocktest');
      await pg.reload();
      await pg.waitForSelector('.qmap button');
      assert.equal(await pg.locator('.qmap button').count(), 40, 'Legacy active lr40 session failed to restore');

      // Reset to idle and click history item -> mockReviewHistory restores with allowReserve:true!
      await pg.click('[data-act=msubmit]');
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('[data-act=mreset]');
      await pg.click('[data-act=mreset]');
      await pg.waitForSelector('[data-act=mhist]');
      await pg.click('[data-act=mhist][data-arg="0"]');
      await pg.waitForSelector('.qmap button');
      assert.equal(await pg.locator('.qmap button').count(), 40, 'Legacy mockHistory lr40 failed to open');

      assert.equal(errs.length, 0, `Preservation test errors: ${errs.join('; ')}`);
      results['3_existing_review_and_history_preserved'] = 'PASS';
      await ctx.close();
    }

    // 4. Controlled Editorial Status Matrix (approved, verified, reserve, missing, archived, unknown + mockEligible:false)
    {
      const makeControlledFixture = (approvedCount) => {
        const list = [];
        for (let i = 0; i < approvedCount; i++) {
          const isVer = i % 2 === 1;
          list.push({
            id: `ctrl-ok-${i}`,
            part: i % 4 === 0 ? 'Part 1' : i % 4 === 1 ? 'Part 2' : i % 4 === 2 ? 'Part 3' : 'Part 4',
            topic: 'office',
            level: 'Intermediate',
            title: `Controlled Approved ${i}`,
            editorialStatus: isVer ? 'verified' : 'approved',
            segments: [{ speaker: 'Speaker', text: `Audio segment ${i}.` }],
            transcriptTranslation: `Bản dịch ${i}.`,
            questions: [{
              id: `ctrl-q-${i}`,
              prompt: `Controlled prompt question ${i}?`,
              choices: i % 4 === 1 ? ['Yes', 'No', 'Maybe'] : ['A', 'B', 'C', 'D'],
              answerIndex: 0,
              explanation: 'Giải thích chuẩn.'
            }]
          });
        }
        // Item with approved status but mockEligible: false on its question -> allowed in Practice, excluded from Mock!
        list.push({
          id: 'ctrl-mock-disabled',
          part: 'Part 3',
          topic: 'office',
          level: 'Intermediate',
          title: 'Practice Only Approved',
          editorialStatus: 'approved',
          segments: [{ speaker: 'Speaker', text: 'Practice only dialogue.' }],
          questions: [{
            id: 'ctrl-q-mock-disabled',
            prompt: 'Should this appear in mock?',
            mockEligible: false,
            choices: ['A', 'B', 'C', 'D'],
            answerIndex: 0,
            explanation: 'Không dùng trong mock.'
          }]
        });
        // Excluded statuses: reserve, missing, empty string, archived, archived-duplicate, unknown
        list.push(
          {
            id: 'ctrl-reserve', part: 'Part 3', title: 'Reserve Item', editorialStatus: 'reserve-pending-independent-review',
            segments: [{ speaker: 'S', text: 'R' }],
            questions: [{ id: 'q-res', question: 'Reserve Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }]
          },
          {
            id: 'ctrl-missing', part: 'Part 3', title: 'Missing Status Item',
            segments: [{ speaker: 'S', text: 'M' }],
            questions: [{ id: 'q-mis', question: 'Missing Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }]
          },
          {
            id: 'ctrl-empty-status', part: 'Part 3', title: 'Empty Status Item', editorialStatus: '',
            segments: [{ speaker: 'S', text: 'E' }],
            questions: [{ id: 'q-emp', question: 'Empty Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }]
          },
          {
            id: 'ctrl-archived', part: 'Part 3', title: 'Archived Item', editorialStatus: 'archived',
            segments: [{ speaker: 'S', text: 'A' }],
            questions: [{ id: 'q-arc', question: 'Archived Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }]
          },
          {
            id: 'ctrl-archived-dup', part: 'Part 3', title: 'Archived Dup Item', editorialStatus: 'archived-duplicate',
            segments: [{ speaker: 'S', text: 'AD' }],
            questions: [{ id: 'q-arcd', question: 'Archived Dup Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }]
          },
          {
            id: 'ctrl-unknown', part: 'Part 3', title: 'Unknown Status Item', editorialStatus: 'draft-unknown',
            segments: [{ speaker: 'S', text: 'U' }],
            questions: [{ id: 'q-unk', question: 'Unknown Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }]
          }
        );
        return JSON.stringify({ listening: list });
      };

      const routeListeningFixture = async (ctx, body) => {
        const man = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
        const lsRel = man.listeningDataset?.path || 'data/listening/listening-library.json';
        man.integrity[lsRel] = crypto.createHash('sha1').update(body, 'utf8').digest('hex');
        const manBody = JSON.stringify(man);
        await ctx.route('**/data/manifest.json*', route =>
          route.fulfill({ status: 200, contentType: 'application/json', body: manBody })
        );
        await ctx.route('**/data/listening/listening-library*.json*', route =>
          route.fulfill({ status: 200, contentType: 'application/json', body })
        );
      };

      // 4a. Insufficient pool: 19 mock-eligible approved/verified + all 6 disallowed statuses + mockEligible:false
      {
        const ctx = await openOnboardedContext(browser, 'Matrix19');
        await routeListeningFixture(ctx, makeControlledFixture(19));
        const pg = await ctx.newPage();
        await pg.goto(baseUrl + '#/listening');
        await pg.waitForSelector('[data-act=lpart]');

        const pracIds = await pg.evaluate(async () => {
          const { listeningLibrary } = await import('./assets/js/data/loader.js');
          const { isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
          return (await listeningLibrary()).filter(isListeningReleaseEligible).map(x => x.id);
        });
        assert.equal(pracIds.length, 20, `Expected 19 approved/verified + 1 mock-disabled = 20 in practice, got ${pracIds.length}`);
        for (const badId of ['ctrl-reserve', 'ctrl-missing', 'ctrl-empty-status', 'ctrl-archived', 'ctrl-archived-dup', 'ctrl-unknown']) {
          assert(!pracIds.includes(badId), `Disallowed item ${badId} leaked into Practice`);
        }

        // #/data breakdown reflects exact counts (26 total = 20 releaseEligible + 1 reserve + 2 missing + 1 quarantined + 2 other)
        await pg.goto(baseUrl + '#/data');
        await pg.waitForFunction(() => document.querySelector('[data-stat-src="Bài nghe"]')?.dataset?.statStatus === 'loaded');
        const statTxt = await pg.innerText('[data-stat-src="Bài nghe"]');
        assert(statTxt.includes('26 tổng'), statTxt);
        assert(statTxt.includes('20 đạt chuẩn phát hành'), statTxt);
        assert(statTxt.includes('1 chờ duyệt độc lập (reserve)'), statTxt);
        assert(statTxt.includes('2 chưa phân loại (missing)'), statTxt);
        assert(statTxt.includes('1 đã cách ly (quarantined)'), statTxt);
        assert(statTxt.includes('2 trạng thái khác'), statTxt);

        // lr40 with 19 mock-eligible questions MUST fail preflight cleanly!
        await pg.goto(baseUrl + '#/mocktest');
        await pg.waitForSelector('[data-act=mmode]');
        await pg.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
        await pg.waitForFunction(() => (document.getElementById('main')?.innerText || '').includes('Mock Test Listening tạm thời chưa khả dụng'));
        assert.equal(await pg.locator('[data-act=mstart]').count(), 0);
        assert((await pg.innerText('#main')).includes('19/20'));
        await ctx.close();
      }

      // 4b. Sufficient pool: 20 mock-eligible approved/verified -> lr40 builds strictly from approved/verified & mockEligible!==false
      {
        const ctx = await openOnboardedContext(browser, 'Matrix20');
        await routeListeningFixture(ctx, makeControlledFixture(20));
        const pg = await ctx.newPage();
        await pg.goto(baseUrl + '#/mocktest');
        await pg.waitForSelector('[data-act=mmode]');
        await pg.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
        await pg.waitForFunction(() => (document.getElementById('main')?.innerText || '').includes('40 câu hỏi'));
        const poolAudit = await pg.evaluate(async () => {
          const { ctx } = await import('./assets/js/modules/screens.js');
          const lKeys = ctx.p5.filter(q => q._sec === 'L').map(q => q._key);
          const rKeys = ctx.p5.filter(q => q._sec === 'R').map(q => q._key);
          return {
            total: ctx.p5.length,
            lCount: lKeys.length,
            rCount: rKeys.length,
            allLOk: lKeys.every(k => /^L:ctrl-ok-\d+:0$/.test(k)),
            hasDisallowed: lKeys.some(k => !/^L:ctrl-ok-\d+:0$/.test(k))
          };
        });
        assert.equal(poolAudit.total, 40);
        assert.equal(poolAudit.lCount, 20);
        assert.equal(poolAudit.rCount, 20);
        assert.equal(poolAudit.allLOk, true);
        assert.equal(poolAudit.hasDisallowed, false);
        await ctx.close();
      }

      results['4_controlled_editorial_matrix_and_mock_preflight'] = 'PASS';
    }

    // 5. E2E LIS-01 on synthetic prompt-only fixture built from active items (Practice + TTS + AI + Review + Mock)
    {
      const targetIds = new Set(['lr-part2-31', 'lr-part3-61', 'lr-part4-47', 'lr-part4-550-01']);
      for (const id of targetIds) {
        const realItem = items.find(x => x.id === id);
        assert(realItem, `Missing active passage ${id}`);
        assert(
          (realItem.questions || []).every(q => typeof q.question === 'string' && q.question.trim() && !Object.prototype.hasOwnProperty.call(q, 'prompt')),
          `Expected production ${id} to be normalized to question-only`
        );
      }
      const extraApproved = items
        .filter(it =>
          !it.editorialStatus &&
          !targetIds.has(it.id) &&
          (it.part === 'Part 3' || it.part === 'Part 4') &&
          (it.questions || []).some(q => typeof q?.question === 'string' && q.question.trim())
        )
        .slice(0, 10);
      const selectedApprovedIds = new Set([...targetIds, ...extraApproved.map(x => x.id)]);
      const toSyntheticPromptOnly = (q) => {
        if (Object.prototype.hasOwnProperty.call(q, 'question')) {
          const { question, ...rest } = q;
          return { prompt: question, ...rest };
        }
        return q;
      };
      const fixturePayload = JSON.stringify({
        ...rawJson,
        listening: items.map(it =>
          selectedApprovedIds.has(it.id)
            ? {
                ...it,
                editorialStatus: 'approved',
                questions: (it.questions || []).map(toSyntheticPromptOnly)
              }
            : it
        )
      });

      const ctx = await openOnboardedContext(browser, 'PromptOnlyE2E', { serviceWorkers: 'block' });
      const man = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
      const lsRel = man.listeningDataset?.path || 'data/listening/listening-library.json';
      man.integrity[lsRel] = crypto.createHash('sha1').update(fixturePayload, 'utf8').digest('hex');
      const manBody = JSON.stringify(man);
      await ctx.route('**/data/manifest.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: manBody })
      );
      await ctx.route('**/data/listening/listening-library*.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: fixturePayload })
      );
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('[data-act=lpart]');

      // 5a. Part 2 prompt-only: lr-part2-31
      await pg.click('[data-act=lpart][data-arg="Part 2"]');
      await pg.waitForTimeout(80);
      const p2JumpIdx = await pg.evaluate(async () => {
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const { isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
        const p2 = (await listeningLibrary()).filter(x => isListeningReleaseEligible(x) && x.part === 'Part 2');
        return p2.findIndex(x => x.id === 'lr-part2-31');
      });
      assert(p2JumpIdx >= 0, 'lr-part2-31 missing from approved Part 2 list');
      await pg.selectOption('[data-ch=ljump]', String(p2JumpIdx));
      await pg.waitForTimeout(60);

      const p2Check = await pg.evaluate(async () => {
        const { buildListeningAudioParts } = await import('./assets/js/modules/shared.js');
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { listeningSpeakQuestion } = await import('./assets/js/modules/content.js');
        const it = (await listeningLibrary()).find(x => x.id === 'lr-part2-31');
        const expectedPrompt = it.questions[0].prompt;
        const perm = getSession('listening')?.p2Perms?.['L:lr-part2-31:0'];
        const parts = buildListeningAudioParts(it, { includeDirections: false, includeQuestions: true, perm });
        window.__ttsSpoken.length = 0;
        listeningSpeakQuestion();
        return {
          h3Text: document.querySelector('#lis-q h3')?.textContent?.trim() || '',
          expectedPrompt,
          perm,
          partsTexts: parts.map(p => p.text),
          spokenOnClick: window.__ttsSpoken.map(u => u.text)
        };
      });
      assert.equal(p2Check.h3Text, p2Check.expectedPrompt);
      assert(Array.isArray(p2Check.perm) && p2Check.perm.length === 3, `Invalid Part 2 perm: ${p2Check.perm}`);
      assert(!p2Check.partsTexts.includes(p2Check.expectedPrompt), 'Part 2 full audio unexpectedly repeated q.prompt!');
      assert(p2Check.spokenOnClick.includes(p2Check.expectedPrompt), 'listeningSpeakQuestion did not speak Part 2 prompt');

      // 5b. Part 3 prompt-only: lr-part3-61 (UI h3 + speakQuestion + Play TTS + AI payload + Confirm -> Review Bank)
      await pg.click('[data-act=lpart][data-arg="Part 3"]');
      await pg.waitForTimeout(80);
      const p3JumpIdx = await pg.evaluate(async () => {
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const { isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
        const p3 = (await listeningLibrary()).filter(x => isListeningReleaseEligible(x) && x.part === 'Part 3');
        return p3.findIndex(x => x.id === 'lr-part3-61');
      });
      assert(p3JumpIdx >= 0, 'lr-part3-61 missing from approved Part 3 list');
      await pg.selectOption('[data-ch=ljump]', String(p3JumpIdx));
      await pg.waitForTimeout(60);

      // Turn off directions so TTS queue reaches Question 1 + prompt quickly
      await pg.click('[data-act=ldir]');
      await pg.click('[data-act=lplay]');
      await pg.waitForFunction(() => window.__ttsSpoken.some(u => u.text === 'Question 1.'), { timeout: 6000 });
      await pg.click('[data-act=lplay]'); // stop

      const p3Check = await pg.evaluate(async () => {
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const { contentAiPayload, listeningSpeakQuestion } = await import('./assets/js/modules/content.js');
        const { buildAiPrompt, buildListeningAudioParts } = await import('./assets/js/modules/shared.js');
        const it = (await listeningLibrary()).find(x => x.id === 'lr-part3-61');
        const expectedQ0 = it.questions[0].prompt;
        const audioTexts = buildListeningAudioParts(it, { includeDirections: false, includeQuestions: true }).map(p => p.text);
        const aiPayload = contentAiPayload('listening');
        const aiText = buildAiPrompt('listening', aiPayload);
        const spokenSoFar = window.__ttsSpoken.map(u => u.text);
        window.__ttsSpoken.length = 0;
        listeningSpeakQuestion();
        return {
          h3Text: document.querySelector('#lis-q h3')?.textContent?.trim() || '',
          expectedQ0,
          expectedQ1: it.questions[1].prompt,
          audioHasQ0: audioTexts.includes(expectedQ0),
          audioHasQ1: audioTexts.includes(it.questions[1].prompt),
          spokenHasQ0Cue: spokenSoFar.includes('Question 1.'),
          aiHasQ0: aiPayload.question === expectedQ0 && aiText.includes(expectedQ0),
          speakBtnHasQ0: window.__ttsSpoken.map(u => u.text).includes(expectedQ0)
        };
      });
      assert.equal(p3Check.h3Text, p3Check.expectedQ0);
      assert.equal(p3Check.audioHasQ0, true);
      assert.equal(p3Check.audioHasQ1, true);
      assert.equal(p3Check.spokenHasQ0Cue, true);
      assert.equal(p3Check.aiHasQ0, true);
      assert.equal(p3Check.speakBtnHasQ0, true);

      // Answer & confirm lr-part3-61 -> verify Review Bank snapshot prompt is populated
      await pg.click('[data-act=lans][data-arg="0"]');
      await pg.click('[data-act=lconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('#lis-q .opt.ok');
      const bankSnap = await pg.evaluate(async () => {
        const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
        const bank = getQuestionReviewBank();
        return Object.values(bank.items).find(x => x.sourceId === 'lr-part3-61');
      });
      assert.equal(bankSnap?.prompt, p3Check.expectedQ0);

      // 5c. Part 4 prompt-only items: lr-part4-47 and lr-part4-550-01
      await pg.click('[data-act=lpart][data-arg="Part 4"]');
      await pg.waitForTimeout(80);
      for (const id of ['lr-part4-47', 'lr-part4-550-01']) {
        const idx = await pg.evaluate(async (targetId) => {
          const { listeningLibrary } = await import('./assets/js/data/loader.js');
          const { isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
          return (await listeningLibrary()).filter(x => isListeningReleaseEligible(x) && x.part === 'Part 4').findIndex(x => x.id === targetId);
        }, id);
        assert(idx >= 0, `${id} missing from approved Part 4 list`);
        await pg.selectOption('[data-ch=ljump]', String(idx));
        await pg.waitForTimeout(50);
        const p4Out = await pg.evaluate(async (targetId) => {
          const { listeningLibrary } = await import('./assets/js/data/loader.js');
          const { buildListeningAudioParts } = await import('./assets/js/modules/shared.js');
          const it = (await listeningLibrary()).find(x => x.id === targetId);
          const expected = it.questions[0].prompt;
          const audioTexts = buildListeningAudioParts(it, { includeDirections: false, includeQuestions: true }).map(p => p.text);
          return {
            h3: document.querySelector('#lis-q h3')?.textContent?.trim() || '',
            expected,
            inAudio: audioTexts.includes(expected)
          };
        }, id);
        assert.equal(p4Out.h3, p4Out.expected, `${id} h3 mismatch`);
        assert.equal(p4Out.inAudio, true, `${id} missing from Part 4 TTS audio`);
      }

      // 5d. Mock Test lr40 with prompt-only Listening questions (render + AI payload + audio + Review Bank snapshot)
      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mmode]');
      await pg.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
      await pg.waitForFunction(() => (document.getElementById('main')?.innerText || '').includes('40 câu hỏi'));
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('.qmap button');

      const mockPromptCheck = await pg.evaluate(async () => {
        const { ctx } = await import('./assets/js/modules/screens.js');
        const { mockGo, mockAiPayload } = await import('./assets/js/modules/learn.js');
        const { buildListeningAudioParts } = await import('./assets/js/modules/shared.js');
        const idx34 = ctx.p5.findIndex(q => q._sec === 'L' && (q._part === 'Part 3' || q._part === 'Part 4') && !q.question && q.prompt);
        if (idx34 < 0) return { found: false };
        mockGo(idx34);
        const q = ctx.p5[idx34];
        const h3 = document.querySelector('.q h3')?.textContent?.trim() || '';
        const aiP = mockAiPayload();
        const parts = buildListeningAudioParts({ part: q._part, segments: q._rawSegs, questions: [q] }, { includeDirections: false, includeQuestions: true }).map(p => p.text);
        return {
          found: true,
          idx34,
          expected: q.prompt,
          h3Ok: h3 === q.prompt,
          aiOk: aiP.sentence === q.prompt,
          audioOk: parts.includes(q.prompt)
        };
      });
      assert.equal(mockPromptCheck.found, true, 'Expected at least 1 prompt-only Part 3/4 item in lr40 mock pool');
      assert.equal(mockPromptCheck.h3Ok, true);
      assert.equal(mockPromptCheck.aiOk, true);
      assert.equal(mockPromptCheck.audioOk, true);

      // Answer that prompt-only mock question, submit & confirm -> verify review heading + Review Bank snapshot
      await pg.click('[data-act=ans][data-arg="0"]');
      await pg.click('[data-act=msubmit]');
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('.q .opt.ok');
      await pg.click(`.qmap button[data-act=goq][data-arg="${mockPromptCheck.idx34}"]`);
      const revH3 = (await pg.innerText('.q h3')).trim();
      assert.equal(revH3, mockPromptCheck.expected);

      assert.equal(errs.length, 0, `Prompt-only E2E pageerrors: ${errs.join('; ')}`);
      results['5_lis01_prompt_only_e2e'] = 'PASS';
      await ctx.close();
    }

    console.log('PHASE_6C_2A_LISTENING_P0_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => {
  console.error('PHASE_6C_2A_LISTENING_P0_FAIL', err);
  process.exit(1);
});
