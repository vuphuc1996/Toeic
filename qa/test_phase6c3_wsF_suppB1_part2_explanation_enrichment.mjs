import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');

const stripKeys = (obj, keys) => {
  const out = {};
  for (const k of Object.keys(obj)) {
    if (!keys.includes(k)) out[k] = obj[k];
  }
  return out;
};

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules') continue;
    const fp = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(fp, out);
    else out.push(fp.split(path.sep).join('/'));
  }
  return out;
}

function dirTreeDouble(dir) {
  const files = walk(dir).sort();
  const text = files.map(f => `${sha256(fs.readFileSync(f))}  ${f}`).join('\n') + '\n';
  return { count: files.length, sha256: sha256(Buffer.from(text, 'utf8')) };
}

const EXPECTED_MANIFEST_VERSION = '2.96.6';
const EXPECTED_MANIFEST_SHA1 = '4cae3f84a52b658cce25d2c8868cea9659c1dda3';
const EXPECTED_MANIFEST_SHA256 = '23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359';
const EXPECTED_DATA_AGG_SHA256 = '1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a';
const EXPECTED_ASSETS_SHA256 = 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1';

const WS_F_SUPP_B2_TARGET_IDS = new Set([
  "mega-part3-02","mega-part3-03","mega-part3-04","lr-part3-05","lr-part3-06","lr-part3-07","lr-part3-08","lr-part3-09","lr-part3-10","lr-part3-11","lr-part3-12","lr-part3-13","lr-part3-14"
]);
const WS_F_SUPP_B3_TARGET_IDS = new Set(["lr-part3-550-01","lr-part3-550-02","lr-part3-550-03","lr-part3-550-04","lr-part3-550-05","lr-part3-550-06","lr-part3-550-07","lr-part3-550-08","lr-part3-550-09","lr-part3-550-10"]);
const WS_F_SUPP_B4_TARGET_IDS = new Set(["mega-part4-01","mega-part4-02","mega-part4-03","mega-part4-04","lr-part4-05","lr-part4-07","lr-part4-08","lr-part4-09","lr-part4-10","lr-part4-11","lr-part4-12","lr-part4-13","lr-part4-14","lr-part4-15"]);
const WS_F_SUPP_B5_TARGET_IDS = new Set(["lr-part4-550-01","lr-part4-550-02","lr-part4-550-03","lr-part4-550-05","lr-part4-550-06","lr-part4-550-07","lr-part4-550-08"]);
const EXPECTED_NON_TARGET_COUNT = 269;
const EXPECTED_NON_TARGET_DIGEST = 'e937bb40b059a72d761a9f7d08a752d683fbdbd545b7e9af80c822af108c3e88';

// Strictly excluded records (must remain byte-identical)
const EXPECTED_LR_PART2_18_SHA256 = '757d7de5d3df67a4eb2f7f70edee7121cb30a611dc6324c913cb4e53199785ed';
const EXPECTED_LR_PART2_56_SHA256 = 'fc78696d8136319185199619cb7f7a69236157da9c95043d3f57f5e5c58f1cae';

// Exact 23 supplementary t69 Part 2 F2 IDs
const T69_TARGET_IDS = [
  'lr-part2-20', 'lr-part2-26', 'lr-part2-28', 'lr-part2-31', 'lr-part2-32',
  'lr-part2-35', 'lr-part2-41', 'lr-part2-42', 'lr-part2-43', 'lr-part2-45',
  'lr-part2-46', 'lr-part2-51', 'lr-part2-52', 'lr-part2-53', 'lr-part2-55',
  'lr-part2-59', 'lr-part2-62', 'lr-part2-63', 'lr-part2-550-02', 'lr-part2-550-03',
  'lr-part2-550-04', 'lr-part2-550-09', 'lr-part2-550-12'
];

// Standalone DEC-03 ID (NOT a t69 member)
const DEC03_TARGET_IDS = ['lr-part2-50'];

const ALL_TARGET_IDS = [...T69_TARGET_IDS, ...DEC03_TARGET_IDS];

const FORBIDDEN_ADDED_KEYS = [
  'evidenceText',
  'optionExplanations',
  'choiceExplanations',
  'answerExplanation',
  'rationale',
  'mockEligible'
];

