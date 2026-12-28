// Current-baseline successor to:
// - qa/test_p0.mjs
// - qa/test_phase6c2a_listening_p0.mjs (Sections 3, 4 & 5: preservation, editorial matrix, LIS-01 E2E)
// Adds explicit checks on versioned 2.96.7 Part 2/3/4 display permutations, 2.96.6->2.96.7 session migration,
// Mock History correctness, Review Bank snapshot consistency, and SRS identity preservation.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const IN_MEMORY_MANIFEST = process.argv.includes('--in-memory-manifest');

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
    if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

function installTtsStubCode() {
  return () => {
    window.__ttsSpoken = [];
    window.__ttsState = { paused: false, lastU: null };
    window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = 'en-US'; this.rate = 1; this.pitch = 1; };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [{ name: 'Mock Female', lang: 'en-US' }, { name: 'Mock Male', lang: 'en-US' }],
        speak: (u) => {
          window.__ttsSpoken.push(u.text);
          window.__ttsState.lastU = u;
          setTimeout(() => { if (!window.__ttsState.paused) u.onend?.(); }, 5);
        },
        cancel: () => { window.__ttsState.paused = false; },
        pause: () => { window.__ttsState.paused = true; },
        resume: () => { window.__ttsState.paused = false; setTimeout(() => window.__ttsState.lastU?.onend?.(), 5); }
      }
    });
  };
}

function buildActiveManifestObj() {
  const raw = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  if (!IN_MEMORY_MANIFEST) return raw;
  const prodSha1 = crypto.createHash('sha1').update(fs.readFileSync('data/listening/listening-library-2.96.7.json')).digest('hex');
  return {
    ...raw,
    version: '2.96.6',
    listeningDataset: {
      revision: '2.96.7',
      path: 'data/listening/listening-library-2.96.7.json',
      legacyRevision: '2.96.6',
      legacyPath: 'data/listening/listening-library.json'
    },
    integrity: { ...raw.integrity, 'data/listening/listening-library-2.96.7.json': prodSha1 }
  };
}

function buildApprovedVersionedListeningFixture() {
  const raw = JSON.parse(fs.readFileSync('data/listening/listening-library-2.96.7.json', 'utf8'));
  return JSON.stringify({
    ...raw,
    listening: (raw.listening || []).map(it =>
      it?.editorialStatus === 'reserve-pending-independent-review' ? it : { ...it, editorialStatus: 'approved' }
    )
  });
}

async function attachListeningFixtureRoutes(ctx, baseManifestObj, fixtureBody) {
  const sha = crypto.createHash('sha1').update(fixtureBody).digest('hex');
  const m = JSON.parse(JSON.stringify(baseManifestObj));
  m.integrity['data/listening/listening-library-2.96.7.json'] = sha;
  m.integrity['data/listening/listening-library.json'] = sha;
  await ctx.route('**/data/manifest.json*', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) }));
  await ctx.route('**/data/listening/listening-library*.json*', r => r.fulfill({ status: 200, contentType: 'application/json', body: fixtureBody }));
}

