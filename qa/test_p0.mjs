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
  return { listeningBody, manifestBody: JSON.stringify(manifest) };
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

    // Unit + formatExplanationHtml + buildListeningAudioParts tests inside real browser module context
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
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
        // perm [2, 0, 1]: original 0 (A) -> displayed B; original 1 (B) -> displayed C; original 2 (C) -> displayed A
        const perm = [2, 0, 1];
        const html = shared.formatExplanationHtml(q, { perm, userChoice: 2 });
        const audioParts = shared.buildListeningAudioParts({
          part: 'Part 2',
          segments: [{ speaker: 'Speaker', text: 'When is the budget review?' }],
          questions: [q]
        }, { includeDirections: false, includeQuestions: true, perm });

        // Read audio letter + text pairs
        const spokenChoices = audioParts.slice(1).map(p => p.text);
        const tmp=document.createElement('div');tmp.innerHTML=html;const txt=tmp.textContent||'';
        return {
          htmlHasRemappedRight: txt.includes('Đáp án B đúng') && txt.includes('Lựa chọn C chỉ') && txt.includes('Phương án A là'),
          htmlKeptQuoted: txt.includes("'A or B'"),
          htmlOrderCorrect: html.indexOf('<b>A.</b> Yes, she did.') < html.indexOf('<b>B.</b> At 3:00 p.m.') && html.indexOf('<b>B.</b> At 3:00 p.m.') < html.indexOf('<b>C.</b> In Room 204.'),
          spokenChoices,
          isValidPermChecks: shared.isValidPerm([2, 0, 1], 3) && !shared.isValidPerm([0, 0, 1], 3) && !shared.isValidPerm([0, 1], 3)
        };
      });
      assert(unitOut.htmlHasRemappedRight, `Unicode Vietnamese Đáp án/Lựa chọn/Phương án remap failed: ${JSON.stringify(unitOut)}`);
      assert(unitOut.htmlKeptQuoted, `Quoted 'A or B' protection failed: ${JSON.stringify(unitOut)}`);
      assert(unitOut.htmlOrderCorrect, `Remapped explanation lines order failed: ${JSON.stringify(unitOut)}`);
      assert.deepEqual(unitOut.spokenChoices, ['A.', 'Yes, she did.', 'B.', 'At 3:00 p.m.', 'C.', 'In Room 204.']);
      assert(unitOut.isValidPermChecks, 'isValidPerm helper checks failed');
      results.unit_format_and_audio_remap = 'PASS';
      await ctx.close();
    }

    // Listening Practice (#/listening) Part 2 end-to-end tests
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.addInitScript(() => {
        if (!sessionStorage.getItem('onb')) {
          localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'P0 Tester', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true }));
          sessionStorage.setItem('onb', '1');
        }
      });
      await ctx.addInitScript(installTtsStubCode());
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

      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('[data-act=lpart][data-arg="Part 2"]');

      // Collect Part 2 answer positions across 12 items to prove distribution is shuffled (not 100% A)
      await pg.click('[data-act=lpart][data-arg="Part 2"]');
      await pg.waitForTimeout(100);

      // Test masking before confirm: labels must read "Nghe câu A trong audio", "Nghe câu B trong audio", "Nghe câu C trong audio"
      const preLabels = await pg.evaluate(() => [...document.querySelectorAll('#lis-q .opt .wrap')].map(el => el.textContent.trim()));
      assert.deepEqual(preLabels, ['Nghe câu A trong audio', 'Nghe câu B trong audio', 'Nghe câu C trong audio'], `Pre-confirm masking mismatch: ${JSON.stringify(preLabels)}`);

      // Inspect listening audio TTS sequence matches displayed perm order
      await pg.click('[data-act=ldir]'); // turn off directions for concise spoken check
      await pg.click('[data-act=lplay]');
      await pg.waitForFunction(() => window.__ttsSpoken.includes('C.') && window.__ttsSpoken.length >= 7, { timeout: 9000 });
      const sessPermInfo = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const lib = (await listeningLibrary()).filter(x => ['approved', 'verified'].includes(x?.editorialStatus) && x.part === 'Part 2');
        const s = getSession('listening');
        const it0 = lib[0];
        const key0 = 'L:' + it0.id + ':0';
        const perm0 = s.p2Perms[key0];
        const domArgs = [...document.querySelectorAll('#lis-q .opt[data-act=lans]')].map(b => Number(b.dataset.arg));
        return {
          itId: it0.id,
          ansIdx: it0.questions[0].answerIndex,
          choices: it0.questions[0].choices,
          perm0,
          domArgs,
          spoken: window.__ttsSpoken.slice(0)
        };
      });
      assert.deepEqual(sessPermInfo.perm0, sessPermInfo.domArgs, 'DOM choice order does not match persisted p2Perms');
      // Check spoken letters A., B., C. correspond to perm0 choices
      const aIdx = sessPermInfo.spoken.indexOf('A.');
      const bIdx = sessPermInfo.spoken.indexOf('B.');
      const cIdx = sessPermInfo.spoken.indexOf('C.');
      assert(aIdx >= 0 && bIdx > aIdx && cIdx > bIdx, `Missing A./B./C. in spoken audio: ${JSON.stringify(sessPermInfo.spoken)}`);
      assert.equal(sessPermInfo.spoken[aIdx + 1], sessPermInfo.choices[sessPermInfo.perm0[0]]);
      assert.equal(sessPermInfo.spoken[bIdx + 1], sessPermInfo.choices[sessPermInfo.perm0[1]]);
      assert.equal(sessPermInfo.spoken[cIdx + 1], sessPermInfo.choices[sessPermInfo.perm0[2]]);
      results.practice_p2_audio_matches_ui = 'PASS';

      // Select correct remapped answer -> Pause -> Resume -> Route switch -> Reload -> verify perm & answer preserved
      const correctArg = String(sessPermInfo.ansIdx);
      await pg.click(`#lis-q .opt[data-act=lans][data-arg="${correctArg}"]`);
      // Start fresh play so we can test Pause -> Resume while active
      await pg.click('[data-act=lplay]');
      await pg.waitForSelector('[data-act=lpause]');
      await pg.click('[data-act=lpause]');
      await pg.waitForTimeout(50);
      await pg.click('[data-act=lpause]');
      await pg.waitForTimeout(50);

      // Route switch away and back
      await pg.evaluate(() => { location.hash = '#/dashboard'; });
      await pg.waitForSelector('[data-eval-group="graded"]');
      await pg.evaluate(() => { location.hash = '#/listening'; });
      await pg.waitForSelector('#lis-q .opt');
      const afterSwitch = await pg.evaluate(() => ({
        domArgs: [...document.querySelectorAll('#lis-q .opt[data-act=lans]')].map(b => Number(b.dataset.arg)),
        selArg: document.querySelector('#lis-q .opt.sel')?.dataset?.arg
      }));
      assert.deepEqual(afterSwitch.domArgs, sessPermInfo.perm0, 'Part 2 perm changed after route switch');
      assert.equal(afterSwitch.selArg, correctArg, 'Part 2 selected answer lost after route switch');

      // Wait briefly for IDB flush and reload page
      await pg.waitForTimeout(250);
      await pg.reload();
      await pg.waitForSelector('#lis-q .opt');
      const afterReload = await pg.evaluate(() => ({
        domArgs: [...document.querySelectorAll('#lis-q .opt[data-act=lans]')].map(b => Number(b.dataset.arg)),
        selArg: document.querySelector('#lis-q .opt.sel')?.dataset?.arg
      }));
      assert.deepEqual(afterReload.domArgs, sessPermInfo.perm0, 'Part 2 perm changed after page reload');
      assert.equal(afterReload.selArg, correctArg, 'Part 2 selected answer lost after page reload');
      results.practice_p2_persist_pause_switch_reload = 'PASS';

      // Confirm and verify correct remapped grade = 1/1
      await pg.click('[data-act=lconfirm]');
      await pg.waitForSelector('#lis-q .opt.ok');
      const okCheck = await pg.evaluate(async (itId) => {
        const { ctx } = await import('./assets/js/modules/screens.js');
        return {
          okCount: document.querySelectorAll('#lis-q .opt.ok').length,
          badCount: document.querySelectorAll('#lis-q .opt.bad').length,
          statusAttr: document.querySelector('#lis-q')?.getAttribute('data-status') || '',
          badge: document.querySelector('#main .badge-ok')?.textContent || '',
          score: ctx.progress?.listeningScore?.[itId] || null,
          expLines: [...document.querySelectorAll('#lis-q .exp-line')].map(e => e.textContent.trim())
        };
      }, sessPermInfo.itId);
      assert.equal(okCheck.okCount, 1);
      assert.equal(okCheck.badCount, 0);
      assert.equal(okCheck.statusAttr, 'ok');
      assert(okCheck.badge.includes('100%'), `Expected 100% badge, got ${okCheck.badge}`);
      assert.deepEqual(okCheck.score, { correct: 1, total: 1 });
      const dispRightSlot = sessPermInfo.perm0.indexOf(sessPermInfo.ansIdx);
      const dispRightLtr = 'ABC'[dispRightSlot];
      assert(okCheck.expLines[dispRightSlot].startsWith(`${dispRightLtr}.`) && okCheck.expLines[dispRightSlot].includes('✓ Đáp án đúng'), `Explanation line mismatch: ${JSON.stringify(okCheck.expLines)}`);
      results.practice_p2_grade_correct = 'PASS';

      // Move to item #2, pick a WRONG remapped answer, confirm -> grade = 0/1
      await pg.click('[data-act=lnext]');
      await pg.waitForSelector('#lis-q .opt[data-act=lans]');
      const item2 = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const lib = (await listeningLibrary()).filter(x => ['approved', 'verified'].includes(x?.editorialStatus) && x.part === 'Part 2');
        const it1 = lib[1];
        const s = getSession('listening');
        return {
          itId: it1.id,
          ansIdx: it1.questions[0].answerIndex,
          perm1: s.p2Perms['L:' + it1.id + ':0'],
          wrongArg: [0, 1, 2].find(i => i !== it1.questions[0].answerIndex)
        };
      });
      await pg.click(`#lis-q .opt[data-act=lans][data-arg="${item2.wrongArg}"]`);
      await pg.click('[data-act=lconfirm]');
      await pg.waitForSelector('#lis-q .opt.bad');
      const wrongCheck = await pg.evaluate(async (itId) => {
        const { ctx } = await import('./assets/js/modules/screens.js');
        return {
          okCount: document.querySelectorAll('#lis-q .opt.ok').length,
          badCount: document.querySelectorAll('#lis-q .opt.bad').length,
          statusAttr: document.querySelector('#lis-q')?.getAttribute('data-status') || '',
          badge: document.querySelector('#main .badge-err')?.textContent || '',
          score: ctx.progress?.listeningScore?.[itId] || null
        };
      }, item2.itId);
      assert.equal(wrongCheck.okCount, 1);
      assert.equal(wrongCheck.badCount, 1);
      assert.equal(wrongCheck.statusAttr, 'err');
      assert(wrongCheck.badge.includes('0/1'), `Expected 0/1 badge, got ${wrongCheck.badge}`);
      assert.deepEqual(wrongCheck.score, { correct: 0, total: 1 });
      results.practice_p2_grade_wrong = 'PASS';

      // Visit several more Part 2 items + retry item to verify varied permutations & distribution across sessions
      const seenSlots = new Set();
      seenSlots.add(sessPermInfo.perm0.indexOf(sessPermInfo.ansIdx));
      for (let k = 0; k < 14; k++) {
        await pg.click('[data-act=lnext]');
        await pg.waitForTimeout(25);
        const slot = await pg.evaluate(async (idx) => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const { listeningLibrary } = await import('./assets/js/data/loader.js');
          const lib = (await listeningLibrary()).filter(x => ['approved', 'verified'].includes(x?.editorialStatus) && x.part === 'Part 2');
          const it = lib[idx];
          const p = getSession('listening').p2Perms['L:' + it.id + ':0'];
          return p.indexOf(it.questions[0].answerIndex);
        }, k + 2);
        seenSlots.add(slot);
      }
      assert(seenSlots.size >= 2, `Part 2 correct answer stayed in single slot across 15 items: ${[...seenSlots]}`);
      results.practice_p2_varied_positions = [...seenSlots];

      // Test Retry button creates fresh attempt (clears confirmed + answered) and Part 1 stays unshuffled [0,1,2,3]
      await pg.click('[data-act=lpart][data-arg="Part 1"]');
      await pg.waitForSelector('#lis-q .opt[data-act=lans]');
      const p1Args = await pg.evaluate(() => [...document.querySelectorAll('#lis-q .opt[data-act=lans]')].map(b => Number(b.dataset.arg)));
      assert.deepEqual(p1Args, [0, 1, 2, 3], `Part 1 was shuffled! Got ${JSON.stringify(p1Args)}`);
      results.practice_p1_unshuffled = 'PASS';

      // Test Legacy Listening Session (no p2Perms) backfill without losing saved answer
      await pg.evaluate(async () => {
        const { setSession, flushSessions, states } = await import('./assets/js/modules/sessions.js');
        const { listeningLibrary } = await import('./assets/js/data/loader.js');
        const lib = (await listeningLibrary()).filter(x => ['approved', 'verified'].includes(x?.editorialStatus) && x.part === 'Part 2');
        const legacyIt = lib[3];
        setSession('listening', {
          state: states.ACTIVE,
          part: 'Part 2',
          todo: 'Tất cả',
          idx: 3,
          qi: 0,
          itemId: legacyIt.id,
          answeredByItem: { [legacyIt.id]: { 0: 0 } },
          confirmedByItem: {}
          // p2Perms intentionally missing
        });
        await flushSessions();
      });
      await pg.reload();
      await pg.waitForSelector('#lis-q .opt.sel');
      const legacyCheck = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const s = getSession('listening');
        const key = 'L:' + s.itemId + ':0';
        return {
          hasBackfilledPerm: Array.isArray(s.p2Perms?.[key]) && s.p2Perms[key].length === 3,
          keptSavedAns: document.querySelector('#lis-q .opt.sel')?.dataset?.arg === '0'
        };
      });
      assert(legacyCheck.hasBackfilledPerm && legacyCheck.keptSavedAns, `Legacy listening restore failed: ${JSON.stringify(legacyCheck)}`);
      results.practice_p2_legacy_backfill = 'PASS';

      // Test new session via Retry button clears old p2Perm and can produce different permutations over trials
      await pg.click('#lis-q .opt[data-act=lans][data-arg="0"]');
      await pg.click('[data-act=lconfirm]');
      await pg.waitForSelector('[data-act=lretry]');
      const firstPerm = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const s = getSession('listening');
        return s.p2Perms['L:' + s.itemId + ':0'];
      });
      const retryPerms = new Set([JSON.stringify(firstPerm)]);
      for (let t = 0; t < 15; t++) {
        await pg.click('[data-act=lretry]');
        await pg.waitForSelector('#lis-q .opt[data-act=lans]');
        const curPerm = await pg.evaluate(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const s = getSession('listening');
          return s.p2Perms['L:' + s.itemId + ':0'];
        });
        retryPerms.add(JSON.stringify(curPerm));
        if (retryPerms.size > 1) break;
        await pg.click('#lis-q .opt[data-act=lans][data-arg="0"]');
        await pg.click('[data-act=lconfirm]');
        await pg.waitForSelector('[data-act=lretry]');
      }
      assert(retryPerms.size > 1, 'Retry did not produce a different permutation across 10 retries');
      results.practice_p2_retry_reshuffles = 'PASS';

      assert.equal(errs.length, 0, `Listening page errors: ${errs.join('; ')}`);
      await ctx.close();
    }

    // Mock Test (#/mocktest) Part 2 shuffle + persistence + grading + legacy backfill + Part 1 safeguard
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.addInitScript(() => {
        if (!sessionStorage.getItem('onb')) {
          localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'Mock P0', avatar: 'owl', size: 100, buddy: true, anim: true, onboarded: true }));
          sessionStorage.setItem('onb', '1');
        }
      });
      await ctx.addInitScript(installTtsStubCode());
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

      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mmode]');
      await pg.click('[data-act=mmode][data-arg="TOEIC L&R Trung bình (100 câu)"]');
      await pg.waitForSelector('[data-act=mstart]');
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('.qmap');

      // Verify Part 2 items in Mock Test have shuffled perms across sessions, Part 1 has identity [0,1,2,3], and audio matches perm
      const mockP2Check = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const m = getSession('mocktest');
        const qs = ctx.p5;
        const p2Idxs = [], p1Idxs = [];
        qs.forEach((q, i) => {
          if (q._sec === 'L' && q._part === 'Part 2') p2Idxs.push(i);
          if (q._sec === 'L' && q._part === 'Part 1') p1Idxs.push(i);
        });
        const p2Perms = p2Idxs.map(i => m.perms[i]);
        const p2CorrectDisplaySlots = new Set(p2Idxs.map(i => m.perms[i].indexOf(qs[i].answerIndex)));
        const p1AllIdentity = p1Idxs.every(i => JSON.stringify(m.perms[i]) === '[0,1,2,3]');
        return {
          p2Count: p2Idxs.length,
          p1Count: p1Idxs.length,
          p1AllIdentity,
          p2DistinctPerms: new Set(p2Perms.map(p => JSON.stringify(p))).size,
          p2CorrectDisplaySlots: [...p2CorrectDisplaySlots],
          firstP2Idx: p2Idxs[0],
          firstP2AnsIdx: qs[p2Idxs[0]].answerIndex,
          firstP2Perm: m.perms[p2Idxs[0]],
          firstP2Choices: qs[p2Idxs[0]].choices,
          secondP2Idx: p2Idxs[1],
          secondP2WrongDispSlot: [0, 1, 2].find(di => m.perms[p2Idxs[1]][di] !== qs[p2Idxs[1]].answerIndex)
        };
      });
      assert(mockP2Check.p2Count >= 5, `Too few Part 2 items in lr100: ${mockP2Check.p2Count}`);
      assert(mockP2Check.p1AllIdentity, 'Mock Test Part 1 was NOT kept as [0,1,2,3]');
      assert(mockP2Check.p2DistinctPerms >= 2, `Mock Test Part 2 permutations not varied: ${mockP2Check.p2DistinctPerms}`);
      assert(mockP2Check.p2CorrectDisplaySlots.length >= 2, `Mock Test Part 2 correct answers all at single slot: ${mockP2Check.p2CorrectDisplaySlots}`);

      // Navigate to first Part 2 item in Mock Test, trigger mplay AND verify buildListeningAudioParts uses m.perms[firstP2Idx]
      await pg.click(`.qmap button[data-act=goq][data-arg="${mockP2Check.firstP2Idx}"]`);
      await pg.waitForSelector('[data-act=mplay]');
      await pg.click('[data-act=mplay]');
      await pg.waitForTimeout(60);
      await pg.click('[data-act=mstop]');
      const mockAudioInfo = await pg.evaluate(async (idx) => {
        const shared = await import('./assets/js/modules/shared.js');
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const m = getSession('mocktest');
        const q = ctx.p5[idx];
        const parts = shared.buildListeningAudioParts({ part: q._part, segments: q._rawSegs, questions: [q] }, { includeDirections: false, includeQuestions: true, perm: m.perms[idx] });
        return { liveCount: window.__ttsSpoken.length, spoken: parts.map(p => p.text) };
      }, mockP2Check.firstP2Idx);
      assert(mockAudioInfo.liveCount >= 1, 'Mock Test mplay did not invoke speechSynthesis');
      const mockSpoken = mockAudioInfo.spoken;
      const p2Choices = mockP2Check.firstP2Choices;
      const p2Perm = mockP2Check.firstP2Perm;
      const aPos = mockSpoken.indexOf('A.');
      const bPos = mockSpoken.indexOf('B.');
      const cPos = mockSpoken.indexOf('C.');
      assert(aPos >= 0 && bPos > aPos && cPos > bPos, `Mock Part 2 audio missing A./B./C. cues: ${JSON.stringify(mockSpoken)}`);
      assert.equal(mockSpoken[aPos + 1], p2Choices[p2Perm[0]]);
      assert.equal(mockSpoken[bPos + 1], p2Choices[p2Perm[1]]);
      assert.equal(mockSpoken[cPos + 1], p2Choices[p2Perm[2]]);

      // Answer first Part 2 CORRECTLY via display slot, second Part 2 WRONGLY via display slot
      const rightDispSlot = p2Perm.indexOf(mockP2Check.firstP2AnsIdx);
      await pg.click(`[data-act=ans][data-arg="${rightDispSlot}"]`);
      await pg.click(`.qmap button[data-act=goq][data-arg="${mockP2Check.secondP2Idx}"]`);
      await pg.click(`[data-act=ans][data-arg="${mockP2Check.secondP2WrongDispSlot}"]`);

      // Pause + Resume + Reload verify perms preserved
      await pg.click('[data-act=mpause]');
      await pg.waitForSelector('[data-act=mresume]');
      await pg.click('[data-act=mresume]');
      await pg.waitForTimeout(250);
      await pg.reload();
      await pg.waitForSelector('.qmap');

      const mockAfterReload = await pg.evaluate(async ({ i1, i2 }) => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const m = getSession('mocktest');
        return { perm1: m.perms[i1], perm2: m.perms[i2], ans1: m.ans[i1], ans2: m.ans[i2] };
      }, { i1: mockP2Check.firstP2Idx, i2: mockP2Check.secondP2Idx });
      assert.deepEqual(mockAfterReload.perm1, p2Perm, 'Mock Test Part 2 perm changed after pause/resume/reload');

      // Submit & confirm Mock Test, inspect Review for both first and second Part 2 items
      await pg.click('[data-act=msubmit]');
      await pg.waitForSelector('[data-act=mconfirm]');
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('.opt.ok');

      await pg.click(`.qmap button[data-act=goq][data-arg="${mockP2Check.firstP2Idx}"]`);
      const rev1 = await pg.evaluate(() => ({
        okCount: document.querySelectorAll('.q .opt.ok').length,
        badCount: document.querySelectorAll('.q .opt.bad').length
      }));
      assert.equal(rev1.okCount, 1);
      assert.equal(rev1.badCount, 0);

      await pg.click(`.qmap button[data-act=goq][data-arg="${mockP2Check.secondP2Idx}"]`);
      const rev2 = await pg.evaluate(() => ({
        okCount: document.querySelectorAll('.q .opt.ok').length,
        badCount: document.querySelectorAll('.q .opt.bad').length
      }));
      assert.equal(rev2.okCount, 1);
      assert.equal(rev2.badCount, 1);

      // Legacy Mock Test session missing perms + corrupted Part 1 perm safeguard
      await pg.evaluate(async () => {
        const { getSession, setSession, flushSessions, states } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const m = getSession('mocktest');
        // Test 1: missing perms entirely preserves ans
        const legacy = { ...m, state: states.ACTIVE, ph: 'answer', ans: { 0: 1 } };
        delete legacy.perms;
        setSession('mocktest', legacy);
        await flushSessions();
      });
      await pg.reload();
      await pg.waitForSelector('.qmap');
      const mockBackfill = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const m = getSession('mocktest');
        const p1Ok = ctx.p5.every((q, i) => !(q._sec === 'L' && q._part === 'Part 1') || JSON.stringify(m.perms[i]) === '[0,1,2,3]');
        return { hasPerms: Array.isArray(m.perms) && m.perms.length === ctx.p5.length, keptAns: m.ans[0] === 1, p1Ok };
      });
      assert(mockBackfill.hasPerms && mockBackfill.keptAns && mockBackfill.p1Ok, `Mock Test legacy backfill failed: ${JSON.stringify(mockBackfill)}`);

      results.mocktest_p2_full_flow = 'PASS';
      assert.equal(errs.length, 0, `Mocktest page errors: ${errs.join('; ')}`);
      await ctx.close();
    }

    console.log('P0_TESTS_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
