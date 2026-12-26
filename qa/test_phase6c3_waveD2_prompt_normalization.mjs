import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');

const EXPECTED_MANIFEST_SHA1 = "e3b42f26261adc67a82d1952427cdba712d603f4";
const WS_J_BATCH1_TARGET_IDS = new Set([
  "part3-budget-review","part3-interview-arrangement","part3-software-upgrade","part4-safety-announcement","part4-product-launch",
  "part3-shipping-delay","part3-business-trip","part3-interview-schedule","part3-invoice-error","part3-facility-repair",
  "part3-client-presentation","part3-procurement-quotation","part3-hotel-reservation","part3-marketing-campaign","part3-elevator-maintenance",
  "part4-office-announcement","part4-conference-update","part4-quarterly-town-hall","part4-customer-voicemail",
  "part4-warehouse-safety-briefing","part4-training-registration","part4-travel-service-update","part4-quarterly-inventory-report"
]);
const WS_J_BATCH2_TARGET_IDS = new Set([
  "mega-part3-04","lr-part3-05","lr-part3-06","lr-part3-07","lr-part3-08",
  "lr-part4-05","lr-part4-06","lr-part4-07","lr-part4-08","lr-part4-09","lr-part4-10",
  "lr-part4-11","lr-part4-12","lr-part4-13","lr-part4-14","lr-part4-15","lr-part4-42"
]);
const WS_J_BATCH3_TARGET_IDS = new Set([
  "lr-part3-09","lr-part3-10","lr-part3-11","lr-part3-13","lr-part3-14",
  "lr-part4-44","lr-part4-45","lr-part4-46","lr-part4-47","lr-part4-48","lr-part4-49",
  "lr-part4-50","lr-part4-51","lr-part4-52","lr-part4-53","lr-part4-54","lr-part4-55"
]);
const WS_F_SUPP_B1_TARGET_IDS = new Set([
  "lr-part2-20","lr-part2-26","lr-part2-28","lr-part2-31","lr-part2-32","lr-part2-35","lr-part2-41","lr-part2-42","lr-part2-43","lr-part2-45","lr-part2-46","lr-part2-51","lr-part2-52","lr-part2-53","lr-part2-55","lr-part2-59","lr-part2-62","lr-part2-63","lr-part2-550-02","lr-part2-550-03","lr-part2-550-04","lr-part2-550-09","lr-part2-550-12",
  // Standalone DEC-03 (not a t69 member)
  "lr-part2-50"
]);
const WS_F_SUPP_B2_TARGET_IDS = new Set([
  "mega-part3-02","mega-part3-03","mega-part3-04","lr-part3-05","lr-part3-06","lr-part3-07","lr-part3-08","lr-part3-09","lr-part3-10","lr-part3-11","lr-part3-12","lr-part3-13","lr-part3-14"
]);
const WS_F_SUPP_B4_TARGET_IDS = new Set(["mega-part4-01","mega-part4-02","mega-part4-03","mega-part4-04","lr-part4-05","lr-part4-07","lr-part4-08","lr-part4-09","lr-part4-10","lr-part4-11","lr-part4-12","lr-part4-13","lr-part4-14","lr-part4-15"]);
const EXPECTED_UNRELATED_COUNT = 158;
const EXPECTED_UNRELATED_DIGEST = "265cefb4dbd6268b843adf61d2d1da9dbd60613429666cfc288ef50542b75cb6";
const EXPECTED_TARGET_PASSAGES = ["lr-part2-31","lr-part2-32","lr-part2-33","lr-part2-34","lr-part2-35","lr-part2-36","lr-part2-37","lr-part2-38","lr-part2-39","lr-part2-40","lr-part3-51","lr-part3-52","lr-part3-53","lr-part3-54","lr-part3-55","lr-part3-56","lr-part3-57","lr-part4-41","lr-part4-42","lr-part4-43","lr-part4-44","lr-part4-45","lr-part4-46","lr-part2-41","lr-part2-42","lr-part2-43","lr-part2-44","lr-part2-45","lr-part2-46","lr-part2-47","lr-part2-48","lr-part2-49","lr-part2-50","lr-part3-58","lr-part3-59","lr-part3-60","lr-part3-61","lr-part3-62","lr-part3-63","lr-part3-64","lr-part3-65","lr-part4-47","lr-part4-48","lr-part4-49","lr-part4-50","lr-part4-51","lr-part4-52","lr-part4-53","lr-part2-51","lr-part2-52","lr-part2-53","lr-part2-54","lr-part2-55","lr-part2-57","lr-part2-58","lr-part2-59","lr-part2-60","lr-part3-66","lr-part3-67","lr-part3-68","lr-part3-69","lr-part3-70","lr-part3-71","lr-part3-72","lr-part3-73","lr-part4-54","lr-part4-55","lr-part4-56","lr-part4-57","lr-part4-58","lr-part4-59","lr-part4-60","lr-part2-61","lr-part2-62","lr-part2-63","lr-part2-64","lr-part2-65","lr-part2-66","lr-part2-67","lr-part2-68","lr-part2-69","lr-part2-70","lr-part3-74","lr-part3-75","lr-part3-76","lr-part3-77","lr-part3-78","lr-part3-79","lr-part3-80","lr-part3-81","lr-part4-61","lr-part4-62","lr-part4-63","lr-part4-64","lr-part4-65","lr-part4-66","lr-part4-67","lr-part2-550-02","lr-part2-550-03","lr-part2-550-04","lr-part2-550-05","lr-part2-550-06","lr-part2-550-07","lr-part2-550-08","lr-part2-550-09","lr-part2-550-10","lr-part2-550-11","lr-part2-550-12","lr-part3-550-01","lr-part3-550-02","lr-part3-550-03","lr-part3-550-04","lr-part3-550-05","lr-part3-550-06","lr-part3-550-07","lr-part3-550-08","lr-part3-550-09","lr-part3-550-10","lr-part4-550-01","lr-part4-550-02","lr-part4-550-03","lr-part4-550-05","lr-part4-550-06","lr-part4-550-07","lr-part4-550-08"];
const EXPECTED_TARGETS = [
  {
    "passageId": "lr-part2-31",
    "passageIndex": 207,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "a05d245621d67b3ccc5d640cdcd200765109d2f72677cad92c76090464bdad7c"
  },
  {
    "passageId": "lr-part2-32",
    "passageIndex": 208,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "a5cf304c89ac338ffb9720b392ab746d3e960845505c444148a3c643fabd299d"
  },
  {
    "passageId": "lr-part2-33",
    "passageIndex": 209,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "7b738030306ba8ac31a91a625a2c8a71be22694c3845e20397e31d79694d3b41"
  },
  {
    "passageId": "lr-part2-34",
    "passageIndex": 210,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "b0eb272a223fba670ea5d73b00b7b3ed2cb568786bec693e3fe362e0f1fb8412"
  },
  {
    "passageId": "lr-part2-35",
    "passageIndex": 211,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "21fa5d79d362cabf0e2a8684dfc7be67e39bf29258f11a67880a5f2056a0c40d"
  },
  {
    "passageId": "lr-part2-36",
    "passageIndex": 212,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "3f0b93a969cd8098186bcebd230c0a37bfb88966c32255360901d15975641042"
  },
  {
    "passageId": "lr-part2-37",
    "passageIndex": 213,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "18049ba7ce04289c9c0a6c822630cc1bf97d49a174f98739f4369aa64be0920a"
  },
  {
    "passageId": "lr-part2-38",
    "passageIndex": 214,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "a89fc0fd7a78788cbc9648434845eb26892bb4dcf8b8872343ff4a1abee1ebd8"
  },
  {
    "passageId": "lr-part2-39",
    "passageIndex": 215,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "c510ccbcc187e2cf7c34e48f5d9b39c3f7bed91604efccf16348de5e394b7fdd"
  },
  {
    "passageId": "lr-part2-40",
    "passageIndex": 216,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "2b9455714277493dd1171ca7b03ba96c43bcdecedf635d5dfd824cb822fb91c7"
  },
  {
    "passageId": "lr-part3-51",
    "passageIndex": 217,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What problem does the man have?",
    "promptSha256": "f4893887ec54a7b5f5ffa986eea2163a444a0ab9e650274835368937789cdee4",
    "qid": null,
    "restQSha256": "16b799722319115bad005e6f8f95b6a7fc86f9c05563dc16997499db0f3ebd41"
  },
  {
    "passageId": "lr-part3-51",
    "passageIndex": 217,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why does the man need a quick solution?",
    "promptSha256": "234ce14c77a0cafec072b0fc4c351df0b503f6dc49923901bfbb13ce0d5d81aa",
    "qid": null,
    "restQSha256": "22dab2faf454f007852da7dc070dd638cd8d5a8a1573b4ea6830d9b09ef1c544"
  },
  {
    "passageId": "lr-part3-51",
    "passageIndex": 217,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What will the woman do right now?",
    "promptSha256": "d60018d596a88328ca1d794649753013fa27291d8666b80583455fc145c9882f",
    "qid": null,
    "restQSha256": "74ec2ab2b7a4dd4bd25da57b553efbcd508bcb2fbe5ea80821af02e8af3d3e53"
  },
  {
    "passageId": "lr-part3-52",
    "passageIndex": 218,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Under what name is the reservation?",
    "promptSha256": "d1a1ca0b7dbcafa0887a95090849ab1629a48c8682aaff6acdf709bd24d150f8",
    "qid": null,
    "restQSha256": "76814a8c9e35731c67efd20a0f4948d339dd2b77c8bd5569434b6f949bd5de2d"
  },
  {
    "passageId": "lr-part3-52",
    "passageIndex": 218,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What does the man request?",
    "promptSha256": "530cc0cc2f076ca1dd032fd45fac6e65dc56135268d00d1769c0c465b40027fb",
    "qid": null,
    "restQSha256": "6a8e630b4beeb985f31fac7d1ef17854ca89403031652d1b9b69e9ad9c0cb121"
  },
  {
    "passageId": "lr-part3-52",
    "passageIndex": 218,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where will the man's room be located?",
    "promptSha256": "4a5963333db05a07e9491d382b8483f0f9cf65866501cc31a8a769b44d6a45b9",
    "qid": null,
    "restQSha256": "2f23516a0a38809c179e94680c0f42c930e74ba4a81b13d36927f8d06762f8e0"
  },
  {
    "passageId": "lr-part3-53",
    "passageIndex": 219,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What are the speakers discussing?",
    "promptSha256": "f055aba5308065b7d2b0a76085f028f1fe9823a9727da1eede441a7b1d2b7262",
    "qid": null,
    "restQSha256": "e88e726f04b11e815ec815cab615a30782b578cc3d26a7f87a9b9e82b38f765c"
  },
  {
    "passageId": "lr-part3-53",
    "passageIndex": 219,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where is the twelfth pallet?",
    "promptSha256": "22207ea619f66217b41d244bdffe37492c7141353018384b9569e27200f65817",
    "qid": null,
    "restQSha256": "d31e16a08ba04f750f0cfedf37455abce354c3f9af72f80a76874cbaea2ee654"
  },
  {
    "passageId": "lr-part3-53",
    "passageIndex": 219,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What does the woman instruct the man to do?",
    "promptSha256": "cded1ecce73d8b7def778e3bc0fc17d4fdd7c270602d2bb29ad831e15caa4abf",
    "qid": null,
    "restQSha256": "61687d9f3e7f01ffe1b73c66cbb16992df888527cc65d57f71add6460da23ee8"
  },
  {
    "passageId": "lr-part3-54",
    "passageIndex": 220,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What error did the man find on the proof?",
    "promptSha256": "bc088ecbabd2e2fc8a738bcbd1b84bc0d93cbd23006f85ed7d59d54c55e8b8d9",
    "qid": null,
    "restQSha256": "6615c4a25ed4ebc5edadb78c58ec9b4f43227f29ae543c638ee6893bf88b1f35"
  },
  {
    "passageId": "lr-part3-54",
    "passageIndex": 220,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What should the booth number be?",
    "promptSha256": "679d3bcbbbf6fc1d92145f12ccca4c6497fe68468025606b689fc911ad9014b6",
    "qid": null,
    "restQSha256": "4a7ab44f71ff55b104e8ab6339a23e9d8a2d830e499ee2a4a5aa7a5f54101469"
  },
  {
    "passageId": "lr-part3-54",
    "passageIndex": 220,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When are the brochures expected to arrive?",
    "promptSha256": "4fe1675bd876cdf2ac3612795f6a8053462ec6bb5b971937b8b56987fd0083a7",
    "qid": null,
    "restQSha256": "31cebbb4fe1636058d600a026dcc0d500c3e2581544e9483eda09aa58ec6db6e"
  },
  {
    "passageId": "lr-part3-55",
    "passageIndex": 221,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How many new employees are starting Monday?",
    "promptSha256": "bb97628d7cec667ebe88708db3f9323614faca863c811e23147773d8a76aadbd",
    "qid": null,
    "restQSha256": "c44c8c561b6c1976b73e497271cbc132a1b124ab45c64ea15ee6ce073a021cbb"
  },
  {
    "passageId": "lr-part3-55",
    "passageIndex": 221,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What did IT finish doing?",
    "promptSha256": "ff25a44b90387a572a57ae9c8f06c706df0bebcfdf77a27fe4e95a3d3db32b43",
    "qid": null,
    "restQSha256": "a385c984dc1fad7ebaf862982f28be889ab7808281aee11c82171c585c677e2a"
  },
  {
    "passageId": "lr-part3-55",
    "passageIndex": 221,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What will Sofia cover at 1:30 p.m.?",
    "promptSha256": "2151b81fdc129f48ffc4b82abaad12902530d98a2435d1698d0e8cf2f0fe2359",
    "qid": null,
    "restQSha256": "032dbabf748c6eb9e73b8bf1ae692fc978c4b413e761c064a1c7021dc576b817"
  },
  {
    "passageId": "lr-part3-56",
    "passageIndex": 222,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What is wrong with the north elevator?",
    "promptSha256": "4f28c2de7fbd06d76fe931c7a6c9121bc829b686b0372576fcac6ef62a066755",
    "qid": null,
    "restQSha256": "cab39542723ea269411503143f47b1f7ed88fd89e12e2a7b7e0f5f4d627869d2"
  },
  {
    "passageId": "lr-part3-56",
    "passageIndex": 222,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When will the repair crew arrive?",
    "promptSha256": "ac96822d0d00a32b98e4a8dde85f0750e956fdb2f1d4140470e04866ae4e8572",
    "qid": null,
    "restQSha256": "a471346f08d6b5f76cf64bd2a47bcd04b523471d47b52956c5cdd09a9b87cfc1"
  },
  {
    "passageId": "lr-part3-56",
    "passageIndex": 222,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What has the man already done?",
    "promptSha256": "6d5028382a4129fb7045afaf713a1a4a3066c6c98f45cbd361f491bcdd77ad7e",
    "qid": null,
    "restQSha256": "4d1c8bd60f4ff8bee957690d3c19f69531e40d1e679eaa7b9aa17ff28b511639"
  },
  {
    "passageId": "lr-part3-57",
    "passageIndex": 223,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why was the man's claim returned?",
    "promptSha256": "e1b5ace2df77d7a3ee2602d4fe8d4e9c8f567bf417d0ad68b96af563c38a0119",
    "qid": null,
    "restQSha256": "93612439ca8f443a1ba17b23f8e93fb3fd4c60eb7d57670223af9ed5246469fc"
  },
  {
    "passageId": "lr-part3-57",
    "passageIndex": 223,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where are the missing receipts?",
    "promptSha256": "4c932249d81a30c59e189b88a2a05e27f97c07bc1ffda941d96b1ff31c243c57",
    "qid": null,
    "restQSha256": "ecb28052b76f513a539d3b6d1d208cd1fb409c1a76b83df1eb22fb41eaaf326a"
  },
  {
    "passageId": "lr-part3-57",
    "passageIndex": 223,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When will the payout be processed once updated?",
    "promptSha256": "7ff636c5d98ebe35af196b8865f84a285fc778fdb0532911b8ad6e028d6aea4f",
    "qid": null,
    "restQSha256": "8e61446dd6ab20046d8d079624ce307562f87d39e11425139a52802fb835748f"
  },
  {
    "passageId": "lr-part4-41",
    "passageIndex": 224,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where is Flight 412 heading?",
    "promptSha256": "c0269b01ba3be718c19e2d18cc156f229c2c0dbbb7ef88781dac80294badbb02",
    "qid": null,
    "restQSha256": "149839ef17d3eb6c47906738c3d85253291dbe83de584a49adebf741988c4bd2"
  },
  {
    "passageId": "lr-part4-41",
    "passageIndex": 224,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Who is invited to board first?",
    "promptSha256": "d61ffaa634b9acca4a82cdd4dd6cccae021e7026d36c6edf7f38532730d30a50",
    "qid": null,
    "restQSha256": "5845f6fd894f9ea9015c56cf62d1e1cac3a22d131c3be556f1928384ada601d9"
  },
  {
    "passageId": "lr-part4-41",
    "passageIndex": 224,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What should passengers have open?",
    "promptSha256": "280ee9b7e2ecf1ff4828a82469f415676cd85bc1cc9eb02b0d1150529cca8445",
    "qid": null,
    "restQSha256": "c0e27df96b78877ea279e50275e5c9b7c9f57bb78717b10f88dfe6e03e796b7c"
  },
  {
    "passageId": "lr-part4-42",
    "passageIndex": 225,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When does the clinic close on Saturdays?",
    "promptSha256": "e5171e22f41596950e772aab31213041f785a55a1e790bf15730e893dcdab550",
    "qid": null,
    "restQSha256": "9f3615b251de4ee4ca39023f2ca60f37f3c37bbafa6067a095ad1d23c1912679"
  },
  {
    "passageId": "lr-part4-42",
    "passageIndex": 225,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What should callers press to reschedule a cleaning?",
    "promptSha256": "d579d7544eeffef673c7647fe522b3f132ffeb0bacd50b899d3c0201eccfd108",
    "qid": null,
    "restQSha256": "532266efab3e5bc3999003545004bcf338f90cf9a11459a2c3997da048274e4f"
  },
  {
    "passageId": "lr-part4-42",
    "passageIndex": 225,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Who should call 555-0192?",
    "promptSha256": "467d62a1861a882d47f543097ed3504b6a8d5543c0585b9cd2d75fc3e56c743a",
    "qid": null,
    "restQSha256": "1eccefd512020dd605dd6c26f334bccd8c104fc980c089bbb1641b170097ee94"
  },
  {
    "passageId": "lr-part4-43",
    "passageIndex": 226,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why is the Midwest region being congratulated?",
    "promptSha256": "8c474a084de845c0098922bbae7702988619910ffc7b64e28d727ab7ef1a9943",
    "qid": null,
    "restQSha256": "c33116223807716e7d478674516c25a0fea89cac879b27e52d173c611c90f2df"
  },
  {
    "passageId": "lr-part4-43",
    "passageIndex": 226,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How many retail chains were signed?",
    "promptSha256": "0b081060d2d4f4f4ae519bedd7abe1e283bf8ae11523d32daad4c46db0a9e167",
    "qid": null,
    "restQSha256": "534047dbbb579367e331831201e3bed77251c206f78856a718a41451691ee748"
  },
  {
    "passageId": "lr-part4-43",
    "passageIndex": 226,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What will the team receive this Friday?",
    "promptSha256": "3a436e2e16fd211e8b8b3ba476cca97aa6d91ac293246d41cfbabab73f841edd",
    "qid": null,
    "restQSha256": "700de912806d0f9dc2c010eba6685bdfc49198b5330455e275b78a22c1a2b597"
  },
  {
    "passageId": "lr-part4-44",
    "passageIndex": 227,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How long is the guided tour?",
    "promptSha256": "c49489e79ebc449814c9d7d44ada86e1c617f4b104c64a857a6e89c49ea9d755",
    "qid": null,
    "restQSha256": "931c5613c34e07acb34b0f1f2c157cea0a2b0bf05a3865e6470ed923d2241268"
  },
  {
    "passageId": "lr-part4-44",
    "passageIndex": 227,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is NOT allowed inside the glass conservatory?",
    "promptSha256": "731ffd622ad0a4fbe35ed0ddba960e526bca2ff5633bc28f961f27e0b938ed1f",
    "qid": null,
    "restQSha256": "4c77d6b3e7ddeba3fcf64ea8fa36fbbf6cb7001c52ebcdc045489181c4262aaa"
  },
  {
    "passageId": "lr-part4-44",
    "passageIndex": 227,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where will the tour end?",
    "promptSha256": "e822f0d5620c396e3986d93fedc74ef428b34a662070554897594541b1451535",
    "qid": null,
    "restQSha256": "0e724ef623270c35cb4d29a67e8ca2d2d478862e2d4fc6c4e034726ad68adff2"
  },
  {
    "passageId": "lr-part4-45",
    "passageIndex": 228,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is the cutoff time for same-day pickup?",
    "promptSha256": "728d55305eeb501836c8315ce3ad84fdcb57066459c6b2fe4436ba5ad8dd85cb",
    "qid": null,
    "restQSha256": "8393fee286d88e0528d7b5efd092e7976d4cffdab8f6fc0ad4a8016b29e212ad"
  },
  {
    "passageId": "lr-part4-45",
    "passageIndex": 228,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When can customers pick up same-day orders?",
    "promptSha256": "1480ae3ceff956df8eef9fe312697df7fa0e7e1a5ddcda54cf370f4a8a7e1b22",
    "qid": null,
    "restQSha256": "82f3422dc39e1227120560d7b59c1fe137f52a30e916e13130291554bce65392"
  },
  {
    "passageId": "lr-part4-45",
    "passageIndex": 228,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Who qualifies for the 25% discount?",
    "promptSha256": "5705755698bd7d743e067c27b038a9e9a935e308300880d34a8f35954d420de0",
    "qid": null,
    "restQSha256": "60cce0e47ae10898597b6015ffeed738ad6cceb44b5c6be1268db78283407e13"
  },
  {
    "passageId": "lr-part4-46",
    "passageIndex": 229,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where must cleaning solvents be stored after each shift?",
    "promptSha256": "cf4d9115419aa1dd6c5b3ba2a49e10253dc52a720c4a014d9837c20aa5e57bc6",
    "qid": null,
    "restQSha256": "d0c0343ea986293a3537d76229db3535d1c889b392a546731aea43af96146646"
  },
  {
    "passageId": "lr-part4-46",
    "passageIndex": 229,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How often will supervisors perform spot checks?",
    "promptSha256": "86824fb4cb2d0983a2aa3423aa6e1d8f38482128e85e9ac5b829e3fe229e8416",
    "qid": null,
    "restQSha256": "ffbc1759ee35691e92179d72f7c20484079c6443f901e2f28afe2a49845b6fe5"
  },
  {
    "passageId": "lr-part4-46",
    "passageIndex": 229,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What should workers do if a label is missing?",
    "promptSha256": "c6fbc0498509d38fccb823d2a907ce9f4ad80ebc0fe3ef4b2a1f49f85f2f0400",
    "qid": null,
    "restQSha256": "1b714e6d06f998b85b8d9541c9fe5ddca27dcb97f001035dffede5744e0c37c5"
  },
  {
    "passageId": "lr-part2-41",
    "passageIndex": 230,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "4b5a1088eb1c9500ffe9413e9250a7ed38463240a6248b62f0933c59309ed998"
  },
  {
    "passageId": "lr-part2-42",
    "passageIndex": 231,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "a4d8cb1c48ebfb1e2be6094563b338f2c5db89f9859ef314085cc275eb79b293"
  },
  {
    "passageId": "lr-part2-43",
    "passageIndex": 232,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "f573c009c529df31ee2594dee3772ddc76bc82d88b618e699278cb5cd103f8ea"
  },
  {
    "passageId": "lr-part2-44",
    "passageIndex": 233,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "acd53e16dbfe5dcfc5c5e544bcd1a64304c78366bebc0e9857dcd127c4e18edf"
  },
  {
    "passageId": "lr-part2-45",
    "passageIndex": 234,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "c83ecd82b5e54f2a7a3c723ef26321c23f12ffa718cc4253dd2c34041914e476"
  },
  {
    "passageId": "lr-part2-46",
    "passageIndex": 235,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "c382e818055c6af29259d2771fcd3862b81f0d2130820f4bce430cd005bf8f9c"
  },
  {
    "passageId": "lr-part2-47",
    "passageIndex": 236,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "947c988cf045d36ac71baf9a4e8d3a42d89ceafbf34e612c69bdfab63ee25c90"
  },
  {
    "passageId": "lr-part2-48",
    "passageIndex": 237,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "ab99daaba1ebcb87f4c106dbfe22037f2e7ec90288dabebca1331677fe923ccf"
  },
  {
    "passageId": "lr-part2-49",
    "passageIndex": 238,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "f158ab663509ffdae3895426edcba0d743356b6f80d2a1dd88330759a1500df8"
  },
  {
    "passageId": "lr-part2-50",
    "passageIndex": 239,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "08e7120ccc1692d2d44f40c81f6d731e928c390ad1cf6457e0eb43f7816b7aaa"
  },
  {
    "passageId": "lr-part3-58",
    "passageIndex": 240,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What problem do the speakers encounter?",
    "promptSha256": "55a145eb7b4e403c2c89f7df53896175b32d6d2cae47dc65ccefad7fa6ceda3d",
    "qid": null,
    "restQSha256": "c2d74b8f2c38079ca60b8384cc086d7ccc902f42d7fbf16c09784850914c599f"
  },
  {
    "passageId": "lr-part3-58",
    "passageIndex": 240,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why do they choose Room 3A?",
    "promptSha256": "58b47e40bf8242436697ad34e103ec35926fdbb2edd04eefb7d4557857e821d6",
    "qid": null,
    "restQSha256": "052a75764faa6f404ace9e3a38097338b6447785417ac4a4b20f46a00d20456c"
  },
  {
    "passageId": "lr-part3-58",
    "passageIndex": 240,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What will the man do next?",
    "promptSha256": "da182aa1137949cc02f7bf0a022a900c93ce3b574f3e55267f4dab5945729dc8",
    "qid": null,
    "restQSha256": "d425f164b0b9a9eea8d1d1a9ef1bcc0379c92e4bfd7b8e4ebb98bd71055789ff"
  },
  {
    "passageId": "lr-part3-59",
    "passageIndex": 241,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why can't the man use his phone coupon?",
    "promptSha256": "3ccf7aca20fefce5b9c15f35a2adea43c35c9c9ff2bdc37ac84821206ada9856",
    "qid": null,
    "restQSha256": "2d400371ca6ba49879f622102b5b32280ee35ba129e7c84cc3641632607ce7f7"
  },
  {
    "passageId": "lr-part3-59",
    "passageIndex": 241,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What does the woman suggest?",
    "promptSha256": "0b319592c3a630fb6b69274653db4af62b538e19da95d5d2a4f3aaf2e278d149",
    "qid": null,
    "restQSha256": "74198770d01ebe5c69b896b177ad450dd13f97ebf1e2c4a031d5bf97e6d4588d"
  },
  {
    "passageId": "lr-part3-59",
    "passageIndex": 241,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How much is the welcome discount?",
    "promptSha256": "1286090ab64679040ce680b393c568df9281d36fdd2f9b95b157a3447c377f13",
    "qid": null,
    "restQSha256": "ab9675a2d4aacd59dfbf0f00a9b2b7e156cb9b6711d61e484c8139f568f3633c"
  },
  {
    "passageId": "lr-part3-60",
    "passageIndex": 242,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What does the Munich client need by Wednesday?",
    "promptSha256": "70c2da9ebc740223122c4844b77dfcdf11e82d5e49104c700654c21660a769bf",
    "qid": null,
    "restQSha256": "7b65a97e9c90e174d5a740cab814a93144f7f3d72cb2dd455649bcc41e96cadb"
  },
  {
    "passageId": "lr-part3-60",
    "passageIndex": 242,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why are they using air cargo?",
    "promptSha256": "fafd24629c95a6c15dbddc885856c679e4e3a4627ba907a91198d6fbaa4983be",
    "qid": null,
    "restQSha256": "b36949de658992334795b8a567ca91792728456400ed2fad1e48706d8fd0bad1"
  },
  {
    "passageId": "lr-part3-60",
    "passageIndex": 242,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "By what time must the crates be packed?",
    "promptSha256": "ba94132919317569aeb9471707b1101fa80f914ccb093c04d3647f918bc8b371",
    "qid": null,
    "restQSha256": "e15ee5fe104fc78d1ade62710d685d7b1a2cf0265e3430fc706064934b614017"
  },
  {
    "passageId": "lr-part3-61",
    "passageIndex": 243,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What is the Summer Fridays benefit?",
    "promptSha256": "4ae0cbf570ece3a7c5a4a7970704c7dc07126c9b5342f8217ed2dfcc3b63c651",
    "qid": null,
    "restQSha256": "b01086a79ec6d59dcd63bf9ec3e0105b6b9cbdaaf06264dbac3a75fd2dc013c2"
  },
  {
    "passageId": "lr-part3-61",
    "passageIndex": 243,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What must staff do Monday through Thursday to qualify?",
    "promptSha256": "c2aa3ff825e353d746ec72d89aaed3c610b3094de52c6ea050c4d9f2579cbde8",
    "qid": null,
    "restQSha256": "f707c3a7d9f625c8d876e463de221ad92f02175a4132f0813877f6d18b6bfba1"
  },
  {
    "passageId": "lr-part3-61",
    "passageIndex": 243,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How do employees sign up?",
    "promptSha256": "fbf8d8a5473f0a14554038aa416d7688929a16f0468f81bd8a5263e7273e99e2",
    "qid": null,
    "restQSha256": "37531f96ff520300c2c106136b3ba3e14aa06415984dd1abedd0087ae1d84ef8"
  },
  {
    "passageId": "lr-part3-62",
    "passageIndex": 244,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What did the client just request?",
    "promptSha256": "0bb8cf5cf02036fc3bb5fde84f87b18e10d6d4963d53871e93c88a6962de43a8",
    "qid": null,
    "restQSha256": "5053a57b70354a265ca60a63ea4c7b013094ba372691b5a9dbbc914cea35b72c"
  },
  {
    "passageId": "lr-part3-62",
    "passageIndex": 244,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "By what time will the AV setup be tested?",
    "promptSha256": "29ee5cf8d3b87f7aaeebc3cee097ec584ef57da8322a5af2633d214821bcf9cb",
    "qid": null,
    "restQSha256": "be9f608b3008b97f2d567d1f9beebc0d170bab11b598a0b62a6e146c84dcc4e8"
  },
  {
    "passageId": "lr-part3-62",
    "passageIndex": 244,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How many vegetarian meals are needed?",
    "promptSha256": "70c9430c6dd734ae712add8ba139297e787c6cb05132c9665161a752b54bbb93",
    "qid": null,
    "restQSha256": "9aebafb97d99adb6b6918dfddb11fc142f89539952396fabc9f9dac9b6e02e3d"
  },
  {
    "passageId": "lr-part3-63",
    "passageIndex": 245,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why couldn't the man complete the transfer on the app?",
    "promptSha256": "8f1cc5200bd602bb521b24e55c2fe0e0c3d28473bdc744fe5eae9f4a5bc799f1",
    "qid": null,
    "restQSha256": "24419481fd87a2b7f9eee7963cd207b387b63669b3759eeecf02a51769495222"
  },
  {
    "passageId": "lr-part3-63",
    "passageIndex": 245,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How high can the woman raise the temporary limit today?",
    "promptSha256": "9697accccb24aa1723606b72e1ef7485d7ebfbbb266588b821ed5511f0e75053",
    "qid": null,
    "restQSha256": "b6412cd6b2af77109a1284b4a1141984251b57b1af02ce5bb845048239affcd2"
  },
  {
    "passageId": "lr-part3-63",
    "passageIndex": 245,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What must the woman verify first?",
    "promptSha256": "e1f7dfad94f546a3075073f6101150c94db081a6ebc1dc2cf9ff9744aff121bc",
    "qid": null,
    "restQSha256": "e9a0f81ab3fb02554a4c2f50c0b139612aa1e3e734ea3daddb3d631a0299d271"
  },
  {
    "passageId": "lr-part3-64",
    "passageIndex": 246,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why is the city inspector visiting Thursday?",
    "promptSha256": "d70aecb5aea0798924cef51edcf35b5f8bfac318126cab32bb2f46733646cfee",
    "qid": null,
    "restQSha256": "736d3ed37e2a94d38b7cff6e943a033de85318bf3bcdefc9ec5b29be4f903273"
  },
  {
    "passageId": "lr-part3-64",
    "passageIndex": 246,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What still needs to be cleared near the roof hatch?",
    "promptSha256": "d220f40266cc27d7d6bf358aba9e0483505941a1779a6cc5719d2e4313d175c5",
    "qid": null,
    "restQSha256": "51236d496f2c65c2c49f6be958100cff798eeb8384fc4e2ae0358295b58c6806"
  },
  {
    "passageId": "lr-part3-64",
    "passageIndex": 246,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Who will clear the boxes?",
    "promptSha256": "ff8c244d96be36c0f1c4125720bb725e8a7dc663361451626339dda4bfa35174",
    "qid": null,
    "restQSha256": "d40cde26057be6a4eec10d4aac3dd9310dc58785d2d43f045cc7c59c7dd05920"
  },
  {
    "passageId": "lr-part3-65",
    "passageIndex": 247,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What marketing channel is being proposed?",
    "promptSha256": "7e89158a7e85dfc94bab569a8d1159fd3a79afe9f2204812f5fc36d56ae9605a",
    "qid": null,
    "restQSha256": "b8895f58b6f6019367acb9a79fe640b83b040571bb741a51619f44d32edd3711"
  },
  {
    "passageId": "lr-part3-65",
    "passageIndex": 247,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Who mainly listens to the podcast?",
    "promptSha256": "4f884aff2c784f18985f5e787a718fe5b8fd84bd7bad1edd1a9d15ae22c5575d",
    "qid": null,
    "restQSha256": "304c24b03b23218b82fe8f25a9a4cc60c40ee3058aa05bde1b8af278d9c4eb94"
  },
  {
    "passageId": "lr-part3-65",
    "passageIndex": 247,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How will the team measure success during the trial?",
    "promptSha256": "aef3f7d88aafd30f8fcdc47b851452ac2424b40e9f355cfc90e78b367a607d55",
    "qid": null,
    "restQSha256": "dc39441d2d82399dfda472e891bed783ed01e78e38296437a6f2e913b9c52bad"
  },
  {
    "passageId": "lr-part4-47",
    "passageIndex": 248,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where does the train terminate?",
    "promptSha256": "584827d59d7405b17901471bef57f24f4ccde79aa45cc9a185cb504d9e38a813",
    "qid": null,
    "restQSha256": "b5f77412cdb691dbe7adedf3e9f8ab2b54e8eece80abd26e2e0f4973e6b801b3"
  },
  {
    "passageId": "lr-part4-47",
    "passageIndex": 248,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where are passengers told to stand?",
    "promptSha256": "57e00ef7092476f1dd97608a7674cce9815fdfa534e87434686cf91903acfb2e",
    "qid": null,
    "restQSha256": "8735c0634302def8c262728e4c8bdf28e0f02890784ad8cf161fc3a3c965a3de"
  },
  {
    "passageId": "lr-part4-47",
    "passageIndex": 248,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What should passengers keep out of the aisles?",
    "promptSha256": "79dc999cb30698730591a6dd9e2ef78f2362928ac1ba060b1f71daa005368676",
    "qid": null,
    "restQSha256": "dd191d8313f43914c58f681978538573b3c8f001453d8912594e3e28c2f6defd"
  },
  {
    "passageId": "lr-part4-48",
    "passageIndex": 249,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why is Nadia calling?",
    "promptSha256": "0c463eacd93e96a68974ba449defbd24a505d334e963a19b4e701cfc16b01f32",
    "qid": null,
    "restQSha256": "bdd1740ee2d4b82acd18c6b6021083f042eef1118c95f1ffc585586ddb355830"
  },
  {
    "passageId": "lr-part4-48",
    "passageIndex": 249,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How many salmon boxes are affected?",
    "promptSha256": "ec65dce66de78055064525f649cf59bbd876a2a9e1b24ad0cd69bf0f788e8d53",
    "qid": null,
    "restQSha256": "60a55d3d2dd7b479b555f3018fc1ebbe1b486d05ec14bef208835313cb70e6b9"
  },
  {
    "passageId": "lr-part4-48",
    "passageIndex": 249,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "By what time should Mr. Brooks call back?",
    "promptSha256": "fc979dcc36f1d60e3365932ebd3a790e8bcdef864d60315da57b437e3129f12d",
    "qid": null,
    "restQSha256": "d34804f723c2da068ab46308234560dbdfaf863a4b2d6aa0ed173c4e54aa0be5"
  },
  {
    "passageId": "lr-part4-49",
    "passageIndex": 250,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When will the store close tonight?",
    "promptSha256": "0f2c7ab0b7dc397d66daebbed933798b2f260bfc6ac8c576523b4db696407288",
    "qid": null,
    "restQSha256": "c730675a99b1b6420a75f67fc3942f5b5e591585eadb7ac4e69b0bd31267f401"
  },
  {
    "passageId": "lr-part4-49",
    "passageIndex": 250,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where should shoppers pay for their items?",
    "promptSha256": "f2ae38bd1897029ee861d94f83e816ab0b28db9bfd773aa146c6e0c7ee128bd2",
    "qid": null,
    "restQSha256": "a87559c7cd5ae3d3e7f9d79b4eb2d9aa91b491edab73a13a2edec3c5fbed8fe2"
  },
  {
    "passageId": "lr-part4-49",
    "passageIndex": 250,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What event starts tomorrow at 9:00 a.m.?",
    "promptSha256": "a0ca10a9703b5e875ae12270cbb29fecae7f986d6e0665fdd00f199745376b89",
    "qid": null,
    "restQSha256": "048652815a1c0527d3bbd00d637eccc144875064836d94921a3888898af90082"
  },
  {
    "passageId": "lr-part4-50",
    "passageIndex": 251,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What new benefit is being announced?",
    "promptSha256": "50c132d3024efe3bd2a58aba46fe0ee8b9f76f0593a1fec2b20a10fa1020c626",
    "qid": null,
    "restQSha256": "bf89f900b559605509e216ef96edef978aa30cc8db7efcca72478bcaa9904a9c"
  },
  {
    "passageId": "lr-part4-50",
    "passageIndex": 251,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Which expense is eligible under this benefit?",
    "promptSha256": "7a7f0b6cee814e029d6c3f2fbc02463071cca21a4c55a3b3895fa693abf0109c",
    "qid": null,
    "restQSha256": "a230a9991500033b348c8652d881b21bd7fc9f62e3517402284f061b023bb490"
  },
  {
    "passageId": "lr-part4-50",
    "passageIndex": 251,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is the monthly deadline to upload receipts?",
    "promptSha256": "87002b52b4e1bf70a313830ab0ade6a39debdafd7cc666a9b6fad19d9db94b0b",
    "qid": null,
    "restQSha256": "1977a1f154652d0226836b5f9398042db2c2589ed1ef207ce611a19869c6314d"
  },
  {
    "passageId": "lr-part4-51",
    "passageIndex": 252,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is displayed in the center case?",
    "promptSha256": "7459fac475cf1d7081e965d1c365efef10584643654ecc9e5cb0e91f2a4dbf38",
    "qid": null,
    "restQSha256": "31fbaf4e757a1324c58970d45eec4a223f822fdc3eb880af7b04f952cdbcf232"
  },
  {
    "passageId": "lr-part4-51",
    "passageIndex": 252,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why is flash photography prohibited?",
    "promptSha256": "af9765f78fac9d6750d2aed54f1024664ec39817264b03b92112482716722d2c",
    "qid": null,
    "restQSha256": "6b079cc6aba86c69206b91230e71c9a6dd142b5de6a680e045c569bd298ab3ba"
  },
  {
    "passageId": "lr-part4-51",
    "passageIndex": 252,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How do visitors reach the interactive shipyard exhibit?",
    "promptSha256": "0f8d1ff236cb45d2438d4d4e0828011251b9ac1fc8b230f7a5d428205b99c2c8",
    "qid": null,
    "restQSha256": "9ff0e210cab59e787e39e62600b47012388cb8af64b131cb976b809b69be8069"
  },
  {
    "passageId": "lr-part4-52",
    "passageIndex": 253,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When will the portal upgrade take place?",
    "promptSha256": "67fbb577347b3b61797c0ee29cd24981492ef5205a65e5bd5ce00e53958c9887",
    "qid": null,
    "restQSha256": "7d36c3bad2746b71b5164a9c8fc722a0302473be8697313929dbf5b5b7188627"
  },
  {
    "passageId": "lr-part4-52",
    "passageIndex": 253,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is required for the new password?",
    "promptSha256": "1b6c9470e879140b405859f403c31b423d60aacab62acb997be5af0bb66464af",
    "qid": null,
    "restQSha256": "ffe943039887db561d67bce91464350b70456ce3c45f3fc956b9b6b3e4bf1ddc"
  },
  {
    "passageId": "lr-part4-52",
    "passageIndex": 253,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What should employees do if they get locked out?",
    "promptSha256": "bd3cdfa4f66f9d22a77900a3d6c309cdf399711c386a39672d4923d4d810e55d",
    "qid": null,
    "restQSha256": "2a7e59854c1c7649a42934b7d0204689ade5be5924ed396cf983680213fa17bc"
  },
  {
    "passageId": "lr-part4-53",
    "passageIndex": 254,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What must visitors put on before entering the floor?",
    "promptSha256": "ed201478c67ed5d49f8858c14edde2e50894c593a8d387a940093a90e7e26537",
    "qid": null,
    "restQSha256": "e7fe68e81017e4abc26ef57068a12b73d52d1bd966142659e627428e9366b767"
  },
  {
    "passageId": "lr-part4-53",
    "passageIndex": 254,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How long is the factory tour?",
    "promptSha256": "0b5363eae4b7ff1f43b384828060e364ded520a98d31462dd2f090ac30a52298",
    "qid": null,
    "restQSha256": "e233965e4f2ac39952f5b844d663f96661fa00f9720bf32be56722cf19a99a00"
  },
  {
    "passageId": "lr-part4-53",
    "passageIndex": 254,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where does the tour conclude?",
    "promptSha256": "ca058b818204874bbdbd27174e5869a0ef1f2d18bdb2102cda207ec343592bf4",
    "qid": null,
    "restQSha256": "77acfdc90b0459d2c038fb673a520ffe85d7bf8ecbef6ee91c5a5eca4ed976f1"
  },
  {
    "passageId": "lr-part2-51",
    "passageIndex": 255,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "6e3c0de9218ac317e146fb7daaa799c02f0533f38ea0eafb2d7d14041866c685"
  },
  {
    "passageId": "lr-part2-52",
    "passageIndex": 256,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "61147e998bc36c40065e96b796656de52eeb17e93ab9d0d97be4d0c7bc9c9982"
  },
  {
    "passageId": "lr-part2-53",
    "passageIndex": 257,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "6d5933ab9253351722cc5427d9f39926c489dd891f17a23d84b295201d51ac12"
  },
  {
    "passageId": "lr-part2-54",
    "passageIndex": 258,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "d21143e1fec3352924ef785c0cc1ede5423b65957f1a3f95d2c33a62f2dea440"
  },
  {
    "passageId": "lr-part2-55",
    "passageIndex": 259,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "4d696ee53c87139407f7cc2adb1d34d7c0de48d52e236da4de5e60d80e8e7359"
  },
  {
    "passageId": "lr-part2-57",
    "passageIndex": 261,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "3119f8d8fc0cfd27d79bf3b90661da78124794dfba984536937c57df7aa8504a"
  },
  {
    "passageId": "lr-part2-58",
    "passageIndex": 262,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "cfb42c0d376cb57a47a45203bde167c90b773a5f2bdc62246d1421b3d4f647e8"
  },
  {
    "passageId": "lr-part2-59",
    "passageIndex": 263,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "63824b4070dc57004415609d282a5c0334f9ec376c74eb0e43f0c17885757d4d"
  },
  {
    "passageId": "lr-part2-60",
    "passageIndex": 264,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "f8c53c91818617586c021066036e84b961c30f237b2239aa800cc0354a9c1475"
  },
  {
    "passageId": "lr-part3-66",
    "passageIndex": 265,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What time is the man's flight?",
    "promptSha256": "c11b6abb99b21225c1c01ea7220096526c1f918272ef1c120eeac1554330a84b",
    "qid": null,
    "restQSha256": "094cf48dfe274aab3254062e5d4d1d682f508a6383150d61e11d57889e32eff7"
  },
  {
    "passageId": "lr-part3-66",
    "passageIndex": 265,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why does the man get 2:00 p.m. checkout for free?",
    "promptSha256": "57e97cc6d3613d10e4f51c66932323b1ee7d568484de7106c083e1108ca5fb3e",
    "qid": null,
    "restQSha256": "77b35cf2bdab9edc9b4241c5afeb9e3a3f57a669227a4894c9c2c6d27a9b4399"
  },
  {
    "passageId": "lr-part3-66",
    "passageIndex": 265,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What will the man do between 2:00 p.m. and 4:30 p.m.?",
    "promptSha256": "19a9cf82f6aec40359012f625169ae70e204385033ee5a3609ed291710be37c4",
    "qid": null,
    "restQSha256": "c563f1272f269bd9de8ab469b43967207d4f70e1917c3a727b2c07955f2b3fe1"
  },
  {
    "passageId": "lr-part3-67",
    "passageIndex": 266,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How many standing desks were approved?",
    "promptSha256": "d69e17556bee2127f90f825681e1ae56397a0a7142ccd1a205a249d60a36f910",
    "qid": null,
    "restQSha256": "75f3ccf5ac332092bfaa8451a5d3935d64c33b60fc86f285b11d6232b738b955"
  },
  {
    "passageId": "lr-part3-67",
    "passageIndex": 266,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What must the team do on Tuesday before leaving?",
    "promptSha256": "f8de1d8b5a3323ed30b859cf866ae5e5b488efbf13cd43c3fd5cf9dd7f33b0d8",
    "qid": null,
    "restQSha256": "387205dac36e8158961daf239c460ead1ffd56126c04198156271b444d700bdc"
  },
  {
    "passageId": "lr-part3-67",
    "passageIndex": 266,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What will Leo do next?",
    "promptSha256": "8d0fa4a1f2e1304cfdfb1a46179e75268f819dd87c7536ed807c4c947d4c47ed",
    "qid": null,
    "restQSha256": "1e7566952b36bb7e74c96d9b64678bd48802a883992d2eaf2563631e53178ec3"
  },
  {
    "passageId": "lr-part3-68",
    "passageIndex": 267,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What is wrong with the man's order?",
    "promptSha256": "733f5d1918f2319fb8a372c48a28155076180cea5fa75792e6fef0b2f84bc76c",
    "qid": null,
    "restQSha256": "c32bc8ee94305681d915c9a0952acf7f4eeb944cdff887270d009d8fd5d2996a"
  },
  {
    "passageId": "lr-part3-68",
    "passageIndex": 267,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How did the man share a photo of the damage?",
    "promptSha256": "82635feb9ed0b3570f50fd5b309ac4304cc6309a5f258795a444bd7317e111c1",
    "qid": null,
    "restQSha256": "7b1bbad5b59793c7be33b08c4fdee9f89499ffb0282ff9f92ae0c77ed4b8e07e"
  },
  {
    "passageId": "lr-part3-68",
    "passageIndex": 267,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What will the woman do?",
    "promptSha256": "d885eee3b66a2a6786bf8db0c2e2e75098aafc866c495d352659de5fb88fbd95",
    "qid": null,
    "restQSha256": "66e44b815b78b564025136960210a8626bc9124f514b7f274db43d7ace51f911"
  },
  {
    "passageId": "lr-part3-69",
    "passageIndex": 268,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why did the woman receive an alert?",
    "promptSha256": "0665a04f1c54c994f3a54d0076c485e67b671693d8b5df95d6f3f694dada6223",
    "qid": null,
    "restQSha256": "105b61041afd3fe50229e10efec924deb47aa98385d6c16d40e88adb705d73ae"
  },
  {
    "passageId": "lr-part3-69",
    "passageIndex": 268,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What caused the temperature rise?",
    "promptSha256": "487356cee6b44b2e0fdef01555fce22dd7773a88f79ff6494ad2a9d65fd48fce",
    "qid": null,
    "restQSha256": "6658d6e72a7c3f199d80b7ebc918f06d1f38cfcb16b0471825edea731229f6bb"
  },
  {
    "passageId": "lr-part3-69",
    "passageIndex": 268,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where will they move the dairy crates?",
    "promptSha256": "d2a701d907f1603f6c86790e761f53ffe2b9f2ca18f1cb5831d8f1069e966315",
    "qid": null,
    "restQSha256": "dc21cf15c39bfc0328a23f0a35eb46d450876234944cf204ec62e4c10baa85a7"
  },
  {
    "passageId": "lr-part3-70",
    "passageIndex": 269,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What event are the speakers preparing for?",
    "promptSha256": "c13e30c475baaee87e7dca3975dfe64ae429befdcf46817b45bdff262a5b8c23",
    "qid": null,
    "restQSha256": "247847845bbddf102710b2947e29626b872badd4c3882924abc6c61daede1e7f"
  },
  {
    "passageId": "lr-part3-70",
    "passageIndex": 269,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why are they bringing two tablets?",
    "promptSha256": "d53f7bf03ef0af925744bdaec9eb11857b568b83dbc7613bd886628e58d62d3f",
    "qid": null,
    "restQSha256": "c5d8961ed1bb49572413fecd2abd87424badae304ec3db673d2f882d5f105af5"
  },
  {
    "passageId": "lr-part3-70",
    "passageIndex": 269,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When will David Tran work at the booth?",
    "promptSha256": "f1ac73d65ee03095e95fea46da3ed1ebae029bd52f2946fd29f47163e07abf44",
    "qid": null,
    "restQSha256": "87d72ebce9f2fcb2cf1432595d65fce64cfce84d2fcbe6ec276b4a6eddf304db"
  },
  {
    "passageId": "lr-part3-71",
    "passageIndex": 270,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "By how much did the renewal quote increase?",
    "promptSha256": "9ce4afac9b29d2a02f14af95fd686ae304596984a07248d6757f7ef7d64726d1",
    "qid": null,
    "restQSha256": "730ff9029fd4678e4ef792b4120104f35dd93f3e1828499912b6fbc16651eadc"
  },
  {
    "passageId": "lr-part3-71",
    "passageIndex": 270,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How can the company keep the $10,000 annual rate?",
    "promptSha256": "bf3237921fa667ac2bad672174091cb66eca4acd8699fccb88add940be52ffea",
    "qid": null,
    "restQSha256": "b72623bea23ff48fdeff5b366d021b954d83879d58aa99283310e13bd01ca84f"
  },
  {
    "passageId": "lr-part3-71",
    "passageIndex": 270,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What is the next step?",
    "promptSha256": "62ee1de5dbaf1825662b15318cf5b6e2b9a364f811448a9ce7b656f68d3e4a10",
    "qid": null,
    "restQSha256": "ee26cd204e28161a0496929814108c6d02e2fea09986a14f70a09efb0c95305e"
  },
  {
    "passageId": "lr-part3-72",
    "passageIndex": 271,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why did the man miss his 2:15 p.m. train?",
    "promptSha256": "e8ebb24d6eea01a8e5db0d86c283b5120254924f7afcd3edcf77d6250bad1e5f",
    "qid": null,
    "restQSha256": "5aa1d4082d35fe8c2bdc6822cf03e5dffe5edecf64885bc5fc510f05d3ec8d8d"
  },
  {
    "passageId": "lr-part3-72",
    "passageIndex": 271,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How much does the rebooking cost?",
    "promptSha256": "74ae1702d204189fdc115eaf75ea65e1dd0c66676d03b4ebf190323286348f7c",
    "qid": null,
    "restQSha256": "0f30cc668e419c3fb3b8e4f9217a44a00e5b072fa55a0253b34d52fb49099ffa"
  },
  {
    "passageId": "lr-part3-72",
    "passageIndex": 271,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where does the 2:45 p.m. train depart from?",
    "promptSha256": "8c7b2c8173950aa7dcb014831101c4fb3aee855ba837db0362b19a30afb1a23a",
    "qid": null,
    "restQSha256": "afe3fa8a57418fddcf26cadd140917af21aa98740d4a5121933461e03bb26763"
  },
  {
    "passageId": "lr-part3-73",
    "passageIndex": 272,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What problem is the main lobby experiencing?",
    "promptSha256": "2d5ffa943f7d661285892bebd665bb79489bd4253ece891645f58a6cdf31f7cd",
    "qid": null,
    "restQSha256": "22b4187fbe2c7e00bec70fa950c3cff7a9d188d0ddef9239a6b8d8b649148836"
  },
  {
    "passageId": "lr-part3-73",
    "passageIndex": 272,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What solution did the consultant recommend?",
    "promptSha256": "2079b34d2bb3dc855337cf507290881d3a94c10fd0209332a756ef457ddc86c5",
    "qid": null,
    "restQSha256": "8e77043d1bf3a13db33890e952b7921c305d6873fd2394c74687fd8e39917ba8"
  },
  {
    "passageId": "lr-part3-73",
    "passageIndex": 272,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When will the panels be installed?",
    "promptSha256": "f94685f5a73c0102468aac9b85be27c6d9857a23de81d35930a27764fed76566",
    "qid": null,
    "restQSha256": "d69883a819069487fefb0fbcc7570fcd585496298cd43af9a5164ed5c976edf0"
  },
  {
    "passageId": "lr-part4-54",
    "passageIndex": 273,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How long is the ferry crossing?",
    "promptSha256": "fd3a795bf4ba4ac237e2646f153875aa6374b330b63e258f94e78762ad599597",
    "qid": null,
    "restQSha256": "f622cfe3a9ace059edf7e1f96a22470c37f50348b4773c5cf21ed8b4261be09a"
  },
  {
    "passageId": "lr-part4-54",
    "passageIndex": 273,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where can passengers buy coffee?",
    "promptSha256": "dde05bf097eaf91719c3b562108f2bee409c4862d2380cbd557f215721743aae",
    "qid": null,
    "restQSha256": "e38e3576378e11a21162d803467856f96464f317fd24bb5d6bb5df82a5cb8c66"
  },
  {
    "passageId": "lr-part4-54",
    "passageIndex": 273,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When may passengers stand up to exit?",
    "promptSha256": "e3f7b0df71eebc2a88a3a8e538c84b7df1eaa5c659fadca37f5488b7892576f1",
    "qid": null,
    "restQSha256": "0865c9aa8d43137fb3382fbccedf474d934c53c8686486da058d0c851325c21d"
  },
  {
    "passageId": "lr-part4-55",
    "passageIndex": 274,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When is Ms. Taylor's appointment?",
    "promptSha256": "48ef7efb346471ae2f9230fca54d6d72be7f9f49dc78c8a42dd9776f8e08cc5e",
    "qid": null,
    "restQSha256": "6fb0eee8df5f8de4fd3e5c07e8ec105d288f69d2567607cc28691c994a8265e1"
  },
  {
    "passageId": "lr-part4-55",
    "passageIndex": 274,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why should she arrive ten minutes early?",
    "promptSha256": "accdb943359eab12f0968d0f02a23dd8c42144a5503ce0408db9c10eab7c2c5d",
    "qid": null,
    "restQSha256": "4ef1da9b673e9917bc068f7d516b407d86a0be92bad3f3f95f911d5f9bc6544a"
  },
  {
    "passageId": "lr-part4-55",
    "passageIndex": 274,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What should she bring with her?",
    "promptSha256": "fd26e7842e9b51953e959e73a4bb20fa07f746b2731e9ce55bd929a5fdf34b2d",
    "qid": null,
    "restQSha256": "a862705b9b3761796e74e0d540e384ea4532027190f84ae16b9f22b1fdfa31a2"
  },
  {
    "passageId": "lr-part4-56",
    "passageIndex": 275,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where were the new recycling stations placed?",
    "promptSha256": "52269a892c86f2ba12e77df3c1fb4f78e45c8ef19fc5a4d38d85d162e3ffb2a0",
    "qid": null,
    "restQSha256": "56471a87427020e7cdc79e93944594628cb822cb193d9f24857a89c0836d717a"
  },
  {
    "passageId": "lr-part4-56",
    "passageIndex": 275,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Which bin is for paper?",
    "promptSha256": "54f321222c0f6830d830c2d2c15699ac82fd815604754d60ce00934463b236af",
    "qid": null,
    "restQSha256": "5cab137e6fccf162de7b1017dded07a43d76ced8084033776cddf61689b9cfcf"
  },
  {
    "passageId": "lr-part4-56",
    "passageIndex": 275,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What are staff asked to do before recycling food containers?",
    "promptSha256": "8247e50f3334a3283ed5bd7f3403b5a3593ed378a829fad2b85b069384b67cbe",
    "qid": null,
    "restQSha256": "83aacd19e8bf33e857a69fe968819d36d4cd18ab8733a8744148635b74967842"
  },
  {
    "passageId": "lr-part4-57",
    "passageIndex": 276,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What product is being advertised?",
    "promptSha256": "462d144aa01e35942323846dd0f1a5568fefdf034b5ce531a91ae87f9057dd1e",
    "qid": null,
    "restQSha256": "de9055f15530cfcef0fcf1a2caf81e0bf23948ff749605ce6af8e2b454019484"
  },
  {
    "passageId": "lr-part4-57",
    "passageIndex": 276,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How does the app record receipt details?",
    "promptSha256": "af3fbc67fb197818742ae1f0132d517702a047d9ad57e090b99c08aabc6648c7",
    "qid": null,
    "restQSha256": "962be11179fb1b2042eb41c025ba1b4303372ef6eac46c5b4c61663e926fe4c4"
  },
  {
    "passageId": "lr-part4-57",
    "passageIndex": 276,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is NOT required for the 30-day free trial?",
    "promptSha256": "aee513d26a3f43e63bb7efa9fb609da9eeeaf6c4fb5e9a46e88d6f89ba17e5be",
    "qid": null,
    "restQSha256": "6e7773ea4e1eb2575f7bb6b9c89086c248991c70260710e114fd3a7ff68286b0"
  },
  {
    "passageId": "lr-part4-58",
    "passageIndex": 277,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When does the opening keynote start?",
    "promptSha256": "f33d4f7bbc6a76e426cbee4d478f102fe86991b2fa5bb6d5f77e7f496c1cc25d",
    "qid": null,
    "restQSha256": "c380edc9ab3c20b335ea6bd7ae92ccae65c661260b09b433b597a2d6ae070915"
  },
  {
    "passageId": "lr-part4-58",
    "passageIndex": 277,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where can attendees use their lunch vouchers?",
    "promptSha256": "caefea8bf143a6717780244cc81ef3a24bf9938f08c80bb99da2e4790d6fdea2",
    "qid": null,
    "restQSha256": "86457d42f4c10b58e34e4084bdfdd0528ec8a08ae7371448d49e36ae07bf1306"
  },
  {
    "passageId": "lr-part4-58",
    "passageIndex": 277,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What happens at Booth 105 after lunch?",
    "promptSha256": "223a875d5a09b872ef9cba1fe68287bf259f4ba6c5ca36003af5d3491d548e39",
    "qid": null,
    "restQSha256": "c473c115cf9581856603496c4c7d0436ac5498df5e4b3d2647a259900e227776"
  },
  {
    "passageId": "lr-part4-59",
    "passageIndex": 278,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Which items are 20% off today?",
    "promptSha256": "196956d56e72866cc936d79ebd6746fe567c6265b06de34f64abd9bee4ac5afd",
    "qid": null,
    "restQSha256": "a2b85de03930dedc6880a1770469cacd411955fecd1a82e7752644c4d172a66d"
  },
  {
    "passageId": "lr-part4-59",
    "passageIndex": 278,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where are the discounted items located?",
    "promptSha256": "1041581f09eb6aed0a15bc28fb84ec815eff4855cec4d00a3434c96cb07f9e89",
    "qid": null,
    "restQSha256": "e0a722e64885842681efd1a871e55555d059133110fe1f912bdcdc01354b807c"
  },
  {
    "passageId": "lr-part4-59",
    "passageIndex": 278,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What do buyers of laptops over $700 receive?",
    "promptSha256": "862813181f379f33af10490a167aa255d8e79986f4b2863e08f067d9c11eaa58",
    "qid": null,
    "restQSha256": "67788c2b5946459bcc3fa996c9f1d06a0eb6cf1da7038ff4c454e18587714e3c"
  },
  {
    "passageId": "lr-part4-60",
    "passageIndex": 279,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why was baggage claim moved to Carousel 7?",
    "promptSha256": "7e40bb86b8cd1e8ee7141855027ac3c8d7e24f19a02d4b4f1e10165c89303c2f",
    "qid": null,
    "restQSha256": "ed86604b5b27750a378da687a4b5fe52ef84b75921ce251fbdf537bd2dee8ab4"
  },
  {
    "passageId": "lr-part4-60",
    "passageIndex": 279,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Which bags will come out first?",
    "promptSha256": "bd55a1fe6424405096c3ca1f49465f20723f00eb0bb191dee57507e92175b814",
    "qid": null,
    "restQSha256": "365cb8f0ef2928c1a7a6ab69284844b3aee0eaa0b2fbbdcec7007d9cb620e89f"
  },
  {
    "passageId": "lr-part4-60",
    "passageIndex": 279,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where should passengers report damaged luggage?",
    "promptSha256": "293ca2225324f4a48d80a1a5ce2f4183019c3716dcc72808fafc6e1697280dfb",
    "qid": null,
    "restQSha256": "efaaf26db503a81eddb683b20014f567cf86ba4c69ea8e1b646d066863638725"
  },
  {
    "passageId": "lr-part2-61",
    "passageIndex": 280,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "83e4929e067021d3016a47ea84226b672552c3abac11fc2411ac70c8f742a049"
  },
  {
    "passageId": "lr-part2-62",
    "passageIndex": 281,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "419a9f5beca7ccafea2fc1d389672c61686c33a4327d743291fa948c6a7abcef"
  },
  {
    "passageId": "lr-part2-63",
    "passageIndex": 282,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "199d7134ef1ec7ae4aeefb931070f887e9965832811aa1bef5a44ad0c5263400"
  },
  {
    "passageId": "lr-part2-64",
    "passageIndex": 283,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "af9b776195a51fb8ec93dae3cc29fc220efdca1a3fa776333b73c63d1edd525f"
  },
  {
    "passageId": "lr-part2-65",
    "passageIndex": 284,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "07cb06e6ab4d3f01ed74ceda5472752a15ef1ecc8919d62237c8f872ae0816d9"
  },
  {
    "passageId": "lr-part2-66",
    "passageIndex": 285,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "89286215e01b0449e02cce2c5ca560e7dfb18fb64fecba3656b1a8f359171654"
  },
  {
    "passageId": "lr-part2-67",
    "passageIndex": 286,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "52d828f34797e47268bc7949388d8252c6e39305e67aeda1e29deb954f5957ea"
  },
  {
    "passageId": "lr-part2-68",
    "passageIndex": 287,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "2be918e63522100c31a7af84f350ff389c6a31cf731883caaa25f1d446230809"
  },
  {
    "passageId": "lr-part2-69",
    "passageIndex": 288,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "d5423489f148f012fcea75096cf5612a34ff3e6bd7e92047794e933f728a21c1"
  },
  {
    "passageId": "lr-part2-70",
    "passageIndex": 289,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Choose the best response:",
    "promptSha256": "51751773780b44986c68463ab50fff8db11ee2bfa640bd89b2e8992b8c594caa",
    "qid": null,
    "restQSha256": "afa3a74a18186987883dd65db348058ef7d6e060d99a6891d8541e9c58f358b7"
  },
  {
    "passageId": "lr-part3-74",
    "passageIndex": 290,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What problem does the man report?",
    "promptSha256": "671ec889b7e9060dd5b744bc83cca90cbd57086c6b638ab3c0c8da3790c70680",
    "qid": null,
    "restQSha256": "c9d8f2fdec809808ef9cb2672e6b67e2732c068588835104f89348823ac020dd"
  },
  {
    "passageId": "lr-part3-74",
    "passageIndex": 290,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why can the woman still change the destination?",
    "promptSha256": "cd1e84e56f6adf43d4cc1243beeb395130e68bb4b43fc4ae8fa0937bef5b0be3",
    "qid": null,
    "restQSha256": "1f9167aa7460f5fe0fea34a04947acb66223d6b688191e5dee76d87df0682a6d"
  },
  {
    "passageId": "lr-part3-74",
    "passageIndex": 290,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When will the chairs arrive at Maple Avenue?",
    "promptSha256": "0c6eb5e82c82ed8127402a95aeed055f248b92ee0903dc81cf2e3e52d0439a3c",
    "qid": null,
    "restQSha256": "892b07f9182e08b44eac28a0bda51f1ac12c0ab0e0783ead86dec5376b996b73"
  },
  {
    "passageId": "lr-part3-75",
    "passageIndex": 291,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What is wrong on the third floor?",
    "promptSha256": "2dcaba2bd9631e47662b5150e0179bd528a4145d9bc60ea62cb1379033a5a5f3",
    "qid": null,
    "restQSha256": "ec1eeefccd2ddaa5193799b6c887218d427b0af5cfaef9b3c2a29292e25f301c"
  },
  {
    "passageId": "lr-part3-75",
    "passageIndex": 291,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where is the technician right now?",
    "promptSha256": "751c26bfa14364dec7acd2d2f4ad933badb84e602bc19aa386d4a981a8b6d8ca",
    "qid": null,
    "restQSha256": "f16ad012b681b0dde5aaed41f3e68e63f2143ada99a7cd7f38610d17c471f9d7"
  },
  {
    "passageId": "lr-part3-75",
    "passageIndex": 291,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why shouldn't they open the windows?",
    "promptSha256": "12ba6f4fd563da528a41c4d6ea9c716b0f616ef645ce6680a73de0551f4ce13a",
    "qid": null,
    "restQSha256": "98e3b314df5f3ca9b71aa6fec3a6cc23b72d894ebc18964a18e2daa4a7fcd3a4"
  },
  {
    "passageId": "lr-part3-76",
    "passageIndex": 292,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How much does the wireless keyboard cost?",
    "promptSha256": "f76e58831bbf8c30ccb7a6563ad4e60fac48b8ddcb98e32740fd6fd01a940d46",
    "qid": null,
    "restQSha256": "e7826a0735a09372c8f3d68676101df8cce905debfcd36b5177641f39b54ef81"
  },
  {
    "passageId": "lr-part3-76",
    "passageIndex": 292,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How much is left on the second gift card?",
    "promptSha256": "50978ade09f9a7ec246e9865ab647f5618ea1f195426d3cf95143af4aac86f4f",
    "qid": null,
    "restQSha256": "46ea012262746a186e7e1240874470a677692f11175d948a3ff1a055e33fb699"
  },
  {
    "passageId": "lr-part3-76",
    "passageIndex": 292,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How will the man pay the remaining $17?",
    "promptSha256": "2e3764b868654f97dba74ba1bfd7bf5f053b71060c56362ec12975ec4120b229",
    "qid": null,
    "restQSha256": "f9d947c8913c94296f35a6047a2d08fe8a88d77cd7e101fba79c449ae5e89d94"
  },
  {
    "passageId": "lr-part3-77",
    "passageIndex": 293,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What did the man forget to do after passing the quiz?",
    "promptSha256": "4752c6f194a7157c0a75f71da11d024c06c2695acaa687dd5dd831ef577a2e44",
    "qid": null,
    "restQSha256": "9efcdf4382181ff3ea2be3ad1a05f0422a8807f8c4f268c55f4f036eef52ef05"
  },
  {
    "passageId": "lr-part3-77",
    "passageIndex": 293,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When is HR's deadline?",
    "promptSha256": "e93ae38ced1c7cbc50a077ca3335b3b85270571288825639b5491b1e09cd81bb",
    "qid": null,
    "restQSha256": "6d1dd6b3ee49b0037656d45a1db19f043725fd665398361f99e7df975e2fc3a6"
  },
  {
    "passageId": "lr-part3-77",
    "passageIndex": 293,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where can the man find his certificate now?",
    "promptSha256": "2edd8d0ce31f95e626770e05ff88b32c66aa57f9e8f0145e8fec4ba95541cf6a",
    "qid": null,
    "restQSha256": "d599dd99a3058b5ac5876c05edb153c06a437753b4ff5c98e1d6a0f0a39101ce"
  },
  {
    "passageId": "lr-part3-78",
    "passageIndex": 294,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where is the man calling from?",
    "promptSha256": "4503c85db7d4e7b68cbb718934e6776f96ed8b46bf12e2cfc7d3259fb75d4afd",
    "qid": null,
    "restQSha256": "a3fc8b3c36bbcff95dba399a6a0c6031f65bb31f9dfe4539fabd602ce3e14c64"
  },
  {
    "passageId": "lr-part3-78",
    "passageIndex": 294,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What color is the PineHotel shuttle van?",
    "promptSha256": "90aecd745b7c809e8c782bb1abe31e40464d70aedbaa8a259695d6b228165ceb",
    "qid": null,
    "restQSha256": "b357c08ecbaffba756a618f6f1686d3d448e3e656e8e22a5df2a4ba4819a20ed"
  },
  {
    "passageId": "lr-part3-78",
    "passageIndex": 294,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When will the next shuttle arrive?",
    "promptSha256": "dd6967ede510c688d9a9c284f9f15db11a56dd6ca669ffed654206707061af86",
    "qid": null,
    "restQSha256": "b9f89b91294c3c521f429262ff44ddce2fe9cbcdedd45e30dc64ee09b4eec5fd"
  },
  {
    "passageId": "lr-part3-79",
    "passageIndex": 295,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Which giveaway item performed best last month?",
    "promptSha256": "c8953f4fc2554abcc318989dc9ad2f21a122794175c896460051e08570e0f41c",
    "qid": null,
    "restQSha256": "3caa9bbcc832d13e9a08cd53d65aac3bb96c3b45a70d0a099cd3569a543a569a"
  },
  {
    "passageId": "lr-part3-79",
    "passageIndex": 295,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How many units will they order for the Tokyo expo?",
    "promptSha256": "8999e28a0d85ced7be4c56a128a0c508656112f6a9fe58b505df90b9db9e2238",
    "qid": null,
    "restQSha256": "f7d5e49273f8a462220b26f863c2480654e523372ee273eb2b542d9b1a5c05fe"
  },
  {
    "passageId": "lr-part3-79",
    "passageIndex": 295,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What will the man request from the supplier today?",
    "promptSha256": "31c9a411c2816b61b46cf9d8b4d800fabf6432257bfe542538fb8f8bb40f5f49",
    "qid": null,
    "restQSha256": "9f1fd711646dfe9edc1f124c8b76561a218bbab681258b4e5af18df35cb8ec41"
  },
  {
    "passageId": "lr-part3-80",
    "passageIndex": 296,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What is the standard economy seat-selection reimbursement cap?",
    "promptSha256": "26c0d06398fd468493542d7087c410e372d45f6b0f6914cf8f6c73a291240565",
    "qid": null,
    "restQSha256": "a3327dc3d876f6c64629faa023431833327f50e1636277cabaaf5bc917cad10a"
  },
  {
    "passageId": "lr-part3-80",
    "passageIndex": 296,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why does the man qualify for an extra-legroom upgrade?",
    "promptSha256": "fd7522b1d19b3fb444e48ca65aef8d1101496195ef37c36122bd251089f91161",
    "qid": null,
    "restQSha256": "99a562549b68084af48e503ac6589ad9f4a5bd30a5fb83749468f0c4a0b793fd"
  },
  {
    "passageId": "lr-part3-80",
    "passageIndex": 296,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What must he attach to his expense claim?",
    "promptSha256": "258e3d5e20b401fc3cd405287cf0998d31709cc0af08da3e60bc326212307eb2",
    "qid": null,
    "restQSha256": "e986a40a60e79caddbe6c2a68e501bd34779af1ae5debd16eb06a2454a238284"
  },
  {
    "passageId": "lr-part3-81",
    "passageIndex": 297,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why did the woman's print job fail?",
    "promptSha256": "4076bfd27ff5f0be755c85ca6d6eb008abeadff42c4f442c92236715ccc78305",
    "qid": null,
    "restQSha256": "078b8f22b13a4290225a6affe61b344ab5285029686215d5e5721e62ee8f73e7"
  },
  {
    "passageId": "lr-part3-81",
    "passageIndex": 297,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What printer name should she select?",
    "promptSha256": "bf157b2a390c4543cce9391453d983c1ac8c4e4d6ba85991eaf4a10b313d8a14",
    "qid": null,
    "restQSha256": "2790439c2284ae39d0ad1d8dd5fb5ab6cdf34f3d59e916146069395245de6ca8"
  },
  {
    "passageId": "lr-part3-81",
    "passageIndex": 297,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Does she need an admin password?",
    "promptSha256": "42f8989b37c35215071ebcc1f4d69cb74ad3b1ee08952eda0af55261d5756edf",
    "qid": null,
    "restQSha256": "3eb5b9174a0607959baf65e271f620a763856272d1fa500115ec1e2ff76d3a23"
  },
  {
    "passageId": "lr-part4-61",
    "passageIndex": 298,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where is the coach heading?",
    "promptSha256": "bdf26d0bceb9cec0b438ea1936f56680539992bf0e5b18381bfd673ad3b3f148",
    "qid": null,
    "restQSha256": "0de6b47de1b66ea218b2a49d5fab119062c4fba7a7f0f3d09f6c23da56693cf1"
  },
  {
    "passageId": "lr-part4-61",
    "passageIndex": 298,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Which gate should passengers go to now?",
    "promptSha256": "e2c7cfd37708d3048dd6b48bb2492b30fe9fe0dd12bc44aac1e06c9577780f10",
    "qid": null,
    "restQSha256": "d85ef57301720856dca5acc40bf83316c7232ba59b163f642a66b6e11248c993"
  },
  {
    "passageId": "lr-part4-61",
    "passageIndex": 298,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why was the gate changed?",
    "promptSha256": "f432879f74f696d0fc0cb08bde9d4cba108e61a71716c05b918ccf1706f89593",
    "qid": null,
    "restQSha256": "3856c6e3d0d9a813af2c05cf07bfd361c1c56036f201e13bdeb4cac7dbf3fded"
  },
  {
    "passageId": "lr-part4-62",
    "passageIndex": 299,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why is ClearView Optical calling?",
    "promptSha256": "910a37c92b27593f12a9a08bcd4371cdd01f9af0e4dc2032eddacfb1d6dc3c73",
    "qid": null,
    "restQSha256": "c8cb681328f41f498b521efa594835d2d442e123c254d71d59e2288b6b8fef41"
  },
  {
    "passageId": "lr-part4-62",
    "passageIndex": 299,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When does the store close today?",
    "promptSha256": "93445d69e8511b6a14217259a0e5f09e651b0430a895ab8b046ad8d1cdeb4877",
    "qid": null,
    "restQSha256": "602587baffe8ff46fb29c006ad5ea209852a306a46a901b18f6718f62357263a"
  },
  {
    "passageId": "lr-part4-62",
    "passageIndex": 299,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What complimentary service is offered at pickup?",
    "promptSha256": "9def79e576606e67e2011ac816c7c602c3adf8d3c1d2d6ec1f41138606ec87d6",
    "qid": null,
    "restQSha256": "a750fc66880c56e4d974f9f6b52d1b0c5ff740006478429bb90fa90f4d8c5c8e"
  },
  {
    "passageId": "lr-part4-63",
    "passageIndex": 300,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why is the cafeteria expanding its hours?",
    "promptSha256": "bf9a84f48bb27985656e6b7fb2d895610225f2e48021e978e835e3685023a153",
    "qid": null,
    "restQSha256": "c561af3bb1f1a3598c8fdc17753fbf9e94eaca2693100a75dd4197ee25775d8c"
  },
  {
    "passageId": "lr-part4-63",
    "passageIndex": 300,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What time will breakfast service open?",
    "promptSha256": "fadb84e02d59f75a9f0d31f8113b7ae41b015193a1c0d6cb8a0a8175b1042b49",
    "qid": null,
    "restQSha256": "7b7d5b573cb96b7b3543114afa060cba4ef3788eecfe955d192a70684f0bfc11"
  },
  {
    "passageId": "lr-part4-63",
    "passageIndex": 300,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "By when must evening shift crews pre-order dinner boxes?",
    "promptSha256": "8ce02e09a7b1f1d67339acdbee4550a3c90804a92de6a217153eddfdee9b3ae8",
    "qid": null,
    "restQSha256": "845d9e8d51be1541ec0eb7c0e06a01645f895f0c5e47af358408a5de00b73731"
  },
  {
    "passageId": "lr-part4-64",
    "passageIndex": 301,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How long do most 20-point safety checks take?",
    "promptSha256": "7a29b23e03e5fc4c9b099198e860f6d603095a2e2c2f27191c29cdddad4efb79",
    "qid": null,
    "restQSha256": "70e9fb221581a65a27acbd4da6a2a16e0f022687a85291c5812f342ee90bf694"
  },
  {
    "passageId": "lr-part4-64",
    "passageIndex": 301,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Is an appointment required?",
    "promptSha256": "402816b4bc9d75fccfb9267b4e5bfb55a54c95d09c7a439162328e19b748c706",
    "qid": null,
    "restQSha256": "3573ea3b6c2120a2f816cabed83ffe87c411e2fa891e0c029848c7850b010923"
  },
  {
    "passageId": "lr-part4-64",
    "passageIndex": 301,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How can listeners get $15 off?",
    "promptSha256": "ad591a0e8bbda6d3ab9c79448a8ba9e93b34277e32c7ef98b041d032dea53932",
    "qid": null,
    "restQSha256": "42191cf11d8ccf5cc990167eba68f936e1086d6aa4adc78b46671f289b20b535"
  },
  {
    "passageId": "lr-part4-65",
    "passageIndex": 302,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is the topic of the afternoon session?",
    "promptSha256": "db7a655571a787e969735c03cded34fe44c40b91e754a3b35056a954be104afd",
    "qid": null,
    "restQSha256": "f3e147f8f998ad0a9bca53ca3d6f74f881ece828e6e85a26bf935eac065a6fee"
  },
  {
    "passageId": "lr-part4-65",
    "passageIndex": 302,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How many patents does Dr. Sato hold?",
    "promptSha256": "8da8e5708e7cade8e758a6078f3aa993ece9933d17e477df60362da95cb20bc6",
    "qid": null,
    "restQSha256": "f1baa9b9c45e9e364b41cc3b9a03e200eb25e3f03f11885b210e1cb3beae5b8c"
  },
  {
    "passageId": "lr-part4-65",
    "passageIndex": 302,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What material will Dr. Sato discuss as a replacement for polystyrene?",
    "promptSha256": "0034e40eccd2d2af3f151b937692e8f03de4d2c75245ad2ca201552ecb28feaf",
    "qid": null,
    "restQSha256": "f1ed96ad2dfd3d0f950e31d1edb8dce50df07f008226ed597a5475d1e7133d8f"
  },
  {
    "passageId": "lr-part4-66",
    "passageIndex": 303,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What time does the library close tonight?",
    "promptSha256": "7c13b0f6f0cfe8c126ed6cb2e3b2d9158c305b87e33f76f65cb6befa03f50db1",
    "qid": null,
    "restQSha256": "f744b65f117672a1a536e8066104bed1983596b9ea204194b96754b7eef4cd9c"
  },
  {
    "passageId": "lr-part4-66",
    "passageIndex": 303,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where are the self-checkout kiosks located?",
    "promptSha256": "833ce7d7ad771218ea8d3d73fad98d1a739cf4a3afcd3ea92246d0765469a435",
    "qid": null,
    "restQSha256": "ab5da7d5a2f6ed90bad21aecf01a909104621f5ac904b09eac5c55c3841347ce"
  },
  {
    "passageId": "lr-part4-66",
    "passageIndex": 303,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What happens at 7:55 p.m.?",
    "promptSha256": "97376ecc81dbda9ddbd7fe2be50c5ba32be59fe9110552c6e26ac536d7c39db5",
    "qid": null,
    "restQSha256": "69a32fafda4eb5a2acbff7065498d78fedb5b438d6c9bc067671233bb120b846"
  },
  {
    "passageId": "lr-part4-67",
    "passageIndex": 304,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What should callers press if a locker door won't open?",
    "promptSha256": "fe65ee4ab93bc807a6c45f827a5293fcbce0005b6cb837728fe19808647e937a",
    "qid": null,
    "restQSha256": "e562eed2bcb4574b89101f0a3a3e9a0a5afe4f5d6d6edc8a2a97d7c66604509a"
  },
  {
    "passageId": "lr-part4-67",
    "passageIndex": 304,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When do pickup codes expire?",
    "promptSha256": "d1d8342ee3b9a028bf65e7065431717be39892000413b2b2717f14f1a8dce55d",
    "qid": null,
    "restQSha256": "4028131c148ee6166416941e78e79dfea37eec96fad237f77cf3eb5a4f4e3457"
  },
  {
    "passageId": "lr-part4-67",
    "passageIndex": 304,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How long is the free extension offered?",
    "promptSha256": "91f9b86206e1364244629cf0db18578b4e01343a8383c8ce0c92099f702f9bce",
    "qid": null,
    "restQSha256": "2b6eb0e04416a665c3528d682de6c9830922c4d1cb3e89519d3660fa647a7da8"
  },
  {
    "passageId": "lr-part2-550-02",
    "passageIndex": 306,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "5dcc72e8dbf02bc4ea43514398092d8fad98e14079b5c650481581c376305a70"
  },
  {
    "passageId": "lr-part2-550-03",
    "passageIndex": 307,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "559c3d2ee3ea0efb6e7f03afced0e4261e5e5aa1995db90f3aa58dc5d2b09d66"
  },
  {
    "passageId": "lr-part2-550-04",
    "passageIndex": 308,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "dcbaf458455c68e985249c474568e2253249c8a4fc0fc1f208ea37d42f343613"
  },
  {
    "passageId": "lr-part2-550-05",
    "passageIndex": 309,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "eda8d5ca4feebd8f3482258a676390a3482d61c49a6173224482681f68323169"
  },
  {
    "passageId": "lr-part2-550-06",
    "passageIndex": 310,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "fb04dee56f17ed5b6661b7aa4e816a4306a697f78c9c09e6324064146a7839ee"
  },
  {
    "passageId": "lr-part2-550-07",
    "passageIndex": 311,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "b7720430d2b1c5eeb46face00e99640b7866c53fa83169422affcdfe26469f35"
  },
  {
    "passageId": "lr-part2-550-08",
    "passageIndex": 312,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "19552071ce71384afa8760772bb3d15f6d9f52d5acfd1151692185e422ae6405"
  },
  {
    "passageId": "lr-part2-550-09",
    "passageIndex": 313,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "d5ec3f424e69c0b431777fcd4112d3422724dfb0ee5beb443206b1982bc8a8cf"
  },
  {
    "passageId": "lr-part2-550-10",
    "passageIndex": 314,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "a4a99421a26e8b1cb33de95387d1c1f9ed3b619ab379a380a31b7311c4f1d32a"
  },
  {
    "passageId": "lr-part2-550-11",
    "passageIndex": 315,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "9830f864ea5ac0e20ea16d8471e06b078e2bcbfaa8d1964dc62a98d5c8382d37"
  },
  {
    "passageId": "lr-part2-550-12",
    "passageIndex": 316,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "missing",
    "originalPrompt": "Listen to the question and choose the best response.",
    "promptSha256": "d763f24c23b2cd82a1aa068798ef4eb033aab8818a9118f0fa73a93ba2d12783",
    "qid": null,
    "restQSha256": "b2bc8ade3dfceed2235e2c44fb82979d4da87963e4627c7300de233674960821"
  },
  {
    "passageId": "lr-part3-550-01",
    "passageIndex": 317,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why is the lunch being moved?",
    "promptSha256": "b3ba21b1e070d34b9572187ab715dfd661ebf914137fca2dba99a18fc8691062",
    "qid": null,
    "restQSha256": "31e594400cf7a75c8c40a0d4e7bca3159c679a7eb56d0af818fbfd3975fcab1a"
  },
  {
    "passageId": "lr-part3-550-01",
    "passageIndex": 317,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What time was the original reservation?",
    "promptSha256": "c83f229fafde73737f709b1712a99b176eac112f27ea94280984b3fd744b9b56",
    "qid": null,
    "restQSha256": "57e1bb69ff8122da125a1733a1ae3fc50037f6e0ea591040bc15efed464e6ffa"
  },
  {
    "passageId": "lr-part3-550-01",
    "passageIndex": 317,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What will the man do next?",
    "promptSha256": "da182aa1137949cc02f7bf0a022a900c93ce3b574f3e55267f4dab5945729dc8",
    "qid": null,
    "restQSha256": "0c6a0daefd514dd4e7f7f0c4ce1274dca4805d2fc2cfc8c8b9ccbe99f9d9fc8b"
  },
  {
    "passageId": "lr-part3-550-02",
    "passageIndex": 318,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What problem does the woman mention?",
    "promptSha256": "b5cb193442016e4374062ffc15e55ae3456c2ea0a3a6650bb9186a9801dd0210",
    "qid": null,
    "restQSha256": "b86e1b969fd6732c089a62f72bfd5ce3abf6279a659a0db15e886306430ac56b"
  },
  {
    "passageId": "lr-part3-550-02",
    "passageIndex": 318,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How many boxes were delivered?",
    "promptSha256": "812b1c1ae385cebfe62b159eaddc0f85e8755bf35af4cbd4335b213872180e01",
    "qid": null,
    "restQSha256": "c5821dde032f59f8097960c362dd4245ed08ae50e9c060d6016b5c69ebdf4d2d"
  },
  {
    "passageId": "lr-part3-550-02",
    "passageIndex": 318,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why do they need the issue fixed before Friday?",
    "promptSha256": "2bcd3f203ab4d024d192649e70297257e92c145d0825ab79078ce5d36217a092",
    "qid": null,
    "restQSha256": "a5927a97af9b00c097fe9cf96aae95b5f6e8c0e2f3681cc7c7067d86227492bc"
  },
  {
    "passageId": "lr-part3-550-03",
    "passageIndex": 319,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How long is the man staying?",
    "promptSha256": "dfd4e4e5ae1575305abe07d3ea697be7adb447d8c3c7090b094aaab748d65e3b",
    "qid": null,
    "restQSha256": "d245b1c59fa20c51b0151a705713222c49c1bb3cb1ed073ceacb0068aabd4900"
  },
  {
    "passageId": "lr-part3-550-03",
    "passageIndex": 319,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why did the man receive an upgrade?",
    "promptSha256": "1951634b3b5a7ad8702019b349312321b6f443960ea89ff219542e7d148c9ea8",
    "qid": null,
    "restQSha256": "8571566a9b955a3f94d4cbe221770cbcfb34d5ff055cc7746ee2157a5f554099"
  },
  {
    "passageId": "lr-part3-550-03",
    "passageIndex": 319,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where is breakfast served?",
    "promptSha256": "09d6b8d92d98cb245e9d1711bd11780d614f7027ed9a98ab46cd32c18b4c2637",
    "qid": null,
    "restQSha256": "cdda53b511d4f80ecc2185e3958ebcd879616dfbe7aaebcac8b7c94e47693808"
  },
  {
    "passageId": "lr-part3-550-04",
    "passageIndex": 320,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What is the problem?",
    "promptSha256": "94e48017c0f3d75ea12d0966470d879aa21d57ead58f472102ca41a7673a4a7e",
    "qid": null,
    "restQSha256": "db852e3b924a819f5bcdf96087f6be214bb297b505959683d6d847d00e75bf25"
  },
  {
    "passageId": "lr-part3-550-04",
    "passageIndex": 320,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What caused the issue?",
    "promptSha256": "cdd3d6c413da0d639e0d4590d1f2226e3926dbf2a01d677e2841fa41a848f460",
    "qid": null,
    "restQSha256": "c34f5823d1ddad0e95ee296eb2d226bdec0b54fc472dcb0892313decae0dd839"
  },
  {
    "passageId": "lr-part3-550-04",
    "passageIndex": 320,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When does the client call start?",
    "promptSha256": "fddffbc04e9c15bdde312f41ca3bb4955bb62b8ea730068bd1d271c7001d723c",
    "qid": null,
    "restQSha256": "93ba3ce7189da38fdc512b564b546a8c2e402eebaa06f6a0b3cc9d16ac7f8d3e"
  },
  {
    "passageId": "lr-part3-550-05",
    "passageIndex": 321,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What is wrong with the jacket?",
    "promptSha256": "8e4eba51e31a215ebac6b23e8c47addbd85480b06ddef7268a9b0c1faf548692",
    "qid": null,
    "restQSha256": "84b00812a31b4b8beac8be3e734033de742f7f550fb69fc8faef9f4f959a5ca7"
  },
  {
    "passageId": "lr-part3-550-05",
    "passageIndex": 321,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When did the woman buy it?",
    "promptSha256": "ecb14f3a0536e14150210b5ff6ec67ba8831ab8377a8e0017927e611d85fb5e8",
    "qid": null,
    "restQSha256": "71cf3fd728ad3a61c27d86cf01b176914ba712ce15ae1731392546ce69c152a8"
  },
  {
    "passageId": "lr-part3-550-05",
    "passageIndex": 321,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What does the woman want to do?",
    "promptSha256": "4a3fa6b5d5988fc2786da7ebea7259350e8112e9e8c3d2cc78387861fbe2de5e",
    "qid": null,
    "restQSha256": "a7679d5569e8015beb6dcfc1b5f1ba771b31e3e0518192d5bd5544df1a6806b8"
  },
  {
    "passageId": "lr-part3-550-06",
    "passageIndex": 322,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How many candidates were interviewed?",
    "promptSha256": "630c896b361aea865e04ee7a3e6bcf417583a724f5abf136c40206cd7d135797",
    "qid": null,
    "restQSha256": "10c8448771f021c202f2a89bed3dfb32f1d0849954ad258544d119ed3ed2c34b"
  },
  {
    "passageId": "lr-part3-550-06",
    "passageIndex": 322,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why is Maya preferred?",
    "promptSha256": "9fd16706ce60142eb2bc8bc8f384ee8f3635d2c6eb7c37a7b86d8a2c534ac96b",
    "qid": null,
    "restQSha256": "dc9d022d44d8910eb14679edd7251180cd79c511247ded614430ad2363fbb7a4"
  },
  {
    "passageId": "lr-part3-550-06",
    "passageIndex": 322,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When will they meet Maya?",
    "promptSha256": "ddf97d5f25908adf9b3aab7a850e50bdc89b8863fb3d5fcbc808d36473a1ce77",
    "qid": null,
    "restQSha256": "a03064c25004f6ce4b34bed36c67e1842c235db43eb76f21d2c5c17db156775c"
  },
  {
    "passageId": "lr-part3-550-07",
    "passageIndex": 323,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Why was the 3:15 train canceled?",
    "promptSha256": "c59b896dac05c4200a30d2adcc5f07c68ffc090425bf59346d6577417a094569",
    "qid": null,
    "restQSha256": "0bba679139402dad8f931336c9e46b250ac4ab4fee959d8ac8acb89348a0a18a"
  },
  {
    "passageId": "lr-part3-550-07",
    "passageIndex": 323,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What time is the next train she can take?",
    "promptSha256": "579d82e4b8d78a959babf55d6d38cfc4237908598d16cabe8b9afaf859e160a1",
    "qid": null,
    "restQSha256": "28276835df90c13c2126cafb5545a8574ff4fbf66f0ed9f53414b8b6f9dfe955"
  },
  {
    "passageId": "lr-part3-550-07",
    "passageIndex": 323,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where can she get a refund?",
    "promptSha256": "1c5726b9dceb8d9e980e4ddcbf5962aeb5cc35c292f6fb27f0e551b2b197a57d",
    "qid": null,
    "restQSha256": "bf127096ccc55cb279f51cb8dcaf81b3405af16efce347e7c5bd1caa15cc0647"
  },
  {
    "passageId": "lr-part3-550-08",
    "passageIndex": 324,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "How many people have registered?",
    "promptSha256": "524163a81d82f9c20c8c1fe926abe23653d808dfb38b53b1a37903be426f644b",
    "qid": null,
    "restQSha256": "17b7098cfd6dd65840d45dcedf266bbc1dbf1b6eb72ebbbbf9a830e6e6336754"
  },
  {
    "passageId": "lr-part3-550-08",
    "passageIndex": 324,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What time will lunch be delivered?",
    "promptSha256": "8cd390f99550f927ecaf8ed7f23e512d7795eba3bf049dc934da30a068aa9a8f",
    "qid": null,
    "restQSha256": "cf66107119fac2b5930b441b2877d2819d1049102734486c0059f1c49443c8b7"
  },
  {
    "passageId": "lr-part3-550-08",
    "passageIndex": 324,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "By when must they confirm the order?",
    "promptSha256": "ae383160508b43fb79846a4e9b79622f2119234919c82c891388bb7dc5fc4f3b",
    "qid": null,
    "restQSha256": "2f229bd97faa152ad990eef3b81da685c7dccec2ed16ead21c7ba9064050039c"
  },
  {
    "passageId": "lr-part3-550-09",
    "passageIndex": 325,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What is the conversation mainly about?",
    "promptSha256": "8202edb06496801492777148e385b00b37de9314e4f11e534179c3b29b387c15",
    "qid": null,
    "restQSha256": "608430809b8813f5f50b67c7cef8f67652cc151adaa171e64e91247f37079c98"
  },
  {
    "passageId": "lr-part3-550-09",
    "passageIndex": 325,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When does the change begin?",
    "promptSha256": "7a466afbb3a1131bfc4c7ac135c0949df3d03423573fd61fa5bf251a8d4d6064",
    "qid": null,
    "restQSha256": "7c8678b9060a95ebac5a776d084913e50632877910a2d3fba4f154a6f794b4b8"
  },
  {
    "passageId": "lr-part3-550-09",
    "passageIndex": 325,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "Where can employees get the new sticker?",
    "promptSha256": "62c79eabf1c8e71dd57311ecde504c9347ef35f090d16d3aaa4b340dc4591c37",
    "qid": null,
    "restQSha256": "df9e47ba144e65dd646fe90f81c6bdc1331f9a8715934fe2a8dba824e0b36931"
  },
  {
    "passageId": "lr-part3-550-10",
    "passageIndex": 326,
    "questionIndex1": 1,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What does the man like about the mockup?",
    "promptSha256": "5699a9dde6543432d5a862c524ef68822c23d4072c9b2a16a2a587da12b27234",
    "qid": null,
    "restQSha256": "d5017861f806c8d1b5588161f0a99a354ee6eafcffad026c811381de23115e7d"
  },
  {
    "passageId": "lr-part3-550-10",
    "passageIndex": 326,
    "questionIndex1": 2,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "What change does the man suggest?",
    "promptSha256": "117a7ef1fd435769f921ce69d1e24b357be8b5706c67e0244cdb6f48b6a202d7",
    "qid": null,
    "restQSha256": "e8d846f2baedaf908d956f4b6049d46b6ecb19feff11d6dd998d32f1d3b59121"
  },
  {
    "passageId": "lr-part3-550-10",
    "passageIndex": 326,
    "questionIndex1": 3,
    "part": "Part 3",
    "editorialStatus": "missing",
    "originalPrompt": "When is the website scheduled to launch?",
    "promptSha256": "1daae8733709047b4c8d0d1935774f27d95d3fdba91f97ebfcb351649031d6ff",
    "qid": null,
    "restQSha256": "bd9b3910caf48cfb1f64001eb8b2c347351876b596a787139af6596dca4b3ac9"
  },
  {
    "passageId": "lr-part4-550-01",
    "passageIndex": 327,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where is Flight 214 going?",
    "promptSha256": "7f627068a00c6589b93180dbeeb42e51aa02969334150b262d455396b3dae80d",
    "qid": null,
    "restQSha256": "277c69213b71a24c7bd94a27e2c16b5158946a1752bd42f0387e8ccb2b968930"
  },
  {
    "passageId": "lr-part4-550-01",
    "passageIndex": 327,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "At which gate will boarding take place?",
    "promptSha256": "3b2e24422f3cdb90a5b8ce8d6edefe8f03a587d31e5c75ba6b4005cf718e2e0e",
    "qid": null,
    "restQSha256": "1698510a7cff49326f2729038cf941d75d2c596bf3f41aad711de88d3dee644f"
  },
  {
    "passageId": "lr-part4-550-01",
    "passageIndex": 327,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What should passengers have ready?",
    "promptSha256": "ed6cd47281418a53f85e4713f53972774f32534cb9885e0fdbe12ae021b9bc88",
    "qid": null,
    "restQSha256": "e980d1d21c2bc76e34d5633adbe66f5b166d442a63c956c1d2e129023ea9b86d"
  },
  {
    "passageId": "lr-part4-550-02",
    "passageIndex": 328,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When is the clinic open?",
    "promptSha256": "89a75acaab35bebeb48b538689ec68df8debe15019ccc26f169b0a5b69045b63",
    "qid": null,
    "restQSha256": "468c5c6493715f948237984fce9b642b18643978a10d65ac5c2318be56848970"
  },
  {
    "passageId": "lr-part4-550-02",
    "passageIndex": 328,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why should a caller press 2?",
    "promptSha256": "f3a2e884dbebfc955b7150439081eab032a5df79312c3ed09fef125e4a8227b3",
    "qid": null,
    "restQSha256": "e07aabc70e33e7cbbdfd8c958030d429df6ef09a124838995d38cc5e17930520"
  },
  {
    "passageId": "lr-part4-550-02",
    "passageIndex": 328,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Who will answer if a caller stays on the line?",
    "promptSha256": "f384e86ce732a6c2c213e42529428156640b8285aa2c80e9b8a6bcdaf11909d5",
    "qid": null,
    "restQSha256": "786958d4d69eec1e540dc120763589473562c7a09e567132674eb01cdf6a32e9"
  },
  {
    "passageId": "lr-part4-550-03",
    "passageIndex": 329,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Why wasn't the package delivered?",
    "promptSha256": "645e75098b8a1e65934ed384f22e6971d7231ffcee08a5358898aa9a60ea5941",
    "qid": null,
    "restQSha256": "21f3ff918ba3e85ed7967d78d18af03f84a8ce3a07e1d2dddc5d9b280bc34186"
  },
  {
    "passageId": "lr-part4-550-03",
    "passageIndex": 329,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When will the courier try again?",
    "promptSha256": "05ff2a33fd05e58d6c61d88e9f785906c11235326d488c8ac51c515677ef740b",
    "qid": null,
    "restQSha256": "7bc2dec2be3003c5e0ef7b7274e15f363a8b2a646ae9a40ef7615b2df9b8d59c"
  },
  {
    "passageId": "lr-part4-550-03",
    "passageIndex": 329,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What can Ms. Linh do if she wants to pick it up?",
    "promptSha256": "d2da1a8c65821e81169f1cc3d71a7c69c873d5e05777ed1f1c8353d1c7c8f089",
    "qid": null,
    "restQSha256": "98c36c01827173daf1336c590f5bc37eb111644583fec7a6c9128e2849475984"
  },
  {
    "passageId": "lr-part4-550-05",
    "passageIndex": 331,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is the speaker's main purpose?",
    "promptSha256": "2a8e527419118e70ffcaa1cb770e99c2c311798d66577b647c3e14b4e646b112",
    "qid": null,
    "restQSha256": "95f938e2182d1299e9c83e3f2b6cedd1d2b4aceedcd128a9a64e1485ffd5a0c2"
  },
  {
    "passageId": "lr-part4-550-05",
    "passageIndex": 331,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How long did Dr. Gomez advise retail startups?",
    "promptSha256": "163f8cb96628d7c4add8839c57fe6455e8e43c0042cd9afcfd2b2e36ef17e2c2",
    "qid": null,
    "restQSha256": "74ae929506c83ca509dd41d70916de05509906ea0f3b636d958a3593d89942c4"
  },
  {
    "passageId": "lr-part4-550-05",
    "passageIndex": 331,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What will Dr. Gomez do after her talk?",
    "promptSha256": "ddf82a43a47ff89257d33bfe60b5df8dd65a7e9488ef4ef9c3d46908d608ecc3",
    "qid": null,
    "restQSha256": "20a45e0222ff651bd3dd4f46b4c696107a79fae1d5224f22a6e8ddded53f8338"
  },
  {
    "passageId": "lr-part4-550-06",
    "passageIndex": 332,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is the manager announcing?",
    "promptSha256": "847836dbb51e64dd8b4353f38576a7c23da60f80deede92344cbb9707d49f7ce",
    "qid": null,
    "restQSha256": "06b9ed75d9fcbaab46c1edb7d0b4710b8562a1e1bf42becc27f79b9bf28a39b8"
  },
  {
    "passageId": "lr-part4-550-06",
    "passageIndex": 332,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How do employees submit receipts in the new app?",
    "promptSha256": "0ce7b1f25c6dc179c8465dad3c501ff657cc22c65080b89df3138076567e15f1",
    "qid": null,
    "restQSha256": "4a5ac9a48a49f0f1f56684b279e64ff4a181f72b6fa50ab3a36e7effd4d97507"
  },
  {
    "passageId": "lr-part4-550-06",
    "passageIndex": 332,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "When is the deadline for this month's paper forms?",
    "promptSha256": "c722733d0b8cf1bff5097d3f04e2893eaedc7eacd4f4dd15f6a17f419b9f101c",
    "qid": null,
    "restQSha256": "8816ed3df3680d7253a4e864abf0818b5c7f356cfc38c7ff16d69fc5c43e7a65"
  },
  {
    "passageId": "lr-part4-550-07",
    "passageIndex": 333,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How long is the guided tour?",
    "promptSha256": "c49489e79ebc449814c9d7d44ada86e1c617f4b104c64a857a6e89c49ea9d755",
    "qid": null,
    "restQSha256": "2da78bcca415bfcf49aab70c84dd836a425e2a85ed20f3ac3e92e9c4d696cbf1"
  },
  {
    "passageId": "lr-part4-550-07",
    "passageIndex": 333,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is prohibited inside the exhibit rooms?",
    "promptSha256": "0517d02e0e819a7ae91b876248442274e03edf116b9b697e743cd226a675f590",
    "qid": null,
    "restQSha256": "e38c98ce09defab5adf94100bf709b8cf665454ffac51a54f6df10d1aae891d1"
  },
  {
    "passageId": "lr-part4-550-07",
    "passageIndex": 333,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Where is the rooftop cafe located?",
    "promptSha256": "c396ae22bd80c875d06aed6c497ca1aa50caf32ac2d6b8c4df77310513c3c72d",
    "qid": null,
    "restQSha256": "26edf05314f8289e93cbaa18922ea3ed816417c8aeb2c9bb51659054abe55ca5"
  },
  {
    "passageId": "lr-part4-550-08",
    "passageIndex": 334,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "What is causing the delay on Highway 9?",
    "promptSha256": "f17e567afa6714cefb149cfa7f878712e73b034cb734e561094269fd4f69fd6e",
    "qid": null,
    "restQSha256": "43df0cae5c8e8a5c0b9234dcccc34a48cdd784e67989cd324184639b0864e6e5"
  },
  {
    "passageId": "lr-part4-550-08",
    "passageIndex": 334,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "Which route is recommended for drivers going downtown?",
    "promptSha256": "8eab7bfccda58b1e52375bab8d3e385819318f3e19689a684ad4628cf5505fe4",
    "qid": null,
    "restQSha256": "771b3534785fb4919e969a04b4d4f560034462a327053cf59f409abf00744698"
  },
  {
    "passageId": "lr-part4-550-08",
    "passageIndex": 334,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "missing",
    "originalPrompt": "How are city rail lines running?",
    "promptSha256": "9f99529c900431ccbe2a0b393d2068eb82c679d641d591722fe15e090b6b5200",
    "qid": null,
    "restQSha256": "f1c4be7882b98e0df38c19314cc0295f0bf645a3e7ea14998367fede13f17c4f"
  }
];
const EXPECTED_ARCHIVED_PROMPT_ONLY = [
  {
    "passageId": "lr-part2-56",
    "passageIndex": 260,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "archived-duplicate",
    "prompt": "Choose the best response:",
    "qSha256": "507997b452dde63cceca0cdd2b40d10ffb22d7ae626ed6ca658aabb8a3c8dde6",
    "passageSha256": "fc78696d8136319185199619cb7f7a69236157da9c95043d3f57f5e5c58f1cae"
  },
  {
    "passageId": "lr-part2-550-01",
    "passageIndex": 305,
    "questionIndex1": 1,
    "part": "Part 2",
    "editorialStatus": "archived-duplicate",
    "prompt": "Listen to the question and choose the best response.",
    "qSha256": "4e5a39c6dea8222bacf7d8518c2858fb86b482fe60d2f591fcadb0792822750f",
    "passageSha256": "74bf5608c90244330f3c59fc45f4a574d36ade0cbba577b9e19816b8d3a9fbd1"
  },
  {
    "passageId": "lr-part4-550-04",
    "passageIndex": 330,
    "questionIndex1": 1,
    "part": "Part 4",
    "editorialStatus": "archived-duplicate",
    "prompt": "In how many minutes will the store close?",
    "qSha256": "50646a72da0539e564cd8b16b4b1b6e1133a7a848bc0cb95f208c28d971be5b9",
    "passageSha256": "8795a1888820f54342ff783e105e774895bfe7643f06a7aa4242c5e07992a564"
  },
  {
    "passageId": "lr-part4-550-04",
    "passageIndex": 330,
    "questionIndex1": 2,
    "part": "Part 4",
    "editorialStatus": "archived-duplicate",
    "prompt": "Which items are discounted by 40%?",
    "qSha256": "a7a92863f3dc3de72e696fbc1acc3bd67b044ecdcdd10d3d0183cbac732f76d6",
    "passageSha256": "8795a1888820f54342ff783e105e774895bfe7643f06a7aa4242c5e07992a564"
  },
  {
    "passageId": "lr-part4-550-04",
    "passageIndex": 330,
    "questionIndex1": 3,
    "part": "Part 4",
    "editorialStatus": "archived-duplicate",
    "prompt": "When does the store reopen tomorrow?",
    "qSha256": "bb99b0709030b2a3f086f469e3ea56522404c1db523553e6edd88d2ef1c424f4",
    "passageSha256": "8795a1888820f54342ff783e105e774895bfe7643f06a7aa4242c5e07992a564"
  }
];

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
  return { count: files.length, sha256: sha256(Buffer.from(files.map(f => `${sha256(fs.readFileSync(f))}  ${f}\n`).join(''))) };
}

