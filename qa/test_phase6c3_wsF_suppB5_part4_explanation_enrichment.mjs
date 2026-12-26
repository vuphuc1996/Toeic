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
const EXPECTED_NON_TARGET_COUNT = 330;
const EXPECTED_NON_TARGET_DIGEST = '03bc28fa144ce9750cc8442078aa397587404536bb743c7fbda1dfa220d2ffbe';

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
const WS_F_SUPP_B4_T69_IDS = new Set([
  'mega-part4-01','mega-part4-02','mega-part4-03','mega-part4-04',
  'lr-part4-05','lr-part4-07','lr-part4-08','lr-part4-09','lr-part4-10',
  'lr-part4-11','lr-part4-12','lr-part4-13','lr-part4-14','lr-part4-15'
]);

const EXPECTED_TARGETS = {
  "lr-part4-550-01": {
    "idx": 327,
    "part": "Part 4",
    "restPSha256": "55f141eba63ffde2d48262529022bfa6c3c079f5cdf8dbe7ea2136f825c1b687",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'Flight 214 to Singapore'.",
        "origExplSha256": "338f33b98a4fc1b4fdda86deb7921fc74987dfe62209ce4025bc53fbf61d3ee2",
        "explSha256": "21e049b1162163d0e5f87c41519e06097aa713b403a14b655afd4095968b9742",
        "restQSha256": "0b927bd91aee1bedac1bb096208150eff98cde0670ef187edd61357d7da6a0a9",
        "correctChoiceSha256": "c96dd81db196cca5f57bd4270bbb9d9e9d1b242d67f9364005ee1dfdc2632523",
        "answerIndex": 1,
        "requiredCues": [
          "Flight 214 to Singapore",
          "Singapore"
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
        "origExpl": "'at Gate 12'.",
        "origExplSha256": "5893dbb8a122f7a1a83d5c98e85138a494732ab697348f8e798e0ebf7efc65b2",
        "explSha256": "10701f79721400cbf5ba27c83d42e7e7cd4ab710a682a4b6c1b2a0eca3e3a6f0",
        "restQSha256": "a6179196444203164162b644df3e6a8fbd62c2051d072977fdcfb4dcf9ab1f70",
        "correctChoiceSha256": "0ab6e9f7b95691b46267a0537c8cf7976ccf17811fbbe4ba14a17e45b57bf038",
        "answerIndex": 1,
        "requiredCues": [
          "Boarding will begin in 15 minutes at Gate 12",
          "Gate 12"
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
        "origExpl": "'passport and boarding pass'.",
        "origExplSha256": "f72503337253cdaf7b7d530b0af15a8d9f39c0a19b345e016050cd323f25c6b5",
        "explSha256": "11278f83c9f91e3a531327e5cd0934246dccf3d650b517f5a7471279ff18bc99",
        "restQSha256": "922b319761c9612014e1b12c6f33eaa494983d0a7e8b5036038d8fae562e545e",
        "correctChoiceSha256": "a18388abbde0e8fdbe70edcff9c28d52773164a3eee685956c3b69feb4d848b2",
        "answerIndex": 1,
        "requiredCues": [
          "passport and boarding pass ready",
          "for inspection"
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
  "lr-part4-550-02": {
    "idx": 328,
    "part": "Part 4",
    "restPSha256": "67817023e6a4625411db1ba4d4b6d0ada875982d219aca8084b43767a4e6adbe",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'Monday through Saturday'.",
        "origExplSha256": "d28c153b640589b1686d9b014829e73acfaa08823fb1a290413c283324f882d9",
        "explSha256": "dd5fda8d93a87be1edc5de255d15e5ca3af633aab60c6dff544b379e389d4476",
        "restQSha256": "dec31e511b6d91786f2d9f6a983a2c13fd17645e271c7b0cfec9d23676868cc4",
        "correctChoiceSha256": "a2420e973c5db7d693a4664702ed53fd44958192d3eb34ea24c7969ec8f8bfe6",
        "answerIndex": 2,
        "requiredCues": [
          "Monday through Saturday",
          "8:00 A.M. to 6:00 P.M."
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
        "origExpl": "'For billing and insurance questions, press 2'.",
        "origExplSha256": "9fccd40e540879313137b24cf5ea90518a32e13cca2a641980ff1edee6c79ac4",
        "explSha256": "d236145de486b1c3aa1a2a1dc57b02730acda875ae3dd0dc4a9fa881653847ca",
        "restQSha256": "0b51298ff6e2e75958b231790b54472bc451dcb9ce2d7e173a57f7adacb378e2",
        "correctChoiceSha256": "103ec7f899578483171306160a0aa21ed6bb3c2c7f3ec6e3a291e00a34954152",
        "answerIndex": 1,
        "requiredCues": [
          "For billing and insurance questions, press 2",
          "press 2"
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
        "origExpl": "'speak with an on-call nurse'.",
        "origExplSha256": "e0ad91aba2b47ee6410123671bae662d76e2a566c8e578d1260732b04d55c659",
        "explSha256": "822d3580b809c4244d755c363948745b3fa4c5ce0dad8d8c7fe49d0c2292e270",
        "restQSha256": "5cb9893f3b09cdfcbef95f1ccd154991f5c90573ef7ecff7dd807f0ebd4e7995",
        "correctChoiceSha256": "180e02816272a480bd6a0e6c5539260c3cd4f3fe5f2f7b38765c92c280aa7c89",
        "answerIndex": 2,
        "requiredCues": [
          "stay on the line",
          "speak with an on-call nurse"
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
  "lr-part4-550-03": {
    "idx": 329,
    "part": "Part 4",
    "restPSha256": "725200d194adbc6122ca6ca607e341b7b646746afd5d14a25d6af0759b281ed2",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'the reception desk was closed'.",
        "origExplSha256": "ed0168de90744ef24719aa07cf0d7b8b418eeac329ea0051383d50d3133ae153",
        "explSha256": "e80fe4d852a7d3ed6d7daf5b1269cca5069ba573ecf5cc63e1bebe618d016b21",
        "restQSha256": "8692c8ddbe17cdde8c1a57d2d99fea1e8e8505f75577df6dd0b227c9a93dcbf0",
        "correctChoiceSha256": "74f1b746cdef24f20260118f6bf6b653eb9ea7286f00c0d42df25d5702447dbb",
        "answerIndex": 1,
        "requiredCues": [
          "10:20 A.M.",
          "the reception desk was closed"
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
        "origExpl": "'tomorrow between 9:00 and 11:00 A.M.'.",
        "origExplSha256": "f1557bca198959208e523e4dcd7cd87171b788f0bd1f9801a6fc7cad9b20250d",
        "explSha256": "610fb2707c3ebf3ee7062f3fac2bb3ec71ab2c8f8ed2acd0b620ceaa77281fbf",
        "restQSha256": "2e24241eafe9cec8089b97daa86478ea254e83078e2847b1bb54069cd9c70339",
        "correctChoiceSha256": "c39ba0f35502af0b4bbbe5f94b603bb9ac6d526d1182bdadadcc88179bb8c548",
        "answerIndex": 1,
        "requiredCues": [
          "try again tomorrow between 9:00 and 11:00 A.M.",
          "Tomorrow between 9:00 and 11:00 A.M."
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
        "origExpl": "'call us back at 555-0194 before 5:00 P.M.'.",
        "origExplSha256": "848b6371362ec76995dc6d83da2d6dbce55f59be2c39bda938567d8f6786c46d",
        "explSha256": "8cbfc4f25ad794b8cda232d5430846a14409c66125483bacaf4be24065f4707c",
        "restQSha256": "7aaddb3f8f37c09f0d79fbad4146c78ede12ef4d093321b43e9edcd24bc7cc2b",
        "correctChoiceSha256": "63db3bb291cea24e3e7b1855ece563069f33ab9ecce4c9e0a1b80cb2bff9447d",
        "answerIndex": 1,
        "requiredCues": [
          "downtown depot",
          "call us back at 555-0194 before 5:00 P.M."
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
  "lr-part4-550-05": {
    "idx": 331,
    "part": "Part 4",
    "restPSha256": "eca39dce72708571e7079274e3ad419930f1af822edb48022f507d37ebdf8ea7",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'introduce our keynote speaker, Dr. Elena Gomez'.",
        "origExplSha256": "6c982d82393bdbd1521beea3d0dca081c63a5300ee6c7ce64ed554a4b2ae3ac9",
        "explSha256": "cd31b664ebea2b7b5b25ad08e33441d9ccfacc001794775894ea944f0546021a",
        "restQSha256": "e59f068a4c6e4a6f70f5f26989fb530612354484dd282de78b45d8f8b970159c",
        "correctChoiceSha256": "2f54cf0de58024be0d25b4cc0b5b9404410da13d83ab0f0b7fea294b8fe9795b",
        "answerIndex": 1,
        "requiredCues": [
          "I'm pleased to introduce our keynote speaker, Dr. Elena Gomez",
          "Small Business Summit"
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
        "origExpl": "'spent twelve years advising retail startups'.",
        "origExplSha256": "b18b171939882ad0f32bbfc377aa38b0752705e874fa534978533f72c54c1bbc",
        "explSha256": "16921e7dbc14f6ca4de1b34453f9fcd439956196be522e079efbd0a42f06ce8b",
        "restQSha256": "9bfeb821bd84990f549641afbe425df34f380d818fc45e7c98dd8885ef3ccf8b",
        "correctChoiceSha256": "7332b38d133c2a8d4e2f0485a9e1c711be77b8803079f99f8bb2e0ed604221ab",
        "answerIndex": 2,
        "requiredCues": [
          "spent twelve years advising retail startups",
          "12 years"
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
        "origExpl": "'sign copies of her book in the lobby'.",
        "origExplSha256": "c0d12e4359caafcac03ac604f83c98d29ac31e71d6346b30c97da262dbc070bf",
        "explSha256": "55357ebf6e5547fdd9c3bbec071509ea7cbf7d7a47e46f9395cebdbde2ef3cc1",
        "restQSha256": "c315c04ba8259dac09f1cdff067e46e6527ffc34ece5778504928ee0b546e089",
        "correctChoiceSha256": "fd2c3f5f3dad56a7b5c68b061d278b1aaef93e1366256794a58529e5c8e40b6f",
        "answerIndex": 2,
        "requiredCues": [
          "After her talk",
          "sign copies of her book in the lobby"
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
  "lr-part4-550-06": {
    "idx": 332,
    "part": "Part 4",
    "restPSha256": "c651b4835e065e08b4f1dcbf442b98a070dabe18f370fd1277aaf5b2779f9f51",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'switching from paper expense forms to the SpendTrack mobile app'.",
        "origExplSha256": "c5b7d140721b02468e89d3b9e92e89dbccb46418f1bb6eedc69fe1fd7d02f811",
        "explSha256": "5a994bdde4a97e0739edc799f47077f187620adee23384db7c01bef9ad617e93",
        "restQSha256": "6479ac0cad093608fbc22b372dda0976c6777d54b378a4a92f1bc662e822678e",
        "correctChoiceSha256": "9c2183eb9e140443bc2d82239e420d47f61ab5c1ca22b001b142507d0549fa54",
        "answerIndex": 1,
        "requiredCues": [
          "switching from paper expense forms to the SpendTrack mobile app",
          "SpendTrack"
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
        "origExpl": "'take a photo of your receipt and select the project code'.",
        "origExplSha256": "fed07b7cb66df901dca5d34a2c8954d17c2725c5bfc00f47b08a2f0b694cfcfa",
        "explSha256": "796a5c27da31298d24546568321cff0616b05222794ce2e4c77d07784293b982",
        "restQSha256": "067a18c8fa4f579a3d07bdfbda38658c6dedec852784b0d0624ad26f416a26df",
        "correctChoiceSha256": "6b9d8b44be83965e2bb8a1958e1d158dd00e977b2e69df3e3c91ab8838feebc4",
        "answerIndex": 1,
        "requiredCues": [
          "take a photo of your receipt and select the project code"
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
        "origExpl": "'by Friday'.",
        "origExplSha256": "06930a1cf827a25327ae7449e0d5af9a0959c2c9a58903870fee315ceb440877",
        "explSha256": "72628dde35800b09ac258ff13c6c431a502f4a72378b02d6921bc779b83a2d2c",
        "restQSha256": "881e73f52248d67e7a810e2cef1351a4b848ea55f45ed08023e01dcdd8ae8aa1",
        "correctChoiceSha256": "e21f3f372a46d4be7b49f6809fc91baefeadae004af06485518e124a142c0271",
        "answerIndex": 2,
        "requiredCues": [
          "All receipts for this month",
          "old paper form by Friday"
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
  "lr-part4-550-07": {
    "idx": 333,
    "part": "Part 4",
    "restPSha256": "0a6f6b85673aca38081f03fd4c291717f8cc4fe7f38e7f5225ed71f87df38335",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'45-minute guided tour'.",
        "origExplSha256": "46fbe1959c1d49eacee993b50e1d433a9a27df1901f490874520f460ea8c4f0c",
        "explSha256": "cc19c7808c9c7c00451678504d8b623308ccf01f45cd7ec6c731803ec36d5c26",
        "restQSha256": "686313d254ddf56f5493da161184b34d3cdd27b1cfb6934c3603644186b8a38a",
        "correctChoiceSha256": "bc54807d7df55abaf214d21aef97ce35c150ce5c072cf6f287d6c790c72ab265",
        "answerIndex": 2,
        "requiredCues": [
          "45-minute guided tour",
          "Harbor History Gallery"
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
        "origExpl": "'Flash photography is not permitted'.",
        "origExplSha256": "b9177e61889ffb6cd22be8a70782806a2e4e228bb037a925e58abe9059426444",
        "explSha256": "838708edbae5742213dff96f2af3de4ae1a736179635ffa96e792ba2680a7ba0",
        "restQSha256": "45c81e10c4d61e233c23b5f176816c92fcd3fd6c9e7a3fec9f5e3833f4490197",
        "correctChoiceSha256": "590e6d23f86d0744874bade4be19960eb25f368c1e22572181ee96e65eabcd18",
        "answerIndex": 1,
        "requiredCues": [
          "Flash photography is not permitted",
          "non-flash photos are welcome"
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
        "origExpl": "'on Floor 4'.",
        "origExplSha256": "a25227e73f5ffa3750e611a3bef329eda121b558940e39c038343c1a722e97d1",
        "explSha256": "8f88140e2c3c158e2818ce43e8d1a82d7c1d6a6aa61680f0a9019efbfeddd8d3",
        "restQSha256": "e0f376cd5732fe6ebaa92e7c2122e2cf5969b5c5a042b9a22d2cb4e8fd40e0f8",
        "correctChoiceSha256": "7b5e13139f08bd6195431df76b7b20b8e5f893618165066c622176668107318b",
        "answerIndex": 3,
        "requiredCues": [
          "rooftop cafe on Floor 4",
          "Floor 4"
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
  "lr-part4-550-08": {
    "idx": 334,
    "part": "Part 4",
    "restPSha256": "572f75ed0159e90748dd0985f9afbc489bd469481d3e44b61c2f896df0fa364e",
    "questions": [
      {
        "qi": 1,
        "origClass": "F3",
        "origExpl": "'Heavy rain has caused minor flooding'.",
        "origExplSha256": "f760cdcdb0fd8a5ec68470b035ba014fe7b2617e769b31f0c47de44a606c48e6",
        "explSha256": "ed1ffb26b04c0bea8ead282e39de28f0a5696dfb40046eae2468dc3fe5f62186",
        "restQSha256": "3eb839f8e3952037f7debe28cadfbdf3bd479a21efff41290aa5a366fbc3e458",
        "correctChoiceSha256": "7a8edac7f7f1b2ed78209c9d448d5cb61b6147c32675815eb4cc073bfd78edb2",
        "answerIndex": 2,
        "requiredCues": [
          "Heavy rain has caused minor flooding",
          "Highway 9 near Exit 14"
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
        "origExpl": "'advised to take Oak Avenue instead'.",
        "origExplSha256": "1f4543b4c5288795ca48ccee42e51d7c17df24a1d9cbf77529d791e5434624a5",
        "explSha256": "86dc433e057c482219e4af2aa033991cde953a0354250c3b71a8da03d640cfeb",
        "restQSha256": "4910abf5f1c8a6e2bfe0724d61dff3419e295090cda7f2375c9e0dff4a0564ce",
        "correctChoiceSha256": "87fe24aa4c97fe8033e087873204d5440f958ae80832dd19e386c5a0451e00f3",
        "answerIndex": 1,
        "requiredCues": [
          "Drivers heading downtown",
          "advised to take Oak Avenue instead"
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
        "origExpl": "'operating on schedule'.",
        "origExplSha256": "9aa4c7c38bea168f34be698f6a9f6e0a3ee663dbbfbaf980f6cecff8fd53a7c0",
        "explSha256": "03854e3ca26b20237a401f86a1b823f7080f41edcfdd946f1f59ff4fbcf07c88",
        "restQSha256": "5ea7c6d206cf520098d4cdbb971c85a40ff00712a74c54e8a6dcbaed59d412d7",
        "correctChoiceSha256": "8828d82e5db8762b1be72e44e468ddd95064f2a3af09fb23ea179bb66a134780",
        "answerIndex": 2,
        "requiredCues": [
          "City rail lines are operating on schedule",
          "On schedule"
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
  assert.equal(targetIds.length, 7);
  assert.equal(new Set(targetIds).size, 7);
  const targetSet = new Set(targetIds);

  const df01 = lock.holdReview.defectFamilies.find(d => d.familyId === 'DF-01');
  const authT69 = new Set(df01.supplementaryTerseOrQuotedIds);
  const authB58 = new Set(df01.ids);
  assert.equal(authT69.size, 69);
  for (const id of targetIds) {
    assert.equal(authT69.has(id), true, `${id} must belong to authoritative t69`);
    assert.equal(authB58.has(id), false, `${id} must not overlap Core b58`);
    assert.equal(WS_F_SUPP_B1_T69_IDS.has(id), false);
    assert.equal(WS_F_SUPP_B2_T69_IDS.has(id), false);
    assert.equal(WS_F_SUPP_B3_T69_IDS.has(id), false);
    assert.equal(WS_F_SUPP_B4_T69_IDS.has(id), false);
  }

  // Excluded & prior completed Part 2 records byte-identical
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-18'))), EXPECTED_LR_PART2_18_SHA256);
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-56'))), EXPECTED_LR_PART2_56_SHA256);
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-50'))), EXPECTED_LR_PART2_50_SHA256);

  const bareLetterRe = /\b(?:đáp án|lựa chọn|phương án|option|choice|answer)\s*[ABCD]\b|\([ABCD]\)|^[ABCD][\.\)]/i;
  const viRe = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  const rawQuoteOnlyRe = /^'[^']+'\.?$/;

  let totalQ = 0, origF3 = 0;
  for (const id of targetIds) {
    const exp = EXPECTED_TARGETS[id];
    const matches = lis.filter(p => p.id === id);
    assert.equal(matches.length, 1);
    const p = matches[0];
    assert.equal(lis.indexOf(p), exp.idx);
    assert.equal(p.part, 'Part 4');
    assert.equal(p.editorialStatus, undefined);
    assert.equal(p.questions.length, 3);
    assert.equal(sha256(JSON.stringify(stripKeys(p, ['questions']))), exp.restPSha256);

    p.questions.forEach((q, i) => {
      totalQ++;
      const eq = exp.questions[i];
      assert.equal(eq.origClass, 'F3');
      origF3++;
      assert.equal(rawQuoteOnlyRe.test(eq.origExpl.trim()), true);
      assert.equal(rawQuoteOnlyRe.test(q.explanation.trim()), false);
      assert.equal(q.answerIndex, eq.answerIndex);
      assert.equal(sha256(q.choices[q.answerIndex]), eq.correctChoiceSha256);
      assert.equal(sha256(eq.origExpl), eq.origExplSha256);
      assert.equal(sha256(q.explanation), eq.explSha256);
      assert.notEqual(q.explanation, eq.origExpl);
      assert.equal(viRe.test(q.explanation), true);
      assert.equal(bareLetterRe.test(q.explanation), false);
      assert.equal(/Theo nội dung (hội thoại|bài nói)\./i.test(q.explanation), false);
      for (const cue of eq.requiredCues) {
        assert.equal(q.explanation.includes(cue), true, `${id} Q${eq.qi} missing cue: ${cue}`);
      }
      assert.deepEqual(Object.keys(q), eq.qKeys);
      for (const fk of FORBIDDEN_ADDED_KEYS) {
        assert.equal(Object.prototype.hasOwnProperty.call(q, fk), false);
      }
      assert.equal(sha256(JSON.stringify(stripKeys(q, ['explanation']))), eq.restQSha256);
    });
  }
  assert.equal(totalQ, 21);
  assert.equal(origF3, 21);

  const nonTargets = lis.filter(p => !targetSet.has(p.id));
  assert.equal(nonTargets.length, EXPECTED_NON_TARGET_COUNT);
  assert.equal(sha256(Buffer.from(nonTargets.map(p => JSON.stringify(p)).join('\n'), 'utf8')), EXPECTED_NON_TARGET_DIGEST);

  // Full t69 completion reconciliation: 67/67 eligible, 0 remaining, 0 overlap
  const allCompleted = [...WS_F_SUPP_B1_T69_IDS, ...WS_F_SUPP_B2_T69_IDS, ...WS_F_SUPP_B3_T69_IDS, ...WS_F_SUPP_B4_T69_IDS, ...targetIds];
  assert.equal(allCompleted.length, 67);
  assert.equal(new Set(allCompleted).size, 67);
  let completedQs = 0;
  for (const id of allCompleted) {
    assert.equal(authT69.has(id), true);
    assert.equal(authB58.has(id), false);
    completedQs += lis.find(p => p.id === id).questions.length;
  }
  assert.equal(completedQs, 155);
  const remainingT69 = [...authT69].filter(id => !allCompleted.includes(id) && id !== 'lr-part2-18' && id !== 'lr-part2-56');
  assert.equal(remainingT69.length, 0);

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
    batch: 'WS-F-SUPP-B5',
    targets: 7,
    questions: 21,
    origDefectClasses: { F3: origF3 },
    t69Completed: { passages: 67, questions: 155, remaining: 0, overlaps: 0 },
    dec03Separate: 'lr-part2-50',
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