const EXPECTED_TARGETS = {
  'lr-part2-20': {
    idx: 184, lineage: 't69', answerIndex: 0,
    origExpl: "'How long' hỏi khoảng thời gian → 'Roughly forty-five minutes.'",
    explSha256: 'cdffdfc70c44401c7ad2535b8019490174513990c02061a6f0401e1b208ccc93',
    restPSha256: 'f0fd3f3af446b447a585eec7820919d4797c14c26a6d4c25d13d29c45d8dd066',
    restQSha256: '32cae637cd6a1b1f5e9d3489eee162baa267037295e5ce5fc7fcee358b1e3762',
    correctChoiceSha256: '672bded225b6364f680fbff2abe1478c63505cb849fd2d6e75e0028f88271de1',
    qKeys: ['question', 'choices', 'answerIndex', 'choiceIds', 'explanation'],
    requiredCues: ['How long', 'Roughly forty-five minutes.', 'At 6:00 A.M. Sunday.', 'In the server room.']
  },
  'lr-part2-26': {
    idx: 202, lineage: 't69', answerIndex: 0,
    origExpl: "'How long' → khoảng thời gian 'for two years'.",
    explSha256: 'd5574ef3406309d9b5743e0f3b5dd30e3c7605192e40df89bc446d4396ae7306',
    restPSha256: '97845823d946a89265802157c9fd585ca0b7ee6f2f5230e0c12faaeb725e509b',
    restQSha256: 'e1831c06e3f9537241bf898f1fafbc67f3d61da6700e939083a8302ff7159d02',
    correctChoiceSha256: '3930842281caf45fa148310c8a35cff9b3078ac6db6f663c2988359821111074',
    qKeys: ['question', 'choices', 'answerIndex', 'choiceIds', 'explanation'],
    requiredCues: ['How long', 'It covers parts for two years.', 'customer service desk', 'Yes, keep your receipt.']
  },
  'lr-part2-28': {
    idx: 204, lineage: 't69', answerIndex: 0,
    origExpl: "'When' → thời điểm 'Right after the keynote speech.'",
    explSha256: 'ca9e915868ef1623c0e923c643196c5bef9b1806a007d5453c7dd210d1cca008',
    restPSha256: '6ad6c66d852d24a80f9e8a96a72fa607ad66335d7fae41864ea4d607be35124d',
    restQSha256: 'b5845b22b9c6a015f34c81f62f929d4174328e00c6d9ca7b9a78a1ab5484a8db',
    correctChoiceSha256: 'c5f11cb8b7a345323b7d2ccb90032ab876945c3a12c22e05460d3f00460696ed',
    qKeys: ['question', 'choices', 'answerIndex', 'choiceIds', 'explanation'],
    requiredCues: ['When', 'Right after the keynote speech.', 'Black coffee, please.', 'lặp từ khóa "coffee"']
  },
  'lr-part2-31': {
    idx: 207, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'When' -> đáp án chỉ thời gian.",
    explSha256: '47402f4adb7aad25d7205cb5ee86b69cb1cf3d43f12b7a73d0b85d13c5523ccc',
    restPSha256: 'a1924520cc4479e3df8b3a904ae2124821e519f72e74e046cd5171689e5ec76b',
    restQSha256: '2091c950d44883549807ef52c1a41e798b0d9c0f9c648c65a768cf260ab388bd',
    correctChoiceSha256: '904bddd9529948e7ec67bd9d21aebb0881d4e7c3630e0101123ce2d65609a28c',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['When', 'Next Tuesday at 10:00 a.m.', 'In the main conference room.', 'Yes, I reviewed it.']
  },
  'lr-part2-32': {
    idx: 208, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Where' -> đáp án chỉ vị trí.",
    explSha256: '11d67a810b99dc94c69b24d1facf20e83aa1f28c9f253d4b46c88d495e85b5cf',
    restPSha256: '5267746a8a4e713babcce6b67a473e9b8ebdba610afcca4236daa9e86b9f5141',
    restQSha256: '9e6248271316a41c38c246835c6c53068ec00ee0011da207a12cf6250a5748bd',
    correctChoiceSha256: 'b27562c2eb7e615876b9a9baddd6232648fa8a2fc401679e9a2db4af1378b884',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Where', 'On the top shelf in Room 204.', 'About twenty cartridges.', 'They were delivered Monday.']
  },
  'lr-part2-35': {
    idx: 211, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Why' -> 'Because of...'",
    explSha256: '33787cf7fd0cc9a69dff94ef2d1bbab47a87f05567167ef88b7bec9ebe580bb8',
    restPSha256: 'af44f5bcf999992e035c76d3090c50a8545860eeb8bb3b1e6ffa7e40d722925c',
    restQSha256: '024c72e030b182b828ae92415eed79e35d0dc4e47ba13b43d1985467a3873c08',
    correctChoiceSha256: '5c391569864618416fdc1a762852fc7b85eabf446c803c17a5cf62f94eec880b',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Why', 'Because of fog at the port.', 'To the Osaka warehouse.', 'Around four hundred boxes.']
  },
  'lr-part2-41': {
    idx: 230, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Who' -> tên người và bộ phận.",
    explSha256: '5fec16dca6a01d4cbbc46dcef4c195ca8fe5c0a634fae5859ff8fd2afb80ff1f',
    restPSha256: 'b945be195b3348f910422caff225eb9de7a9d21ed9722d61dd6f86f7569f4d95',
    restQSha256: 'd6b41e15c746d9eb4e3c02f04261d5b56d24cdcdd00fa9fb30a52c8d69521df2',
    correctChoiceSha256: '1a770d89067fee7d905612c4f68ff1931e255034ad60cbf851f58eae7bf43657',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Who', 'That would be Kevin in Admin.', 'Every Monday morning.', 'Yes, we ordered paper.']
  },
  'lr-part2-42': {
    idx: 231, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'How much' -> đáp án giá tiền.",
    explSha256: '2ea89b1504861cf894efacdefda66a9c133b5618a1bfb856245e7daf3ea7918f',
    restPSha256: 'c0912a7edd9ff9c59827c0b726c2ee468f2d0f18d29e23ebfeb1482b57e4aa58',
    restQSha256: '0842f6cfeaea26c7130459bcc18f638482a21a053233ad722db2089cca85b2ec',
    correctChoiceSha256: '2a4233de0a7c6a159ca0635c733d0c9dfdcd4f14c097020981dc2e86012757eb',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['How much', 'About four hundred dollars each.', 'On the second floor.', 'They arrived yesterday.']
  },
  'lr-part2-43': {
    idx: 232, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Which gate' -> số cổng 'Gate 22B'.",
    explSha256: '96a3befd0b2842f1a40eb80288bd39a658a080fb6a21c181283d950128861c38',
    restPSha256: '46010b2cc15e5c640a92d6288e7cbed749405a643200d201a4d84bb081da8e0b',
    restQSha256: '17100505952c77b76e1943bfa44e028b78e2c6c09433a93b48bf41f71c5555fa',
    correctChoiceSha256: 'e296d8b1b01cdfbf8485f5a933460a88f87fb0d41c56ee35047a34327f7fe7cd',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Which gate', 'Gate 22B, down the hall.', 'At 11:45 a.m.', "Yes, it's a direct flight."]
  },
  'lr-part2-45': {
    idx: 234, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'When' -> mốc thời gian.",
    explSha256: 'a77019b0379e1fa9d97b52f0611dc5c1d4430d3667fcc8bba38f77240f4f29a7',
    restPSha256: '11d6d714e6f47695f511cbe678ea6bea541888c0b5b355e648c91b8bf8c3a6d3',
    restQSha256: '3fd9f84c79bcc99bf5d759feec864fa43e25b6681b931f9a33f64fd4903f89f6',
    correctChoiceSha256: 'f8d3f440d8b711400e43787ae439e14c57b27d1d55ae019a8cbc86a716b895a3',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['When', "By five o'clock this afternoon.", 'Mr. Sato prepared it.', 'For the marketing team.']
  },
  'lr-part2-46': {
    idx: 235, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Why' -> nêu lý do.",
    explSha256: 'abf8c25bdc320dc36225922bcdae0dca06f1a0cc847dc6e42c18aa626f2bfcf0',
    restPSha256: 'a9e095c52458d18838ee5ea7d615933440b9707a0a2f797e91957191c1bb6b0b',
    restQSha256: 'b0b571e9c950d2f2bc270bdee0d4eef7469edd5bf2df730ac599504b2c07c8a4',
    correctChoiceSha256: 'c5f5a69633f5e73b2b08cfa5dc0f9e8fa8b19d67f97fcb58d6cc46c3ddc4ba2a',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Why', "They're repaving the surface.", 'Near the main entrance.', 'Only for staff members.']
  },
  'lr-part2-51': {
    idx: 255, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'When' -> giờ khởi hành.",
    explSha256: '0fcfe2a114c7af3caf300d1e78ce9a2b33279027363f04e5ec9e427f91038a71',
    restPSha256: '908da7921612877f1963a4745e72b5052cb6ed93a67676daad44a616e723f972',
    restQSha256: 'cb541c60c7d32926d3aa1b6737b39b205ae99abb0bf1d57af640e22b96c5a608',
    correctChoiceSha256: '45507935253ee13396ebad4d93e300a139b4335a8defdb5f1aa3678e24622e68',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['When', 'At six-thirty from the main lobby.', 'About forty minutes.', "Yes, it's complimentary."]
  },
  'lr-part2-52': {
    idx: 256, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Where' -> vị trí cụ thể.",
    explSha256: '80bc7883015feb3d041cefdcb67ed423c3694d326a9ee19dd3b883173f6c8fee',
    restPSha256: '86efcd71a5291f5616ddc83336f04ad16484d22a6e4ad42efd386840e8b708f8',
    restQSha256: '5591148b84bf73b094d3a9fe867e0007eca3d808b3bf36822d6f340108e0a890',
    correctChoiceSha256: 'c42c9a85b17aba0262b808e03dee73bf019c1e9813d038d11b8038a6f2b8ad50',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Where', 'In the blue tray on my desk.', "Before five o'clock.", 'We ordered fifty units.']
  },
  'lr-part2-53': {
    idx: 257, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Who' -> chức danh/người.",
    explSha256: '4c24e3788561f99a459f78f7003b3189daa22e3ea44c168f3221adc0a45fbe80',
    restPSha256: '6f70642002b5e28eed1f8d1eac118ef8f191d439ca186c32e84ac4eb3f30de80',
    restQSha256: '89e83df79e58d582d5067737e8a91d8933831172679a751c099e67cda17bb637',
    correctChoiceSha256: '542b8c6fbdb1dcbf04db865063b8392ba3006b80520e3fb4f4670d3ef4133650',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Who', 'The Chief Financial Officer did.', 'Effective next month.', 'Yes, all receipts are needed.']
  },
  'lr-part2-55': {
    idx: 259, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Why' -> nêu nguyên nhân.",
    explSha256: 'fff4384d760d9c28ed2c9deb030de8e2537be10ef5bda781911d4a1e9d364e7e',
    restPSha256: '210eb4c1355fbcf4259a8d61c8fd354d4361b6ae8e42ca8132ddc6b9fcfca2db',
    restQSha256: '3805f7eb8aa5dfa42da29c252f8e913a2db0e274b202e71c83357bdef3a1ff48',
    correctChoiceSha256: 'c0812560946f1955de1d7f57dc041e0bfedfdecc5fcaef660f561cd611797496',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Why', 'Packaging tests took longer than expected.', 'In Singapore and Tokyo.', 'Around two thousand units.']
  },
  'lr-part2-59': {
    idx: 263, lineage: 't69', answerIndex: 0,
    origExpl: 'Câu hỏi Yes/No về thông tin thay đổi.',
    explSha256: 'de5b8f90bf05e8da3d73362ea0ea9dc95eecff8ea5774efb78bb45d59600df34',
    restPSha256: 'a5839a384324570b02d054d892c89214f495049ab6d40a8552fcc07d2db33f90',
    restQSha256: '9f6f105d2db94451eb2438c2e261d4d1b7d47f96c40b7e11691ab5b48db9625a',
    correctChoiceSha256: '60521cb7e91275d82c2795fea1d183ad5e6d3d4563e67dd9f938174f3600c4a4',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Yes/No gián tiếp', 'Yes, we moved to Hall B.', 'For three days.', "It's an annual expo."]
  },
  'lr-part2-62': {
    idx: 281, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Where' -> chỉ đường/vị trí.",
    explSha256: 'dc59b690a3e6abe3899cd2ab3b395ac9814d90cec33de9d9bd90ca13dae4a2f0',
    restPSha256: '3c0c09ecd583eff0f47e8c77ee91176474bb6d430e67e5332676b6cd1bddf161',
    restQSha256: '3f35f39ea1e16e47a2cf6374cbb83d88f869bdca7371f06278f27ebbd0ca268b',
    correctChoiceSha256: '5ed608b081d54d506777accfc82993fc36f12928d73091e6ee0fa09c10664441',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Where', 'Just two blocks down on Oak Street.', 'Open until nine.', 'I picked up medicine.']
  },
  'lr-part2-63': {
    idx: 282, lineage: 't69', answerIndex: 0,
    origExpl: "Hỏi 'Who' -> tên người.",
    explSha256: '276432e7208ff8aa30cd1ed5d01457bc20c7fa15455919588f9fc89ba59155f9',
    restPSha256: '0dd2cf56a859fee2dd8da0f0bd144d403eac0e885689e8cb61969d4dfb896164',
    restQSha256: 'c95b491d8e4fdbdacf4a9041fdf91af9302ff205eae159cf16a00a88ee5940b2',
    correctChoiceSha256: '4480113eee8f6bfdba528e52d55ad03b35d5a47c2755e3e2b26776c329d63c28',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Who', 'Ms. Alvarez is leading it.', 'paraphrase', "At ten o'clock.", 'In Conference Room A.']
  },
  'lr-part2-550-02': {
    idx: 306, lineage: 't69', answerIndex: 1,
    origExpl: 'Trả lời đúng mốc thời gian.',
    explSha256: '6e29c459027bc23bf3948c32d047a2dbef8ff366da43aaa20d3ad2a55a8f84e8',
    restPSha256: '19ab6aa6468aefcab4b8ae6e98e4e364e4c9e3e53a4b93b2a3c9c006ccfc341c',
    restQSha256: '64a9b08cd77e404a4b6e645fc1eb11635dfa80ff8e32486303498663dddfe981',
    correctChoiceSha256: '9dbd4cb3ce90993d4607d6bd640132cfa5610606053974302d6fafe8e01eb41d',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['When', 'By Thursday morning at the latest.', 'They cost $900 each.', 'From our supplier in Busan.']
  },
  'lr-part2-550-03': {
    idx: 307, lineage: 't69', answerIndex: 0,
    origExpl: 'Trả lời đúng người phụ trách.',
    explSha256: '44513bb3fbf837f03b4a2e3141b1b74792a94ec4c0903063922a920678a764dd',
    restPSha256: '4921e03751db7a30ea23cc10d013c837658a17bd1d0b5592a324d41607694f49',
    restQSha256: 'c1089eb8003f806bb71a81a27d1ea756fdd9e2895ac6a14aab91eac434ca925f',
    correctChoiceSha256: 'efeb62c703a0cfc8cf097f09f793d7d8be78368d9d2e846c1774c4511dbc5e34',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Who', 'Ms. Lin from Human Resources.', 'In the main auditorium.', 'About two hours long.']
  },
  'lr-part2-550-04': {
    idx: 308, lineage: 't69', answerIndex: 0,
    origExpl: 'Nêu đúng lý do gián tiếp.',
    explSha256: '9353bea3aa7ecca1fca7ce6802f221b59fe1d2d15f1a1828e3b2efed6c7960cf',
    restPSha256: 'b1996e30cd8d19b667b88cd560436d0050b793e20c931fcdd7114d50f894f24d',
    restQSha256: 'a2a35df5ccf2ba0c29d60af7ada0d2a9077b966703790e22b499551f7ac2cac7',
    correctChoiceSha256: '36a3e8a6a2893b81aafbdfb80dbc9051a6b5e7ae5193c3fd57d8f232c864887e',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['lý do gián tiếp', 'The director had to catch an early flight.', 'Yes, we presented the slides.', 'In the third-floor lounge.']
  },
  'lr-part2-550-09': {
    idx: 313, lineage: 't69', answerIndex: 0,
    origExpl: 'Đồng ý giúp đỡ tự nhiên.',
    explSha256: '1fe74049dcae87ee3041f6b22300477e67c98e0d6ef35dd873623634bc4a281c',
    restPSha256: '4e022244faa168edab7b6002adc707f636f0a5a8446607761b62782104b425b2',
    restQSha256: '454bd14921f304ce8ca5af7fea941ff8f6afd1354fb185841ac0e1b2ca1db186',
    correctChoiceSha256: '3fdf516d555caca83a293faf169f57f6410a9e3af1b6729c30b160c6b8aee1c2',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['lời nhờ giúp đỡ', 'Sure, let me grab the cart first.', 'They are made of cardboard.', 'Yesterday afternoon.']
  },
  'lr-part2-550-12': {
    idx: 316, lineage: 't69', answerIndex: 1,
    origExpl: 'Phản hồi đồng ý với lời đề nghị.',
    explSha256: 'c19cde8f1de27099776f5fe97741920f2fc3cebad8d20cad85fbde99c981dc13',
    restPSha256: '401013bb2ddc95d7d3da103fe75d26cff94875a21a98f21dfee6e627d9356a1d',
    restQSha256: 'd3de25726669efbed0ece70762e2d0a40fe47ed492e39f85f352cd2016dc9bde',
    correctChoiceSha256: '37c45801ad787b0042ec068179e43d22fe3115a672363d50ee24753a686eed57',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ["Why don't we...", 'lời rủ/đề nghị', 'That sounds like a good idea.', 'Because the figures are wrong.']
  },
  'lr-part2-50': {
    idx: 239, lineage: 'DEC-03', answerIndex: 0,
    origExpl: "Hỏi 'Where' -> vị trí 'At the reception desk'.",
    explSha256: '1267e49efb1d049b27f6c9553f7af36434faa276dff228a7095a55a7b52fe0f6',
    restPSha256: '99d814f7e3eb4c607bd3c7a0502c8ddae93e5c160d00e7474e9a1be68ec602f3',
    restQSha256: 'b7533531d8d707cf1f2d82f622dd0b8ac6f2598d889df98ee46a0a80cc692a18',
    correctChoiceSha256: 'bad48be8effab51d478c8e9e6dfa77613bc59c72fc6243ee062c74016450195a',
    qKeys: ['question', 'choices', 'answerIndex', 'explanation'],
    requiredCues: ['Where', 'At the reception desk in the lobby.', 'For three hours.', 'Yes, parking is free.']
  }
};

