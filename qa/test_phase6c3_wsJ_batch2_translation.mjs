import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');

const EXPECTED_MANIFEST_SHA1 = '4cae3f84a52b658cce25d2c8868cea9659c1dda3';
const EXPECTED_MANIFEST_SHA256 = '23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359';
const EXPECTED_ASSETS_SHA256 = 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1';
const EXPECTED_DATA_AGG_SHA256 = '1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a';

const WS_J_BATCH1_TARGET_IDS = new Set([
  'part3-budget-review', 'part3-interview-arrangement', 'part3-software-upgrade',
  'part4-safety-announcement', 'part4-product-launch',
  'part3-shipping-delay', 'part3-business-trip', 'part3-interview-schedule',
  'part3-invoice-error', 'part3-facility-repair', 'part3-client-presentation',
  'part3-procurement-quotation', 'part3-hotel-reservation', 'part3-marketing-campaign',
  'part3-elevator-maintenance', 'part4-office-announcement', 'part4-conference-update',
  'part4-quarterly-town-hall', 'part4-customer-voicemail', 'part4-warehouse-safety-briefing',
  'part4-training-registration', 'part4-travel-service-update', 'part4-quarterly-inventory-report'
]);

const WS_F_BATCH1_TARGET_IDS = new Set([
  "lr-part3-51","lr-part3-52","lr-part3-53","lr-part3-54","lr-part3-55","lr-part3-56","lr-part3-57","lr-part3-58",
  "lr-part4-41","lr-part4-42","lr-part4-43","lr-part4-44","lr-part4-45","lr-part4-46","lr-part4-47"
]);
const WS_F_BATCH2_TARGET_IDS = new Set([
  "lr-part3-59","lr-part3-60","lr-part3-61","lr-part3-62","lr-part3-63","lr-part3-64","lr-part3-65","lr-part3-66",
  "lr-part4-48","lr-part4-49","lr-part4-50","lr-part4-51","lr-part4-52","lr-part4-53","lr-part4-54"
]);
const WS_F_BATCH3_TARGET_IDS = new Set([
  "lr-part3-67","lr-part3-68","lr-part3-69","lr-part3-70","lr-part3-71","lr-part3-72","lr-part3-73","lr-part3-74",
  "lr-part4-55","lr-part4-56","lr-part4-57","lr-part4-58","lr-part4-59","lr-part4-60","lr-part4-61"
]);
const WS_F_BATCH4_TARGET_IDS = new Set([
  "lr-part3-75","lr-part3-76","lr-part3-77","lr-part3-78","lr-part3-79","lr-part3-80","lr-part3-81",
  "lr-part4-62","lr-part4-63","lr-part4-64","lr-part4-65","lr-part4-66","lr-part4-67"
]);
const WS_F_SUPP_B1_TARGET_IDS = new Set([
  "lr-part2-20","lr-part2-26","lr-part2-28","lr-part2-31","lr-part2-32","lr-part2-35","lr-part2-41","lr-part2-42","lr-part2-43","lr-part2-45","lr-part2-46","lr-part2-51","lr-part2-52","lr-part2-53","lr-part2-55","lr-part2-59","lr-part2-62","lr-part2-63","lr-part2-550-02","lr-part2-550-03","lr-part2-550-04","lr-part2-550-09","lr-part2-550-12",
  // Standalone DEC-03 (not a t69 member)
  "lr-part2-50"
]);
const WS_F_SUPP_B2_TARGET_IDS = new Set([
  "mega-part3-02","mega-part3-03","mega-part3-04","lr-part3-05","lr-part3-06","lr-part3-07","lr-part3-08","lr-part3-09","lr-part3-10","lr-part3-11","lr-part3-12","lr-part3-13","lr-part3-14"
]);
const WS_F_SUPP_B3_TARGET_IDS = new Set(["lr-part3-550-01","lr-part3-550-02","lr-part3-550-03","lr-part3-550-04","lr-part3-550-05","lr-part3-550-06","lr-part3-550-07","lr-part3-550-08","lr-part3-550-09","lr-part3-550-10"]);
const WS_F_SUPP_B4_TARGET_IDS = new Set(["mega-part4-01","mega-part4-02","mega-part4-03","mega-part4-04","lr-part4-05","lr-part4-07","lr-part4-08","lr-part4-09","lr-part4-10","lr-part4-11","lr-part4-12","lr-part4-13","lr-part4-14","lr-part4-15"]);
const WS_F_SUPP_B5_TARGET_IDS = new Set(["lr-part4-550-01","lr-part4-550-02","lr-part4-550-03","lr-part4-550-05","lr-part4-550-06","lr-part4-550-07","lr-part4-550-08"]);
const EXPECTED_NON_BATCH1_OR_2_COUNT = 187;
const EXPECTED_NON_BATCH1_OR_2_DIGEST = 'fe9f24d04976183a0714f5fe987e7fc5002052c0182a4478056ef5ed2b7fbdcb';

