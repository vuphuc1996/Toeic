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
const EXPECTED_NON_TARGET_COUNT = 188;
const EXPECTED_NON_TARGET_DIGEST = 'bc82feee2f6a2e4f6b9738bec8ca0e9ade53cd9290f1c95ae6f6289af7947d23';
const EXPECTED_ASSETS_SHA256 = 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1';
const EXPECTED_DATA_AGG_SHA256 = '1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a';

const EXPECTED_TARGETS = {
  'part3-budget-review': {
    idx: 10, part: 'Part 3', group: 'A', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: '655a7f23454fa04ee7b37179f10f72c65ff13a96e18be4d59ac4bb8fadf5d330',
    ttSha256: '0ef40c75e475089693c3441289480aebf2fb5ec1ea12aca3c7f3ff8378ab21d6',
    mustInclude: ['12%', 'thứ Năm', 'bảng tính'],
    forbidden: ['Hội thoại/thông báo tiếng Anh']
  },
  'part3-interview-arrangement': {
    idx: 11, part: 'Part 3', group: 'A', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: '28a063b0d10b0548b142a8424989d3eb10348a533a0405a57f7465dc623ee9ee',
    ttSha256: '047ccd02c6f6d540752e3f43e6969b844b0a30665d51486c49bda9b1d0e548a8',
    mustInclude: ['điều phối viên vận hành', 'thứ Tư', '2 giờ 30 chiều', 'chứng chỉ chuyên môn', 'email'],
    forbidden: ['Hội thoại/thông báo tiếng Anh']
  },
  'part3-software-upgrade': {
    idx: 12, part: 'Part 3', group: 'A', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: 'feb50ddbbba3693385e78079b6b2f6b648aaddd6a76aecf1cf18a31b35748dc3',
    ttSha256: 'df25bee11a0e16827a219eb62adcb9f7f70ac2aeae7f5dccb21d2bc4a4367af7',
    mustInclude: ['không thể', 'thứ Bảy', 'ngoại tuyến', 'sáng thứ Hai', 'bản giấy'],
    forbidden: ['Hội thoại/thông báo tiếng Anh']
  },
  'part4-safety-announcement': {
    idx: 13, part: 'Part 4', group: 'A', segCount: 2, qCount: 5, mockFalse: 2,
    speakers: ['Announcer', 'Announcer'],
    restSha256: '2deb8d249ef413a157d35180a7554faac73827368a1bd8412fa6250a36cfa203',
    ttSha256: 'f9484450e99422eedc3914f1efcd3a6c3cf66f462b083476a6342bbcea993849',
    mustInclude: ['phía Đông', 'trừ khi', '11 giờ 30 sáng', 'quầy lễ tân'],
    forbidden: ['Hội thoại/thông báo tiếng Anh']
  },
  'part4-product-launch': {
    idx: 14, part: 'Part 4', group: 'A', segCount: 2, qCount: 5, mockFalse: 2,
    speakers: ['Speaker', 'Speaker'],
    restSha256: '86c4a9d368c451e4734ef02f69c95c199f98660b62e8927f963dea0b97b91770',
    ttSha256: 'e7a8bcb459f61182182bf467f09786d524e644192aa7605dce1ef1126ee25043',
    mustInclude: ['thứ Hai đầu tiên của tháng tới', 'ngày 26', 'nhóm triển khai'],
    forbidden: ['Hội thoại/thông báo tiếng Anh']
  },
  'part3-shipping-delay': {
    idx: 3, part: 'Part 3', group: 'B', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: 'af0f53f0e5d805e2b05b581e783d591c0c1eb1f2393434a8516f261c99b193aa',
    ttSha256: '3ebd1b32b7651127a59ad3faec62f480db739c8cec3b8da404d5b4be18cca3b0',
    mustInclude: ['5842', 'thứ Sáu', 'kho địa phương'],
    forbidden: ['Người phụ nữ gọi về đơn hàng 5842']
  },
  'part3-business-trip': {
    idx: 4, part: 'Part 3', group: 'B', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: 'cb005ba0872f56977afbb6b2b4e10e75fa5ff179d75a6842da5aed22d67a1047',
    ttSha256: 'a2ae0d8de87d92d39822a51d3f621247171ac4b126ad1521767d25cedfe3a646',
    mustInclude: ['Singapore', 'hai dãy nhà', 'mỗi giờ', 'hai phòng'],
    forbidden: ['Hai đồng nghiệp chuẩn bị chuyến công tác']
  },
  'part3-interview-schedule': {
    idx: 5, part: 'Part 3', group: 'B', segCount: 5, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man', 'Woman'],
    restSha256: 'c8109e33f4b22c97465c4de07d36a2e6794c91d6cfd72a0d69a55e9ed8bfea74',
    ttSha256: 'f29a50aa1122334fd881144c8ca8b4b1d71d1e15500051ffcfbe4afb3a601571',
    mustInclude: ['Maya', 'thứ Năm', '10 giờ thứ Sáu', 'chứng chỉ'],
    forbidden: ['Nhân viên nhân sự gọi để đổi lịch phỏng vấn']
  },
  'part3-invoice-error': {
    idx: 6, part: 'Part 3', group: 'B', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: '8c0f649cf5e834dffd3ec3b466329d33cd01a2428aecf3756e016fa1b328fe59',
    ttSha256: '8b853729d7e9f931e0e5d5fc8dfbaa544bb393057243eb71348f66f0eb7fac82',
    mustInclude: ['Northstar Supplies', 'hai lần', 'cuối tuần'],
    forbidden: ['Người đàn ông phát hiện tổng hóa đơn']
  },
  'part3-facility-repair': {
    idx: 7, part: 'Part 3', group: 'B', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: '71f8bd67ba08eed80b5477b67ad6349649bd9178520ffc077ffa2fafa4e71422',
    ttSha256: '02268f1db96ce03ce68a2db507e797dde0461f2b6e7b383beffaaf9784061eb9',
    mustInclude: ['Phòng họp A', 'tháng trước', 'Ngày mai', 'chiều nay'],
    forbidden: ['Người phụ nữ báo máy điều hòa ở Phòng họp A phát tiếng ồn.']
  },
  'part3-client-presentation': {
    idx: 46, part: 'Part 3', group: 'B', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: '461490bad62a9cdbc34fd857ad234b4901816582a38bda00c33e48e41f4b3e05',
    ttSha256: '61b2ae8b9f579a07bd8ded0379f9ff15ba86842c2e88d71e6c1a39de38cfcc56',
    mustInclude: ['Westbridge', 'Logistics', '3 giờ hôm nay', 'quý trước'],
    forbidden: ['Hai đồng nghiệp chuẩn bị bài thuyết trình']
  },
  'part3-procurement-quotation': {
    idx: 47, part: 'Part 3', group: 'B', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: 'ca2f3a92b49dfe73f3088e12668b9447fd5cedb95a3697be2750d2246605fa0e',
    ttSha256: '1601556583670482b60c4159419e452bde45d07a3859d8cb81490d3df6ce5ba0',
    mustInclude: ['12 màn hình', 'thứ Ba tuần tới', 'chiều nay'],
    forbidden: ['Nhân viên mua sắm trao đổi về báo giá']
  },
  'part3-hotel-reservation': {
    idx: 48, part: 'Part 3', group: 'B', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: 'c6beccbcd52920ac07c4ae2c25d8d0fd4119597e601f085a531008ecf3802f70',
    ttSha256: 'c1c07dac66fed7a09ddc4c085d98ceaa1f29952f151d44ae612d02957589efbc',
    mustInclude: ['Alvarez', 'tối thứ Năm', '2 giờ chiều', 'email'],
    forbidden: ['Người phụ nữ gọi để gia hạn phòng']
  },
  'part3-marketing-campaign': {
    idx: 49, part: 'Part 3', group: 'B', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: '4cb8f67d34c6760f86b8e73bd4bd74d029d33d179b60e8ca77814656f54c2f79',
    ttSha256: '4b471ff3f7f74f39fd88f2945b04470c99f1e8ed40c670894844a9c5bf997b38',
    mustInclude: ['mùng 1 tháng tới', 'miền Bắc', 'trưa mai', 'trước giờ ăn trưa'],
    forbidden: ['Hai nhân viên điều phối chiến dịch']
  },
  'part3-elevator-maintenance': {
    idx: 50, part: 'Part 3', group: 'B', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: '6c799e1d4bdfeb4f09f0173158370d826218ad275dce3929493945e7cb4eaab5',
    ttSha256: '3bae4b775983ef25dc261293a7c238e90bcb79f19c01c7896ed88f0d5988370d',
    mustInclude: ['bốn giờ', 'thứ Tư', 'sáng sớm thứ Năm', 'hai cửa thang máy'],
    forbidden: ['Ban quản lý tòa nhà đã duyệt việc kiểm tra thang máy. Nhà thầu']
  },
  'part4-office-announcement': {
    idx: 8, part: 'Part 4', group: 'B', segCount: 1, qCount: 4, mockFalse: 1,
    speakers: ['Announcer'],
    restSha256: 'a579d64cfb69bdc72ab17b0b4d8a2be73ef1cf6f788ab38ea729a61884667891',
    ttSha256: 'c523c7fe1ace2b3f87a829817afcdf359b6527d0224aac649144b69ba71a1941',
    mustInclude: ['tầng bốn', 'chiều thứ Sáu', 'cơ sở vật chất', 'hợp tác'],
    forbidden: ['Thông báo cho biết bộ phận chăm sóc khách hàng']
  },
  'part4-conference-update': {
    idx: 9, part: 'Part 4', group: 'B', segCount: 1, qCount: 4, mockFalse: 1,
    speakers: ['Presenter'],
    restSha256: '604dad0f1fa3dff99748ab767eed9cd6614f1f0b81d85406a0424afc5b37bbd7',
    ttSha256: '3b050d6fd77be3210a63f544a61370bf10c1c05e47002f16cbad99b928078d65',
    mustInclude: ['8 giờ 30', '9 giờ', 'Phòng 204', 'Phòng 310', '15 phút'],
    forbidden: ['Người thuyết trình cập nhật lịch hội nghị']
  },
  'part4-quarterly-town-hall': {
    idx: 51, part: 'Part 4', group: 'B', segCount: 1, qCount: 4, mockFalse: 1,
    speakers: ['Announcer'],
    restSha256: '333db31bd9f2f62e986c1b843fc2dc47f51b0946c51f956678e2a7a7d797cd95',
    ttSha256: '857309ed4e6105cd00de407c14d6fbac27088c6e92f2508fbeceb9cf740b1460',
    mustInclude: ['10 giờ sáng', 'chiều thứ Năm', 'Bản ghi hình', 'không thể tham dự'],
    forbidden: ['Cuộc họp toàn thể hằng quý diễn ra lúc 10 giờ sáng']
  },
  'part4-customer-voicemail': {
    idx: 52, part: 'Part 4', group: 'B', segCount: 1, qCount: 4, mockFalse: 1,
    speakers: ['Woman'],
    restSha256: 'f55d2934bc6a3511432dd2abbf54c8c35fb29325fd9a5a7e3db2db50a9b9d04a',
    ttSha256: '093504e05060ed9899897e8c32178b44ce353fe1a50df1a23dde78d5d726e594',
    mustInclude: ['Natalie Brooks', 'Greenway Design', 'G-2084', '4 giờ chiều'],
    forbidden: ['Natalie Brooks gọi về đơn hàng G-2084.']
  },
  'part4-warehouse-safety-briefing': {
    idx: 53, part: 'Part 4', group: 'B', segCount: 1, qCount: 4, mockFalse: 1,
    speakers: ['Supervisor'],
    restSha256: '2967e4718d91fe1eaab9ee4b26be300bb8f22fb331ea90aed4825bd5c659065a',
    ttSha256: '14c7a18cfcfb40b37790fce0b93be7f1a1d0ac82c85205353aa0efa85f5312ca',
    mustInclude: ['tường phía Tây', 'màu vàng', 'Không để', 'mỗi lối vào'],
    forbidden: ['Quản lý nhắc nhân viên về quy định giao thông']
  },
  'part4-training-registration': {
    idx: 54, part: 'Part 4', group: 'B', segCount: 1, qCount: 4, mockFalse: 1,
    speakers: ['Announcer'],
    restSha256: 'fdaecf94f65759a65cca3572932aac26e765d03659dac468886f7295b845c6a3',
    ttSha256: '10ad6015e6506cd4c705ae673ed1b2781b53bd4beb15fbfed5791a02660e6006',
    mustInclude: ['8 tháng 10', 'tối đa bốn', '25 tháng 9', 'hai ngày làm việc'],
    forbidden: ['Đăng ký mở cho hội thảo giao tiếp khách hàng ngày 8 tháng 10. Hội thảo nửa ngày']
  },
  'part4-travel-service-update': {
    idx: 55, part: 'Part 4', group: 'B', segCount: 1, qCount: 4, mockFalse: 1,
    speakers: ['Announcer'],
    restSha256: '29b65b7521b2cf4361a138e1afcf14e95fd9bfe222f7d858aadf1d1a7f94e9a0',
    ttSha256: '41af8b6b5b69fc0e6044bb71c7634e04b3846118314b3345074d784ffbcf0424',
    mustInclude: ['cổng phía Bắc', '5 giờ 45 sáng', 'mười phút', 'thẻ nhân viên'],
    forbidden: ['Dịch vụ xe đưa đón sân bay ngày mai đổi điểm khởi hành']
  },
  'part4-quarterly-inventory-report': {
    idx: 56, part: 'Part 4', group: 'B', segCount: 1, qCount: 5, mockFalse: 2,
    speakers: ['Manager'],
    restSha256: 'e2bc95925ee37f8ad5eda4b5afdc5d0a82ac4954e3613512477314dc7ebda8d2',
    ttSha256: '0fb6e0e8da1db233fa6d0b15653379bbef10934c56394ff00f9346f8888d81da',
    mustInclude: ['3 tháng 11', '6 tháng 11', 'không tự tạo mã mới', 'cột nhận xét', 'hằng tháng'],
    forbidden: ['Đợt kiểm kê quý bắt đầu ngày 3 tháng 11;']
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
  assert.equal(targetIds.length, 23);
  assert.equal(new Set(targetIds).size, 23);

  const viRegex = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

  let p3Count = 0;
  let p4Count = 0;
  let totalTargetSegments = 0;
  let totalTargetQuestions = 0;
  let totalMockFalseOnTargets = 0;

  // 1-14: Verify all 23 approved targets strictly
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

    // 14: Every non-translation field must be byte-identical
    const rest = {};
    for (const [k, v] of Object.entries(p)) {
      if (k !== 'transcriptTranslation') rest[k] = v;
    }
    assert.equal(sha256(Buffer.from(JSON.stringify(rest), 'utf8')), exp.restSha256, `${id} non-translation property mutated`);

    // 5-12: Vietnamese completeness, runtime pairing, speaker alignment, entity parity
    const tt = String(p.transcriptTranslation || '').trim();
    assert(tt.length > 0, `${id} missing transcriptTranslation`);
    assert(viRegex.test(tt), `${id} missing Vietnamese diacritics`);
    assert.equal(sha256(Buffer.from(p.transcriptTranslation, 'utf8')), exp.ttSha256, `${id} transcriptTranslation hash mismatch`);

    const engLen = segs.map(s => s.text || '').join(' ').length;
    const ratio = tt.length / Math.max(1, engLen);
    assert(ratio >= 0.90 && ratio <= 1.35, `${id} unexpected translation/English ratio ${ratio.toFixed(2)}`);

    for (const f of exp.forbidden) {
      assert(!tt.includes(f), `${id} retained forbidden placeholder/summary phrase: ${f}`);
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
  assert.equal(p3Count, 13);
  assert.equal(p4Count, 10);
  assert.equal(totalTargetSegments, 65);
  assert.equal(totalTargetQuestions, 82);
  assert.equal(totalMockFalseOnTargets, 13);

  // Global counts & non-target immutability (15-17)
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
  const nonTargets = lis.filter(p => !targetSet.has(p.id) && !WS_F_BATCH1_TARGET_IDS.has(p.id) && !WS_F_BATCH2_TARGET_IDS.has(p.id) && !WS_F_BATCH3_TARGET_IDS.has(p.id) && !WS_F_BATCH4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonTargets.length, EXPECTED_NON_TARGET_COUNT);
  assert.equal(
    sha256(Buffer.from(nonTargets.map(p => JSON.stringify(p)).join('\n'), 'utf8')),
    EXPECTED_NON_TARGET_DIGEST,
    'Non-target Listening passages mutated'
  );

  // 18-19: Checksums, manifest 88/88 & protected media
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
    assert.equal(rtCheck.loadedTargets, 23);
    await ctx.close();
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log(JSON.stringify({
    status: 'PASS',
    targetsVerified: 23,
    partBreakdown: { part3: p3Count, part4: p4Count },
    targetSegmentsAligned: totalTargetSegments,
    targetQuestionsUnchanged: totalTargetQuestions,
    targetMockFalsePreserved: totalMockFalseOnTargets,
    nonTargetsVerified: EXPECTED_NON_TARGET_COUNT,
    manifestSha1: lisSha1,
    listeningSha256: lisSha256,
    dataAggregateSha256: dataTree.sha256,
    protectedMediaSha256: assetsTree.sha256,
    manifestEntriesOk: 88,
    eligibleCount: 0
  }));
}

main().catch(err => {
  console.error('PHASE_6C_3_4_4_WSJ_BATCH1_FAIL', err);
  process.exit(1);
});
