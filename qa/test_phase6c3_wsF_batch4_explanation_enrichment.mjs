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
const EXPECTED_NON_TARGET_COUNT = 256;
const EXPECTED_NON_TARGET_DIGEST = '4443fc1c1688ac9a5fd02f8c25ca7220e4e70e37d249d185077333611f0308f7';
const EXPECTED_ASSETS_SHA256 = 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1';
const EXPECTED_DATA_AGG_SHA256 = '1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a';

const CORE_BATCH_IDS = {
  batch1: ["lr-part3-51","lr-part3-52","lr-part3-53","lr-part3-54","lr-part3-55","lr-part3-56","lr-part3-57","lr-part3-58","lr-part4-41","lr-part4-42","lr-part4-43","lr-part4-44","lr-part4-45","lr-part4-46","lr-part4-47"],
  batch2: ["lr-part3-59","lr-part3-60","lr-part3-61","lr-part3-62","lr-part3-63","lr-part3-64","lr-part3-65","lr-part3-66","lr-part4-48","lr-part4-49","lr-part4-50","lr-part4-51","lr-part4-52","lr-part4-53","lr-part4-54"],
  batch3: ["lr-part3-67","lr-part3-68","lr-part3-69","lr-part3-70","lr-part3-71","lr-part3-72","lr-part3-73","lr-part3-74","lr-part4-55","lr-part4-56","lr-part4-57","lr-part4-58","lr-part4-59","lr-part4-60","lr-part4-61"],
  batch4: ["lr-part3-75","lr-part3-76","lr-part3-77","lr-part3-78","lr-part3-79","lr-part3-80","lr-part3-81","lr-part4-62","lr-part4-63","lr-part4-64","lr-part4-65","lr-part4-66","lr-part4-67"]
};