const EXPECTED_TARGETS = {
  'mega-part3-04': {
    idx: 155, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: 'b79e7847e0fb8eb93ac53612834f72f01ac2832fdedd836aa6dcacfc795a4f2f',
    ttSha256: '61f9dcbed8c9eb051c24968d959a1b8c5c59f75353e056b9ae88672320cbf158',
    mustInclude: ['tầng hai', 'hai mặt', 'Phòng 210', '2 giờ chiều nay'],
    forbidden: ['English', 'color printer keeps jamming']
  },
  'lr-part3-05': {
    idx: 165, part: 'Part 3', segCount: 3, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman'],
    restSha256: 'c7617ef24af529e592710575733204602d225b519022d89e5bd67303c6cf1a76',
    ttSha256: 'fbfe29157c4c60d71ed696100ccfdd9c72301ef05211cfa177af7c34ca0dee4f',
    mustInclude: ['Tom', 'sáu', 'UrbanOffice', '420 đô la', 'thứ Sáu', 'cô Lee'],
    forbidden: ['standing desks', 'budget approval']
  },
  'lr-part3-06': {
    idx: 166, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: 'b12a866eed1ffd4776c9261581fd376b70fb43582d6b391d74aa409983631058',
    ttSha256: '0ce87f3d32c169afb73ce666b648d07f6fedc4ebc6fa7e340ad6e32d27c554a0',
    mustInclude: ['Hội trường B', 'nháy đỏ', 'bục phát biểu', 'hai viên'],
    forbidden: ['Auditorium B', 'rechargeable packs']
  },
  'lr-part3-07': {
    idx: 167, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: '58d8b8aae32622067b9fb4621d26022c1f49358245bc1dd0ad84213667b4bc59',
    ttSha256: '283d65412d2e38f13300dbf32167f2410e07b078a3116ad612a89bc7235dc2ad',
    mustInclude: ['Chicago', 'tối thứ Sáu', 'Chuyến bay 810', '8 giờ 30 sáng thứ Bảy', 'Flex', '25 đô la'],
    forbidden: ['Flight 810', 'boarding pass']
  },
  'lr-part3-08': {
    idx: 173, part: 'Part 3', segCount: 3, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man'],
    restSha256: '96c4dfa7a6b9b40efcbb59b1d2bdc438c8253c98909a95fcdb69b03998c9c49f',
    ttSha256: '78b21e929a698d699e962582eba40dfb159e74bf52500a92b204fd397fef6d24',
    mustInclude: ['Bistro Green', '18 đô la', 'Savory Kitchen', '22 đô la', 'thuần chay'],
    forbidden: ['catering quotes', 'drinks']
  },
  'lr-part4-05': {
    idx: 168, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: 'fd8cf111ebd75014b2c746b6cdb7f9bb160c3f9c9a2518b58fdaec203109d1e1',
    ttSha256: 'd0ae77fb04b481760ac9ea63b79efd003e5438df140ca32310b61ce44af449bf',
    mustInclude: ['Westside', '8 giờ sáng', '6 giờ chiều', '9 giờ sáng', '1 giờ chiều', '911'],
    forbidden: ['Westside Health Clinic', 'prescription refills']
  },
  'lr-part4-06': {
    idx: 169, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Host'],
    restSha256: 'f7460617a0fb2bbb18b1fbf3199a39ea30e5e6e3f8083d59269a2c324dfb9e4d',
    ttSha256: 'f7a07526eaea4a39a9b81e1fbec985ec4a60207469b3849b347e6e24aea794c7',
    mustInclude: ['Marcus Reid', 'Nordic Freight', 'ba mươi', '25 phần trăm', 'đội xe điện'],
    forbidden: ['Sustainable Supply Chain', 'electric fleets']
  },
  'lr-part4-07': {
    idx: 175, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '32bf320da84dccb771cb4bcd02e53c0a91d9f074067f0eb17cff6a6250b5e01b',
    ttSha256: '8bbb6382656085795d5a1b5d6873d8dd23f95f8863ccf713493e4a11a6eb8800',
    mustInclude: ['5 giờ 15', 'Harbor City', 'Sân ga số 3', 'Sân ga số 6', 'Toa A', 'Toa B', 'phía Bắc'],
    forbidden: ['Track 3', 'Track 6']
  },
  'lr-part4-08': {
    idx: 176, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Speaker'],
    restSha256: '1aa1b8ae0a802c2e71d72204db6b08c2fa1cb975f6338220a5308ac03f4f3201',
    ttSha256: 'cfd45324c7ec51cf104ee5317418a009ed60ab812ae459404b881f1a5688f1bb',
    mustInclude: ['50 đô la', 'toàn thời gian', 'ngày mùng 5', 'hộp thư đến'],
    forbidden: ['reimburse', 'fitness classes']
  },
  'lr-part4-09': {
    idx: 192, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Guide'],
    restSha256: '97999e42e087740c680633dfbb8b2c967b17b4f74ee416064a50b25e51d22b78',
    ttSha256: '373874fe6372b60812b04b89fec6de7789b3e53a0741d5592fa708eeca81fdb6',
    mustInclude: ['Thái Bình Dương', 'không được phép', 'đèn flash', 'Phòng trưng bày số 2', '3 giờ chiều'],
    forbidden: ['Maritime History', 'flash photography']
  },
  'lr-part4-10': {
    idx: 193, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Caller'],
    restSha256: '5503d466d59591f98fa12a0832d233e7417e17517c21b9ff19aa8b99232dcfbf',
    ttSha256: '98f65a262ea3e54f1c26a7e5ede5428aa408974969ac20312d5d05576f8ea9d0',
    mustInclude: ['Sam', 'FreshBite Catering', 'Gomez', 'Summit Corp', '35 phần', '555-0148', '4 giờ chiều'],
    forbidden: ['boxed lunches', 'sparkling iced tea']
  },
  'lr-part4-11': {
    idx: 194, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '26cd6c4c8974e2f6942e01cd394fd6e955c53bce2748667063fba7db8c4b30b7',
    ttSha256: 'f47e33ff60b475f678e8076f6833375345067860b79fe5a1859c11d82fd1fef9',
    mustInclude: ['WorkSpace Outlet', '30 phần trăm', 'thứ Hai', '300 đô la', 'Route 9', 'workspaceoutlet.com'],
    forbidden: ['Memorial Day', 'standing desks']
  },
  'lr-part4-12': {
    idx: 195, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['CEO'],
    restSha256: 'cc819c5d739482766b47f1821cae2fa0db572b4fcaf609817816d446350316a1',
    ttSha256: 'f42c5057f90fa1ce62e92fff9c1e9e00132946aa8e2a4e494d2ef56d52ee05b1',
    mustInclude: ['18,4 triệu', '14 phần trăm', '90.000', 'thứ Sáu tuần tới'],
    forbidden: ['third-quarter revenue', 'performance bonus']
  },
  'lr-part4-13': {
    idx: 196, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: 'e170aa76325bbd8cfd07064b21a6ae813a192ae69810ad5aa49e114cd602144a',
    ttSha256: '660d243cc26bfe6f5f466c50994906a010e2e630e7c2b2bacfa2e7a133fd9a38',
    mustInclude: ['Harbor Ferry', '1 giờ chiều', 'Đảo Xanh', '2 giờ 30 chiều', 'Quầy vé số 2', '9 giờ sáng mai', 'không mất thêm chi phí'],
    forbidden: ['Green Island', 'Ticket Window']
  },
  'lr-part4-14': {
    idx: 197, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Speaker'],
    restSha256: 'a9b599f1a7d25d3e85cef4bf42ccbde9f6753d16adb552a4b1e5a16381e4c9b1',
    ttSha256: '0e009ed82e548ee32b72c2fe7e7f94a302fdaf95a7411a0bb8a6c50a5bd2bd23',
    mustInclude: ['BrightStar Logistics', 'Hannah', 'Nhân sự', 'sân trong', 'bảng điểm danh'],
    forbidden: ['Human Resources', 'courtyard']
  },
  'lr-part4-15': {
    idx: 198, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Caller'],
    restSha256: '1033201a9603193c07dab48422d728f2c137efaf8723937dc04c189b33079c6f',
    ttSha256: 'b5066d227a5dfe69a8c73b437da9ca48832d4d977b9ddeb202cd15c643681cdd',
    mustInclude: ['Chen', 'Alex', '#4419', 'gigabit', 'chứng chỉ bảo mật mới'],
    forbidden: ['ticket #4419', 'network port']
  },
  'lr-part4-42': {
    idx: 225, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '0c637815f8ec5693e1c5accb568eaec11c964cd69c4cb05990aa980f0a35c71c',
    ttSha256: 'ab3db942790cdf51aab7ae452175205611e07f9277884756f74da153c1d263ec',
    mustInclude: ['BrightSmile', '8 giờ sáng', '6 giờ chiều', '1 giờ chiều', 'phím 1', 'phím 2', '555-0192'],
    forbidden: ['BrightSmile Dental Clinic', 'press 1']
  }
};

