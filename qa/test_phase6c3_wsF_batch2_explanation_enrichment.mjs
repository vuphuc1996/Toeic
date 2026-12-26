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
const EXPECTED_NON_TARGET_COUNT = 226;
const EXPECTED_NON_TARGET_DIGEST = '8a77ad957e634dea79b47fcfb8f28c2dd0d858421708fbe4a272fe23c84f7421';
const EXPECTED_ASSETS_SHA256 = 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1';
const EXPECTED_DATA_AGG_SHA256 = '1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a';

const EXPECTED_TARGETS = {
  "lr-part3-59": {
    "idx": 241,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "6b1af2b666489afd18c4733d2a20ef28a4745adf887a5821550d1cbc624007e5",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "5273fa9f678db0d5e4fce4f3f4e0a455d59a32e9fd1be24f900949468a23922b",
        "restQSha256": "10719414ccdc3ff084aa4ace1737d5a22f231f23817900b7166a07567a02d731",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "368b6283213fb5600341c60bd765d0e4bb6ccf2689f799eced971f084146f2d7"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "4aba1ae098b83a49bb4e46c50afdd1f0c35569bbf4e32d4ba62dc6d511e26d3a",
        "restQSha256": "3e4000d6950b13d6fbbcf6b1c7ab07a427f61209a2c947861a91794749cd8ab8",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "02ef9a7924ed84924d54daf7de53261bed61861981072edbe25492f272d9e1f0"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "6e292d16c8c992a6a1b4d41085449368fcc2b729d7dcf5960b60fc9717141a4c",
        "restQSha256": "d7165509e7c4491fe4001c20988ec0f0a30d5c5a5757871604b26d9a6dfa40ea",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "b5f6dbae04bd764b0c2f3cb796e404ffdf77fb4cac171d72ec7fa6a2077da252"
      }
    ]
  },
  "lr-part3-60": {
    "idx": 242,
    "part": "Part 3",
    "segCount": 3,
    "qCount": 3,
    "restPSha256": "c02597536b52fdb2405789ba032291a6a7a447a44c68b8a8eff3ab4c4e12d7bb",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "f02f1e9509c09db446f18d41daa781707f20c9a3e766e6063bbe891f88022bb5",
        "restQSha256": "8f8a23f5355c09e4508dca4806ca0acbfd02f85cd78816cbc9434291d6adda74",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "e9a09b1b4b257e6c9d42b90788dc83b1be78103f5474af20054e1b3387bade7d"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "eae8456415dddc36bd1d861374ef9ad828c1af68fd8d9b6d34242169650cb25b",
        "restQSha256": "6b4d0fb4290f28be5f1dfdef879a5cb53a3000e2d890f127e0f078995fe9e04b",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "301883b2b240e3f0e9da918b462bf001660ca90da0dbe43db6b805c441b7533a"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "1e5a692f5637ef22e09b08a49ce2cbceb8e2a406124c31be46dfbc4dea998c42",
        "restQSha256": "87f43f09a719b3690c4b5c920915e70a1ea81fb3cf2d255b30bb6385dde006ed",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "bb9a913cddb14597883b4586ae19abfe076ad1f25cbba863380bc578df131c9c"
      }
    ]
  },
  "lr-part3-61": {
    "idx": 243,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "8725065f01fe7c50e54e2022a4eb58254148f2c2a5e144a5b5c1e74e6274f1b2",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "a08b8d826c56f6e6318afad599db328d44b240334e3f294f31b2e0660482de19",
        "restQSha256": "a92ada891b23766c8bfb0b6c220135fddf98f34e8519b0de06cea2c10efa5eb1",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "9ba92cad570a6eca8290d358ded50d82b79665e32776d8276cbeef552713a917"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "f66426bf33639c102f35f96716f57a4ff44e91ffe576192399db33f2b6cfeb9b",
        "restQSha256": "10c0a96df387aad080e94960c87ddcaa5e7cad05720969c14d02adfbe6e5d4c6",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "9f6a324e343f3fe67ca2b720bce3af8b9bdc740e580908bd73098201b6b993c2"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "a0d36484d8daba6e9bff177cfcb001d78f5b35aa35e49e8caca37237c5b2c2ac",
        "restQSha256": "4df60f6aabe40f4de62ad2b321948b7c095730350857d179bad317d540318e95",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "f173abc06530a3511226c6c3d889f1c5c585ba28d7db357d5e7971d8f7abb5b9"
      }
    ]
  },
  "lr-part3-62": {
    "idx": 244,
    "part": "Part 3",
    "segCount": 3,
    "qCount": 3,
    "restPSha256": "b4af6f6789b2e7976e13aceca458b255b1396e8a174dee1e4335f4df03f8d632",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "785087ac274bce854f9735181ddf74af916b651389579a38100fa4749f6cdcd4",
        "restQSha256": "d496d390b2ec85a8683325327f7cc6cae70379f9010fb630bf6abea289111c1a",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "544591f32610da41044143b2e9a1e2fac0b6894caba8a4e66dabab7f32d53a9a"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "f11a0af456e3fc4305510b3235053424a11eabded139e2ca93c95de96db38da4",
        "restQSha256": "e4177e346adac89d7584b8be2aedb5eb8c71242baf825babd138944a9fda4c3f",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "e7cbe8981ada017275e1fb554bc34a7dd2c7cf47bbec83aabc77f81c77da529d"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "b46424102e499dc8018142715d4f9a61d220f306b584ed79ab356c0800dda848",
        "restQSha256": "fd937c3736a050f4af8dd0bee54214e1951ab56e71bc863654ea9229ca085e18",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "4ec9599fc203d176a301536c2e091a19bc852759b255bd6818810a42c5fed14a"
      }
    ]
  },
  "lr-part3-63": {
    "idx": 245,
    "part": "Part 3",
    "segCount": 3,
    "qCount": 3,
    "restPSha256": "a46f37c137a1a3eb6e8957952357c35698b78bcb8c6014ced5f86f448abd91d6",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "976448c637837593dc057f880a84161c0be9856d3977ee7f81397eb20fd9c5f5",
        "restQSha256": "cb6aa0d62620b881ad11668ea836401c699dbe10cbac1611573e44736f456d73",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "842d3eefe58bb84948f68630d33f9cc2b0d06975e074b277db63e8111e9b393d"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "35a91c350c42ba05730d197cbdaa8cabc99ad0c1285376663757deb5656cc455",
        "restQSha256": "0ae99076c118d30d7aff22e5889411206b7123a316cece77d1d506695867170c",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "088337848db89afff682e661c914356f1e73d8bf5e721ad8238e0bf86eed68df"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "57ff6c302c4dad12c9008bdcdcb3950e2881cb721b30ad6852aa8aaa84c92c6a",
        "restQSha256": "58e5a91bd7566f477fccacfbab63185f83c47d0b3c0403c2e0fa3b59a5c8330a",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "dc883472ca97757da9c9646cd26555d3141de2e8c4f6a3314615dbbdf90d566a"
      }
    ]
  },
  "lr-part3-64": {
    "idx": 246,
    "part": "Part 3",
    "segCount": 3,
    "qCount": 3,
    "restPSha256": "562f147bf2a48bb8636ac050ea7216cd017a5ee180de08c794ca8a1b5254531e",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "bfd30ddda98b0a1fdd18bc720f5a5789c1259a65fd343500df9aefd12d9e0ac3",
        "restQSha256": "d005867d6c2cd37305fb22c27774aed79a32457d829a2af6b0d71c2db9a765a9",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "2a20c132a3ebeeb375ffd448842f5d6a34d86f9a6c35b00b259e554672bc2000"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "7881d875424a960a630ed957f2086539944e723fa7d9c69602a6798d0901fd8b",
        "restQSha256": "849a556c04b5180574a7443a27789508e8f8379194fd677144fb70c79021241d",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "4f12964521c7aed16f2a01c7935519fbc861de392a45f6e4f54ca290e27384ba"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "25287d8d1a24d0860200b86d9258c0457f07cef4c00b9b4e1059f17c08bc6c6f",
        "restQSha256": "a1a2220386d0706b9a7983d0a9f412031870bef1116100bb8874f054eb55f46f",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "61974b62bfbbcc4e9ef54c714ed2bc5c41a9f8cc253d5475184c681813c80eea"
      }
    ]
  },
  "lr-part3-65": {
    "idx": 247,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "a5a6acb4305577db384cd522131a21763509df0a51aa3f3adc55b5c9bc4b6b83",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "5fc1d82c4067b8f075f4dbc3169541f084522c0251d6aafd273532ca91e28a9c",
        "restQSha256": "d17e3974e1490acfa3a7da076de2e11f2b40598e67354cb03becb90159a19e1a",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "f1e1ba465c055a7e0b249800ad3e8e46dd930690c3cb6c16c932d3c746e08b7a"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "1d51b01c180a04fb65427b38deb898ced4d8dc33a212579a9597237c65a2d311",
        "restQSha256": "6f3eb0844daf4c58a770e15953d0c1400052f2367401ff170a53340da5a5e68a",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "dea0fbfcf8c2aba66dd70027d49fdcb12cef1db4268a35dc0406f77e2d31b9f3"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "a2353b48bc19e1bfbc2ef305526f7fee03d4ed3eec362c270ae504185c1cd485",
        "restQSha256": "cda768ed8be776f4eecb0e75802ecc322ff28019c0730a0a7385889e657acdf7",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "21e269c7b05781a5182211234143ccf7b219957d132a6fc9c73fc27848ea94a9"
      }
    ]
  },
  "lr-part3-66": {
    "idx": 265,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "1e2db7d316aeb04f7dc4fe69f1e73b901a47fbb79a84158ebe9c3fe0dd0ae663",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "3e3f7f1f8f3c0b4d10de0698aca05d79311d3337bcbe4c1af9c6b82e3c86f8a3",
        "restQSha256": "59bfe2d94fac39134d4492b60c094bf43f35845e0539995a6924dabad5b718f1",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "8c57273dd161a4b105777c30bc579b4ec547c54e3c71389269b36a8f6c1cd9e2"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "7cff9f11ee12a7723d89379a57f1612e7c00c7e6a67e3e74c3b1dbe0c205bea8",
        "restQSha256": "9e9ad6a6cde66cb3347caf68f3d8ef7cba4fdd4a3563df9b151eaef93eccc24c",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "f1a280e9c089afdc015556b508025bd14565a0d57230edba229421fa53a0d919"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "ca40b227fe6de61e3c9332420a769abc2b6a34394711f857aafe1bc28a42c2a1",
        "restQSha256": "911299a5aee2c3a350c38a7875779f447c3ed10dbf11596a7b6adec9bf6f59ab",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "91d0067eb3fe59eda4812fa184082cf242c61c24b3d9f277f6ebb9f6f6720230"
      }
    ]
  },
  "lr-part4-48": {
    "idx": 249,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "38fd25d5926d0a308242b2adfe0a860c211af1b6283278e5a8645032eae03b52",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "84f53b6c97941405cbffc5e55cae8d9421ecd9c643baad97869c618aa2a6f763",
        "restQSha256": "d3239cb504d6791bbd8a430a963c13d337a36e0f9e17e3c7c70bf9e0be166936",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "771b0256f72e62cb84777718394fc3f98d755618f4eb984b578531bdd4420b4f"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "64c21252d6398105b12b120d237aae359371125532cbafb6f0aba9427245f3dd",
        "restQSha256": "6a39ab61f89332c4ac4155c3cb9e5ad28688da59a17c77c45211d76463d813f0",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "b9e0b590c2192611106bfdf29ef7418963bad9ee895be4fc12599ed3d54402d6"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "74fb66c4ea7a339066b0d14fd94db67fefdbf7ff0201c388ce199859017e0667",
        "restQSha256": "01ee2c11ffd867404060fe71ed3637be0bd66cff1c6d3f16f20ac954eb79dc77",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "798388afc099f0e5a891362eb42480f48ae9a97e2b3f37b3e41b458850071d9b"
      }
    ]
  },
  "lr-part4-49": {
    "idx": 250,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "6063224e0c31ad1147bd769b6eb2a4051e1f445a84fe88e6686ca93b91b936bb",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "94a2c8cf4f522142d7e6692c7e0bc2581bd71e28a295a39b4781a01d1d45efe3",
        "restQSha256": "16997424486eff973189bebf7481c7a4528b9fba3c0cb667e91a7fa0396aad6b",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "b57ede58790216c19a8a5219b3178bc410a6dcff06e0f083f41ae72897b5d6c8"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "f4cc0582a5ca1dc79404ef1b7eb555f4e4727a2de3f8de1bd7e93574d278ef58",
        "restQSha256": "67741d230c298685f593c28756ad972581217ce97202f75acb44e78ea4d030f6",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "50eb240fc972400c2ec1fe7cedc16c54b61f874724f2e45de0de0a00cbd36dee"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "1cf41073e19e20c218ae32e7bdbeafb9dacf0cbdf635f8f36aabf495ef5ebb19",
        "restQSha256": "64ab1fac7337e245f7da41cb762db1d79618a12b228e595e1a72a67a4d864ca0",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "c7ddd80d667f8fd0f855a60405feb7dcecc03dd2e316047225bf6b023762f6c8"
      }
    ]
  },
  "lr-part4-50": {
    "idx": 251,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "0770ed65c0d72eef3d5e5869ceb62a2a52d97a06b53f960041a1cdf88ab701d2",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "56f0fd07473e97d9f4eb87439331da98514d3c9193ee254cb9e85cb4cf518da9",
        "restQSha256": "aa81c165e37afcbf49529780ed87fdf402b0e444c8963003b12a63af9a9b96bc",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "71914bfd090ead98205ba36db1e8f9a873e6124d7acba1ea2bc1ce96cb878de3"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "d83296f2834f0f65b17c6e561fd87b43485102fbee403e63f2e0e7309a5b6567",
        "restQSha256": "1e4dccd59c40a56b31903c6d3dd0fbc18013ee70dadf9f254606aa95d8d0bed0",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "35a9accfa6a715a6b73cca175e0d16d687e36e614b9a4f317e8b8ac058f17e1d"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "d1a895c5ca1893714f6a2aa92322a662cee805f1b1481745ea7247184f8f2638",
        "restQSha256": "75494d8e11a70cea269c47ac485d7d4d64ac461ea82923eeaf1be2332eb2d3aa",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "5ef3fe4c7f5682db9e151c2a8f2d790deaa91215e29269cf8f8ca345eb16042d"
      }
    ]
  },
  "lr-part4-51": {
    "idx": 252,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "72f3d75aa3fec058bd2d101854cb484177061a5ca4cdd9dd651face1fd4689ff",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "c61c371ac6006e3cdeb97346a2ed770cdf57ffe5eabd32e5968f2eccb07fe7df",
        "restQSha256": "db6259edbab9bd26a45a01065acfe9409293e0ccc21a2aff8e24192c3a151896",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "a42b05aca47109f48740c81f83dae3d1047d8f6a51015a9fc98cecec29fb657d"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "922741d1dc5efd2fdad758cb13c0f78bd89f6e4f67dbc3aaedf757c74a813f1f",
        "restQSha256": "e3fe4683f49d375e68668a1976835993458bb0fff9a898db0b6697f153177180",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "e26ae7c3f7d87a85871a4d7e849e4517122251e4cb618a78ec7789b87c816640"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "d4be24eac5e001152db0addd9be3817483efeaaf0d1226bb4e01911e68d701f6",
        "restQSha256": "4e2d4ab9b11846d53282bfa70d458341cca173da0da7f5bc3bcf721acc0b771e",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "5fd0ea3a2404b37c03b7be39a66cb7173182d19fce35412697a3709099ed886e"
      }
    ]
  },
  "lr-part4-52": {
    "idx": 253,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "9f5f68c083fdfba556c4e5395786555e6c70a83872cbdd80f19ca02575caf1d1",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "fbfbc0eaf39fcb939b6a9cb35f37e6c05ef4e2da26d2122e9aeaefcdb82d5501",
        "restQSha256": "bcbb88ce7603fabc55a4860e8f00d42fe5812ddceedb0e1dff1602ceb2f7c220",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "b33f4c4df43d33bbd2fb0e005585896dc304e453ce7b4c0a2f884e87b2bc0f1c"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "cfa15e2252376bab6bef09b5bf48b9c20ea34e41da43f83e4ccfe45938b2f490",
        "restQSha256": "b18a8e44afaed10144ba37be5e824210dc758974fb774b589e837034c0d185bd",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "0278c98da0f980a57f713683ffcd8095498b4ff8cbc425eb4e423a8813beed8b"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "7e8cb5446801e9dff81a5028864bb4a432e517c129fdcf3b5a96d2d99a1461a3",
        "restQSha256": "abe0f8f6a52c2aa901aedf400dea8ebe9d15450e0ccf7fa5956af2983bd76c7f",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "0e905a8ed23ecbe00220dbfedb959785e87ba6032ae98cf0e95d65352e073559"
      }
    ]
  },
  "lr-part4-53": {
    "idx": 254,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "5a7cf0b106e350205df668e951c85c17c6c19c6f0cee26654d9231946843a12a",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "08d53b4a9cc1d66ef9f8dfa18659bf0185ad4f6af04ff1c87d47ed3cd3a815a1",
        "restQSha256": "cd1e2ea82f51eace33f5afe7e091ddbdc57ab0966e9f63e7c743aa877b2b4770",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "e7e18865ac12112adab5dd2062898c40c86505871fdab6bda19e158ac0a373af"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "4435222addf2587a50180d3cb9b449ddfa8f8b2dae4920e5afbbb522e05df728",
        "restQSha256": "98ba6debda01ea285b5cdc2f0f94d22a94eb0cb860aaceb2359074648591a1e3",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "a5d3a8e3c12dccaabe6e854e277d41c005e874a702a83cf0a29b027e0e43fb9a"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "b4608b491f85341dc39b10158f1a3cc5a85c530dab3c63afbeacc25b9ce41312",
        "restQSha256": "374fc865b1ecc90c2d0211feefe4f68170926ad626ae0bcc182b4a57a17260b5",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "7fb6086f7cbaa91cfbb2bed15008f1134a24b7853c6821f6e39d915f8d704c23"
      }
    ]
  },
  "lr-part4-54": {
    "idx": 273,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "e1b8e13440819d285bd885f1d6f30ce87828e940e53c887f75f3cb398351efc1",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "4c8426b5174d29ae9e1d730883635910fc4ebef0d502e1ff314241c1461d3920",
        "restQSha256": "9e1894e2cb41fa0f3290471df68354c10a30ca41c749ab0ddc3dcf99a3122155",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "937d9e9b6664550c8e52ecfb1bf46b51e313dd77fd9caf58089b9a7b1bf153d5"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "e3dd30be2fe80c4fd4c175a01463831ddda218a639cd4a59de915659d354422f",
        "restQSha256": "ca9e2cf6372e1b99c16dbe491c481ace05688b7b185123a417d6a0c20ff2a5d6",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "9dccc30933dee257ee4c93bb5c8ee8378f736af8fe6fcc3543a955b0eebcd52a"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "b8f27fab2d309fd8a231bc44c35abe416746a79e593d772e35133d542c32ee1b",
        "restQSha256": "f50d6998e466a82891261dbef4c337db8d87357d8f7f2f82d27706ef7db2fe8d",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "4787e306be2445325e9b850f7089f4cd248fc1ca1eb972d8a89cec1eac3d2ed1"
      }
    ]
  }
};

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
  const lisBuf = fs.readFileSync('data/listening/listening-library.json');
  const data = JSON.parse(lisBuf.toString('utf8'));
  const lis = data.listening;
  const targetIds = Object.keys(EXPECTED_TARGETS);
  assert.equal(targetIds.length, 15);

  const viRegex = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
  const letterRefRe = /\b(đáp án|phương án|lựa chọn|chọn|câu)\s+[ABCD]\b|\([ABCD]\)|\boption\s+[ABCD]\b|\bchoice\s+[ABCD]\b/i;
  const bareLetterRe = /(^|[\s,;:(“"])[ABCD]([\s,.;:)”"]|$)/;
  const genericRe = /^Theo nội dung (hội thoại|bài nói)\.?$/i;
  const forbiddenProps = ['optionExplanations', 'choiceExplanations', 'answerExplanation', 'rationale', 'evidenceText'];

  let p3Count = 0, p4Count = 0, totalTargetQuestions = 0;
  let minLen = Infinity, maxLen = 0, totalExplChars = 0;
  const explHashes = new Set();

  for (const id of targetIds) {
    const exp = EXPECTED_TARGETS[id];
    const matches = lis.filter(x => x.id === id);
    assert.equal(matches.length, 1, `Expected single occurrence of ${id}, got ${matches.length}`);
    const idx = lis.findIndex(x => x.id === id);
    assert.equal(idx, exp.idx, `${id} passage index moved (${idx} !== ${exp.idx})`);

    const p = matches[0];
    assert.equal(p.part, exp.part, `${id} part changed`);
    assert.equal(p.editorialStatus, undefined, `${id} must remain missing (unset editorialStatus)`);
    assert.equal((p.segments || []).length, exp.segCount, `${id} segment count changed`);
    assert.equal((p.questions || []).length, exp.qCount, `${id} question count changed`);
    assert.equal(exp.qCount, 3, `${id} must have 3 questions`);

    if (p.part === 'Part 3') p3Count++;
    else if (p.part === 'Part 4') p4Count++;

    const restP = {};
    for (const [k, v] of Object.entries(p)) {
      if (k !== 'questions') restP[k] = v;
    }
    assert.equal(sha256(Buffer.from(JSON.stringify(restP), 'utf8')), exp.restPSha256, `${id} non-questions passage field mutated`);

    for (let i = 0; i < p.questions.length; i++) {
      const q = p.questions[i];
      const qExp = exp.questions[i];
      totalTargetQuestions++;

      assert.equal(q.answerIndex, qExp.answerIndex, `${id} Q${i + 1} answerIndex mutated`);
      assert.equal(q.answerIndex, 0, `${id} Q${i + 1} expected answerIndex === 0`);
      assert.equal(sha256(Buffer.from(q.choices[q.answerIndex], 'utf8')), qExp.correctChoiceSha256, `${id} Q${i + 1} correct choice mutated`);

      for (const fp of forbiddenProps) {
        assert.equal(Object.prototype.hasOwnProperty.call(q, fp), false, `${id} Q${i + 1} must not add ${fp}`);
      }

      const restQ = {};
      for (const [k, v] of Object.entries(q)) {
        if (k !== 'explanation') restQ[k] = v;
      }
      assert.equal(sha256(Buffer.from(JSON.stringify(restQ), 'utf8')), qExp.restQSha256, `${id} Q${i + 1} non-explanation property mutated`);

      assert.equal(typeof q.explanation, 'string', `${id} Q${i + 1} explanation must be string`);
      const expl = q.explanation;
      assert.equal(expl, expl.trim(), `${id} Q${i + 1} explanation has leading/trailing whitespace`);
      assert(!genericRe.test(expl), `${id} Q${i + 1} still uses generic boilerplate`);
      assert.notEqual(expl, qExp.origExpl, `${id} Q${i + 1} unchanged from boilerplate`);
      assert(expl.length >= 110 && expl.length <= 400, `${id} Q${i + 1} unexpected explanation length ${expl.length}`);
      assert(viRegex.test(expl), `${id} Q${i + 1} missing Vietnamese diacritics`);
      assert(!letterRefRe.test(expl), `${id} Q${i + 1} contains hardcoded A/B/C/D option reference: ${expl}`);
      assert(!bareLetterRe.test(expl), `${id} Q${i + 1} contains bare A/B/C/D letter reference: ${expl}`);

      const h = sha256(Buffer.from(expl, 'utf8'));
      assert.equal(h, qExp.explSha256, `${id} Q${i + 1} explanation hash mismatch`);
      assert(!explHashes.has(h), `${id} Q${i + 1} duplicate explanation detected`);
      explHashes.add(h);

      minLen = Math.min(minLen, expl.length);
      maxLen = Math.max(maxLen, expl.length);
      totalExplChars += expl.length;
    }
  }

  assert.equal(p3Count, 8);
  assert.equal(p4Count, 7);
  assert.equal(totalTargetQuestions, 45);
  assert.equal(explHashes.size, 45);

  assert.equal(lis.length, 337);
  let totalQ = 0, totalSeg = 0, qOnly = 0, pOnly = 0, hasQId = 0, missingQId = 0;
  let remainingP3Boiler = 0, remainingP4Boiler = 0, remainingActiveBoiler = 0;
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
      const e = String(q.explanation || '').trim();
      if (e === 'Theo nội dung hội thoại.') remainingP3Boiler++;
      if (e === 'Theo nội dung bài nói.') remainingP4Boiler++;
      if (!st && (e === 'Theo nội dung hội thoại.' || e === 'Theo nội dung bài nói.')) remainingActiveBoiler++;
    }
  }
  assert.equal(totalQ, 710);
  assert.equal(totalSeg, 647);
  assert.equal(qOnly, 705);
  assert.equal(pOnly, 5);
  assert.equal(hasQId, 46);
  assert.equal(missingQId, 664);
  assert.deepEqual(counts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });
  assert.equal(remainingP3Boiler, 0);
  assert.equal(remainingP4Boiler, 0);
  assert.equal(remainingActiveBoiler, 0);

  const targetSet = new Set(targetIds);
  const nonTargets = lis.filter(p => !targetSet.has(p.id) && !WS_F_BATCH3_TARGET_IDS.has(p.id) && !WS_F_BATCH4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonTargets.length, EXPECTED_NON_TARGET_COUNT);
  assert.equal(
    sha256(Buffer.from(nonTargets.map(p => JSON.stringify(p)).join('\n'), 'utf8')),
    EXPECTED_NON_TARGET_DIGEST,
    'Non-target Listening passages mutated'
  );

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
      const loadedTargets = ids.filter(id => {
        const p = lib.find(x => x.id === id);
        return p && p.questions.length === 3 && p.questions.every(q => typeof q.explanation === 'string' && q.explanation.length >= 110);
      }).length;
      return {
        allowlist: [...LISTENING_RELEASE_STATUSES].sort(),
        eligibleCount: lib.filter(isListeningReleaseEligible).length,
        loadedTargets
      };
    }, targetIds);

    assert.deepEqual(rtCheck.allowlist, ['approved', 'verified']);
    assert.equal(rtCheck.eligibleCount, 0);
    assert.equal(rtCheck.loadedTargets, 15);
    await ctx.close();
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log(JSON.stringify({
    status: 'PASS',
    targetsVerified: 15,
    partBreakdown: { part3: p3Count, part4: p4Count },
    questionsEnriched: totalTargetQuestions,
    uniqueExplanations: explHashes.size,
    explanationLength: { min: minLen, max: maxLen, totalChars: totalExplChars, avg: Math.round(totalExplChars / totalTargetQuestions) },
    zeroHardcodedOptionLetters: true,
    zeroForbiddenPropsAdded: true,
    remainingBoilerplate: { part3: remainingP3Boiler, part4: remainingP4Boiler, totalActive: remainingActiveBoiler },
    nonTargetsVerified: EXPECTED_NON_TARGET_COUNT,
    manifestVersion: manifest.version,
    manifestEntriesValid: 88,
    manifestSha1: lisSha1,
    listeningSha256: lisSha256,
    dataAggregateSha256: dataTree.sha256,
    assetsAggregateSha256: assetsTree.sha256,
    releaseEligibleCount: 0,
    runtimeTargetsLoaded: 15
  }, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