const EXPECTED_TARGETS = {
  "lr-part3-75": {
    "idx": 291,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "b10cfd52bf5e616f1425ea52586f07ea197129b224ec14738a875bb21972b015",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "179a4233d3666bcb115e8a02f7f25cdd09bd76689ba92939ee187bc76cf05b75",
        "restQSha256": "63ae4b53975265b79f492497f3f2fc7512159d2c5c02390b75f1f1a1d2bc02b2",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "2fdc90ff568ba33c041f6189f3129026327e0ccdaa93d80adf0ee2edd3eb3690"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "3b806d4a24f9e950d0556a0e20517b820ae0091b89f3ff0be3ccc8238b16e640",
        "restQSha256": "341de9b655d3de99068e54ca0352109387abfa6024e88df0599db12a66d24578",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "5fba5332691fd7b723a7e8fd68346611beba6112a74da9663284fa0cd5fa0ff6"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "3224ba7a3051baf2b6ed54b88861025512a0a2fe74e8f27932329b2f397828c6",
        "restQSha256": "2500fa84639e6ab3176102f72f06b7adb7db73bdad92a8925c3a4d9118771752",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "550c96fc9f53d2c147baf4c612cf781e8d99484a14890e9ae4d059a762c898ee"
      }
    ]
  },
  "lr-part3-76": {
    "idx": 292,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "1ddb8de641f0f74d7dc23a1557afeb132aa515adc6ffc8aec303130708605f66",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "52543e69fc33782a5d62f0fa9629ae57df8558e2955c665cc7de5a6ac5d79ada",
        "restQSha256": "b549d10c2215fefb699f98f7aac378ebcc48618f9cb1c43fbde35df57b4bd43a",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "4d6d3db3419983aad8d83f39e2bb8ad6a3e7ae94b08ddcf66c788db1d4434ee0"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "2d7fa6fdb3878b12dcf5843959d488807b28c4febe6fe6171b3ac86eef609327",
        "restQSha256": "df6fd1c9a74071b272261bfef549ea9dc7a076e340ec84c03235c8a1fdede6a6",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "adb8bcfeceb5bc0bd84001208ec23d1cd02127841819c803472c6ad15c52582e"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "fa0ce46c9fb44d846564680d893d40e3e654fc1c231d3be06100381483f5ba20",
        "restQSha256": "13e5630fcba6431a424e402ac04dc6a6ff7557b2cf767f55bdd6ba6b3e37b006",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "0137f26180220cc3df38b321b5d4b682b9e9975f39eec05e5d047f2623a2e50d"
      }
    ]
  },
  "lr-part3-77": {
    "idx": 293,
    "part": "Part 3",
    "segCount": 3,
    "qCount": 3,
    "restPSha256": "50a0f7b9e3dbf8afcbe922702f2133a46be64e112d4f1c032d5aae251af40d8b",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "9441bef089ced6bd8ca6ad073472a8f43dd400da40207d6f2e6799bf0a26756c",
        "restQSha256": "62d026281a80b605164fdc6a85a26795ae3cfefedb68b28579a5b072e3e920bc",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "baf67afa20a85d5e837fbf4f75b9b901e38620e50512286cb2c3c9980455c33c"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "dd716d3c6164bc88f3a32f30fc64d615e52f26ab779a520ef450217c6c8265e3",
        "restQSha256": "2841d585d7cf1979fded8cc0a5f39a5dfc369aad04f4de676fe52d8ed11ea52e",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "43fcc598d52bdd2f65402e0db8213c26ee912e0cfef10c5b247a403d86596d7a"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "1e66d9ac4f346237f8be2de28045c69a7efcd115c48d96d2be547fc27a527010",
        "restQSha256": "e57045d868c14c71f5a51a89ca6d46b9b2a10ea23ea589f418a65fe846cdb7d6",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "5303a714c21c47ac6c1ead032603caa31f4c61539175276ee56d9940c3b7c823"
      }
    ]
  },
  "lr-part3-78": {
    "idx": 294,
    "part": "Part 3",
    "segCount": 3,
    "qCount": 3,
    "restPSha256": "27cef0222bae96de985ab7ddcf19964b855c0f777bab61dc72d525252e1a7328",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "4cf9003222a3940a6ad79cd1c93e8b43232b7cc03f971bea0d67c493e7528bae",
        "restQSha256": "937bcfcf19353dc466682669640c61617ceff3723b52bd78ad49c0ead7c2655d",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "79907a97681e19bcf40eb23092ab4fbd6202259e388e98b1b1028ae55c1ccdcc"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "5e35275489ffbd8c7e60a2c9a03eae657d4a3b5516ef9d7a66e9a68b80a2d19b",
        "restQSha256": "ae603d915244fc3ad45a316846272b79435cce4a865f33b9acf08f6739f70ded",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "a0da41a29684f78348040975bb8365d93d9080113166f989e85a4a43a1e91b95"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "79c6474457a3eab62df7c5c9c388d25423f9bf39ac4f50938f5e5444b74acde3",
        "restQSha256": "cb35e6cb3f0e35eceab0a7b1ac02fd0c770fe5ee0edde966bb8fde7aabc50c57",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "cc621750ad65e3ff85904b7bdcf545683eef2cd56dcb3d0c99d9e3161802b209"
      }
    ]
  },
  "lr-part3-79": {
    "idx": 295,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "0d21cbc7aebe0626bb0f028a683c7368913e7e6b1c0edd8a0ca9b9f96d0d6b30",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "1c060e4e191ebc072b95ed1a77341a255966751bdaf4ae7d6ffdbe29e1bc4af2",
        "restQSha256": "db437c822de2600e11cec7b8f0d7dfa7e24c0060078c4ea8586323f4e91f9431",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "feab075ac584002a78510d720da89f07fe6c536f209518aedac1f51d8f83252b"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "0d8582d0d93be52cf6a29db928c737d99af02165d682a298154241e6df29bdbd",
        "restQSha256": "2c714cae6af1d9991f4262e3e6cb9a9f70f42f8f8246bb702768f82d77369409",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "0604cd3138feed202ef293e062da2f4720f77a05d25ee036a7a01c9cfcdd1f0a"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "6c94bec3edae04ebd268cdc2438ca15ee72fb06f57ec672b503673faae887ffe",
        "restQSha256": "225a9581a2dfbbef5e6c5b49f11418ab9f87f24040b2bb80f3b2175084030d86",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "d21ca6154cc77912b4c6ca14baab6d13a783116f9a4ba84616526c6d13599d5c"
      }
    ]
  },
  "lr-part3-80": {
    "idx": 296,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "714550d0556fc2a342a6931a7dea28b5ca8797ce7afc2ede9746ffdefdf2a729",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "8385cf190ba7e16612021f3a5c62f698f1b37a20934f096f1f1dba4143455372",
        "restQSha256": "f0ee75fed266ede7a4f92329d941f86fd77b1252dc3e3de2f43ca598eb9de823",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "7b4f17db53df15c7e7e1d07ff7b8b2050ae328bfae235718f2205392063cf06c"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "c1b7b6460bc8d4ec6411df5f6eb88d586ef384de212a43e8d5fa2d5073571af8",
        "restQSha256": "bf78ffc6f00dcb215ed1dccba69cf5752a483c511de6b28a75a3f2cf8a435ecc",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "e89aa01ebb30721b8babac10266f695dfa94f6a0550fe2818fb4e01ac6a9d89f"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "22cbb717cf1ccd9fdb0b677da226dcde252d1cb9afd008ec5593875dd7bd4b56",
        "restQSha256": "c4d4ab3e0f80b23e20618047cb7d35692bb6d952c408015839add43b4887b96f",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "586b66262bb42f12f3406da89258120f0680994ee5f4e222e71b87be2c6dd48d"
      }
    ]
  },
  "lr-part3-81": {
    "idx": 297,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "95d6bd2a5b291dc9885ba311345a2b5da136e23060b85cdaf948179e4012fe4d",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "777e7201db7e910d02abb31442453347990577a00a66138d70e464e2d4f470b8",
        "restQSha256": "81d2cf8955f826a183e4ec36a2db41edb470113e8696ba433deff4bf89b5e0a5",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "892d1fc4e554d4702ff474cd4dbb9788629e2e0f40770ba8841532a69314a233"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "a886bbd861fce86d32e4dd51fb93a749909d1a3fccb6ae74cc93f42b58e32f7c",
        "restQSha256": "94a1f5a8c54fba92c0ac1c1aaf7cbf62541d9661f29d8a806ce98ed41bf8d029",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "119062573e44f4700085d55eadb76bd529bb57838c6c8c98851130ba5b8c1836"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "120cec64f9478030eb1f3337d6489be1222880ad2d8e2e548f7f0ec04da7ea7e",
        "restQSha256": "20b031d34805ef1c4720d7d558aca7c72b9f3a8640337b7edeb6954766bea2ef",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "c615b57f3f4df1545db0e053dde9bf2de2f028ff1a76a6a17bbc5e5c930327b2"
      }
    ]
  },
  "lr-part4-62": {
    "idx": 299,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "ce94f04930f2b46c68edbf6b59f39a06ebeaf2cb018b1f64eb6e8b25ef551af7",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "ebc73d663ce0a6f15e208782db8c999a452b2663d5603954e70896684ed7fefa",
        "restQSha256": "652dd83e824c3624c146b5b2cb122c5c839d12b6fca9f369c831f5468dd1e222",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "dc9ccbaf5fa39e291ddb8781c4724b31be5c7a4657404b49157dea7c15795f1a"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "81ab40b74863af54b0bbeafd6bdb422a71bca4fd4663403786202d8b8447a4ba",
        "restQSha256": "8814f85ba7eaa2d907ff69e32180f4f98d0ded9565722eca6a0e180c61a2ec63",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "1a13fae49dcc621165ab20d982251952b005fd1a3ed4115a5f072a248abed1e6"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "a7ef4c374b50581942980ed9506a45990fd3c7ec22f3b5c0cf90a86e3439e8d0",
        "restQSha256": "b76dc4fa893d753006ead4edd038f5b851c10cf93cf3ad4088cf42c8055832e5",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "55cdd7ca9e25933082006399aaa8c7d9d86864e8433865d59f487c21e54e8a6c"
      }
    ]
  },
  "lr-part4-63": {
    "idx": 300,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "0af3caab493bec447451093ff964a32ff93cdda6e8286c5dfe77e4337c090d89",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "aaa8578bde27adc38ad628daff084a8b8e6ec5347f24b38fbc0569b99e167298",
        "restQSha256": "604b7061583e62cca05209c8f354134d7bccc2eeb748459ea3449001f3efa909",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "0e0ec5cfbe4e54ed29c71eabf417b4de7ac19d54594249134789079524f11485"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "42f8017cd9c31863141d10b5e725600166c01559602e4ee8ed86a2e85cd80bdf",
        "restQSha256": "18327569e8a5b8070c3ab25cf47798318cd641945e5e940201fa4a33d6a6498c",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "b34c8580c39c0c3ef6d16be606d8cc5dae8e3ab1a27d578c735757774ae2ccaf"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "27fba621ad3450150f10c56eef46994a22c97f4b5845aa16475384fd8efc6ebc",
        "restQSha256": "50317b4f4b539da48664858b1ed06c030afced87357eef7c2fc457e45cbe3be8",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "ca806e6c907928f6efd027c7b4f838c70acf578ea1327c0af4c10ada81d3aaa8"
      }
    ]
  },
  "lr-part4-64": {
    "idx": 301,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "2997b595a2f49d9445e2898c8b438a70f0ecc3bbae7471bba5bec14c958335d7",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "9621785fb93957d6ad3d7e8fe73eed5b6ac167d1b0b09f7e605eb2df9697eba8",
        "restQSha256": "2c94e365651b2ef97739dd234b43d156806b9f693856deafbf7a8e881fcb3c9a",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "ab4dea126fffd60a46194860fab69121cea6da75d5972ebeb1afa5b5f535be53"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "3d1a238dc3564f0a37d161bb1ef0e4df72b7e321a34a5410a396297ef6709f58",
        "restQSha256": "8c3c4a6f7745a9c4ed971f22461bb49aa490613aadc198c4b862140d3cac3f25",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "1118e397d269456962859404677690d933fe8be853f8cf1fa455835ad8bd3b81"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "013feb20fb6961702b4bf6d83ea9e1c66df05f74f045422eaa49f63025833adb",
        "restQSha256": "473064f28b3517fef5ce828fe0da6efa1da72a4e5d71bb50583c42875dbb318e",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "48311ef048d93eac9a79bd390d9d2adcefa78110b1dbe03ca08ec3d6b6991fe8"
      }
    ]
  },
  "lr-part4-65": {
    "idx": 302,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "bb52b1914dbf860936d15a13d9a93a7e76a437b3f14727102375d15adc0d4c72",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "977aa1ed304bdd0bd30f734c0dd4ea4ba17b537ebb2f040d0acbf268028137e2",
        "restQSha256": "cf102aa551c55c5384e14c99983e97d34c4d5d429efe045eb43716baee3127f7",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "8ccf03ba6866e6553c6e09b4ce7227846da763a0adc164b75ae1836be75e61e0"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "f2a67c5e283e63e009b04b9ac72b881c408083f2e7ed3ee1703033f0f0a89f0a",
        "restQSha256": "58fbfa5351f3cf052e664317161ef061579adc9e5c56e6eba16aa5101396bbb7",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "8527a891e224136950ff32ca212b45bc93f69fbb801c3b1ebedac52775f99e61"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "2cee26c4b7f468ef841d2138d7e7efd2697da0a6415659a0ceb99c4a17959802",
        "restQSha256": "2005c13e862e27055228ef91e9b2cdd4263b8f2c3dff236caea2dbe764f6ff44",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "807568fe2b2a3805655ccb304f2fd9e4ea935198522d88d979c53f33e60102ee"
      }
    ]
  },
  "lr-part4-66": {
    "idx": 303,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "efa89a5803b5dbe8372b48d83be97a2e8b7fe4313fe468846f89d40593562bda",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "2c2a3a68cf559b9a440d678ca4b3147032a21f619889a28bb4b699466ac2a615",
        "restQSha256": "73e16792cb7c0f46db2db3f4e7003a0950a6ffe02b5f811055f84e5a833933d8",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "b41b94cab68fd09694d3ba4d24caba247e8407dca4390a4b3c050fb7cec54e39"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "6526628d5e91b980ede77d98c4ae6d7618c98e5754a54722c4ec06db2b1f77a2",
        "restQSha256": "7d37eb9cbfe0c71d577e2c3ee28e3d2a32a1fee24fb467972e28fcfe60b08209",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "7fcf153e86f2a243509309bdc73205c346a1030176635570d6aa9dfd43d6e3f5"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "2c0db3273c3b9b043e8e10a1f14d57cdd3a0291dad42ebfc3eeea1ec69cb718d",
        "restQSha256": "4c7d62ed0a0729d487ccc814d56b0e53dc3500f9eb5a06b8a8032fc362c33ecc",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "42f288cbad911c6e812688f14e9c736fd334f0488abaaa75f18af6254f7ae0cd"
      }
    ]
  },
  "lr-part4-67": {
    "idx": 304,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "17e4c871d9d5c8e8bc8aa771242e5bef779aace935b321a934d574a107d39d39",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "02c93faacd35bfa813fe927ced518bfdeaf15e6ed5eb5350ea3953e041904d8b",
        "restQSha256": "f1878d95f5fa9846365748da3f4b63e127f21092199d524545aab033d5a03e9d",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "26dc214327c9b24e09e89c4ecb8bc653ae1968d49fe96596314bcf56b7f1db16",
        "restQSha256": "d44e912bf3982ffedf10b237588dd59a3363fb19e350bb3fb5ecc2fbeae1f435",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "fdd1d662762f0ea0ce09ee596149272cb3b6cf0b94e988fb8b1e69cdd7b49508"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "1f3534debd6bfbc2e60396c209792312aaa502fdf6882f94fcfde27c3ad131c8",
        "restQSha256": "effc6acff007b237e35915e91f4041af97cc17e66dcb09484a72204f16136fc7",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "f0514e8df84107f48f494271bdb02c616740729edfcfbc10fda4d5bad173a777"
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
  assert.equal(targetIds.length, 13);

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

  assert.equal(p3Count, 7);
  assert.equal(p4Count, 6);
  assert.equal(totalTargetQuestions, 39);
  assert.equal(explHashes.size, 39);

  // Full Core DF-01 ID-level union verification against authoritative scope lock
  const lock = JSON.parse(fs.readFileSync('docs/reports/PHASE_6C_2C_OWNER_DECISION_AND_SCOPE_LOCK.json', 'utf8'));
  const df01 = lock.holdReview.defectFamilies.find(d => d.familyId === 'DF-01');
  assert(df01 && Array.isArray(df01.ids));
  const unionList = [...CORE_BATCH_IDS.batch1, ...CORE_BATCH_IDS.batch2, ...CORE_BATCH_IDS.batch3, ...CORE_BATCH_IDS.batch4];
  const unionSet = new Set(unionList);
  assert.equal(unionList.length, 58, 'Core DF-01 batches must sum to 58');
  assert.equal(unionSet.size, 58, 'Core DF-01 batches must have 0 overlap');
  assert.deepEqual([...unionSet].sort(), [...new Set(df01.ids)].sort(), 'Core DF-01 union must exactly match scope lock DF-01 IDs');

  let coreQCount = 0;
  for (const id of unionSet) {
    const p = lis.find(x => x.id === id);
    assert(p, `Missing core DF-01 passage ${id}`);
    assert.equal(p.editorialStatus, undefined, `Core DF-01 passage ${id} must remain missing`);
    for (const q of p.questions) {
      coreQCount++;
      assert(!genericRe.test(String(q.explanation || '').trim()), `Core DF-01 ${id} still has generic boilerplate`);
      assert(String(q.explanation || '').length >= 110, `Core DF-01 ${id} explanation too short`);
      const masked = String(q.explanation).replace(/\bExit B\b/g, 'EXIT_LOC');
      assert(!letterRefRe.test(masked) && !bareLetterRe.test(masked), `Core DF-01 ${id} contains option-position reference`);
    }
  }
  assert.equal(coreQCount, 174);

  // Global counts & 0 remaining DF-01 boilerplate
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
  const nonTargets = lis.filter(p => !targetSet.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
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
    assert.equal(rtCheck.loadedTargets, 13);
    await ctx.close();
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log(JSON.stringify({
    status: 'PASS',
    targetsVerified: 13,
    partBreakdown: { part3: p3Count, part4: p4Count },
    questionsEnriched: totalTargetQuestions,
    uniqueExplanations: explHashes.size,
    explanationLength: { min: minLen, max: maxLen, totalChars: totalExplChars, avg: Math.round(totalExplChars / totalTargetQuestions) },
    coreDf01UnionVerified: { passages: unionSet.size, questions: coreQCount, overlap: 0, missing: 0 },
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
    runtimeTargetsLoaded: 13
  }, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