function loadRuntimePairFn() {
  const src = fs.readFileSync('assets/js/modules/content.js', 'utf8');
  const start = src.indexOf('function pairTranscriptTranslations(');
  const end = src.indexOf('export async function listeningLoad()', start);
  assert(start >= 0 && end > start, 'Could not locate pairTranscriptTranslations in content.js');
  const fnBody = src.slice(start, end);
  return new Function(`${fnBody}\nreturn pairTranscriptTranslations;`)();
}

function walkFiles(dir) {
  const files = [];
  const walk = cur => {
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      const p = path.join(cur, ent.name);
      if (ent.isDirectory()) walk(p);
      else files.push(p.replace(/\\/g, '/'));
    }
  };
  walk(dir);
  files.sort();
  return files;
}

function dirTreeDouble(dir) {
  const files = walkFiles(dir);
  return {
    count: files.length,
    sha256: sha256(Buffer.from(files.map(f => `${sha256(fs.readFileSync(f))}  ${f}\n`).join('')))
  };
}

function startServer() {
  const root = process.cwd();
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.webmanifest': 'application/manifest+json'
  };
  const srv = http.createServer((req, res) => {
    const clean = (req.url || '/').split('?')[0];
    const rel = clean === '/' ? '/index.html' : clean;
    const fp = path.join(root, rel);
    if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

async function main() {
  const pairTranscriptTranslations = loadRuntimePairFn();
  const lisBuf = fs.readFileSync('data/listening/listening-library.json');
  const lis = JSON.parse(lisBuf.toString('utf8')).listening || [];

  const targetIds = Object.keys(EXPECTED_TARGETS);
  assert.equal(targetIds.length, 17);
  assert.equal(new Set(targetIds).size, 17);

  const viRegex = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

  let p3Count = 0;
  let p4Count = 0;
  let totalTargetSegments = 0;
  let totalTargetQuestions = 0;
  let totalMockFalseOnTargets = 0;
  let totalEngChars = 0;
  let totalViChars = 0;

  // Verify all 17 approved Batch 2 targets strictly
  for (const id of targetIds) {
    const exp = EXPECTED_TARGETS[id];
    const matches = lis.filter(x => x.id === id);
    assert.equal(matches.length, 1, `Expected single occurrence of ${id}, got ${matches.length}`);
    const idx = lis.findIndex(x => x.id === id);
    assert.equal(idx, exp.idx, `${id} passage index moved (${idx} !== ${exp.idx})`);

    const p = matches[0];
    assert.equal(p.part, exp.part, `${id} part changed`);
    assert.equal(p.editorialStatus, undefined, `${id} must remain missing (unset editorialStatus)`);

    if (p.part === 'Part 3') p3Count++;
    else if (p.part === 'Part 4') p4Count++;

    const segs = p.segments || [];
    assert.equal(segs.length, exp.segCount, `${id} segment count changed`);
    assert.deepEqual(segs.map(s => s.speaker), exp.speakers, `${id} speaker labels changed`);
    totalTargetSegments += segs.length;

    const qs = p.questions || [];
    assert.equal(qs.length, exp.qCount, `${id} question count changed`);
    const mockFalse = qs.filter(q => q.mockEligible === false).length;
    assert.equal(mockFalse, exp.mockFalse, `${id} mockEligible:false count changed`);
    totalTargetQuestions += qs.length;
    totalMockFalseOnTargets += mockFalse;

    // Every non-translation field must be byte-identical
    const rest = {};
    for (const [k, v] of Object.entries(p)) {
      if (k !== 'transcriptTranslation') rest[k] = v;
    }
    assert.equal(sha256(Buffer.from(JSON.stringify(rest), 'utf8')), exp.restSha256, `${id} non-translation property mutated`);

    // Vietnamese completeness, factual parity, speaker alignment & runtime pairing
    const tt = String(p.transcriptTranslation || '').trim();
    assert(tt.length > 0, `${id} missing transcriptTranslation`);
    assert(viRegex.test(tt), `${id} missing Vietnamese diacritics`);
    assert.equal(sha256(Buffer.from(p.transcriptTranslation, 'utf8')), exp.ttSha256, `${id} transcriptTranslation hash mismatch`);

    const engLen = segs.map(s => s.text || '').join(' ').length;
    totalEngChars += engLen;
    totalViChars += tt.length;
    const ratio = tt.length / Math.max(1, engLen);
    assert(ratio >= 0.90 && ratio <= 1.50, `${id} unexpected translation/English ratio ${ratio.toFixed(2)}`);

    for (const f of exp.forbidden) {
      assert(!tt.includes(f), `${id} retained forbidden phrase: ${f}`);
    }
    for (const reqStr of exp.mustInclude) {
      assert(tt.includes(reqStr), `${id} missing required factual entity/detail: ${reqStr}`);
    }

    const paired = pairTranscriptTranslations(segs, tt);
    assert.equal(paired.length, segs.length, `${id} pairTranscriptTranslations length mismatch`);
    if (segs.length > 1) {
      const splitCount = tt.split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(Boolean).length;
      assert.equal(splitCount, segs.length, `${id} did not use clean sentence-per-segment alignment`);
    }
    for (let i = 0; i < segs.length; i++) {
      assert(paired[i] && paired[i].trim().length > 20, `${id} segment ${i + 1} paired translation missing or too short`);
      assert(viRegex.test(paired[i]), `${id} segment ${i + 1} missing Vietnamese text`);
      if (p.part === 'Part 3') {
        const expectedPrefix = segs[i].speaker === 'Man' ? 'Nam:' : 'Nữ:';
        assert(paired[i].startsWith(expectedPrefix), `${id} segment ${i + 1} speaker prefix mismatch (${expectedPrefix})`);
      }
    }
  }
  assert.equal(p3Count, 5);
  assert.equal(p4Count, 12);
  assert.equal(totalTargetSegments, 30);
  assert.equal(totalTargetQuestions, 51);
  assert.equal(totalMockFalseOnTargets, 0);
  assert.equal(totalEngChars, 5414);

  // Global counts & immutability of all 297 non-(Batch 1/Batch 2) passages
  assert.equal(lis.length, 337);
  let totalQ = 0, totalSeg = 0, qOnly = 0, pOnly = 0, hasQId = 0, missingQId = 0;
  const counts = { approved: 0, verified: 0, reserve: 0, missing: 0, quarantined: 0, other: 0 };
  for (const r of lis) {
    const st = typeof r.editorialStatus === 'string' ? r.editorialStatus.trim() : '';
    if (!st) counts.missing++;
    else if (st === 'approved') counts.approved++;
    else if (st === 'verified') counts.verified++;
    else if (st === 'reserve-pending-independent-review') counts.reserve++;
    else if (st === 'archived-duplicate') counts.quarantined++;
    else counts.other++;
    totalSeg += (r.segments || []).length;
    for (const q of (r.questions || [])) {
      totalQ++;
      if (q && typeof q.id === 'string' && q.id.trim()) hasQId++;
      else missingQId++;
      if (Object.prototype.hasOwnProperty.call(q, 'question')) qOnly++;
      else if (Object.prototype.hasOwnProperty.call(q, 'prompt')) pOnly++;
    }
  }
  assert.equal(totalQ, 710);
  assert.equal(totalSeg, 647);
  assert.equal(qOnly, 705);
  assert.equal(pOnly, 5);
  assert.equal(hasQId, 46);
  assert.equal(missingQId, 664);
  assert.deepEqual(counts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });

  const targetSet = new Set(targetIds);
  const nonBatch1Or2 = lis.filter(p => !targetSet.has(p.id) && !WS_J_BATCH1_TARGET_IDS.has(p.id) && !WS_F_BATCH1_TARGET_IDS.has(p.id) && !WS_F_BATCH2_TARGET_IDS.has(p.id) && !WS_F_BATCH3_TARGET_IDS.has(p.id) && !WS_F_BATCH4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonBatch1Or2.length, EXPECTED_NON_BATCH1_OR_2_COUNT);
  assert.equal(
    sha256(Buffer.from(nonBatch1Or2.map(p => JSON.stringify(p)).join('\n'), 'utf8')),
    EXPECTED_NON_BATCH1_OR_2_DIGEST,
    'Non-(Batch 1/Batch 2) Listening passages mutated'
  );

  // Checksums, manifest 88/88 & protected media
  const lisSha1 = sha1(lisBuf);
  const lisSha256 = sha256(lisBuf);
  assert.equal(lisSha1, EXPECTED_MANIFEST_SHA1);
  assert.equal(lisSha256, EXPECTED_MANIFEST_SHA256);

  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  assert.equal(manifest.version, '2.96.6');
  assert.equal(Object.keys(manifest.integrity || {}).length, 88);
  assert.equal(manifest.integrity['data/listening/listening-library.json'], lisSha1);
  for (const [rel, exp] of Object.entries(manifest.integrity)) {
    assert.equal(sha1(fs.readFileSync(rel)), exp, `Manifest mismatch for ${rel}`);
  }

  const dataTree = dirTreeDouble('data');
  assert.equal(dataTree.count, 89);
  assert.equal(dataTree.sha256, EXPECTED_DATA_AGG_SHA256);

  const assetsTree = dirTreeDouble('assets/listening');
  assert.equal(assetsTree.count, 13);
  assert.equal(assetsTree.sha256, EXPECTED_ASSETS_SHA256);

  // Browser runtime check (release allowlist = 0 eligible, library loads cleanly)
  const { srv, port } = await startServer();
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});
    const ctx = await browser.newContext();
    const pg = await ctx.newPage();
    await pg.goto(`http://127.0.0.1:${port}/index.html#/data`);
    await pg.waitForLoadState('domcontentloaded');

    const rtCheck = await pg.evaluate(async (ids) => {
      const { LISTENING_RELEASE_STATUSES, isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
      const { listeningLibrary } = await import('./assets/js/data/loader.js');
      const lib = await listeningLibrary();
      const loadedTargets = ids.filter(id => lib.some(p => p.id === id && typeof p.transcriptTranslation === 'string' && p.transcriptTranslation.length > 100)).length;
      return {
        allowlist: [...LISTENING_RELEASE_STATUSES].sort(),
        eligibleCount: lib.filter(isListeningReleaseEligible).length,
        loadedTargets
      };
    }, targetIds);

    assert.deepEqual(rtCheck.allowlist, ['approved', 'verified']);
    assert.equal(rtCheck.eligibleCount, 0);
    assert.equal(rtCheck.loadedTargets, 17);
    await ctx.close();
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log(JSON.stringify({
    status: 'PASS',
    targetsVerified: 17,
    partBreakdown: { part3: p3Count, part4: p4Count },
    targetSegmentsAligned: totalTargetSegments,
    targetQuestionsUnchanged: totalTargetQuestions,
    targetMockFalsePreserved: totalMockFalseOnTargets,
    totalEngChars,
    totalViChars,
    nonBatch1Or2Verified: EXPECTED_NON_BATCH1_OR_2_COUNT,
    manifestSha1: lisSha1,
    listeningSha256: lisSha256,
    dataAggregateSha256: dataTree.sha256,
    protectedMediaSha256: assetsTree.sha256,
    manifestEntriesOk: 88,
    eligibleCount: 0
  }));
}

main().catch(err => {
  console.error('PHASE_6C_3_4_6_WSJ_BATCH2_FAIL', err);
  process.exit(1);
});
