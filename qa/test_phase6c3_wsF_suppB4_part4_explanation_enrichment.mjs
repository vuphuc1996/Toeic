import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const stripKeys = (obj, keys) => {
  const out = {};
  for (const k of Object.keys(obj)) if (!keys.includes(k)) out[k] = obj[k];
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
const EXPECTED_NON_TARGET_COUNT = 316;
const EXPECTED_NON_TARGET_DIGEST = '5d99b2b1b4a7267a44c630e47e6dad04a9d4855690ca275d24cfd94a08a5495a';

const EXPECTED_LR_PART2_18_SHA256 = '757d7de5d3df67a4eb2f7f70edee7121cb30a611dc6324c913cb4e53199785ed';
const EXPECTED_LR_PART2_56_SHA256 = 'fc78696d8136319185199619cb7f7a69236157da9c95043d3f57f5e5c58f1cae';
const EXPECTED_LR_PART2_50_SHA256 = 'de182ce9aaa20b57b3f50204c984c0ef06cd0b8c0e184b2cf2fe18244fa85ff5';

const WS_F_SUPP_B1_T69_IDS = new Set([
  'lr-part2-20','lr-part2-26','lr-part2-28','lr-part2-31','lr-part2-32',
  'lr-part2-35','lr-part2-41','lr-part2-42','lr-part2-43','lr-part2-45',
  'lr-part2-46','lr-part2-51','lr-part2-52','lr-part2-53','lr-part2-55',
  'lr-part2-59','lr-part2-62','lr-part2-63','lr-part2-550-02','lr-part2-550-03',
  'lr-part2-550-04','lr-part2-550-09','lr-part2-550-12'
]);
const WS_F_SUPP_B2_T69_IDS = new Set([
  'mega-part3-02','mega-part3-03','mega-part3-04',
  'lr-part3-05','lr-part3-06','lr-part3-07','lr-part3-08','lr-part3-09',
  'lr-part3-10','lr-part3-11','lr-part3-12','lr-part3-13','lr-part3-14'
]);
const WS_F_SUPP_B3_T69_IDS = new Set([
  'lr-part3-550-01','lr-part3-550-02','lr-part3-550-03','lr-part3-550-04','lr-part3-550-05',
  'lr-part3-550-06','lr-part3-550-07','lr-part3-550-08','lr-part3-550-09','lr-part3-550-10'
]);
const WS_F_SUPP_B5_TARGET_IDS = new Set(["lr-part4-550-01","lr-part4-550-02","lr-part4-550-03","lr-part4-550-05","lr-part4-550-06","lr-part4-550-07","lr-part4-550-08"]);

const EXPECTED_TARGETS = {
  "mega-part4-01": {
    "idx": 156,
    "part": "Part 4",
    "restPSha256": "cb5b11d943bffbac0cecd66fc5da335a0df9a3407cafb7134e0439fc97705484",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Chuyến bay đi Vancouver.",
        "origExplSha256": "7558e7411b47873d74a9e5b56e3dba14fa6bc08cc6010b1826a3badc659e13aa",
        "explSha256": "2b2e07810c42ddb398e66ae9d0f25709d4563ec4847c65ef220dc158ed76562a",
        "restQSha256": "2c155fb665422e135e09e254f4e6f82266523f72b82ac74ef87d4e9101876fc7",
        "correctChoiceSha256": "8825cf951da1f43fee6feeadda3dd124149647124609e7dbc044029b0ff697f3",
        "answerIndex": 1,
        "requiredCues": [
          "BlueSky Flight 412 to Vancouver",
          "Vancouver"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Do dọn dẹp khoang máy bay ('cabin cleaning delay').",
        "origExplSha256": "c2fcc48c25e0cc3a619a82d765862a881867dff7e243ba02eee599c45a925f57",
        "explSha256": "1a857ec5cc01fcabaa24db6ca592bac3b9c2af4edc402252d4f334bce1be2c16",
        "restQSha256": "d3b866cd0b1cc4f2ae29ee19f3f468812a4a644b8f15621dd2b895147ebe459f",
        "correctChoiceSha256": "81396ba7caeb65b4a2836c5f83ada755b0ab923ce5e10347c4db71726ff7910b",
        "answerIndex": 1,
        "requiredCues": [
          "Due to a brief cabin cleaning delay",
          "15 minutes later",
          "Cabin cleaning"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Hành khách hạng thương gia và gia đình có trẻ nhỏ lên trước.",
        "origExplSha256": "d0382153518efd728bcffdeba7174b0ec88eb4a0ed5ed810904eaf81edac39b8",
        "explSha256": "be23d75ccaa8383f23b64c5ab0f7ff7e772f1210a089031330a9508fef8d71ee",
        "restQSha256": "b046df5b9ec08b385be48794d23a82466f4902a7c58f6b9a83ca8924a29a4e41",
        "correctChoiceSha256": "0f1ec16f7e2554d1630a950332e4e4ec45d1d353822cb444bd79ebe2597f8a81",
        "answerIndex": 1,
        "requiredCues": [
          "business-class passengers and families with young children first",
          "Groups A through D"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "mega-part4-02": {
    "idx": 157,
    "part": "Part 4",
    "restPSha256": "2ffdc3c683f04711748563818637862487af7c0851c440541390f69a8f0e6a93",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Siêu thị đóng cửa lúc 9:00 P.M.",
        "origExplSha256": "30702a5bac730fd19a06f7c62ac1714ff2431a17be821bb4cbf5ae56d38a0db4",
        "explSha256": "5a776171f710771e4d6901a5414a7b82684fdeb59d8030f97107a070bfcedf1a",
        "restQSha256": "eb7f26e6421b2b5ba4fac066094eb8821b892c110adaec1ed536150bd20f6383",
        "correctChoiceSha256": "d5bf3acc4e0d8a16c4f2b1bb76e8519197c6e4a90aa59e3603e9faa62e51ab28",
        "answerIndex": 2,
        "requiredCues": [
          "closing in 15 minutes at 9:00 P.M.",
          "At 9:00 P.M."
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Các món bánh nướng (bakery items) giảm giá 30%.",
        "origExplSha256": "8b67690e7b95bb921e2c97022b25f15236e4fba231d8eac897d9d2b4078306e8",
        "explSha256": "902e62e00330d3d40d8830d4429f49d192d9332e672c5f499676df08b1a79236",
        "restQSha256": "bf69414bdfdb947c89cd21d058330ccf08db8dd35d2a3399d7e313f9aa136ed5",
        "correctChoiceSha256": "694d9ca47f8002d787b504e80577a1220f749204b4f255dc1f6f2bbd81966b91",
        "answerIndex": 1,
        "requiredCues": [
          "all bakery items are 30 percent off",
          "Bakery items"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Mở cửa lại vào 7 giờ sáng mai.",
        "origExplSha256": "158cdf926f942d3eff42218edd06cd4c5bc03b368803d405003f9e4585fb6459",
        "explSha256": "d2f3a80524458c1bce1619fd9cacd2023c908d235efe31c23a7d6eb27908a160",
        "restQSha256": "1566449146e30a04cc7d324fd9fcbd0063439996207d0f94b733f3c62ee2ae26",
        "correctChoiceSha256": "e06ad633dd986503b982cac4bb42bc18505c8cdedb1a7be35206cb7eb9a8a3f4",
        "answerIndex": 1,
        "requiredCues": [
          "seeing you tomorrow at 7:00 A.M.",
          "At 7:00 A.M."
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "mega-part4-03": {
    "idx": 158,
    "part": "Part 4",
    "restPSha256": "a3fad2a1cb66713c0bc8acd10b783a39c4424f36a6a69c5263e52f9e30f4768d",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Nhắc lịch hẹn cạo vôi răng ngày mai.",
        "origExplSha256": "6330a11006ad76b9d42700fbb0c6afad69e0f3499e378ddb95e1c0030349cdb4",
        "explSha256": "75534c4a13a91363a7ff32420b46d19e62739ee6cbc4983fa4686b2d49875d09",
        "restQSha256": "748a80b7aedf71ca231e59ba7ce24b25cff6c116cc575ef5ef90ab4fdf8a188f",
        "correctChoiceSha256": "b252d9cf1f7bd20f9b90685d487a89f9363f92a3a8adddb415b53ba12d5264eb",
        "answerIndex": 1,
        "requiredCues": [
          "reminder about your teeth cleaning appointment",
          "tomorrow, Wednesday, at 11:30 A.M."
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Đến sớm 10 phút để cập nhật mẫu bảo hiểm.",
        "origExplSha256": "58f42da186d7060d0eda0048613ad05d78ddf9a19141ebff1fa29295d6fed9f6",
        "explSha256": "0e95241f482a0fb93b8d2c12a1df972c660c0004a92683243606d13f02f4edfa",
        "restQSha256": "7197588fd547f8cd1eda90fa8566694a02478bad7a2d8ffd5acbe3c9edf2905d",
        "correctChoiceSha256": "59f33919a307e73f0f4637b3900c502e556d6d828ded3c51d7f278680cbb8ead",
        "answerIndex": 1,
        "requiredCues": [
          "arrive 10 minutes early",
          "update your insurance form"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Gọi lại trước 5 giờ chiều nay nếu cần đổi lịch.",
        "origExplSha256": "403d72db3df28bbfd22c5d4fe41bdf7ee5a919ef83d4e6b3f0290e674f8cb268",
        "explSha256": "ec5ee022014f39f2df6df5a5319fdba1d8b3e317cf5bb00914dfc14d35b4c42d",
        "restQSha256": "d9e2e5ffa1241f3b15b462de422447e24c6b1b1e75319a182900c2210db8b801",
        "correctChoiceSha256": "b5ffee1233f4b689d83cbe864b573d0a17ebae4baffe0b161da9c5e3e12be9da",
        "answerIndex": 1,
        "requiredCues": [
          "If you need to reschedule",
          "call us at 555-0194 before 5:00 P.M. today"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "mega-part4-04": {
    "idx": 159,
    "part": "Part 4",
    "restPSha256": "90e5cdbdd088169e50f9c2d1092dbacd356433ff537931bfe09ada2db70a8abb",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Tại nhà máy lắp ráp Precision Robotics.",
        "origExplSha256": "85c8078c32e67b468f2592cc43245f634c19def18b976895a8add911d7034352",
        "explSha256": "116d1505247818658d9c1ccbe9119432802988915653636d6b2c10c0367c16c1",
        "restQSha256": "fd9c6c3d1ce9098ffa295fd4ebdb0d2eb6951aaa2d731661c76c17dc86b67b5c",
        "correctChoiceSha256": "de2b7d3c77f3cc8e2719bd8239d8d446bed5fac9ffc875c59d04162e07d07c9e",
        "answerIndex": 1,
        "requiredCues": [
          "Precision Robotics assembly plant",
          "At an assembly plant"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Không được phép chụp ảnh vì lý do bảo mật.",
        "origExplSha256": "d2d80aa9d15f4ebc71fda534580d126fd5f2551f463a8687ecdb9d8eedfa5389",
        "explSha256": "aced8f01775f52697d9112efae202cc89633cd6a1c0baca619851422cb726157",
        "restQSha256": "60fa0dc1b24c57a1b911d6f8462cec1e06d2e76beba78e9adb305a88d534a0d2",
        "correctChoiceSha256": "fedf29a45dcd4880dccc2ca42a7d59f5fdc8e796f406340efd7490ece6468537",
        "answerIndex": 1,
        "requiredCues": [
          "photography is not permitted inside the testing lab",
          "Taking photographs"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Sau tour sẽ có buổi hỏi đáp (Q&A) với kỹ sư trưởng.",
        "origExplSha256": "2cea0a364751f6e97cc2933cf66e43cc186b3247761e806603818bd7c307f748",
        "explSha256": "82f6d6327eb20d349b2a8f3c8e1b6c7d42b608ca800d7965a59c6bb5c1e3e9a8",
        "restQSha256": "e8364a632bddd8c55efd4fe7fa8e6623463d2139e194fae6a62f110db0fff985",
        "correctChoiceSha256": "959ca9ecd4bc4d478756c4e26b56ee2e5efb5665b4cab336a13f56ee6d01421a",
        "answerIndex": 1,
        "requiredCues": [
          "take about 45 minutes",
          "followed by a Q&A session with our lead engineer"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-05": {
    "idx": 168,
    "part": "Part 4",
    "restPSha256": "2f865b501237545079cfbdbff7d55156f9d3960051a580b45fc8abd5a9cd870a",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Thứ Bảy mở cửa từ 9:00 sáng đến 1:00 chiều.",
        "origExplSha256": "32712c7c2594c482ae655f0b68c04006ba7913d7d5a0047e1b7e3610a0c26473",
        "explSha256": "6a10af83ec66cd7582a84fd424aef1ce99f9451161d588305f21792cc6fe1e6c",
        "restQSha256": "b2f3823202b6525bb1464c79ac8e63e69d345cc7c6aa31cf3564eaa4391edaf6",
        "correctChoiceSha256": "da53510782101456d69e34c2c1143ecd822948d8511dc147b5e77288bc4df29f",
        "answerIndex": 1,
        "requiredCues": [
          "Saturdays from 9:00 A.M. to 1:00 P.M.",
          "9:00 A.M. to 1:00 P.M."
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Nhấn phím 2 để cấp lại đơn thuốc.",
        "origExplSha256": "1bf40984e2ab9387ff7d83e728125dcdd416ffeead95e7d2d38647981afaf882",
        "explSha256": "78139e14b5f692cd13697ac791e2aa50d017bc0796a096b0794ce0d951e1b0a4",
        "restQSha256": "27fa0548a247174b592ec03d1cd15619d24af1718529f15693fb7e323ad5e34c",
        "correctChoiceSha256": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
        "answerIndex": 1,
        "requiredCues": [
          "For prescription refills, press 2",
          "press 2"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Cúp máy và gọi 911.",
        "origExplSha256": "3df51b389c992351f9b050b0bf7f67dcc451609b7127c9cb451f91004dfe442e",
        "explSha256": "60fa3af1d712490044b755b197f4e04065d1f169fcec49c117bfd29a4374b4f3",
        "restQSha256": "64ddc1be83473ddb970113371b508dc5a5a895505fe7ac947d564e1f1bb8fd3a",
        "correctChoiceSha256": "67c388d3f0af12428ed1c3ee0aaf92d30ce103cd6c8d7cc792ae73b5046f1190",
        "answerIndex": 2,
        "requiredCues": [
          "If this is a medical emergency",
          "hang up and dial 911"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-07": {
    "idx": 175,
    "part": "Part 4",
    "restPSha256": "93d32faaa0082e5b04bea81c321e3ee078da89722ca23270a3b8a93b6a5df8cc",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Do bảo trì đường ray ('track maintenance').",
        "origExplSha256": "b798a7b2db0f60ce6c0d7d72cd93868ffe9a3458876e0041fc03c7fda557099c",
        "explSha256": "03a2bb18e361da63cf877c6f2cc0713b12705ddc886218ffbbb9aee76a6b2b40",
        "restQSha256": "f8f6dbd92c0374d55fa6ee996bdfbcb166c59fc350b5a0eee622f4c4e7d69bd9",
        "correctChoiceSha256": "94036650a527ac97a0412936d02fa79ce949c94f5476f91eb8229654a255f0dd",
        "answerIndex": 1,
        "requiredCues": [
          "due to track maintenance",
          "Track maintenance"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Chuyển sang Sân ga số 6.",
        "origExplSha256": "f5427c3bda4a5d213cf3e8c863ba4638dc60cc420ce0932f463170cb1f0df6a9",
        "explSha256": "0056b960dd53c79d094f9c82dac2857553585f9773c98f8973c00b4d48b04190",
        "restQSha256": "82eda4107b2deb4c758044788256b17cfc8b2f73e1d44d1fdfdd83d1935f691b",
        "correctChoiceSha256": "1db906784b5b8c5006b298b1a4c6966f8d4316884bc25706bab3f071c1f7dd65",
        "answerIndex": 2,
        "requiredCues": [
          "moved from Platform 3 to Platform 6",
          "now departs from Platform 6"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Lên tàu gần thang cuốn phía bắc.",
        "origExplSha256": "12dc9f5f92ea61b3dae163328ba63c31f32e999622e12e996793fce0e413a30f",
        "explSha256": "9df0421ad8bfba448f3ec8140fba865f4826ae1eccc22d5a879d6d1df632abe1",
        "restQSha256": "8655eae0ee57ed8a120b55fa97a3a350c893f8532b0d8124079e56c865b93501",
        "correctChoiceSha256": "178ba87a0704295ddee7f6d43fb11773d56956e9f1bbcbfefe55437912ff2ad2",
        "answerIndex": 1,
        "requiredCues": [
          "Cars A and B should board near the north escalator",
          "Near the north escalator"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-08": {
    "idx": 176,
    "part": "Part 4",
    "restPSha256": "f90aa4d4bb77f702aeba615819efd5dcc034e7d2d940924f8b14a4ce38528348",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Hoàn trả tối đa $50/tháng cho phí tập gym/thể dục.",
        "origExplSha256": "c69fcadbd8e2d53c821b6e492d15cdf87a2e6f8ee19d91c034ea7d15b1afd98e",
        "explSha256": "2a9ed7d5ec8b2da1827ff4df05e9d28ffbbdf72c802ea8a7c0580d8f12a8d016",
        "restQSha256": "19118f5eb13356161f24c102fe1544b0e35161e319ea3b2f8cc2b940a3a7d1e3",
        "correctChoiceSha256": "8877065df6e0e0d19301482067353cd20b05244a719dc60215dcfaec2eb070ed",
        "answerIndex": 1,
        "requiredCues": [
          "reimburse up to $50 per month",
          "gym memberships or fitness classes"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Tất cả nhân viên toàn thời gian.",
        "origExplSha256": "4c33caa0244d580809d647f110c6c3af4106d364f4336660b88315ed0392f6f7",
        "explSha256": "4f3097b7e19b7b10b09497063062e47bd2837ecaec2e4cbe92bb5820b7c2a4e7",
        "restQSha256": "a7981a7e7f723edca0c732f50916fa674659bdacb1a8aa659e02525a1d149f4e",
        "correctChoiceSha256": "6953f05ee5c342d5bc5b66777fefe28b576092b07f8c716f8e3f70fc444cefd4",
        "answerIndex": 1,
        "requiredCues": [
          "for all full-time employees",
          "Full-time employees"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Tải hóa đơn lên cổng HR trước ngày mùng 5 tháng sau.",
        "origExplSha256": "74d51626561e3c613c0a4aed738248ec1436fedb919d70303caefcdf277b8788",
        "explSha256": "38baf09684abf70b2f1e582b0cb7830148538953c72c8f1bea11e6c21124d93f",
        "restQSha256": "571d557819c7119a65b52cbaf78e47080ed630060e0cb2e5a7e5f2f362742e65",
        "correctChoiceSha256": "8c924981f6c8740d816a71d88bc543e8c97bccf292ae989eb7a15fb8174f51c1",
        "answerIndex": 1,
        "requiredCues": [
          "upload your monthly receipt to the HR portal",
          "by the fifth of the following month"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-09": {
    "idx": 192,
    "part": "Part 4",
    "restPSha256": "5ea171538f8c011a6f09e613bdecbbc1abf5af7a03a83f95df3032efc468e717",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Triển lãm về tàu thương mại Thái Bình Dương.",
        "origExplSha256": "dd7cef62917e415b4f39b151ee44679071121609d44b2a934277728e0c8bba62",
        "explSha256": "a3762dad014ba657a8a86649f3aa15d30e012555013d4ba25cc12066f63f37c9",
        "restQSha256": "1adb066b6e3c907f78b9c4f3e2babd76cdfa114ced87d6117646d25cf93f05ad",
        "correctChoiceSha256": "0e949b4b19de2effda9aeb7d8472377a80ed9335355dc77e6ec98750542b7a66",
        "answerIndex": 1,
        "requiredCues": [
          "special exhibition on Pacific trade ships",
          "Pacific trade ships"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Để bảo vệ các bản đồ cổ.",
        "origExplSha256": "5b48c2f7cf9bebfbcc21eb2d834492760bb0467382049b5b916752da301e3f2b",
        "explSha256": "5f903944ebc33e03ac01488ca3e102ffa0f738de993c934e2b3f1240f70bce4e",
        "restQSha256": "cd568acf53ec6b5cd5f43bbf3de46de1fee5f24d3d76414cf16db967261a6c5f",
        "correctChoiceSha256": "49bafc44e84edca5b272451ab18c58b13b96bb076b3249be1820b78b0b3dc1ae",
        "answerIndex": 1,
        "requiredCues": [
          "flash photography is not permitted in Gallery 2",
          "to protect the antique maps"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Chiếu phim tài liệu ngắn ở rạp tầng dưới.",
        "origExplSha256": "1d9949f6e0265a903b9b6270eb0a9a885cece83abac8fc53e093d913ddffbecb",
        "explSha256": "1cac640ece6c8697c2c081290b2665c53397a046f2919fe647acc11a63bfe765",
        "restQSha256": "da969fe1a636a5aa96eb69f771b105482526af39398dc480cdf78f25909e1adb",
        "correctChoiceSha256": "2962bf9275e846d5dba7cf6ffed30986ab9a5169e1e9dcd16044ec16881144e8",
        "answerIndex": 1,
        "requiredCues": [
          "At 3:00 P.M.",
          "short documentary film will screen in the downstairs theater"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-10": {
    "idx": 193,
    "part": "Part 4",
    "restPSha256": "3e47c00cd8ba7e5959e09c8a7ca72c02c3eab105624f39a5cb0070a9e93de723",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "35 phần ăn trưa đóng hộp.",
        "origExplSha256": "6219d3ac6b99733055eb5bf89f9fe9cb73ad6126475f58d8ddaff7125f12c422",
        "explSha256": "5862290efb25fdb58fbf918a4859c1438c1c906af40c9141e4c42ba8a0e0d967",
        "restQSha256": "9cc3dbce5eba94ebe3fc5291a94fe1cb2be50d3d43745758e2fc30dd15c5e7ff",
        "correctChoiceSha256": "9f14025af0065b30e47e23ebb3b491d39ae8ed17d33739e5ff3827ffb3634953",
        "answerIndex": 2,
        "requiredCues": [
          "preparing your 35 boxed lunches",
          "35"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Đơn đặt hàng chưa ghi rõ lựa chọn đồ uống.",
        "origExplSha256": "9ab536133df77a149c05d9dabdbf86908a519fd71011dc733bfa699059640e5b",
        "explSha256": "a0ad4f4461ef1318df39d3199c1cd8de98f5f8743549de6c4ad2be7481ee88de",
        "restQSha256": "84756d2cb1b1732c6d9ab311d92053a5d4f7d859e5f3571b43a821055ec6471c",
        "correctChoiceSha256": "be2682e832e5874bcb96a5c799984004ad526e2e42e267bc37c533c2eac21872",
        "answerIndex": 1,
        "requiredCues": [
          "didn't specify a beverage choice",
          "bottled water or sparkling iced tea"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Gọi lại trước 4 giờ chiều nay.",
        "origExplSha256": "75316a29db5f5dd09ae896b344f304fec3a47e9074cf8dd64822c8c7f3a43cf3",
        "explSha256": "9ab3a575cfe3821e530efb1dd97be3b60be70e356432fade39cf307e31cca87d",
        "restQSha256": "b35168dece43aa5e1255da2193640b6c97f4e24b114ad5a00a2a533c6abd508f",
        "correctChoiceSha256": "eadeaa55d78dad8aa4d6ec4d4973153608185d699496abdd01ad85f892545fa4",
        "answerIndex": 0,
        "requiredCues": [
          "call me back at 555-0148 before 4:00 P.M. today",
          "Before 4:00 P.M. today"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-11": {
    "idx": 194,
    "part": "Part 4",
    "restPSha256": "22fb2ef7409cc98e5085f4b048f117adf54f22254be08455c947352a1dd816b3",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Giảm 30% cho ghế công thái học và bàn đứng.",
        "origExplSha256": "4c681645854a6cf88ab184620a8932c629f643cb900c9f3570112ece69dfaeef",
        "explSha256": "b8f221a69c5cf360d2d0ed74dee44ea88ea44a76ae6292865e588a009a6df448",
        "restQSha256": "95b0a59b820c9276b6d770e182cdae15e3cd6b4b9eee022cd946de987b38b379",
        "correctChoiceSha256": "586d6c767680b1f5d959a764904e20ce21578884f539ba3f027d72f0ec62e926",
        "answerIndex": 2,
        "requiredCues": [
          "30 percent off through Monday",
          "30 percent"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Đơn hàng nội vùng trên $300.",
        "origExplSha256": "d79080a16da84cd33f49ae23507bb845d6e653e008e266bff5dc9c212e89d6cc",
        "explSha256": "db3eace5a5b81b4291e4364e2a897fea08b6472efae84a0312eb3a1f0cdd3aa4",
        "restQSha256": "c94b32604dc5795d4df46dcc9a04e82012d739e4afc6276078a3744e05061654",
        "correctChoiceSha256": "8e95576baf6bef0d58eb27b2be8efb4a283d57c6ee4d294c676cfd2aca179edf",
        "answerIndex": 1,
        "requiredCues": [
          "free next-day delivery on orders over $300",
          "Spend over $300"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Trên đường Route 9.",
        "origExplSha256": "3aed17e616e3ef2de7ce09e5c7f666587098e9154eeb6c5aad40ea522d278ffc",
        "explSha256": "812f55dbfe017854ee7b05461d19e19f13e4d39cf1ec608d2bd5763cc73687aa",
        "restQSha256": "18b178b67e5759ce1f663f32d0b3cdf8424cbfc77f8e6d27fa65e87f1a8a6fea",
        "correctChoiceSha256": "d1719bd81aa212bbcf70ae505db904709270bbfb3098931adeb61f714189bfe0",
        "answerIndex": 1,
        "requiredCues": [
          "showroom on Route 9",
          "On Route 9"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-12": {
    "idx": 195,
    "part": "Part 4",
    "restPSha256": "5747a643867af4e9eed29453a1df384130fd3d1ed7037a7b46b8d95b7fe04653",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Tăng 14% so với năm ngoái.",
        "origExplSha256": "1e964c83bf4c748d1dda57a77e9526a4b3f2a2add673b4be95cf8289c22c1a26",
        "explSha256": "d59078cc04a861774b0741d1ceabda5111de97c7d6c4f0317a81347e7f21054e",
        "restQSha256": "f66ef479ca35e0c181bf58f3c2148e520e653d63d67b98cc42459544e688f442",
        "correctChoiceSha256": "5b99c145b4b0bdbd01ab1a22cf0bd1f5d4411afc93745b830ae450898cff81ac",
        "answerIndex": 1,
        "requiredCues": [
          "$18.4 million",
          "a 14 percent jump over last year",
          "14 percent"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Nhờ dịch vụ đăng ký di động mới (90,000 người dùng).",
        "origExplSha256": "6098f816a593488bcf76247a7694dea023dafa54cae512f3467b9988c3b299e4",
        "explSha256": "ea19c2549dd1fe2226727c248f89c6395186f86cbd5c0bf477f3717b90f1696e",
        "restQSha256": "d6c27d7be779413422b345fc5f3b01d2503249745e2f1a6f07aeefb5dbb3daeb",
        "correctChoiceSha256": "4dc1af693d11352ba73c5bf62dd38843e2e1f882a726bef719729427b8933c9c",
        "answerIndex": 1,
        "requiredCues": [
          "Much of this growth came from our new mobile subscription service",
          "90,000 active users"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Tiền thưởng hiệu suất vào kỳ lương thứ Sáu tới.",
        "origExplSha256": "33f209e0fe96b3fd73a225da9d9bb1c42a43c55a71fcadab78e3aa3fd96a8ab3",
        "explSha256": "fb1cbdfcb5a30e81be2bb385803ca349a3cd6783f7d8550a0c29d37e061e149c",
        "restQSha256": "3f7a7cc197e2ea12c720d41cc3c8668dd8e318ea43ae1f5f13d982c978be70ba",
        "correctChoiceSha256": "ad2580e768e061166c69a28c538c72d4a9678263ae9bef314a7ba1339cfc8065",
        "answerIndex": 1,
        "requiredCues": [
          "every full-time employee will receive a performance bonus",
          "next Friday's paycheck"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-13": {
    "idx": 196,
    "part": "Part 4",
    "restPSha256": "d79f9705fb5d53028aeb5c0a5befd370fec383b556c66aa6e343b7f0665cf9f9",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Do gió biển mạnh ('strong coastal winds').",
        "origExplSha256": "effa8f0470d3a16dfeb01ac7c5d541298cad22b2719bde8d9eb7950795f64a61",
        "explSha256": "40767a5b46930966eea65ba3a4030c2e74939a2c3a33ecadf0e665e391c64f9c",
        "restQSha256": "079a7800cc18a84e33c495932088c3172eeda957679009855ccb09befc0f06e4",
        "correctChoiceSha256": "3cca176ebcd85ebc7f8633d7ce6a561db3f1a817deec524398ad8515408e27ae",
        "answerIndex": 1,
        "requiredCues": [
          "Due to strong coastal winds",
          "Strong coastal winds"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Hoãn tới 2:30 chiều.",
        "origExplSha256": "50b1f8c38a4d60d94036fdeb7fe985f3cc24af728059cc581b728d0315bef362",
        "explSha256": "ba3c42f09e65f1f019d1358983455ac53ecb2d6c97334caf85c537a424a45262",
        "restQSha256": "9c632ba6edc94fac662dd0988d64bbbc5643d2b1aeb41125d2fe7ed4ed6c23fd",
        "correctChoiceSha256": "9262e1def1b0465c4ba489a53c6104d12c5469cc79153263324fa748abf5e0a3",
        "answerIndex": 2,
        "requiredCues": [
          "postponed until 2:30 P.M.",
          "2:30 P.M."
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Tại Quầy vé số 2.",
        "origExplSha256": "4e272b58e1b098497b3bdb1edefdc56e61de0bf2a8288239f5e88a4dd125f44b",
        "explSha256": "5050371a35ec27fab66bc0b0034bdbe23b2738ed46de352752c2a87ead0af9ff",
        "restQSha256": "e11dab7f9890b6aa9bc40a9a2bcf7819b8e14d6697a662b311f520840f6f2ffb",
        "correctChoiceSha256": "2c7707ea752f9a95749e48d5b03aa335f801c9443c145343f0bb792b46062c9e",
        "answerIndex": 1,
        "requiredCues": [
          "full refund at Ticket Window 2",
          "At Ticket Window 2"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-14": {
    "idx": 197,
    "part": "Part 4",
    "restPSha256": "8922f96c699c96999ee9434da7c5e8d18c6f7c2e1c11e265e77986f90af9e290",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Hannah làm ở phòng Nhân sự (HR).",
        "origExplSha256": "59fc4d9808e7ddb74c1cec95282fdfcbb14bb5adca15ab29d7afe7af3697a882",
        "explSha256": "5099e576202d5a2e1e6f01c77ec5cc7321fd0715459911eeaeb9659bbe6276f7",
        "restQSha256": "c2262e9d2b16a445cf8c845749b4e69d61c82fca75462eaad76a4333abea6927",
        "correctChoiceSha256": "378351dd7b11d622ed374e5004f27f5fc9554a34b9c68eef832364f8bba81fa6",
        "answerIndex": 1,
        "requiredCues": [
          "Hannah from Human Resources",
          "Human Resources"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Ăn trưa tại sân trong ('in the courtyard').",
        "origExplSha256": "7608724382a7c31031f909849a33e9038e4074d400d7ead127bc7004e591af0c",
        "explSha256": "08b797348ed84a76d553a6694ae2e6bcbf771d9dd63341c7763fc7f9c59885f7",
        "restQSha256": "d19af41b19278963998692f1271a9b15f65e252ebb8fd6ceafb54f0d8a8a5de1",
        "correctChoiceSha256": "0dda095bd13c04c2806dde507f987b039e407dc0b6a63295ddca248ed381016f",
        "answerIndex": 1,
        "requiredCues": [
          "catered lunch in the courtyard",
          "In the courtyard"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Ký tên vào danh sách điểm danh ở bàn đầu.",
        "origExplSha256": "0b0c7ed3e28dfb5ee647d493597dc0f42b6c5ad0ecec7533a145343d80ba4213",
        "explSha256": "2fc1c6647b0b2115cf2d9ec26c478574bbff3402de9216137503395e3d98501e",
        "restQSha256": "d8e23a5e32c20bc32b077785b352daf808f4f81c06e07643351da8ff37753272",
        "correctChoiceSha256": "5eb7f242ddb17b828412371c3fccb53740a8a68cc3abb8fe564c8e62714037da",
        "answerIndex": 1,
        "requiredCues": [
          "sign the attendance sheet",
          "before we start"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  },
  "lr-part4-15": {
    "idx": 198,
    "part": "Part 4",
    "restPSha256": "f3acd8535b010f3a01fcd3275c05a49f44f32308d721276ddefbb0c8f2dc9022",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Thay cổng mạng bị lỗi tại bàn làm việc.",
        "origExplSha256": "e8d2c95bbc939dd38bc45bb3cbdd7b80b5f9de887ad6b8a9ee9a068ca6985728",
        "explSha256": "88d6354696e87c32673cd8778eda3f3b92ea35de076a01a78f19c26c831a8c62",
        "restQSha256": "cc28d73aa6cd6d39c1cab4f8698f1a3ad27fb34f89c1b4fd95c13ed2d4708e4d",
        "correctChoiceSha256": "ee565281e4c808cd7ae21014d0318a1c42205045b77391f41c9c39a7f043079d",
        "answerIndex": 1,
        "requiredCues": [
          "replaced the faulty network port at your desk",
          "A faulty network port"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F2",
        "origExpl": "Hoàn thành sáng nay ('this morning').",
        "origExplSha256": "9dc0887162b804f4c08778be06936fc937b9581e04177bd09759f18866a6e661",
        "explSha256": "ecf8c16606834b76939f75a0eb868911b88761860e40941fe8e0335fb4714673",
        "restQSha256": "66308e339540c4f0efc79e72afcb75b688eab3f236e658215c8a2e4ec2026870",
        "correctChoiceSha256": "debad3036bc119e036426f6313a15972521e0644423f9bf923adccd87eabbe15",
        "answerIndex": 1,
        "requiredCues": [
          "at your desk this morning",
          "This morning"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Khởi động lại máy tính một lần.",
        "origExplSha256": "accc0922640e4ed76f060aa9c678be8b6ced048876067dd4f7fa8d41775178b5",
        "explSha256": "25c266895c6018c453abb16ac584bb3f15c8704e9a7939e7a80cd33167747031",
        "restQSha256": "1da027c6ac078323f73194000f35eda7c52947bf3bc4afa8e0d6e7c617debba8",
        "correctChoiceSha256": "ee0ab3d69e095d54d03f1e1ccae8462fc90f34ad0bc59275bcca2207732db5ac",
        "answerIndex": 1,
        "requiredCues": [
          "Please restart your PC once when you return",
          "Restart his PC"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "choiceIds",
          "explanation"
        ]
      }
    ]
  }
};

const FORBIDDEN_ADDED_KEYS = [
  'evidenceText','optionExplanations','choiceExplanations','answerExplanation','rationale','mockEligible'
];

function run() {
  const libBuf = fs.readFileSync('data/listening/listening-library.json');
  const lis = JSON.parse(libBuf.toString('utf8')).listening;
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const lock = JSON.parse(fs.readFileSync('docs/reports/PHASE_6C_2C_OWNER_DECISION_AND_SCOPE_LOCK.json', 'utf8'));

  const targetIds = Object.keys(EXPECTED_TARGETS);
  assert.equal(targetIds.length, 14);
  assert.equal(new Set(targetIds).size, 14);
  const targetSet = new Set(targetIds);

  const df01 = lock.holdReview.defectFamilies.find(d => d.familyId === 'DF-01');
  const authT69 = new Set(df01.supplementaryTerseOrQuotedIds);
  const authB58 = new Set(df01.ids);
  for (const id of targetIds) {
    assert.equal(authT69.has(id), true, `${id} must belong to authoritative t69`);
    assert.equal(authB58.has(id), false, `${id} must not overlap Core b58`);
    assert.equal(WS_F_SUPP_B1_T69_IDS.has(id), false, `${id} must not overlap Supp B1`);
    assert.equal(WS_F_SUPP_B2_T69_IDS.has(id), false, `${id} must not overlap Supp B2`);
    assert.equal(WS_F_SUPP_B3_T69_IDS.has(id), false, `${id} must not overlap Supp B3`);
  }

  // Excluded & prior completed Part 2 records byte-identical
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-18'))), EXPECTED_LR_PART2_18_SHA256);
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-56'))), EXPECTED_LR_PART2_56_SHA256);
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-50'))), EXPECTED_LR_PART2_50_SHA256);

  const bareLetterRe = /\b(?:đáp án|lựa chọn|phương án|option|choice|answer)\s*[ABCD]\b|\([ABCD]\)|^[ABCD][\.\)]/i;
  const viRe = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

  let totalQ = 0, origF2 = 0;
  for (const id of targetIds) {
    const exp = EXPECTED_TARGETS[id];
    const matches = lis.filter(p => p.id === id);
    assert.equal(matches.length, 1);
    const p = matches[0];
    assert.equal(lis.indexOf(p), exp.idx);
    assert.equal(p.part, 'Part 4');
    assert.equal(p.editorialStatus, undefined);
    assert.equal(p.questions.length, 3);
    assert.equal(sha256(JSON.stringify(stripKeys(p, ['questions']))), exp.restPSha256, `${id} non-question field mutated`);

    p.questions.forEach((q, i) => {
      totalQ++;
      const eq = exp.questions[i];
      assert.equal(eq.origClass, 'F2');
      origF2++;
      assert.equal(q.answerIndex, eq.answerIndex);
      assert.equal(sha256(q.choices[q.answerIndex]), eq.correctChoiceSha256);
      assert.equal(sha256(eq.origExpl), eq.origExplSha256);
      assert.equal(sha256(q.explanation), eq.explSha256, `${id} Q${eq.qi} explanation SHA-256 mismatch`);
      assert.notEqual(q.explanation, eq.origExpl, `${id} Q${eq.qi} unchanged`);
      assert.equal(viRe.test(q.explanation), true);
      assert.equal(bareLetterRe.test(q.explanation), false, `${id} Q${eq.qi} contains hardcoded letter ref`);
      assert.equal(/Theo nội dung (hội thoại|bài nói)\./i.test(q.explanation), false);
      for (const cue of eq.requiredCues) {
        assert.equal(q.explanation.includes(cue), true, `${id} Q${eq.qi} missing cue: ${cue}`);
      }
      assert.deepEqual(Object.keys(q), eq.qKeys);
      for (const fk of FORBIDDEN_ADDED_KEYS) {
        assert.equal(Object.prototype.hasOwnProperty.call(q, fk), false);
      }
      assert.equal(sha256(JSON.stringify(stripKeys(q, ['explanation']))), eq.restQSha256, `${id} Q${eq.qi} non-explanation mutated`);
    });
  }
  assert.equal(totalQ, 42);
  assert.equal(origF2, 42);

  const nonTargets = lis.filter(p => !targetSet.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonTargets.length, EXPECTED_NON_TARGET_COUNT);
  assert.equal(sha256(Buffer.from(nonTargets.map(p => JSON.stringify(p)).join('\n'), 'utf8')), EXPECTED_NON_TARGET_DIGEST);

  // Remaining t69: 69 - 23 B1 - 13 B2 - 10 B3 - 14 B4 - 1 F4 - 1 archived = 7 (Part 4 B5 only)
  const completedT69 = [...authT69].filter(id => WS_F_SUPP_B1_T69_IDS.has(id) || WS_F_SUPP_B2_T69_IDS.has(id) || WS_F_SUPP_B3_T69_IDS.has(id) || targetSet.has(id));
  assert.equal(completedT69.length, 60);
  const remainingT69 = [...authT69].filter(id => !targetSet.has(id) && !WS_F_SUPP_B1_T69_IDS.has(id) && !WS_F_SUPP_B2_T69_IDS.has(id) && !WS_F_SUPP_B3_T69_IDS.has(id) && id !== 'lr-part2-18' && id !== 'lr-part2-56').sort();
  assert.deepEqual(remainingT69, [
    'lr-part4-550-01','lr-part4-550-02','lr-part4-550-03',
    'lr-part4-550-05','lr-part4-550-06','lr-part4-550-07','lr-part4-550-08'
  ]);

  const statusCounts = { missing: 0, reserve: 0, archived: 0, other: 0 };
  let libQ = 0, hasQId = 0, boilerplate = 0;
  for (const p of lis) {
    if (!p.editorialStatus) statusCounts.missing++;
    else if (p.editorialStatus === 'reserve-pending-independent-review') statusCounts.reserve++;
    else if (p.editorialStatus === 'archived-duplicate') statusCounts.archived++;
    else statusCounts.other++;
    for (const q of p.questions || []) {
      libQ++;
      if (q.id) hasQId++;
      if (/Theo nội dung (hội thoại|bài nói)\./i.test(q.explanation || '')) boilerplate++;
    }
  }
  assert.equal(lis.length, 337);
  assert.equal(libQ, 710);
  assert.deepEqual(statusCounts, { missing: 240, reserve: 91, archived: 6, other: 0 });
  assert.equal(hasQId, 46);
  assert.equal(boilerplate, 0);

  assert.equal(manifest.version, EXPECTED_MANIFEST_VERSION);
  const actualSha1 = sha1(libBuf);
  const actualSha256 = sha256(libBuf);
  assert.equal(actualSha1, EXPECTED_MANIFEST_SHA1);
  assert.equal(actualSha256, EXPECTED_MANIFEST_SHA256);
  assert.equal(manifest.integrity['data/listening/listening-library.json'], actualSha1);
  const entries = Object.entries(manifest.integrity || {});
  assert.equal(entries.length, 88);
  for (const [rel, expHash] of entries) {
    assert.equal(sha1(fs.readFileSync(rel)), expHash, `Manifest mismatch: ${rel}`);
  }
  const dataTree = dirTreeDouble('data');
  assert.equal(dataTree.count, 89);
  assert.equal(dataTree.sha256, EXPECTED_DATA_AGG_SHA256);
  const assetsTree = dirTreeDouble('assets/listening');
  assert.equal(assetsTree.count, 13);
  assert.equal(assetsTree.sha256, EXPECTED_ASSETS_SHA256);

  console.log(JSON.stringify({
    status: 'PASS',
    batch: 'WS-F-SUPP-B4',
    targets: 14,
    questions: 42,
    origDefectClasses: { F2: origF2 },
    completedT69: completedT69.length,
    remainingT69: remainingT69.length,
    remainingIds: remainingT69,
    nonTargetsVerified: EXPECTED_NON_TARGET_COUNT,
    manifestVersion: manifest.version,
    manifestValid: entries.length,
    libSha1: actualSha1,
    libSha256: actualSha256,
    dataAggregateSha256: dataTree.sha256,
    assetsAggregateSha256: assetsTree.sha256
  }, null, 2));
}

run();
