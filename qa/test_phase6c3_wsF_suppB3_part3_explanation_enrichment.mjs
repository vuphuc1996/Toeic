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
const EXPECTED_NON_TARGET_COUNT = 306;
const EXPECTED_NON_TARGET_DIGEST = '55ebd798db75f3611ad73854c486005cdcc4036e0369e990ef229777673cc8c6';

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
const WS_F_SUPP_B4_TARGET_IDS = new Set(["mega-part4-01","mega-part4-02","mega-part4-03","mega-part4-04","lr-part4-05","lr-part4-07","lr-part4-08","lr-part4-09","lr-part4-10","lr-part4-11","lr-part4-12","lr-part4-13","lr-part4-14","lr-part4-15"]);
const WS_F_SUPP_B5_TARGET_IDS = new Set(["lr-part4-550-01","lr-part4-550-02","lr-part4-550-03","lr-part4-550-05","lr-part4-550-06","lr-part4-550-07","lr-part4-550-08"]);

const EXPECTED_TARGETS = {
  "lr-part3-550-01": {
    "idx": 317,
    "part": "Part 3",
    "restPSha256": "22b46c7430e52b1faa49a63920a3128e3ff5bcd53d25d21417391a6a0508fe9c",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Chuyến bay của ông Sato bị trễ 2 tiếng.",
        "origExplSha256": "5b3ba7e6057f5069e0d5d7f66a2efaa888eb968bf34b77334f025703a36b8833",
        "explSha256": "71a4c66dc9e3c3cc001e9c911cd19be072a9b04cfc7cd8d21c95eeec1905f68f",
        "restQSha256": "484bdd895bd240341e61b46bc1803bb6527fcd7dff6ef3ea6d9dee01f6aa59dc",
        "correctChoiceSha256": "ef518174dc1350ce02383fec48c0f7b884fb1a03fdc709be86f424ccf93ca63d",
        "answerIndex": 1,
        "requiredCues": [
          "Mr. Sato",
          "flight is delayed by two hours",
          "12:30",
          "Harbor Grill"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "Nam nói 'lunch at 12:30'.",
        "origExplSha256": "932c3e7270701cd3c59fa8beb46c66a4f8cff78cfad7d798e9693c6b637e92fc",
        "explSha256": "19254a40f3814b7cc6c73700abb8248c1992c023a0ca5beac97743e950cf9ca7",
        "restQSha256": "1e95e334a599a852a2f55ba9e34eb266b16768f6558bf26ec296b07190ba0bb1",
        "correctChoiceSha256": "de2114c8cedd7fcb56418d235e6e1dbf3f79797491c51a39c92ecfd69ef74b11",
        "answerIndex": 1,
        "requiredCues": [
          "lunch at 12:30",
          "Harbor Grill",
          "2:00 P.M."
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F3",
        "origExpl": "Nữ nhờ 'Could you call the restaurant and move our reservation to 2:00 P.M.?'",
        "origExplSha256": "a1519dfd4b016cedea5f2b2a4718f237a8c4705e9275ecaa3a303f1e198a12ec",
        "explSha256": "554896a16d9e285e3875cb580b47719f5dfce107946e6e46782675906e772fb8",
        "restQSha256": "2f4030d50418005e9cc6d3ad78762993c415d13dd283ae926d245506da04baab",
        "correctChoiceSha256": "c3da1595d10f3adc757a13fec945ea172242cf1c9f30434deb47bc61bcc9cfff",
        "answerIndex": 1,
        "requiredCues": [
          "Could you call the restaurant",
          "2:00 P.M.",
          "I'll update the calendar invite"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      }
    ]
  },
  "lr-part3-550-02": {
    "idx": 318,
    "part": "Part 3",
    "restPSha256": "98355c0c6f463d1d211c701ece9d91ce9c70791c1fbca2d2e6622394e16c0499",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Họ giao nhầm khổ legal thay vì khổ letter.",
        "origExplSha256": "d2df8f7ef1bfe5a487677579c30ea5ba9919ab158b8024445fd030798caf2ae3",
        "explSha256": "286cc03a560189b302bce48176d15dc4471855b52eea03abf567b62363014dad",
        "restQSha256": "90db83087c85656be66a7307eefac6360b7145a04808b4eb38f7f5b6bc532602",
        "correctChoiceSha256": "34a8429b5c8bfaa484e10cceb8ebb5fc97f0fbd2af6fab5bcdd5ef0dccbd6ecc",
        "answerIndex": 1,
        "requiredCues": [
          "legal-size paper",
          "standard letter size",
          "five boxes"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "Nữ nói 'five boxes arrived'.",
        "origExplSha256": "2846c78909ff504649563eb978d3c71f2aa430af102d12fca8bae5c0529ed058",
        "explSha256": "c1117c0733d9f840cd95c24ec718782df6be93e633bc302f1f814adbae5ce63d",
        "restQSha256": "186a81e5951caa9628596521d8b48fa32a2dd1dbd16f201fa7a6e29d9e6c9d4a",
        "correctChoiceSha256": "6ab523c52d1407cc4de015423091d1a76995f01d32d6c4b36616df23da744a0e",
        "answerIndex": 2,
        "requiredCues": [
          "five boxes arrived",
          "Five"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F3",
        "origExpl": "Nam nhắc 'before Friday's report printing'.",
        "origExplSha256": "d1fe7f1284845f0d970d8beaa3ee0f0005047f21df7b13a5dbb65547ffb529fe",
        "explSha256": "0fb1a7669863e2e6976968dfc6f0e808f9b6504f5b4b6051c41c26184700448a",
        "restQSha256": "505bdcc33305ebf3db85f5ae9148d99533f1148318a556725b953819142a7267",
        "correctChoiceSha256": "8543e86918a734f1851d8eb8bdd222217b6678f4c1effbd482023c13fd396342",
        "answerIndex": 1,
        "requiredCues": [
          "swap them",
          "before Friday's report printing",
          "Report printing"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      }
    ]
  },
  "lr-part3-550-03": {
    "idx": 319,
    "part": "Part 3",
    "restPSha256": "701068bf46a935bb45cc8474ff4d5e646935afb8b18ecd54f39de1f14f1cffc7",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "Nam nói 'for three nights'.",
        "origExplSha256": "68cfa6d4502fc75bcd8f21c4deabc4a90ac5f829206264ccd01c5ffc9c00563e",
        "explSha256": "ce6ecb458970cdaf64b7d23abec2a73a00f6eb459a4fa5d0415c761bc718ddf6",
        "restQSha256": "3e0bc2a5a9a9fda8fb54c2afb6338dbff9e5cf36af18d862d99b39914562668b",
        "correctChoiceSha256": "ba00080becc4fc6f42c4fb28401bfbd5b12e8d9a1e5a500b3fad17eb11872d90",
        "answerIndex": 1,
        "requiredCues": [
          "standard queen room for three nights",
          "Three nights"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "Nữ nói 'Because you're a Gold member'.",
        "origExplSha256": "1db79f55999807c4d572cc9cc2328b685c9bd446140e381c1e1789ed50e7c1c8",
        "explSha256": "b9475fad0da87f9fef758346ef58c3f6ab7aca3735ae48b8a172d6e66ce89f01",
        "restQSha256": "5f183633c756a277362219ea9014d7cfd5a1cfc2a1147f5566944abd1c526429",
        "correctChoiceSha256": "b2bbeb47735c6bcc19d4f044e22ef62d870063fd1882b14c1ac3ca4905ea293f",
        "answerIndex": 1,
        "requiredCues": [
          "Because you're a Gold member",
          "river-view suite",
          "at no extra charge"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F3",
        "origExpl": "Nữ nói 'on the second floor'.",
        "origExplSha256": "e4ac7932a96db5a998ab7a13e779a344b94ae3e8b29bf0fa0d17a432032e1482",
        "explSha256": "8a9d008cf43b446c87539147523a9f9de0e75b581a46ac01093d3b1caab9ce51",
        "restQSha256": "72671b432980fa8069f225b8cb1bf62d12e0bb98aba42af20688bd4f553c9c2e",
        "correctChoiceSha256": "3ea358a17bb5f280a7f572172591733520e6b67756da9730e99353038fd65f43",
        "answerIndex": 1,
        "requiredCues": [
          "6:30 to 10:00 A.M.",
          "on the second floor",
          "On the second floor"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      }
    ]
  },
  "lr-part3-550-04": {
    "idx": 320,
    "part": "Part 3",
    "restPSha256": "5e0353c2ae72227e6f59b6c1ab44ec2610432219409cb44475377dd73a0e5dbb",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Máy chiếu không hiển thị hình ảnh.",
        "origExplSha256": "7fe2874795adaa512edb06ad0d420b0d1f475022b08ca3be48f06b5d084a83b3",
        "explSha256": "cb7384dba1c89905c877c2da2e23970bc98b7782e0e3765abea7b249fe2af0b5",
        "restQSha256": "4be8ff85306d573fa0762055b968a708a52bd7cb23613038d61d5ee11db0b3da",
        "correctChoiceSha256": "bb93d275742064f9614b74eeac5e82fafc5ff711ecd0792ac4ae0fef503112b4",
        "answerIndex": 1,
        "requiredCues": [
          "projector in Room 302",
          "isn't displaying anything",
          "not displaying an image"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "Nữ phát hiện 'the HDMI cable is loose'.",
        "origExplSha256": "97eae53273c45c8125fced059bfcb532b17255fc4a08cb223c5ce7865b529625",
        "explSha256": "1e70405f846b2e05ce3152b2399cac9498c5085a8a0dfd5d2c93e4aa3abd20bd",
        "restQSha256": "2dde2239f8fb33b5360f6289220cc4fdeeb064f09f4156f0a6ecb649749fc457",
        "correctChoiceSha256": "17bce24b00a5e08ea4c7f874b566c7d88913970c7f7d53ed3a424c7b4422e1ba",
        "answerIndex": 0,
        "requiredCues": [
          "the HDMI cable is loose",
          "A loose HDMI cable"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F3",
        "origExpl": "Nam nói 'starts in ten minutes'.",
        "origExplSha256": "1842265cb90b4d9cadb29ec53f2d0520ef71ea2ae7b28ed72eafd56a70820473",
        "explSha256": "ae98641e6f72583b4d19c24014f7380867304fbb9769ad39c28fe2d337b2d224",
        "restQSha256": "e8c1c8317c350d4ceba51ddeb2d689bb9f88b6b64c32f99da7ec025bf3863087",
        "correctChoiceSha256": "6b23b9fc2d7187e8b7fd78e3898b400bcd72347cf90b808c7bdcb80951e6d162",
        "answerIndex": 1,
        "requiredCues": [
          "starts in ten minutes",
          "In 10 minutes"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      }
    ]
  },
  "lr-part3-550-05": {
    "idx": 321,
    "part": "Part 3",
    "restPSha256": "af8fbc7510a1ddc2a6ac191bc2984723ce3773d0b22470e2b571b7b4d20aa038",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'the zipper broke'.",
        "origExplSha256": "07c9dce7c57993b56976b6b3f6fdb5680932d9d0296098462cdf3f16aa5f9518",
        "explSha256": "8251687509fb510cd321257e3fbb74d7ccfad5615d7fb7346be5744dcb77a90c",
        "restQSha256": "977e928ddd357727f8e3444dd89eb5779724a7a07402e97404964872c3cb3540",
        "correctChoiceSha256": "418ba7b46545b9a2e66309716d4e9733927c73bac3abe9ed79e0e304b3f8d826",
        "answerIndex": 1,
        "requiredCues": [
          "the zipper broke",
          "The zipper is broken"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "'last Saturday'.",
        "origExplSha256": "a5e22285caa12f478101725309c1ccc9115cb3d89ed8da13544a3e01f2c02fa5",
        "explSha256": "f1a6f3f9396cdda86f70e0157fe6528b70e55176f9ee1e8743652849a4e2bb48",
        "restQSha256": "eb79c0a00ccb8e800dcfe3fa5ef2dd22bc2026ffe154f177b42be4c5c60c00fd",
        "correctChoiceSha256": "12dc7f68dc0d392c8e452effc064b91df4424218e3c08f0e4dc5be7d8e751996",
        "answerIndex": 1,
        "requiredCues": [
          "winter jacket here last Saturday",
          "Last Saturday"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F2",
        "origExpl": "Cô ấy chọn 'exchange' sang size M màu navy blue.",
        "origExplSha256": "c962d2acc264fe464dfd48d4f8073bd46dbd10b1c863a6f21155157e8b5c748e",
        "explSha256": "74e5f79da40dd15df8b3b990841cb860c138847764f61f487acfcb95f67fd7c2",
        "restQSha256": "d1a485824f9cb919aebc69b8fd6c237ebc262308199a00d9cb49bcbb687e22bc",
        "correctChoiceSha256": "937cecd654850bf0268d40d246af01cc62c701dfeba9162045a803244fcdb020",
        "answerIndex": 2,
        "requiredCues": [
          "exchange it for a new one",
          "full refund",
          "medium in navy blue"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      }
    ]
  },
  "lr-part3-550-06": {
    "idx": 322,
    "part": "Part 3",
    "restPSha256": "2afd3196125d137d4a81cd32c82c8875da15c575027b52154e7587fdf35a9dd2",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "Nữ nói 'interviewed six people'.",
        "origExplSha256": "c59df0700461b3534a1b985f8685527db8e11bfbc58c9cf301ffa9de4082d6ce",
        "explSha256": "a664b790ea456d6f68b8f50b0e0c48ac982ce243586103f144947465fe39cf37",
        "restQSha256": "96e472289aaf6377de760512cc31199bed4c67d52bbedb1405c6b368c2961e99",
        "correctChoiceSha256": "58ea8edc90ea4f1e39f30ab1a1962f28d21d57a6105c59145cd227334022ccb2",
        "answerIndex": 2,
        "requiredCues": [
          "interviewed six people",
          "two finalists",
          "Six"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "'Maya has more packaging experience'.",
        "origExplSha256": "0e9c26a01f492c1b0439180407cd0ec335ff4348d3d32d2f931dc01b2bb76e41",
        "explSha256": "c3d823f19efda7694c9f6e7379e3f8668f152965a71b4096a7b764ec4d01cf1c",
        "restQSha256": "851fd652c42aee381115fc9ca352fc7a063115344270e7bacbef4274102d7369",
        "correctChoiceSha256": "bc184ee69af27139eb9be26731d7c66dc0fd316848373cd3278be2cde2eb7f93",
        "answerIndex": 1,
        "requiredCues": [
          "Maya has more packaging experience",
          "needs new bottle labels"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F3",
        "origExpl": "'invite Maya for a final chat on Thursday'.",
        "origExplSha256": "e795ae097f2adf3b2c566122a2653ed74254f04ce69cc2444fef0c5fb40fc97f",
        "explSha256": "76bfcf19069bf069f3329b2a4fd2c89e82dae1464491fd5f882a55ed439c62a3",
        "restQSha256": "cbd9fccc9dc6b7438b56c6bf73e06ac2eb03c80a92179280327a891eee0a40dc",
        "correctChoiceSha256": "fc2662062ffdef9610020183ea2b087c21d71150d78a7c7463be8a9050bd3ac9",
        "answerIndex": 2,
        "requiredCues": [
          "invite Maya for a final chat on Thursday",
          "Thursday"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      }
    ]
  },
  "lr-part3-550-07": {
    "idx": 323,
    "part": "Part 3",
    "restPSha256": "68f18b6315c3e128a08afcd8509befad544c7a53149b80c700639c0eecad774b",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'due to signal maintenance'.",
        "origExplSha256": "b91b8f60fbad41d036d452f6edee50c776736924db9c62d0aa651508901849df",
        "explSha256": "9efeafa8fc9c8f4a87feceb22cb97b7957ee69ccd0bda18152f39d6c61d1d0c9",
        "restQSha256": "d1871401dd1d87c4a9e1ec677ce6457bba6b0c6d19cb08aaa0bb45cd619705c0",
        "correctChoiceSha256": "59a984d918d66e36bef0ef6084e5f2d29e149c498495acddf89f6f2cece34e70",
        "answerIndex": 1,
        "requiredCues": [
          "canceled due to signal maintenance",
          "Signal maintenance"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "'take the 3:45 train'.",
        "origExplSha256": "c7fc8f01f3ec73d6b167ce9dee2c5457541175929809bae384af545fd7749c2e",
        "explSha256": "19e866bbf6f8cd99c91883aba4c0291bb7b9041f7bed0c2d91c994ee4a735c26",
        "restQSha256": "38ca2f50bf8ad133fb00c930099ee8cfcd702e26d3323fe2a7df852c102b67a6",
        "correctChoiceSha256": "4368fe93a6624296265e3dc44864485f4a236dd9709fd15c44375cad7b28e301",
        "answerIndex": 1,
        "requiredCues": [
          "take the 3:45 train",
          "using the same ticket",
          "3:45"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F3",
        "origExpl": "'here at Counter 2'.",
        "origExplSha256": "f806a38f98481acbc53513f51b649249149313a51f5f836e05c656bd58f51b7a",
        "explSha256": "ab68ffad93b876bbe4ced0eb11b7389e55fbff1ddea77a590642a7b050774bef",
        "restQSha256": "dcffb7ef7fc52820a9e85ba8481ef13b1e9166e4e904db37d5077e384f924bcc",
        "correctChoiceSha256": "2666d82a45b7b9370775d6c72ad14425f16133f902dfe84469d7fed0f835147a",
        "answerIndex": 1,
        "requiredCues": [
          "full refund here at Counter 2",
          "At Counter 2"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      }
    ]
  },
  "lr-part3-550-08": {
    "idx": 324,
    "part": "Part 3",
    "restPSha256": "0eab0cb7eb505dffc82648af8c747520a80470f5b4244180f6bc8050a5672fbd",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "Nữ nói 'Forty-two so far'.",
        "origExplSha256": "6149140c9886623d1db538aee3a868682917ad54f28b2dfd08984ec3118d3321",
        "explSha256": "f73193f894a38d997b9d0a570b08d1302a75769b68cf46012ff09466ba09a83b",
        "restQSha256": "3e134849ae6d1952ae90963c6ea7ca5d6dc76a34295be81e03d5a5b16f6aec63",
        "correctChoiceSha256": "73475cb40a568e8da8a045ced110137e159f890ac4da883b6b17dc651b3a8049",
        "answerIndex": 2,
        "requiredCues": [
          "Forty-two so far",
          "three vegetarians",
          "42"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "'deliver at 11:45 A.M.'.",
        "origExplSha256": "92b5ca93e4c10f7929709b8d76c3311ecb930b985f31b6b3e80d7260db77f151",
        "explSha256": "b92b6bc79bc3f9be922c6dcfad81f4d42133e1f415a64556a0f53bee99a63742",
        "restQSha256": "089600c3e685cb297645a8a5b4e3bce2c6fb904309b720a26a25279338b1c620",
        "correctChoiceSha256": "846d44aae7fd7a622dd26b9e94a7ed20a230e452d2e534aba0b7928e4b731ace",
        "answerIndex": 1,
        "requiredCues": [
          "deliver at 11:45 A.M.",
          "confirm by 3:00 P.M. today",
          "11:45 A.M."
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F3",
        "origExpl": "'confirm by 3:00 P.M. today'.",
        "origExplSha256": "cb75b027034a115c0ffa241882147de1f9dfe7036f8223591afc3b3dc11fe3ea",
        "explSha256": "013b69f5018950427a60d3fb9af5519bffbe51cfea6ec0dfebfd2f8cb33ec634",
        "restQSha256": "9895f2734b0f8c94f27c156118050ffe05121c44d5158f7c48df16eb1998ddc8",
        "correctChoiceSha256": "472241f44d401cec48273a733f94dcc02d3cfd27dd8bf840e8a6bf9eca71037d",
        "answerIndex": 0,
        "requiredCues": [
          "confirm by 3:00 P.M. today",
          "11:45 A.M.",
          "3:00 P.M. today"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      }
    ]
  },
  "lr-part3-550-09": {
    "idx": 325,
    "part": "Part 3",
    "restPSha256": "1336886f5738d4dc598be66a2de83fbdba0b89bb8da5128a517101e5a1568577",
    "questions": [
      {
        "qi": 1,
        "origClass": "F2",
        "origExpl": "Quy định mới dùng tem QR để vào nhà xe.",
        "origExplSha256": "9aa59ecbc867884c0891c6cf405c53868af98f8638dada8bb9b22dc62031dd20",
        "explSha256": "e9e6b8b5da7e5b2ed9944ccd38b7fa6a41337b5e128df6d69372a22f035fab87",
        "restQSha256": "441cabba559b888b249e608f0a0d35d828a5b8cd50b3a20badf351e7a25b1d25",
        "correctChoiceSha256": "7f2f36fcdbcee1d7fb3ecabb2a4a93a4aa7cf332c11d11c2c224ac70d9bdfa89",
        "answerIndex": 1,
        "requiredCues": [
          "employee parking garage",
          "digital QR sticker",
          "paper hangtags won't open the gate anymore",
          "New parking access rules"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "'Starting Monday'.",
        "origExplSha256": "c62a8ace22667ee4ab41d5c993ec17822fc05c03d122b0178ff559ee44d53e87",
        "explSha256": "9a6600f026521fa4ad561a6d0e203b1461bd8496a6f9e92379c6c211336bf1d3",
        "restQSha256": "c00c1cd81c170bf81dcf74a60236e0bd6e164e97ff21990429635076a1fbff88",
        "correctChoiceSha256": "6a00dfc1dc867e8454c2c8856e1512d9bf02a76710e3411c0972aec886c76c61",
        "answerIndex": 2,
        "requiredCues": [
          "Starting Monday",
          "digital QR sticker",
          "Monday"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F3",
        "origExpl": "'from security'.",
        "origExplSha256": "f2b98f4e2a64fc430c23deeb2444367635d1bf5b5e7a22ab0d861f8639da5ab8",
        "explSha256": "88f13de8882e85aee4567cbbb15079d1235d339859658be902f356ae192e9301",
        "restQSha256": "50c38c61a080697a4ad963e75417dbae15e39fc3531aff3e58103a88cd2bfb43",
        "correctChoiceSha256": "2799f5adafb4fb1aefa41fdd527c627f5244cc659db8d64f725da1e1dee4ae4b",
        "answerIndex": 1,
        "requiredCues": [
          "digital QR sticker from security",
          "From security"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      }
    ]
  },
  "lr-part3-550-10": {
    "idx": 326,
    "part": "Part 3",
    "restPSha256": "76c1ef860e9dc86622caa31405c85ab2fca322947924549deeb0295f923045a6",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'The product photos look much sharper'.",
        "origExplSha256": "8a86d9d144118c33442d72eca4beab6ff0c4448efff939dd143106f168228a15",
        "explSha256": "00ce47b7d7fc42b057c2d0ac8a3272cac0ff0511806cf769afd53ac896740ed9",
        "restQSha256": "c3dd44ab16b0e9449670523d441d56ad76c6b75c10941e44358d3ec0882c1adb",
        "correctChoiceSha256": "5a3263b071b3db3b5ad878a6f3d5a628c940aad6e2d4034edca6d1378727e17b",
        "answerIndex": 1,
        "requiredCues": [
          "The product photos look much sharper",
          "The product photos"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 2,
        "origClass": "F3",
        "origExpl": "'make it larger' cho nút Contact Us.",
        "origExplSha256": "496d85f6c1316d07569c8adc530f2c765418af6970a63e13b65bcc3dfed78017",
        "explSha256": "9e223e4484b2984daa860ef5ec1b007b790829d22e76b5b108694e8ae9e74dc4",
        "restQSha256": "4de096020c2f2603501a6cd43d4cad24608ca4dc565207778d978baaa250c835",
        "correctChoiceSha256": "64515c800daee6fd217fa20b46ab953a3184aa04c92dc2b7b6298a26e829e285",
        "answerIndex": 1,
        "requiredCues": [
          "Contact Us",
          "mobile screens",
          "make it larger"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
          "explanation"
        ]
      },
      {
        "qi": 3,
        "origClass": "F3",
        "origExpl": "'before Monday's launch'.",
        "origExplSha256": "4d27bfc6e80398f053119dfd394de7a980a30a6a0c2b402267704877406b7e6a",
        "explSha256": "613eab8fe3a72afed7b2a9bed060dc98c2816c6848637dab0e3decd491185c9e",
        "restQSha256": "964b99e0cb45d389d7ac20ff7a06949e3e43fe0f32108a4076342859a6ada77a",
        "correctChoiceSha256": "6a00dfc1dc867e8454c2c8856e1512d9bf02a76710e3411c0972aec886c76c61",
        "answerIndex": 2,
        "requiredCues": [
          "before Monday's launch",
          "Monday"
        ],
        "qKeys": [
          "question",
          "choices",
          "answerIndex",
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
  assert.equal(targetIds.length, 10);
  assert.equal(new Set(targetIds).size, 10);
  const targetSet = new Set(targetIds);

  const df01 = lock.holdReview.defectFamilies.find(d => d.familyId === 'DF-01');
  const authT69 = new Set(df01.supplementaryTerseOrQuotedIds);
  const authB58 = new Set(df01.ids);
  for (const id of targetIds) {
    assert.equal(authT69.has(id), true, `${id} must belong to authoritative t69`);
    assert.equal(authB58.has(id), false, `${id} must not overlap Core b58`);
    assert.equal(WS_F_SUPP_B1_T69_IDS.has(id), false, `${id} must not overlap Supp B1`);
    assert.equal(WS_F_SUPP_B2_T69_IDS.has(id), false, `${id} must not overlap Supp B2`);
  }

  // Excluded & prior completed Part 2 records byte-identical
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-18'))), EXPECTED_LR_PART2_18_SHA256);
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-56'))), EXPECTED_LR_PART2_56_SHA256);
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-50'))), EXPECTED_LR_PART2_50_SHA256);

  const bareLetterRe = /\b(?:đáp án|lựa chọn|phương án|option|choice|answer)\s*[ABCD]\b|\([ABCD]\)|^[ABCD][\.\)]/i;
  const viRe = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  const rawQuoteOnlyRe = /^(?:(?:Nam|Nữ|Man|Woman|Anh ấy|Cô ấy)\s+(?:nói|nhắc|hỏi|phát hiện|chọn)\s+)?'[^']+'\.?$/i;

  let totalQ = 0, origF2 = 0, origF3 = 0;
  for (const id of targetIds) {
    const exp = EXPECTED_TARGETS[id];
    const matches = lis.filter(p => p.id === id);
    assert.equal(matches.length, 1);
    const p = matches[0];
    assert.equal(lis.indexOf(p), exp.idx);
    assert.equal(p.part, 'Part 3');
    assert.equal(p.editorialStatus, undefined);
    assert.equal(p.questions.length, 3);
    assert.equal(sha256(JSON.stringify(stripKeys(p, ['questions']))), exp.restPSha256, `${id} non-question field mutated`);

    p.questions.forEach((q, i) => {
      totalQ++;
      const eq = exp.questions[i];
      if (eq.origClass === 'F2') origF2++;
      else if (eq.origClass === 'F3') origF3++;
      assert.equal(q.answerIndex, eq.answerIndex);
      assert.equal(sha256(q.choices[q.answerIndex]), eq.correctChoiceSha256);
      assert.equal(sha256(eq.origExpl), eq.origExplSha256);
      assert.equal(sha256(q.explanation), eq.explSha256, `${id} Q${eq.qi} explanation SHA-256 mismatch`);
      assert.notEqual(q.explanation, eq.origExpl, `${id} Q${eq.qi} unchanged`);
      assert.equal(viRe.test(q.explanation), true);
      assert.equal(bareLetterRe.test(q.explanation), false, `${id} Q${eq.qi} contains hardcoded letter ref`);
      assert.equal(rawQuoteOnlyRe.test(q.explanation.trim()), false, `${id} Q${eq.qi} raw quote residual`);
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
  assert.equal(totalQ, 30);
  assert.equal(origF2, 5);
  assert.equal(origF3, 25);

  const nonTargets = lis.filter(p => !targetSet.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonTargets.length, EXPECTED_NON_TARGET_COUNT);
  assert.equal(sha256(Buffer.from(nonTargets.map(p => JSON.stringify(p)).join('\n'), 'utf8')), EXPECTED_NON_TARGET_DIGEST);

  // Remaining t69 inventory: 69 - 23 B1 - 13 B2 - 10 B3 - 1 F4 - 1 archived = 21 (Part 2: 0, Part 3: 0, Part 4: 21)
  const completedT69 = [...authT69].filter(id => WS_F_SUPP_B1_T69_IDS.has(id) || WS_F_SUPP_B2_T69_IDS.has(id) || targetSet.has(id));
  assert.equal(completedT69.length, 46);
  const remainingT69 = [...authT69].filter(id => !targetSet.has(id) && !WS_F_SUPP_B1_T69_IDS.has(id) && !WS_F_SUPP_B2_T69_IDS.has(id) && id !== 'lr-part2-18' && id !== 'lr-part2-56');
  assert.equal(remainingT69.length, 21);
  assert.equal(remainingT69.filter(id => lis.find(p => p.id === id).part === 'Part 2').length, 0);
  assert.equal(remainingT69.filter(id => lis.find(p => p.id === id).part === 'Part 3').length, 0);
  assert.equal(remainingT69.filter(id => lis.find(p => p.id === id).part === 'Part 4').length, 21);

  // Global status & q.id inventory unchanged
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

  // Manifest, data aggregate & protected media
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
    batch: 'WS-F-SUPP-B3',
    targets: 10,
    questions: 30,
    origDefectClasses: { F2: origF2, F3: origF3 },
    completedT69: completedT69.length,
    remainingT69: remainingT69.length,
    remainingByPart: { Part2: 0, Part3: 0, Part4: 21 },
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