async function main() {
  const lisBuf = fs.readFileSync('data/listening/listening-library.json');
  const lis = JSON.parse(lisBuf.toString('utf8')).listening || [];
  const byId = new Map(lis.map((x, idx) => [x.id, { p: x, idx }]));

  // === 1-2. TARGET INVENTORY SIZE & ORDERING ===
  assert.equal(EXPECTED_TARGETS.length, 275);
  assert.equal(EXPECTED_TARGET_PASSAGES.length, 125);
  assert.equal(new Set(EXPECTED_TARGET_PASSAGES).size, 125);

  const seenPassages = new Set();
  for (const exp of EXPECTED_TARGETS) {
    const entry = byId.get(exp.passageId);
    assert(entry, `Missing target passage ${exp.passageId}`);
    const { p, idx } = entry;
    assert.equal(idx, exp.passageIndex, `Passage ${exp.passageId} was reordered`);
    assert.equal(p.part, exp.part, `Passage ${exp.passageId} part mutated`);
    assert.equal(p.editorialStatus, undefined, `Passage ${exp.passageId} must remain missing`);
    seenPassages.add(p.id);

    const q = p.questions?.[exp.questionIndex1 - 1];
    assert(q, `Missing question ${exp.passageId} q${exp.questionIndex1}`);

    // 4-6: Must now have exact 'question', NO 'prompt', exact rest properties
    assert.equal(Object.prototype.hasOwnProperty.call(q, 'question'), true, `${exp.passageId} q${exp.questionIndex1} missing question`);
    assert.equal(Object.prototype.hasOwnProperty.call(q, 'prompt'), false, `${exp.passageId} q${exp.questionIndex1} still has prompt`);
    assert.equal(q.question, exp.originalPrompt, `${exp.passageId} q${exp.questionIndex1} question text differs from original prompt`);
    assert.equal(sha256(Buffer.from(q.question, 'utf8')), exp.promptSha256, `${exp.passageId} q${exp.questionIndex1} text hash differs`);
    assert.equal(q.id ?? null, exp.qid, `${exp.passageId} q${exp.questionIndex1} q.id mutated`);

    const restQ = {};
    for (const [k, v] of Object.entries(q)) {
      if (k !== 'prompt' && k !== 'question') restQ[k] = v;
    }
    assert.equal(sha256(Buffer.from(JSON.stringify(restQ), 'utf8')), exp.restQSha256, `${exp.passageId} q${exp.questionIndex1} non-stem properties mutated`);
  }
  assert.equal(seenPassages.size, 125);

  // === 8. FIVE ARCHIVED PROMPT-ONLY QUESTIONS UNCHANGED ===
  assert.equal(EXPECTED_ARCHIVED_PROMPT_ONLY.length, 5);
  for (const arch of EXPECTED_ARCHIVED_PROMPT_ONLY) {
    const entry = byId.get(arch.passageId);
    assert(entry, `Missing archived passage ${arch.passageId}`);
    assert.equal(entry.idx, arch.passageIndex);
    const { p } = entry;
    assert.equal(p.editorialStatus, 'archived-duplicate');
    assert.equal(sha256(Buffer.from(JSON.stringify(p), 'utf8')), arch.passageSha256, `Archived passage ${arch.passageId} mutated`);
    const q = p.questions[arch.questionIndex1 - 1];
    assert.equal(Object.prototype.hasOwnProperty.call(q, 'prompt'), true);
    assert.equal(Object.prototype.hasOwnProperty.call(q, 'question'), false);
    assert.equal(q.prompt, arch.prompt);
    assert.equal(sha256(Buffer.from(JSON.stringify(q), 'utf8')), arch.qSha256);
  }

  // === 9-15. GLOBAL INVENTORY, FIELD COVERAGE, STATUSES & QUESTION IDs ===
  assert.equal(lis.length, 337);
  let totalQ = 0, totalSeg = 0, qOnly = 0, pOnly = 0, both = 0, neither = 0, activePromptOnly = 0, archivedPromptOnlyCount = 0;
  let hasQId = 0, missingQId = 0;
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
      const hasQKey = Object.prototype.hasOwnProperty.call(q, 'question');
      const hasPKey = Object.prototype.hasOwnProperty.call(q, 'prompt');
      if (hasQKey && hasPKey) both++;
      else if (!hasQKey && !hasPKey) neither++;
      else if (hasQKey) {
        assert(typeof q.question === 'string' && q.question.trim().length > 0);
        qOnly++;
      } else {
        assert(typeof q.prompt === 'string' && q.prompt.trim().length > 0);
        pOnly++;
        if (st === 'archived-duplicate') archivedPromptOnlyCount++;
        else activePromptOnly++;
      }
    }
  }
  assert.equal(totalQ, 710);
  assert.equal(totalSeg, 647);
  assert.equal(qOnly, 705);
  assert.equal(pOnly, 5);
  assert.equal(both, 0);
  assert.equal(neither, 0);
  assert.equal(activePromptOnly, 0);
  assert.equal(archivedPromptOnlyCount, 5);
  assert.deepEqual(counts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });
  assert.equal(hasQId, 46);
  assert.equal(missingQId, 664);

  // === 17. ALL UNRELATED PASSAGES BYTE-IDENTICAL ===
  const targetPassageSet = new Set(EXPECTED_TARGET_PASSAGES);
  const unrelated = lis.filter(p => !targetPassageSet.has(p.id) && !WS_J_BATCH1_TARGET_IDS.has(p.id) && !WS_J_BATCH2_TARGET_IDS.has(p.id) && !WS_J_BATCH3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id));
  assert.equal(unrelated.length, EXPECTED_UNRELATED_COUNT);
  const actualUnrelatedDigest = sha256(Buffer.from(unrelated.map(p => JSON.stringify(p)).join('\n'), 'utf8'));
  assert.equal(actualUnrelatedDigest, EXPECTED_UNRELATED_DIGEST, 'Unrelated Listening records mutated');

  // === 16. MANIFEST INTEGRITY & PROTECTED MEDIA ===
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  assert.equal(manifest.version, '2.96.6');
  const lisSha1 = sha1(lisBuf);
  assert.equal(lisSha1, EXPECTED_MANIFEST_SHA1);
  assert.equal(manifest.integrity['data/listening/listening-library.json'], lisSha1);
  for (const [rel, exp] of Object.entries(manifest.integrity || {})) {
    assert.equal(sha1(fs.readFileSync(rel)), exp, `Manifest integrity mismatch for ${rel}`);
  }
  const audioTree = dirTreeDouble('assets/listening');
  assert.equal(audioTree.count, 13);
  assert.equal(audioTree.sha256, 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1');

  // === RUNTIME FALLBACK, RELEASE ALLOWLIST & REVIEW BANK ===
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

    const rtCheck = await pg.evaluate(async () => {
      const { LISTENING_RELEASE_STATUSES, isListeningReleaseEligible, getListeningQuestionText } = await import('./assets/js/modules/shared.js');
      const { listeningLibrary } = await import('./assets/js/data/loader.js');
      const { recordQuestionReview, getQuestionReviewBank, buildUnifiedReviewQueue } = await import('./assets/js/modules/review-bank.js');

      const lib = await listeningLibrary();
      const sampleNormalized = lib.find(x => x.id === 'lr-part2-31')?.questions?.[0];
      const legacyPromptObj = { prompt: 'Legacy prompt text?', choices: ['A', 'B', 'C'], answerIndex: 0 };

      const sampleP3 = lib.find(x => x.id === 'lr-part3-61')?.questions?.[0];

      const k = 'listening:lr-part3-61:q0';
      recordQuestionReview(k, {
        kind: 'listening',
        sourceId: 'lr-part3-61',
        prompt: getListeningQuestionText(sampleP3),
        choices: sampleP3.choices,
        answerIndex: sampleP3.answerIndex
      }, false);
      const bank = getQuestionReviewBank();
      const built = buildUnifiedReviewQueue({}, [], { limit: 12 });
      return {
        allowlist: [...LISTENING_RELEASE_STATUSES].sort(),
        eligibleCount: lib.filter(isListeningReleaseEligible).length,
        normText: getListeningQuestionText(sampleNormalized),
        legacyText: getListeningQuestionText(legacyPromptObj),
        hasKey: Boolean(bank.items[k]),
        inQueue: (built.queue || []).some(x => x.reviewKey === k)
      };
    });

    assert.deepEqual(rtCheck.allowlist, ['approved', 'verified']);
    assert.equal(rtCheck.eligibleCount, 0);
    assert.equal(rtCheck.normText, 'Choose the best response:');
    assert.equal(rtCheck.legacyText, 'Legacy prompt text?');
    assert.equal(rtCheck.hasKey, true);
    assert.equal(rtCheck.inQueue, true);
    await ctx.close();
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log(JSON.stringify({
    status: 'PASS',
    normalizedQuestions: EXPECTED_TARGETS.length,
    normalizedPassages: seenPassages.size,
    archivedPromptOnlyPreserved: EXPECTED_ARCHIVED_PROMPT_ONLY.length,
    unrelatedPassagesVerified: EXPECTED_UNRELATED_COUNT,
    questionFieldCounts: { qOnly, pOnly, both, neither, activePromptOnly, archivedPromptOnlyCount },
    qIds: { hasQId, missingQId },
    manifestSha1: lisSha1,
    manifestEntriesOk: Object.keys(manifest.integrity).length,
    releaseAllowlist: ['approved', 'verified'],
    eligibleCount: 0,
    runtimeFallbackOk: true
  }));
}

main().catch(err => {
  console.error('PHASE_6C_3_4_2_WAVE_D2_FAIL', err);
  process.exit(1);
});