function run() {
  const libBuf = fs.readFileSync('data/listening/listening-library.json');
  const lib = JSON.parse(libBuf.toString('utf8'));
  const lis = lib.listening;
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const lock = JSON.parse(fs.readFileSync('docs/reports/PHASE_6C_2C_OWNER_DECISION_AND_SCOPE_LOCK.json', 'utf8'));

  // 1-3: Exact scope counts
  assert.equal(T69_TARGET_IDS.length, 23);
  assert.equal(new Set(T69_TARGET_IDS).size, 23);
  assert.equal(DEC03_TARGET_IDS.length, 1);
  assert.equal(DEC03_TARGET_IDS[0], 'lr-part2-50');
  assert.equal(ALL_TARGET_IDS.length, 24);
  assert.equal(new Set(ALL_TARGET_IDS).size, 24);
  assert.equal(Object.keys(EXPECTED_TARGETS).length, 24);

  // 4-6: Authoritative t69 & DEC-03 lineage verification
  const df01 = lock.holdReview.defectFamilies.find(d => d.familyId === 'DF-01');
  const authT69 = new Set(df01.supplementaryTerseOrQuotedIds);
  const authB58 = new Set(df01.ids);
  const dec03 = lock.ownerDecisionLedger.find(d => d.decisionId === 'DEC-03');
  assert.equal(authT69.size, 69);
  for (const id of T69_TARGET_IDS) {
    assert.equal(authT69.has(id), true, `${id} must be in authoritative t69`);
    assert.equal(authB58.has(id), false, `${id} must not overlap Core b58`);
  }
  assert.equal(authT69.has('lr-part2-50'), false, 'lr-part2-50 must NOT be misclassified as t69');
  assert.equal(authB58.has('lr-part2-50'), false, 'lr-part2-50 must not overlap Core b58');
  assert.equal(dec03.state, 'OWNER_CONFIRMED');
  assert.equal(dec03.reclassifiedToHold.includes('lr-part2-50'), true, 'lr-part2-50 must trace to DEC-03');

  // 8-9: Strict exclusions lr-part2-18 & lr-part2-56 byte-identical
  const p18 = lis.find(p => p.id === 'lr-part2-18');
  const p56 = lis.find(p => p.id === 'lr-part2-56');
  assert.ok(p18 && p56);
  assert.equal(p18.editorialStatus, undefined);
  assert.equal(sha256(JSON.stringify(p18)), EXPECTED_LR_PART2_18_SHA256, 'lr-part2-18 must remain byte-identical');
  assert.equal(p56.editorialStatus, 'archived-duplicate');
  assert.equal(sha256(JSON.stringify(p56)), EXPECTED_LR_PART2_56_SHA256, 'lr-part2-56 must remain byte-identical');

  // 10-27: Target-level content, lineage, quality, and field-level immutability checks
  const bareLetterRe = /\b(?:đáp án|lựa chọn|phương án|option|choice)\s*[ABCD]\b|\([ABCD]\)|^[ABCD][\.\)]/i;
  const viRe = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  const targetSet = new Set(ALL_TARGET_IDS);

  for (const id of ALL_TARGET_IDS) {
    const exp = EXPECTED_TARGETS[id];
    const matches = lis.filter(p => p.id === id);
    assert.equal(matches.length, 1, `${id} must exist exactly once`);
    const p = matches[0];
    const idx = lis.indexOf(p);
    assert.equal(idx, exp.idx, `${id} passage index changed`);
    assert.equal(p.part, 'Part 2', `${id} must be Part 2`);
    assert.equal(p.editorialStatus, undefined, `${id} must remain active missing`);
    assert.equal(p.questions.length, 1, `${id} must have exactly 1 question`);
    const q = p.questions[0];

    // Expected explanation hash & non-regression from F2 original
    assert.equal(sha256(q.explanation), exp.explSha256, `${id} explanation SHA-256 mismatch`);
    assert.notEqual(q.explanation, exp.origExpl, `${id} explanation was not updated`);
    assert.equal(viRe.test(q.explanation), true, `${id} explanation must contain Vietnamese`);
    assert.equal(bareLetterRe.test(q.explanation), false, `${id} explanation must have zero A/B/C/D refs`);
    assert.equal(/Theo nội dung (hội thoại|bài nói)\./i.test(q.explanation), false, `${id} boilerplate forbidden`);

    // Source-grounded cues, intent, and distractor patterns
    for (const cue of exp.requiredCues) {
      assert.equal(q.explanation.includes(cue), true, `${id} missing expected cue/reasoning: ${cue}`);
    }

    // Field-level immutability: ONLY questions[0].explanation changed
    assert.deepEqual(Object.keys(q), exp.qKeys, `${id} question keys changed`);
    for (const fk of FORBIDDEN_ADDED_KEYS) {
      assert.equal(Object.prototype.hasOwnProperty.call(q, fk), false, `${id} must not add ${fk}`);
    }
    assert.equal(q.answerIndex, exp.answerIndex, `${id} answerIndex changed`);
    assert.equal(sha256(q.choices[q.answerIndex]), exp.correctChoiceSha256, `${id} correct choice text changed`);
    assert.equal(sha256(JSON.stringify(stripKeys(p, ['questions']))), exp.restPSha256, `${id} non-question field mutated`);
    assert.equal(sha256(JSON.stringify(stripKeys(q, ['explanation']))), exp.restQSha256, `${id} non-explanation question field mutated`);
  }

  // 28-29: Non-target byte-identical verification (includes 58 Core b58, 91 reserve, 6 archived, Part 3/4 supp, lr-part2-18, lr-part2-56)
  const nonTargets = lis.filter(p => !targetSet.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonTargets.length, EXPECTED_NON_TARGET_COUNT);
  assert.equal(
    sha256(Buffer.from(nonTargets.map(p => JSON.stringify(p)).join('\n'), 'utf8')),
    EXPECTED_NON_TARGET_DIGEST,
    'Non-target Listening passages mutated'
  );

  // Global editorial status & q.id inventory unchanged
  const statusCounts = { missing: 0, reserve: 0, archived: 0, other: 0 };
  let totalQ = 0;
  let hasQId = 0;
  let globalBoilerplate = 0;
  for (const p of lis) {
    if (!p.editorialStatus) statusCounts.missing++;
    else if (p.editorialStatus === 'reserve-pending-independent-review') statusCounts.reserve++;
    else if (p.editorialStatus === 'archived-duplicate') statusCounts.archived++;
    else statusCounts.other++;
    for (const q of p.questions || []) {
      totalQ++;
      if (q.id) hasQId++;
      if (/Theo nội dung (hội thoại|bài nói)\./i.test(q.explanation || '')) globalBoilerplate++;
    }
  }
  assert.equal(lis.length, 337);
  assert.equal(totalQ, 710);
  assert.deepEqual(statusCounts, { missing: 240, reserve: 91, archived: 6, other: 0 });
  assert.equal(hasQId, 46);
  assert.equal(globalBoilerplate, 0);

  // Remaining supplementary t69 inventory check (69 - 23 B1 - 1 F4 - 1 archived = 44 remaining)
  const remainingT69 = [...authT69].filter(id => !T69_TARGET_IDS.includes(id) && id !== 'lr-part2-18' && id !== 'lr-part2-56');
  assert.equal(remainingT69.length, 44);
  assert.equal(remainingT69.filter(id => lis.find(p => p.id === id).part === 'Part 2').length, 0);
  assert.equal(remainingT69.filter(id => lis.find(p => p.id === id).part === 'Part 3').length, 23);
  assert.equal(remainingT69.filter(id => lis.find(p => p.id === id).part === 'Part 4').length, 21);

  // 30-32: Manifest, data aggregate, and protected media verification
  assert.equal(manifest.version, EXPECTED_MANIFEST_VERSION);
  const actualSha1 = sha1(libBuf);
  const actualSha256 = sha256(libBuf);
  assert.equal(actualSha1, EXPECTED_MANIFEST_SHA1);
  assert.equal(actualSha256, EXPECTED_MANIFEST_SHA256);
  assert.equal(manifest.integrity['data/listening/listening-library.json'], actualSha1);
  const entries = Object.entries(manifest.integrity || {});
  assert.equal(entries.length, 88);
  for (const [rel, expHash] of entries) {
    assert.equal(sha1(fs.readFileSync(rel)), expHash, `Manifest integrity mismatch for ${rel}`);
  }

  const dataTree = dirTreeDouble('data');
  assert.equal(dataTree.count, 89);
  assert.equal(dataTree.sha256, EXPECTED_DATA_AGG_SHA256);

  const assetsTree = dirTreeDouble('assets/listening');
  assert.equal(assetsTree.count, 13);
  assert.equal(assetsTree.sha256, EXPECTED_ASSETS_SHA256);

  console.log(JSON.stringify({
    status: 'PASS',
    batch: 'WS-F-SUPP-B1',
    t69Targets: T69_TARGET_IDS.length,
    dec03StandaloneTargets: DEC03_TARGET_IDS.length,
    totalTargets: ALL_TARGET_IDS.length,
    remainingT69: remainingT69.length,
    nonTargetsVerified: EXPECTED_NON_TARGET_COUNT,
    lrPart2_18_preserved: true,
    lrPart2_56_preserved: true,
    manifestVersion: manifest.version,
    manifestValid: entries.length,
    libSha1: actualSha1,
    libSha256: actualSha256,
    dataAggregateSha256: dataTree.sha256,
    assetsAggregateSha256: assetsTree.sha256
  }, null, 2));
}

run();
