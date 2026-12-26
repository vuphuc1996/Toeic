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
const EXPECTED_NON_TARGET_COUNT = 211;
const EXPECTED_NON_TARGET_DIGEST = 'fdcae4f2b4e8bd8e61d87ff4d25ac2e5d3e3475b45a8a39b8f78c5296e3acd9e';
const EXPECTED_ASSETS_SHA256 = 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1';
const EXPECTED_DATA_AGG_SHA256 = '1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a';

const EXPECTED_TARGETS = {
  "lr-part3-51": {
    "idx": 217,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "6728dfb2cc7a1dcdac727f4490e64d518fdfca8a235932ca0e6bb8222ef39347",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "3dcffd62f86742b1442f407b1e3bced023083beceefaa016200f3a24ca709511",
        "restQSha256": "56707bde36c34ea579f0aaec3b11393c1644f871566f5f730772943ef772e9e7",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "172ec9c857b4359f32f65bad20ce001c7bac2d5ccab044b3a40167fec2199130"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "47606dc284dd2ab76dca7ea4469c46c1936a5a692e9602056d79d74a18ffebc4",
        "restQSha256": "ef49fe545ed2ff3193b3f3e020ffeb8117d1e06fad2caefab05b8b6d400d817d",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "0798efd2f5f5d022f7a32bd7ed673e47047fdf551a5fe1ad0db64911d796701f"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "830e6e5aa27efed360a30e46842809783b3f9498666b7a53b5de751f0f690485",
        "restQSha256": "9119b966864fbf7712362b27bd6dcbe09b25cbd51909fd14323946b1633acbbc",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "a635b58a2b0fc79efa4342d8801303f46df5d49aed1d9c03c32d0412dbc82090"
      }
    ]
  },
  "lr-part3-52": {
    "idx": 218,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "521479379e19218123b2f9ee41059510f73ae638b0fec85dad8879d3f43b4c1e",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "340ff51d3241898d4e5ac4cdadfb8efa8acb0a7e7db843b4600af133f7aa7b72",
        "restQSha256": "afb2d5370cc707a004e74d5fd7311938304ac5c7aad97690b1020607e02e9a3e",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "ca4916e1142834d496b0a050c54b23d343d60824b61e1fcc35d10df22f9dcd4f"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "2c2c22413210e30f3585f33c02a36dec58469c6244ede169d0742ba259834207",
        "restQSha256": "ee3a56c55996d9dd72f400dfeb264c77dae7a891da28ccf45edd5bd9a772b825",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "9faf240df6cee167047f1f5576c29a3c33e1694b53f77820493299745edb9943"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "cbe66439b0f725a405a34e0255f77f7a212c7f7b3a7b89442820c98e1bffadbd",
        "restQSha256": "7d9f650d12cc6be405d658afbf8a05dba3d208319a5c236268adf93656b75a10",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "80d22aad95dbc8d6947ce1fc0dc505c894cbc1f0e4f75a31daec91152b9ca4a2"
      }
    ]
  },
  "lr-part3-53": {
    "idx": 219,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "b904cc0ab4a09dd319c8b77a3b22b22e088ae524447cca205f8927ea7b9dbba7",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "7fe4ad226073c998b835452a4b59b91fa1cd17d8ac0521fd5516ae38837932b4",
        "restQSha256": "80cfa126a1e23ca26cce7a17003f7c2b122e082ab604f340f62324fbb3c7047e",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "dd9037b14cb7ff35e9a1ef834a0a413feb67138a56a6a0d028f9280deb02af6a"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "146ea4355f75b410e14f17dcda9a6897b4ad5ab57e1ac8c597a364a580519f90",
        "restQSha256": "98bc79bbcf7ec82e988e60ff7bd694c23f7b6d39dbf469e914fad2adfa1ae774",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "fce882be4ee94abf5b4aeb7d586acef0c78235f17f25b678ac0b2d218250bff3"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "fe802cbfe7ad26d8abe0493cbc6fb1094e1a5ddfd4ae2b901ed2acfff1335db2",
        "restQSha256": "2c9ae422cf19d94d659a103e15d30b804f74952264c98d7ff88b593c64f0720f",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "fbb8a7cafe945629340f0a36b6c6b3d5c7f1304045832982f80d447c06928004"
      }
    ]
  },
  "lr-part3-54": {
    "idx": 220,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "3e06d8ec294be14e6fef2e32d7cf7aa99d96975935d7cdf168bdf88a810a999d",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "21f546fc4a7d58d24858632245662403581fe604837243a22746fdffed426298",
        "restQSha256": "18e19e37d001fb1dc11cb263f176339be456e2e47888efa8f098d87311d949ef",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "002667b786d68cc87872aafed19a9f72da941a2175f76068956d0668b129e973"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "2056c2c268a37f4d4d4b24de045aaca33e8d7d916565dad9e383fb1b5dd0624f",
        "restQSha256": "709aa6d015cc7972b432137ccdf6643eaefb7cd327d22f5249e298055a517452",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "00ceeab4df7002aad9c625c69e81c47d07f71027ad3600787a73c7e91fdf8d61"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "69b3a9340ef729d847d2e971443db224ba42a5028e64845660249abe3218b0fb",
        "restQSha256": "5983a30db4081ce310a3125a92e0c0b1a160145f3818f6378d7dd7bcc5d73f06",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "3e6914b7fc3adc624c1db2f1b2ea0d3b5ea5dc45307092fc70252b4728d7faba"
      }
    ]
  },
  "lr-part3-55": {
    "idx": 221,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "60c1ab6da829130a433b0a611a8406fa59325efcbd426533964b7974eae41d55",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "2d51213264e82dacc0925b94c33fecad33100181d599ac789323e9ea069798f2",
        "restQSha256": "e3a04a09a0d0bebd26292285230c85c7a79403592c61edeb5f91bb789bdaf9c8",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "12f5aedc5d39035cfd80b4569a521de7b4b577cf206326a6fced1572006c4b04"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "954248072f6dc09a6a6627f34be10cb4803c5cd83eaff30726f98d96aeb294c2",
        "restQSha256": "d20bcffd962ab8bdbe212034ab01c40ecb32c09311b34bb863e214058c4a9d0a",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "4a121eb9245db4bcd7be6d84fdbc8db98b476b3302046a49fa84397f74241982"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "1dcd594b4326f21fe99517da36ac962c25146268913f0f9d11202747dfd53e31",
        "restQSha256": "0c667a70db4ec2990b38fc72d74d878a0aa622f6a2cedd95019580307ba69400",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "8a9ac94f11da8817d98a16750facb110a5c1756178aac61f66c04f328c16beb5"
      }
    ]
  },
  "lr-part3-56": {
    "idx": 222,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "037c827c934aac866443a6d906b8a2742014331e8feb961a228de4a291d03bc7",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "d3435a812532f808ada4f7602a6548307ea4795e8e8071e57f1f3d910dcbad5f",
        "restQSha256": "ef93bb2d5126a7fa587ce557274874477107d8f4b6198cfb072d3e3d80d78885",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "0121f3d4b26ae9a6bfd81eb0150f20e9a5a87005ec96e4c9ae5792fd7962d724"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "6b63815f936ca8f4d5c40a7d44a862f0a69fb346f08867c566a1e84d546a63f3",
        "restQSha256": "b7f872c759776629e5c3df2de12092e0844276984117af3b766c28f6c9f5a839",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "06272ca5d789e7948359724eab9170a88aa086ec71011397f73641ec5c37e2b7"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "955f623fc111ed9122a4a69fa69fdce14da985e6dac55374815e9e266c17dd2d",
        "restQSha256": "77bc32c47f76c943dc198901e82f4ca1ab939b306938d386e2956cdb82ce3142",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "3048f29eafadca2b0dc57c599586cc17ee2a898d281a688d1f4530e690e806fb"
      }
    ]
  },
  "lr-part3-57": {
    "idx": 223,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "4b4cbf5860813aa6bfd088ebea0861f810c21d2501551dd7dee6ed6913388be7",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "5d67f32c4c12424a303efcbf3c67e8d75ad525eed597e75f1b4554bdde88167a",
        "restQSha256": "e1e4ed0cc386e5ead9d1f3d3bdbbc373cce1f1bc08222329a39df1b51170a3a6",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "ba5b5adf871d0b689372a35355d8f15075651425b2593137bf720dcc8e710e89"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "8376df836b3cd7d85918e3ef227e36ee269999042b07709c33af6e80f8786349",
        "restQSha256": "8eaf205dfa000f5231c5e35e9126125ab093fbc667b3346e394eb15dd7c7ee96",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "23d45493ec215c2a33ad45ac01f978244ad1ca1e777295a190e78fbba2518709"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "5c0338a3970e26e35da87615067611281c8a059f946f751abe34b876e8150d6c",
        "restQSha256": "22e3268f64a52994c5205d5e71aa68c424bb08f19a1ef3267c1cbb37d458874c",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "a7cb2efbb50d88f9a23df973f05cfe98daca6b52d1366f9203ce5c4afda7fd70"
      }
    ]
  },
  "lr-part3-58": {
    "idx": 240,
    "part": "Part 3",
    "segCount": 3,
    "qCount": 3,
    "restPSha256": "ed04992ea72609a3d72498f96e6d89661c97389b157b3f6d2c1068a75573bec6",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "2a74398fa103e0f77fd7284b97d9bbe6100c2f30b8ca7eabefd41bbf7e8c2c3b",
        "restQSha256": "b12df5635225db5f91415c09825266104c621f3dab5801ab94e17860f9a2245c",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "2c1da288c620fae0e82c7c7a31cb5d45ec9db3269c82cd2d43af3ff72cc7bfd6"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "71137e341a2efdec73e6d2f480a03fd57b34b94ec402e105e1a8005d162ba7d7",
        "restQSha256": "1f33c4e8db3d136e3b52bf839f96432d1361f109b6349aa0772246cfbba9e305",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "c3d47d9e0dec196131984630143134d910d88e6b28c043adc87f8f6f063108c9"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "0b2bd082d0485b731daa70ef000779a08a735d74df52b567094c8e144ae072ae",
        "restQSha256": "abb8d54d2c80bb7c509a697e762844f308a94333c8d172cab6d1a161aa495d42",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "f28d3ca5808b2b16793b102f3ec960f37c5d68989828d51f814aef7e14edb180"
      }
    ]
  },
  "lr-part4-41": {
    "idx": 224,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "7f1c95443287a5586690d83906bfcd2ad159a75041472538b282a6bb98bd193c",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "5afe928918be9509e730dd2610966e5f209e809ce9b372e126ab64842331ff87",
        "restQSha256": "88abe9b2ed2403547d15cf243d7a1206527c1ea54d7837428d2360b9b39ef3fb",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "32b634b8898c07efbeb397da71cdc08819ac384c3a28cb4fcfe483f2cfa7e1d0"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "9b154e83ee7eaa40fb84430d3036bbde99a3faba6aff1088affba2412b7b5eb6",
        "restQSha256": "7888babd6d6a60bf78190d8d1ae2a210afb6e3a656744df43d80711127567d30",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "47d1987842d8d0192c30131d6316c2b1d27a7581310de26335668b07775842ad"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "818c82c8a9dda75197f062355c272bbd0bab69fa91d514446b97da795ff3cc11",
        "restQSha256": "67e41ad0fea01aa06d5bfa35bce38f2196431bf87754943b76720d050fc51e71",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "94940db5f733129cacb21ff783dc5ac8186c64adb150347789e8c39aebe88a1d"
      }
    ]
  },
  "lr-part4-42": {
    "idx": 225,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "e27382b4d93b2d84293d3663cbfe98260d984859bd96e8dd100e169f4a1010fc",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "1c0fdf0fbc92a16f842aec0e51cbd5c5dfee726057cb7a8c9563a9eb97c404da",
        "restQSha256": "bdc298af99e6e3edb23adeeb5070d4e6062eb6b769b92cf63d564d0e4402adcd",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "acabb854b2df8a3a03b04416f510f249ee339df1deb1467201f6b3aa12f13c17"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "6525c4f52d5ab4a1f6738728c75cc070607cf5eee87a8d478de69e01158e3d30",
        "restQSha256": "935da111ce6478ae65cc5bdbddf7e4cb093329948be0388d1bfeb3f6fbed4b6c",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "271272b40c27617063e438da3ba3857217152e22f87dd42a8b9e7ceb7474268a",
        "restQSha256": "659f5152e65b529e2d6b0991c5a82d4080b5e82debce89400ad382c324b5f9eb",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "1a615a29c5e7928b67558c77169f51f82d34137bf75dee44918d59d28f42a301"
      }
    ]
  },
  "lr-part4-43": {
    "idx": 226,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "fcbee2ba4e5c3b39c5cfa097fa43528fa4ca8a558c9860df9024d774e5f92d3f",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "6657ae7671228d816205e472cae6a10d10fcb7558fc2578fae0c96d56a38fc1b",
        "restQSha256": "507960184c376937f0d1d083942cd1922e822fc68f7e911b8da24a33b481296b",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "43d2874b46506e14b4666cc879465a6c5a21b3f0cda134e6ae963ec663953b76"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "b0c92b81af0f5e288d2fc23a9ad61c170d1436dd4721c8aa51ef28ab75bcce09",
        "restQSha256": "0a6a79406c671a533281f6dc7d5df05872fdc93306c272ea88aad157e08e956f",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "b9e0b590c2192611106bfdf29ef7418963bad9ee895be4fc12599ed3d54402d6"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "f24f187a41e788870788aaa83d2c31a9340be1ade2f7c9534995ed971556fdbb",
        "restQSha256": "e6d2ccacc2caa202c4fa9dcb67a7b8b85b315d2de5915c1e5dd3818a42f44e36",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "53969d8878eb72a4da0b95a62427865b00eb868b7ce9a1b7e4a13669f39fcb1b"
      }
    ]
  },
  "lr-part4-44": {
    "idx": 227,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "c4d2eb8cc1621682fd93784c1c687398b4ce0d8196d0a9df69a7cabfc3f44b95",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "2e2b97aae8f58917a3146ec2c7022c65f8565c4b7590f15a1570e7885d757f15",
        "restQSha256": "206f937ebec35ab7733aec438be9dcdc2cf75bf7d2e03dd646d0075394f8f894",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "b901c4b710c0411420df1dcf7f56bc020ef98d89c3d52cd7947bcd873dd7d4be"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "36b69aa4e0b088a86a6d7533f6acafc50f0ee4fff6d6bed494cd0bb5c2c123ea",
        "restQSha256": "80df8435b255a4a158c6b23189373123b61920dd2000e463ed8df6bdb5133579",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "ef5a6b7ef0ac689cf85e3606f046e3044835170755e75254d5af649eff4cc699"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "0902208209d0ace0f65650bbffd010dfbf6f4ca79554eb015ca02da0af366d1c",
        "restQSha256": "5cd13dbcffca41b8b066ac45ff910e272c65f707e43719f5e53dc0537b05745b",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "95cab927be8ab14f9d00dc297241aab83095ef599855fa95c5650a3ef63423f3"
      }
    ]
  },
  "lr-part4-45": {
    "idx": 228,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "2fd9400ee9b78cb290cd97e2085a73f3683ea00fc720304a9fcc4f27b275ced2",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "d4e37b58d0dfeb896c5eaa33acf14539da6eab6bda4ca73ac7a5291458c776ce",
        "restQSha256": "96dde63a1198f758c04137d24485474b41894ee2e02d8e1bdd258cdd321bbcfc",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "6bef8cd63e9489e3105d5622fbb48b2d0f5b40733ef8077827b4aad10b117960"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "ef53ef992ea2b766db5bd742adf1e528fe19a3c30c7cd30ae0bf8df62fc9255c",
        "restQSha256": "377a0e7a779bd046adfe5f49040bdf6cddca8cc602cf335a634910799bd21cd5",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "182f210cfa8c4a7d7037f1fd2759cfde8e676e2b684bde9b1a508dbde90d8290"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "845154e317133514767906c63dc744024faad24b64a43fad4612f395a6a7ea26",
        "restQSha256": "9b6631eaf4663c00c1e91bb6791e8ae527b5ca2123cc00c4fac872182de1f8cf",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "8f76b9ccdc49facbca5c97c2389b95b0731ca368a205123ae89702f4d1c02881"
      }
    ]
  },
  "lr-part4-46": {
    "idx": 229,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "a9bca4c9a325d9eb766c34f6549cf66bd6fa8bc3bcc66a35c8bb006f080ef63e",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "12b1864c666c14c959fe760cfffb95d14c84f0820b8febd4c3d9ad5d921144d5",
        "restQSha256": "f01f2afeda36a9e199e64678d8e83fcb593a01e9600f72663b143c465ca05441",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "9246e8396ba6167268d95e134afb826acf2f206806a4234e28748fb1b76c41b3"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "4076864e0c6a8777f9969026d60f2cfe606f541c8c1bc9e168c58a309c477739",
        "restQSha256": "fcdfbcaad7632dbedb9a95d96b1c23206a16f6db1c2991b613ba26880839fac2",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "26db6e9327fa7134a119a6b364d8710f6e018a8c202b4bbaf6546b25a6896620"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "09c0a2eeb9852c0cd7425d632ea92cc4ae937b83c3c71f5d54ac10aebf34b5c7",
        "restQSha256": "197b8533445aedf203e82e84477b1d49f4d640531cbebfc95fb62731f09f780f",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "2a34cb09987ad72aea86ac16c49242c6e4833657b9a04b00e065b57dff297330"
      }
    ]
  },
  "lr-part4-47": {
    "idx": 248,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "726bdba4ecd2994d9f60937881ee671c484324d98abd80774d4858033736ece8",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "adb3e57eaece3f08799ef3774670e8fa1afeb0bed52268dabd688403431c3fa9",
        "restQSha256": "6eea87099739665d9716fbf4e542e745abc970c9add0457a885ba32561fb4dd0",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "79907a97681e19bcf40eb23092ab4fbd6202259e388e98b1b1028ae55c1ccdcc"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "4617286fb8f373825ceaff4660a3a9a384c7f9203acd3f12c0d212fd00887936",
        "restQSha256": "5e8000f06f5e28f7c9937f3abd3744f2cd47407a0fe344db57b2eee2c4892b9e",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "013e8f4a57d5223102ebbf25de3ee088173cd3f02fc85918a041b8144c37ef49"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "f4eb0d7031e49f0b97c18ad9e708a7729110267005d032a9172f0649014d5b6a",
        "restQSha256": "27b0bc96bbde7446d178e9f93942b1da7f6a66e6def1d21809f07a692c0b13f1",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "6c535825b07589ddd3c94cdf7fba58a2164cc2e7fb3d21a91cbcf644ce482c76"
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
  const forbiddenProps = ['optionExplanations', 'choiceExplanations', 'evidenceText'];

  let p3Count = 0, p4Count = 0, totalTargetQuestions = 0;
  let minLen = Infinity, maxLen = 0, totalExplChars = 0;
  const explHashes = new Set();

  // 1-14: Verify all 15 approved target passages and all 45 questions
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

    // Every non-questions field on passage must be byte-identical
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

      // Forbidden extra fields must not be added
      for (const fp of forbiddenProps) {
        assert.equal(Object.prototype.hasOwnProperty.call(q, fp), false, `${id} Q${i + 1} must not add ${fp}`);
      }

      // Every non-explanation property on question must be byte-identical
      const restQ = {};
      for (const [k, v] of Object.entries(q)) {
        if (k !== 'explanation') restQ[k] = v;
      }
      assert.equal(sha256(Buffer.from(JSON.stringify(restQ), 'utf8')), qExp.restQSha256, `${id} Q${i + 1} non-explanation property mutated`);

      // Explanation quality, hash lock, zero boilerplate, zero A/B/C/D position refs
      assert.equal(typeof q.explanation, 'string', `${id} Q${i + 1} explanation must be string`);
      const expl = q.explanation;
      assert.equal(expl, expl.trim(), `${id} Q${i + 1} explanation has leading/trailing whitespace`);
      assert(!genericRe.test(expl), `${id} Q${i + 1} still uses generic boilerplate`);
      assert.notEqual(expl, qExp.origExpl, `${id} Q${i + 1} unchanged from boilerplate`);
      assert(expl.length >= 120 && expl.length <= 400, `${id} Q${i + 1} unexpected explanation length ${expl.length}`);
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

  // 15-17: Global counts & non-target immutability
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
  const nonTargets = lis.filter(p => !targetSet.has(p.id) && !WS_F_BATCH2_TARGET_IDS.has(p.id) && !WS_F_BATCH3_TARGET_IDS.has(p.id) && !WS_F_BATCH4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonTargets.length, EXPECTED_NON_TARGET_COUNT);
  assert.equal(
    sha256(Buffer.from(nonTargets.map(p => JSON.stringify(p)).join('\n'), 'utf8')),
    EXPECTED_NON_TARGET_DIGEST,
    'Non-target Listening passages mutated'
  );

  // 18-21: Checksums, manifest 88/88, data aggregate, protected media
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

  // 22-25: Browser runtime check (release allowlist = 0 eligible, enriched explanations load cleanly)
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
        return p && p.questions.length === 3 && p.questions.every(q => typeof q.explanation === 'string' && q.explanation.length >= 120);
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