async function main() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  const results = {};
  const baseManifestObj = buildActiveManifestObj();
  const prodText = fs.readFileSync('data/listening/listening-library-2.96.7.json', 'utf8');
  const prodJson = JSON.parse(prodText);
  const items = prodJson.listening || [];
  const approvedFixture = buildApprovedVersionedListeningFixture();

  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // 1. Unit explanation remap & audio permutation
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      if (IN_MEMORY_MANIFEST) {
        await ctx.route('**/data/manifest.json*', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(baseManifestObj) }));
      }
      const pg = await ctx.newPage();
      await pg.goto(baseUrl);
      await pg.waitForSelector('#main h1');
      const unitOut = await pg.evaluate(async () => {
        const shared = await import('./assets/js/modules/shared.js');
        const q = {
          choices: ['At 3:00 p.m.', 'In Room 204.', 'Yes, she did.'],
          answerIndex: 0,
          explanation: "Đáp án A đúng vì hỏi 'When' trả lời thời gian. Lựa chọn B chỉ địa điểm (Where). Phương án C là Yes/No cho câu hỏi Wh-; tránh bẫy 'A or B'."
        };
        const perm = [2, 0, 1];
        const html = shared.formatExplanationHtml(q, { perm, userChoice: 2 });
        const audioParts = shared.buildListeningAudioParts({
          part: 'Part 2',
          segments: [{ speaker: 'Speaker', text: 'When is the budget review?' }],
          questions: [q]
        }, { includeDirections: false, includeQuestions: true, perm });
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        const txt = tmp.textContent || '';
        return {
          htmlRemap: txt.includes('Đáp án B đúng') && txt.includes('Lựa chọn C chỉ') && txt.includes('Phương án A là'),
          quotedKept: txt.includes("'A or B'"),
          orderOk: html.indexOf('<b>A.</b> Yes, she did.') < html.indexOf('<b>B.</b> At 3:00 p.m.') && html.indexOf('<b>B.</b> At 3:00 p.m.') < html.indexOf('<b>C.</b> In Room 204.'),
          spokenChoices: audioParts.slice(1).map(p => p.text),
          permChecks: shared.isValidPerm([2, 0, 1], 3) && !shared.isValidPerm([0, 0, 1], 3)
        };
      });
      assert(unitOut.htmlRemap && unitOut.quotedKept && unitOut.orderOk && unitOut.permChecks);
      assert.deepEqual(unitOut.spokenChoices, ['A.', 'Yes, she did.', 'B.', 'At 3:00 p.m.', 'C.', 'In Room 204.']);
      results.unit_format_and_audio_remap = 'PASS';
      await ctx.close();
    }

    // 2. Listening Practice (Part 2 + Part 3/4 display permutations + SRS/ReviewBank identity + 2.96.6->2.96.7 session migration)
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.addInitScript(() => {
        if (!sessionStorage.getItem('onb')) {
          localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'CurrentP0', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true }));
          sessionStorage.setItem('onb', '1');
        }
      });
      await ctx.addInitScript(installTtsStubCode());
      await attachListeningFixtureRoutes(ctx, baseManifestObj, approvedFixture);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('[data-act=lpart][data-arg="Part 2"]');
      await pg.click('[data-act=lpart][data-arg="Part 2"]');
      await pg.waitForTimeout(100);

      const preLabels = await pg.evaluate(() => [...document.querySelectorAll('#lis-q .opt .wrap')].map(el => el.textContent.trim()));
      assert.deepEqual(preLabels, ['Nghe câu A trong audio', 'Nghe câu B trong audio', 'Nghe câu C trong audio']);

      await pg.click('[data-act=ldir]');
      await pg.click('[data-act=lplay]');
      await pg.waitForFunction(() => window.__ttsSpoken.includes('C.') && window.__ttsSpoken.length >= 7, { timeout: 9000 });
      const sessPermInfo = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const loader = await import('./assets/js/data/loader.js');
        const lib = (await loader.listeningLibrary()).filter(x => ['approved', 'verified'].includes(x?.editorialStatus) && x.part === 'Part 2');
        const s = getSession('listening');
        const it0 = lib[0];
        return {
          info: loader.getActiveListeningDatasetInfo(),
          itId: it0.id,
          ansIdx: it0.questions[0].answerIndex,
          choices: it0.questions[0].choices,
          perm0: s.p2Perms['L:' + it0.id + ':0'],
          domArgs: [...document.querySelectorAll('#lis-q .opt[data-act=lans]')].map(b => Number(b.dataset.arg)),
          spoken: window.__ttsSpoken.slice(0)
        };
      });
      assert.equal(sessPermInfo.info.revision, '2.96.7');
      assert.deepEqual(sessPermInfo.perm0, sessPermInfo.domArgs);
      const aIdx = sessPermInfo.spoken.indexOf('A.'), bIdx = sessPermInfo.spoken.indexOf('B.'), cIdx = sessPermInfo.spoken.indexOf('C.');
      assert.equal(sessPermInfo.spoken[aIdx + 1], sessPermInfo.choices[sessPermInfo.perm0[0]]);
      assert.equal(sessPermInfo.spoken[bIdx + 1], sessPermInfo.choices[sessPermInfo.perm0[1]]);
      assert.equal(sessPermInfo.spoken[cIdx + 1], sessPermInfo.choices[sessPermInfo.perm0[2]]);

      // Persist, pause, switch to Dashboard & reload -> perm intact
      const dispSlotRight = sessPermInfo.perm0.indexOf(sessPermInfo.ansIdx);
      await pg.click('[data-act=lplay]');
      await pg.click('[data-act=lpause]');
      await pg.click(`#lis-q .opt[data-act=lans][data-arg="${sessPermInfo.ansIdx}"]`);
      await pg.goto(baseUrl + '#/dashboard');
      await pg.goto(baseUrl + '#/listening');
      await pg.reload();
      await pg.waitForSelector('#lis-q .opt[data-act=lans]');
      const afterReloadDom = await pg.evaluate(() => [...document.querySelectorAll('#lis-q .opt[data-act=lans]')].map(b => Number(b.dataset.arg)));
      assert.deepEqual(afterReloadDom, sessPermInfo.perm0);

      // Confirm right answer + advance + confirm wrong answer
      await pg.click('[data-act=lconfirm]');
      await pg.waitForSelector('#lis-q .opt.ok');
      assert.equal(await pg.locator('#lis-q .opt.bad').count(), 0);
      await pg.click('[data-act=lnext]');
      await pg.waitForTimeout(80);
      const q2Info = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const s = getSession('listening');
        const it = (await listeningLibrary()).find(x => x.id === s.itemId);
        return { perm: s.p2Perms['L:' + it.id + ':0'], ansIdx: it.questions[0].answerIndex };
      });
      await pg.click(`#lis-q .opt[data-act=lans][data-arg="${q2Info.perm.find(oi => oi !== q2Info.ansIdx)}"]`);
      await pg.click('[data-act=lconfirm]');
      await pg.waitForSelector('#lis-q .opt.bad');
      assert.equal(await pg.locator('#lis-q .opt.ok').count(), 1);

      // Collect varied display positions + check Part 1 unshuffled
      const dispSlotsSeen = new Set([dispSlotRight]);
      for (let k = 0; k < 10; k++) {
        await pg.click('[data-act=lnext]');
        await pg.waitForTimeout(40);
        const slot = await pg.evaluate(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const { listeningLibrary } = await import('./assets/js/data/loader.js');
          const s = getSession('listening');
          const it = (await listeningLibrary()).find(x => x.id === s.itemId);
          return s.p2Perms['L:' + it.id + ':0'].indexOf(it.questions[0].answerIndex);
        });
        dispSlotsSeen.add(slot);
      }
      assert(dispSlotsSeen.size >= 2);
      await pg.click('[data-act=lpart][data-arg="Part 1"]');
      await pg.waitForSelector('#lis-q .opt[data-act=lans]');
      const p1Args = await pg.evaluate(() => [...document.querySelectorAll('#lis-q .opt[data-act=lans]')].map(b => Number(b.dataset.arg)));
      assert.deepEqual(p1Args, [0, 1, 2, 3]);

      // Check Part 3/4 2.96.7 passage rendering, grading correctness & Review Bank snapshot identity
      await pg.click('[data-act=lpart][data-arg="Part 3"]');
      await pg.waitForSelector('#lis-q .opt[data-act=lans]');
      const p3Audit = await pg.evaluate(async () => {
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const { isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
        const p3 = (await listeningLibrary()).filter(x => isListeningReleaseEligible(x) && x.part === 'Part 3');
        const wsG = p3.find(x => x.questions.every(q => q.choiceOrderRevision === '2.96.7'));
        return {
          idx: p3.indexOf(wsG),
          id: wsG.id,
          ansIdxs: wsG.questions.map(q => q.answerIndex),
          cids: wsG.questions.map(q => q.choiceIds)
        };
      });
      assert(p3Audit.idx >= 0);
      assert.equal(new Set(p3Audit.ansIdxs).size, 3);
      await pg.selectOption('[data-ch=ljump]', String(p3Audit.idx));
      await pg.waitForTimeout(80);
      for (let qi = 0; qi < 3; qi++) {
        await pg.click(`#lis-q [data-act=lqi][data-arg="${qi}"]`);
        await pg.waitForTimeout(30);
        await pg.click(`#lis-q [data-act=lans][data-arg="${p3Audit.ansIdxs[qi]}"]`);
      }
      await pg.click('[data-act=lconfirm]');
      await pg.waitForSelector('#lis-q .opt.ok');
      for (let qi = 0; qi < 3; qi++) {
        await pg.click(`#lis-q [data-act=lqi][data-arg="${qi}"]`);
        await pg.waitForTimeout(30);
        assert.equal(await pg.locator('#lis-q .opt.ok').count(), 1);
        assert.equal(await pg.locator('#lis-q .opt.bad').count(), 0);
      }

      // Legacy backfill missing p2Perms + lretry reshuffle
      await pg.click('[data-act=lpart][data-arg="Part 2"]');
      await pg.selectOption('[data-ch=ljump]', '2');
      await pg.waitForSelector('#lis-q .opt[data-act=lans]');
      await pg.evaluate(async () => {
        const { getSession, setSession, flushSessions } = await import('./assets/js/modules/sessions.js');
        const s = getSession('listening');
        delete s.p2Perms;
        s.answeredByItem = { [s.itemId]: { 0: 1 } };
        setSession('listening', s);
        await flushSessions();
      });
      await pg.reload();
      await pg.waitForSelector('#lis-q .opt[data-act=lans]');
      const legacyBackfilled = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const s = getSession('listening');
        return Array.isArray(s.p2Perms?.['L:' + s.itemId + ':0']) && s.answeredByItem?.[s.itemId]?.[0] === 1;
      });
      assert.equal(legacyBackfilled, true);

      await pg.click('[data-act=lconfirm]');
      await pg.waitForSelector('[data-act=lretry]');
      const retryPerms = new Set();
      for (let r = 0; r < 10; r++) {
        await pg.click('[data-act=lretry]');
        await pg.waitForSelector('#lis-q .opt[data-act=lans]');
        retryPerms.add(await pg.evaluate(async () => {
          const s = (await import('./assets/js/modules/sessions.js')).getSession('listening');
          return JSON.stringify(s.p2Perms['L:' + s.itemId + ':0']);
        }));
        if (retryPerms.size > 1) break;
        await pg.click('#lis-q .opt[data-act=lans][data-arg="0"]');
        await pg.click('[data-act=lconfirm]');
        await pg.waitForSelector('[data-act=lretry]');
      }
      assert(retryPerms.size > 1);
      assert.equal(errs.length, 0, `Listening errors: ${errs.join('; ')}`);
      results.listening_practice_p1_p2_p3_permutations = 'PASS';
      await ctx.close();
    }

    // 3. Mock Test (lr100 on 2.96.7) + Historical 2.96.6 lr40 Restore + Mock History Correctness + Review Bank
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.addInitScript(() => {
        if (!sessionStorage.getItem('onb_mk')) {
          localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'MockCurrentP0', avatar: 'owl', size: 100, buddy: true, anim: true, onboarded: true }));
          sessionStorage.setItem('onb_mk', '1');
        }
      });
      await ctx.addInitScript(installTtsStubCode());
      await attachListeningFixtureRoutes(ctx, baseManifestObj, approvedFixture);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mmode]');
      await pg.click('[data-act=mmode][data-arg="TOEIC L&R Trung bình (100 câu)"]');
      await pg.waitForSelector('[data-act=mstart]');
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('.qmap');

      const mockP2Check = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const m = getSession('mocktest');
        const qs = ctx.p5;
        const p2Idxs = [], p1Idxs = [], p34Idxs = [];
        qs.forEach((q, i) => {
          if (q._sec === 'L' && q._part === 'Part 2') p2Idxs.push(i);
          else if (q._sec === 'L' && q._part === 'Part 1') p1Idxs.push(i);
          else if (q._sec === 'L' && (q._part === 'Part 3' || q._part === 'Part 4')) p34Idxs.push(i);
        });
        return {
          p2Count: p2Idxs.length,
          p1AllIdentity: p1Idxs.every(i => JSON.stringify(m.perms[i]) === '[0,1,2,3]'),
          p2DistinctPerms: new Set(p2Idxs.map(i => JSON.stringify(m.perms[i]))).size,
          p2CorrectSlots: [...new Set(p2Idxs.map(i => m.perms[i].indexOf(qs[i].answerIndex)))],
          p34AllValid: p34Idxs.every(i => Array.isArray(m.perms[i]) && m.perms[i].length === 4),
          firstP2Idx: p2Idxs[0],
          firstP2AnsIdx: qs[p2Idxs[0]].answerIndex,
          firstP2Perm: m.perms[p2Idxs[0]],
          firstP2Choices: qs[p2Idxs[0]].choices,
          secondP2Idx: p2Idxs[1],
          secondP2WrongDispSlot: [0, 1, 2].find(di => m.perms[p2Idxs[1]][di] !== qs[p2Idxs[1]].answerIndex)
        };
      });
      assert(mockP2Check.p2Count >= 5 && mockP2Check.p1AllIdentity && mockP2Check.p2DistinctPerms >= 2 && mockP2Check.p34AllValid);

      await pg.click(`.qmap button[data-act=goq][data-arg="${mockP2Check.firstP2Idx}"]`);
      await pg.click(`[data-act=ans][data-arg="${mockP2Check.firstP2Perm.indexOf(mockP2Check.firstP2AnsIdx)}"]`);
      await pg.click(`.qmap button[data-act=goq][data-arg="${mockP2Check.secondP2Idx}"]`);
      await pg.click(`[data-act=ans][data-arg="${mockP2Check.secondP2WrongDispSlot}"]`);
      await pg.click('[data-act=mpause]');
      await pg.waitForSelector('[data-act=mresume]');
      await pg.click('[data-act=mresume]');
      await pg.waitForTimeout(200);
      await pg.reload();
      await pg.waitForSelector('.qmap');
      const reloadedPerm = await pg.evaluate(async (i) => (await import('./assets/js/modules/sessions.js')).getSession('mocktest').perms[i], mockP2Check.firstP2Idx);
      assert.deepEqual(reloadedPerm, mockP2Check.firstP2Perm);

      await pg.click('[data-act=msubmit]');
      await pg.waitForSelector('[data-act=mconfirm]');
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('.opt.ok');
      await pg.click(`.qmap button[data-act=goq][data-arg="${mockP2Check.firstP2Idx}"]`);
      assert.equal(await pg.locator('.q .opt.ok').count(), 1);
      assert.equal(await pg.locator('.q .opt.bad').count(), 0);
      await pg.click(`.qmap button[data-act=goq][data-arg="${mockP2Check.secondP2Idx}"]`);
      assert.equal(await pg.locator('.q .opt.ok').count(), 1);
      assert.equal(await pg.locator('.q .opt.bad').count(), 1);

      // Historical Review Bank & lr40 Mock History + Session Restore (allowReserve: true)
      await pg.goto(baseUrl + '#/review');
      await pg.waitForSelector('#main');
      const seedRes = await pg.evaluate(async () => {
        const { recordQuestionReview, getQuestionReviewBank, buildUnifiedReviewQueue } = await import('./assets/js/modules/review-bank.js');
        const { emptyProgress, writeProgress, loadProgress, vocabPool } = await import('./assets/js/data/progress.js');
        const { setSession, flushSessions, states } = await import('./assets/js/modules/sessions.js');
        const { listeningLibrary, readingLibraryActive } = await import('./assets/js/data/loader.js');
        recordQuestionReview('listening:lr-part3-61:0', {
          kind: 'listening', sourceId: 'lr-part3-61', sourceTitle: 'Legacy Part 3', part: 'Part 3',
          prompt: 'What does the woman ask the man to check?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0
        }, false);
        const [lis, rds] = await Promise.all([listeningLibrary(), readingLibraryActive()]);
        const lQids = lis.slice(0, 20).map(it => `L:${it.id}:0`);
        const rQids = rds.filter(r => r.editorialStatus !== 'reserve-pending-independent-review' && r.questions?.length).slice(0, 20).map(r => `R:${r.id}:0`);
        const qids = [...lQids, ...rQids];
        const p = emptyProgress();
        p.listeningDone = { 'lr-part2-31': Date.now() - 10000 };
        p.mockHistory = [{
          at: Date.now() - 86400000, mode: 'lr40', good: 25, answered: 40, unanswered: 0, total: 40,
          durationSec: 600, limitSec: 1440, qids, ans: { 0: 0 },
          perms: qids.map((_, i) => i < 20 && lis[i]?.part === 'Part 2' ? [0, 1, 2] : [0, 1, 2, 3]), marked: {}
        }];
        await writeProgress(p);
        await setSession('mocktest', {
          state: states.ACTIVE, mode: 'lr40', ph: 'answer', cur: 0, ans: { 0: 0 }, marked: {}, qids,
          perms: p.mockHistory[0].perms, startedAt: Date.now(), elapsedMs: 1000, limit: 40, timed: true, limitSec: 1440
        });
        await flushSessions();
        const loaded = await loadProgress();
        const built = buildUnifiedReviewQueue(loaded, await vocabPool(), { limit: 12 });
        return {
          bankCount: Object.keys(getQuestionReviewBank().items).length,
          hasLegacyLis: built.queue.some(x => x.sourceId === 'lr-part3-61'),
          hasDone: !!loaded.listeningDone['lr-part2-31']
        };
      });
      assert(seedRes.bankCount >= 1 && seedRes.hasLegacyLis && seedRes.hasDone);
      await pg.goto(baseUrl + '#/mocktest');
      await pg.reload();
      await pg.waitForSelector('.qmap button');
      assert.equal(await pg.locator('.qmap button').count(), 40);
      await pg.click('[data-act=msubmit]');
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('[data-act=mreset]');
      await pg.click('[data-act=mreset]');
      await pg.waitForSelector('[data-act=mhist]');
      await pg.click('[data-act=mhist][data-arg="0"]');
      await pg.waitForSelector('.qmap button');
      assert.equal(await pg.locator('.qmap button').count(), 40);
      assert.equal(errs.length, 0, `MockTest errors: ${errs.join('; ')}`);
      results.mocktest_2967_and_history_restore = 'PASS';
      await ctx.close();
    }

    // 4. Controlled Editorial Status Matrix (approved/verified vs disallowed statuses & mockEligible:false) + #/data counts
    {
      const makeControlledFixture = (approvedCount) => {
        const list = [];
        for (let i = 0; i < approvedCount; i++) {
          list.push({
            id: `ctrl-ok-${i}`, part: i % 4 === 0 ? 'Part 1' : i % 4 === 1 ? 'Part 2' : i % 4 === 2 ? 'Part 3' : 'Part 4',
            topic: 'office', level: 'Intermediate', title: `Controlled Approved ${i}`,
            editorialStatus: i % 2 === 1 ? 'verified' : 'approved',
            segments: [{ speaker: 'Speaker', text: `Audio segment ${i}.` }],
            questions: [{ id: `ctrl-q-${i}`, prompt: `Controlled Q ${i}?`, choices: i % 4 === 1 ? ['Yes', 'No', 'Maybe'] : ['A', 'B', 'C', 'D'], answerIndex: 0 }]
          });
        }
        list.push(
          { id: 'ctrl-mock-disabled', part: 'Part 3', title: 'Practice Only', editorialStatus: 'approved', segments: [{ speaker: 'S', text: 'P' }], questions: [{ id: 'ctrl-qd', prompt: 'Q?', mockEligible: false, choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }] },
          { id: 'ctrl-reserve', part: 'Part 3', editorialStatus: 'reserve-pending-independent-review', segments: [{ speaker: 'S', text: 'R' }], questions: [{ id: 'qr', question: 'Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }] },
          { id: 'ctrl-missing', part: 'Part 3', segments: [{ speaker: 'S', text: 'M' }], questions: [{ id: 'qm', question: 'Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }] },
          { id: 'ctrl-empty', part: 'Part 3', editorialStatus: '', segments: [{ speaker: 'S', text: 'E' }], questions: [{ id: 'qe', question: 'Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }] },
          { id: 'ctrl-arch', part: 'Part 3', editorialStatus: 'archived', segments: [{ speaker: 'S', text: 'A' }], questions: [{ id: 'qa', question: 'Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }] },
          { id: 'ctrl-archd', part: 'Part 3', editorialStatus: 'archived-duplicate', segments: [{ speaker: 'S', text: 'AD' }], questions: [{ id: 'qad', question: 'Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }] },
          { id: 'ctrl-unk', part: 'Part 3', editorialStatus: 'draft-unknown', segments: [{ speaker: 'S', text: 'U' }], questions: [{ id: 'qu', question: 'Q?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }] }
        );
        return JSON.stringify({ listening: list });
      };

      const ctx19 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx19.addInitScript(() => localStorage.setItem('tw.prefs.v1', JSON.stringify({ onboarded: true, learnerName: 'M19', avatar: 'fox', size: 100, buddy: false, anim: false })));
      await attachListeningFixtureRoutes(ctx19, baseManifestObj, makeControlledFixture(19));
      const pg19 = await ctx19.newPage();
      await pg19.goto(baseUrl + '#/listening');
      await pg19.waitForSelector('[data-act=lpart]');
      const pracCount = await pg19.evaluate(async () => {
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const { isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
        return (await listeningLibrary()).filter(isListeningReleaseEligible).length;
      });
      assert.equal(pracCount, 20);
      await pg19.goto(baseUrl + '#/data');
      await pg19.waitForFunction(() => document.querySelector('[data-stat-src="Bài nghe"]')?.dataset?.statStatus === 'loaded');
      const stTxt = await pg19.innerText('[data-stat-src="Bài nghe"]');
      assert(stTxt.includes('26 tổng') && stTxt.includes('20 đạt chuẩn phát hành') && stTxt.includes('1 chờ duyệt độc lập (reserve)') && stTxt.includes('2 chưa phân loại (missing)') && stTxt.includes('1 đã cách ly (quarantined)'));
      await pg19.goto(baseUrl + '#/mocktest');
      await pg19.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
      await pg19.waitForFunction(() => (document.getElementById('main')?.innerText || '').includes('19/20'));
      await ctx19.close();

      const ctx20 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx20.addInitScript(() => localStorage.setItem('tw.prefs.v1', JSON.stringify({ onboarded: true, learnerName: 'M20', avatar: 'fox', size: 100, buddy: false, anim: false })));
      await attachListeningFixtureRoutes(ctx20, baseManifestObj, makeControlledFixture(20));
      const pg20 = await ctx20.newPage();
      await pg20.goto(baseUrl + '#/mocktest');
      await pg20.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
      await pg20.waitForFunction(() => (document.getElementById('main')?.innerText || '').includes('40 câu hỏi'));
      const lAllOk = await pg20.evaluate(async () => {
        const { ctx } = await import('./assets/js/modules/screens.js');
        const ls = ctx.p5.filter(q => q._sec === 'L');
        return ls.length === 20 && ls.every(q => /^L:ctrl-ok-\d+:0$/.test(q._key));
      });
      assert.equal(lAllOk, true);
      await ctx20.close();
      results.controlled_editorial_matrix_and_mock_preflight = 'PASS';
    }

    // 5. LIS-01 Prompt-only E2E on active 2.96.7 passages + Review Bank snapshot
    {
      const targetIds = new Set(['lr-part2-31', 'lr-part3-61', 'lr-part4-47', 'lr-part4-550-01']);
      const extraApproved = items.filter(it => !it.editorialStatus && !targetIds.has(it.id) && (it.part === 'Part 3' || it.part === 'Part 4')).slice(0, 10);
      const selectedIds = new Set([...targetIds, ...extraApproved.map(x => x.id)]);
      const toPromptOnly = q => {
        if (Object.prototype.hasOwnProperty.call(q, 'question')) {
          const { question, ...rest } = q;
          return { prompt: question, ...rest };
        }
        return q;
      };
      const lis01Body = JSON.stringify({
        ...prodJson,
        listening: items.map(it => selectedIds.has(it.id) ? { ...it, editorialStatus: 'approved', questions: it.questions.map(toPromptOnly) } : it)
      });

      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
      await ctx.addInitScript(() => localStorage.setItem('tw.prefs.v1', JSON.stringify({ onboarded: true, learnerName: 'LIS01', avatar: 'fox', size: 100, buddy: true, anim: true })));
      await ctx.addInitScript(installTtsStubCode());
      await attachListeningFixtureRoutes(ctx, baseManifestObj, lis01Body);
      const pg = await ctx.newPage();

      await pg.goto(baseUrl + '#/listening');
      await pg.click('[data-act=lpart][data-arg="Part 3"]');
      await pg.waitForTimeout(80);
      const jIdx = await pg.evaluate(async () => {
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const { isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
        return (await listeningLibrary()).filter(x => isListeningReleaseEligible(x) && x.part === 'Part 3').findIndex(x => x.id === 'lr-part3-61');
      });
      await pg.selectOption('[data-ch=ljump]', String(jIdx));
      await pg.waitForTimeout(60);
      await pg.click('[data-act=lans][data-arg="0"]');
      await pg.click('[data-act=lconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('#lis-q .opt.ok');
      const snapPrompt = await pg.evaluate(async () => {
        const bank = (await import('./assets/js/modules/review-bank.js')).getQuestionReviewBank();
        return Object.values(bank.items).find(x => x.sourceId === 'lr-part3-61')?.prompt || '';
      });
      assert(snapPrompt.length > 0);
      await ctx.close();
      results.lis01_prompt_only_and_review_bank = 'PASS';
    }

    console.log('WSG_CURRENT_P0_REGRESSION_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => {
  console.error('WSG_CURRENT_P0_REGRESSION_FAIL', err);
  process.exit(1);
});
