import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg'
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
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

function dirTreeDouble(dir) {
  const files = [];
  (function walk(d) {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile()) files.push(full.split(path.sep).join('/'));
    }
  })(dir);
  files.sort();
  const lines = files.map(f => `${sha256(fs.readFileSync(f))}  ${f}\n`).join('');
  return { count: files.length, sha256: sha256(Buffer.from(lines)) };
}

async function main() {
  const lisBuf = fs.readFileSync('data/listening/listening-library.json');
  const lisData = JSON.parse(lisBuf.toString('utf8'));
  const lis = lisData.listening || [];
  const byId = new Map(lis.map(x => [x.id, x]));

  // === GLOBAL CHECKS ===
  assert.equal(lis.length, 337, 'Expected 337 passages');
  let totalQ = 0, totalSeg = 0, hasQId = 0, missingQId = 0;
  const counts = { approved: 0, verified: 0, reserve: 0, missing: 0, quarantined: 0, other: 0 };
  const quarantinedIds = [];
  for (const r of lis) {
    const st = typeof r.editorialStatus === 'string' ? r.editorialStatus.trim() : '';
    if (!st) counts.missing++;
    else if (st === 'approved') counts.approved++;
    else if (st === 'verified') counts.verified++;
    else if (st === 'reserve-pending-independent-review') counts.reserve++;
    else if (st === 'archived-duplicate') { counts.quarantined++; quarantinedIds.push(r.id); }
    else counts.other++;
    totalSeg += (r.segments || []).length;
    for (const q of (r.questions || [])) {
      totalQ++;
      if (q && typeof q.id === 'string' && q.id.trim()) hasQId++;
      else missingQId++;
    }
  }
  assert.equal(totalQ, 710, 'Expected 710 questions');
  assert.equal(totalSeg, 647, 'Expected 647 segments (562 - 31 + 116)');
  assert.deepEqual(counts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });
  assert.equal(hasQId, 46, 'Expected 46 existing q.id values');
  assert.equal(missingQId, 664, 'Expected 664 missing q.id values');
  assert.deepEqual(quarantinedIds.sort(), [
    'batch025-part2-client-appointment',
    'batch025-part2-equipment-status',
    'lr-part2-550-01',
    'lr-part2-56',
    'lr-part4-550-04',
    'part2-visitor-parking'
  ]);

  // === MANIFEST & PROTECTED ASSETS ===
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  assert.equal(manifest.version, '2.96.6');
  const lisSha1 = sha1(lisBuf);
  assert.equal(manifest.integrity['data/listening/listening-library.json'], lisSha1, 'Manifest SHA-1 mismatch');
  for (const [rel, expected] of Object.entries(manifest.integrity || {})) {
    assert.equal(sha1(fs.readFileSync(rel)), expected, `Manifest integrity mismatch for ${rel}`);
  }
  const audioTree = dirTreeDouble('assets/listening');
  assert.equal(audioTree.count, 13);
  assert.equal(audioTree.sha256, 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1');

  // === PART 1 VISUAL WORDING CHECKS ===
  const b1 = {
    tech: byId.get('part1-technician-inspection'),
    air: byId.get('part1-airport-suitcase'),
    plant: byId.get('part1-reception-plant'),
    copy: byId.get('part1-photocopier')
  };
  for (const [k, r] of Object.entries(b1)) {
    assert(r, `Missing ${k}`);
    assert.equal(r.editorialStatus, undefined, `${k} must not change editorialStatus`);
    assert(fs.existsSync(r.photo.replace(/^\.\//, '')), `${k} image missing`);
    assert.deepEqual(r.questions[0].choices, ['Option A', 'Option B', 'Option C', 'Option D']);
  }
  // B1.1 technician
  assert.equal(b1.tech.title, 'Inspecting an outdoor air conditioner');
  assert.equal(b1.tech.photo, './assets/listening/part1-technician-inspection.jpg');
  assert(!/repair/i.test(b1.tech.title + ' ' + b1.tech.imageAlt + ' ' + b1.tech.segments[2].text));
  assert(/inspect/i.test(b1.tech.segments[2].text));
  assert(b1.tech.questions[0].explanation.includes('kiểm tra'));
  assert(!b1.tech.questions[0].explanation.includes('đang sửa'));
  assert.equal(b1.tech.questions[0].answerIndex, 2);

  // B1.2 airport suitcase
  assert.equal(b1.air.title, 'Walking outside an airport terminal');
  assert.equal(b1.air.photo, './assets/listening/part1-airport-suitcase.jpg');
  assert(b1.air.imageAlt.includes('beside an airport terminal'));
  assert(!/through the terminal/i.test(b1.air.segments[3].text));
  assert(/outside the terminal/i.test(b1.air.segments[3].text));
  assert(b1.air.questions[0].explanation.includes('bên ngoài nhà ga'));
  assert(!b1.air.questions[0].explanation.includes('qua khu vực nhà ga'));
  assert.equal(b1.air.questions[0].answerIndex, 3);

  // B1.3 reception plant (title only)
  assert.equal(b1.plant.title, 'Watering a potted plant');
  assert.equal(b1.plant.photo, './assets/listening/part1-reception-plant.jpg');
  assert(!/reception/i.test(b1.plant.title));
  assert.equal(b1.plant.questions[0].answerIndex, 1);

  // B1.4 photocopier
  assert.equal(b1.copy.title, 'Operating a photocopier');
  assert.equal(b1.copy.photo, './assets/listening/part1-photocopier.jpg');
  assert(!/collecting printed documents/i.test(b1.copy.title));
  assert(!/employee/i.test(b1.copy.imageAlt + ' ' + b1.copy.segments[3].text));
  assert(/person/i.test(b1.copy.imageAlt) && /person/i.test(b1.copy.segments[3].text));
  assert(b1.copy.questions[0].explanation.includes('Một người'));
  assert(!b1.copy.questions[0].explanation.includes('Nhân viên'));
  assert.equal(b1.copy.questions[0].answerIndex, 3);

  // === PART 3 DIALOGUE SEGMENTATION CHECKS ===
  let turn4 = 0, turn3 = 0, totalP3Turns = 0;
  for (let n = 51; n <= 81; n++) {
    const id = `lr-part3-${n}`;
    const r = byId.get(id);
    assert(r, `Missing ${id}`);
    assert.equal(r.editorialStatus, undefined, `${id} editorialStatus must remain missing`);
    const segs = r.segments || [];
    assert(segs.length === 3 || segs.length === 4, `${id} unexpected segment count ${segs.length}`);
    if (segs.length === 4) turn4++; else turn3++;
    totalP3Turns += segs.length;

    const trLines = String(r.transcriptTranslation || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
    assert.equal(segs.length, trLines.length, `${id} EN/VI turn count mismatch`);

    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      assert(s.speaker === 'Man' || s.speaker === 'Woman', `${id}[${i}] bad speaker ${s.speaker}`);
      assert.equal(s.voice, s.speaker === 'Man' ? 'male' : 'female', `${id}[${i}] bad voice ${s.voice}`);
      assert(!/^[MW]:\s*/.test(s.text), `${id}[${i}] leftover marker`);
      assert(s.text.trim().length > 0, `${id}[${i}] empty text`);
      const expVi = s.speaker === 'Man' ? 'Nam:' : 'Nữ:';
      assert(trLines[i].startsWith(expVi), `${id}[${i}] VI alignment mismatch`);
    }
  }
  assert.equal(turn4, 23);
  assert.equal(turn3, 8);
  assert.equal(totalP3Turns, 116);

  // === REAL RUNTIME TTS COMPATIBILITY & ALLOWLIST CHECK (CHROMIUM) ===
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});
    const ctx = await browser.newContext();
    const pg = await ctx.newPage();
    await pg.goto(baseUrl + '#/data');
    await pg.waitForLoadState('domcontentloaded');

    const ttsAndGate = await pg.evaluate(async () => {
      const { listeningLibrary } = await import('./assets/js/data/loader.js');
      const {
        isListeningReleaseEligible,
        LISTENING_RELEASE_STATUSES,
        parseDialogueTurns,
        buildListeningAudioParts
      } = await import('./assets/js/modules/shared.js');

      const lib = await listeningLibrary();
      const eligible = lib.filter(isListeningReleaseEligible);
      const qSet = ['batch025-part2-client-appointment', 'batch025-part2-equipment-status', 'lr-part2-550-01', 'lr-part2-56', 'lr-part4-550-04', 'part2-visitor-parking'];
      const quarantinedLeaked = eligible.some(x => qSet.includes(x.id));

      let ttsOk = 0, ttsChecked = 0, pauseCheckOk = true;
      for (let n = 51; n <= 81; n++) {
        const it = lib.find(x => x.id === `lr-part3-${n}`);
        ttsChecked++;
        const turns = it.segments.flatMap(parseDialogueTurns);
        const parts = buildListeningAudioParts(it, { includeDirections: false, includeDialogue: true, includeQuestions: false });
        if (turns.length === it.segments.length && parts.length === it.segments.length) {
          const allVoiceOk = parts.every((p, idx) => p.voice === it.segments[idx].voice && p.speaker === it.segments[idx].speaker && p.text === it.segments[idx].text);
          if (allVoiceOk) ttsOk++;
          if (parts[parts.length - 1].pauseAfterMs !== 900) pauseCheckOk = false;
        }
      }
      return {
        allowlist: [...LISTENING_RELEASE_STATUSES].sort(),
        eligibleCount: eligible.length,
        quarantinedLeaked,
        ttsChecked,
        ttsOk,
        pauseCheckOk
      };
    });

    assert.deepEqual(ttsAndGate.allowlist, ['approved', 'verified']);
    assert.equal(ttsAndGate.eligibleCount, 0);
    assert.equal(ttsAndGate.quarantinedLeaked, false);
    assert.equal(ttsAndGate.ttsChecked, 31);
    assert.equal(ttsAndGate.ttsOk, 31);
    assert.equal(ttsAndGate.pauseCheckOk, true);

    await ctx.close();
    console.log(JSON.stringify({
      status: 'PASS',
      passages: lis.length,
      questions: totalQ,
      segments: totalSeg,
      part1Updated: 4,
      part3Split: 31,
      part3Turns: { turn4, turn3, total: totalP3Turns },
      qIds: { hasQId, missingQId },
      manifestSha1: lisSha1,
      manifestEntriesOk: Object.keys(manifest.integrity).length,
      ttsCompatibility: ttsAndGate
    }));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => {
  console.error('PHASE_6C_3_2_WAVE_B_FAIL', err);
  process.exit(1);
});
