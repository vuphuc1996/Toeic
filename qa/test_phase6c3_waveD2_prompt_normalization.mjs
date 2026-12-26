import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');

const EXPECTED_MANIFEST_SHA1 = "121160af11f0237ac9bd640bd994e6b2c58ae589";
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
const EXPECTED_UNRELATED_COUNT = 168;
const EXPECTED_UNRELATED_DIGEST = "7ce53433f9b47a3a7bec35d9a46c1fdb04e71903d07edc0676400517ce8d8d08";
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
    "restQSha256": "f07ca28414b37fe109532db15ee03ed5b1108195fac9793d5a53f8c230a1de51"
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
    "restQSha256": "81bdd28c083dbc0ba25040cbebaa4f05b796f755e2ae65818ba62b56ef3ae68e"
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
    "restQSha256": "cd965ef5466129fe2ada8713ad55fab1f62a6929c6bbf20c96ce288d46d1670e"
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
    "restQSha256": "81143eb26dc90570ce62b688a2b10adb5f6ac0630723f4e5268f0fcef8c0dc7b"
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
    "restQSha256": "6713c59a22bb1470d45149eb7a7b9feaab68d091688bbeca37e693302396dcae"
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
    "restQSha256": "42d67ff0a7f891d7a8f62ffdddaa7f4c4c177e7bac31d2de5f91cfc3297ab737"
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
    "restQSha256": "044db7b478f6e47a991406b75545fb75db282517266cdf5e29737d053377685c"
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
    "restQSha256": "9a044fc6739390752bb8122adf7321e0a1acbe8f4103394bc84a0bb7e4efb912"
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
    "restQSha256": "4f8f6953a5ef86a5484dcb04b7973ae13203a7d53d62b62324f5646774c42432"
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
    "restQSha256": "df669a28e7b51f7b24550e22ce8add93e4cce38677c588fc0bfb69f536274277"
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
    "restQSha256": "e674028620bd39fd7cfd58ba1b9fe8c7ee4bdd6c8883046bea72811e20b74d0b"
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
    "restQSha256": "e51e2b60b5a90b610d2dffbaf28cbdf3bdbcdcdfb9d1797ba5963c4c70b996df"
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
    "restQSha256": "bfb03844292a34eb155520761aab7b45c1bcab2ef0de16ec9abc0de947916f69"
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
    "restQSha256": "06154632267e14935141af8a4d114a54c1300d8343798de324ae91cfd79fdbdc"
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
    "restQSha256": "2fc2a0e71cdd21516c6fad34887b2f53a5acceb06ceb899712c470ffe2af7f49"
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
    "restQSha256": "b30a7fa11966fa442affba7d0b1b8748f19cdf2a09de127498441729f90bdc71"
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
    "restQSha256": "52d73851f2fc1f3e0b9651b2562615425b83cea8f65d877046a7ec367554caf2"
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
    "restQSha256": "1c10af052d07aa0521197d60c4613ff63788c50434e5094c4d493dd4260d7256"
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
    "restQSha256": "906c78d244300d571d5f5e17b79f9d9bb5192608967369d091805571dedd0d1e"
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
    "restQSha256": "2903385fa3d025363cbf971a7a69221382b529c415360f68e8d451fb09c586db"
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
    "restQSha256": "cee82f6739b10bb14463152550dbe7b9fd9f9c7f40e35e397ff88f807f288dc4"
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
    "restQSha256": "887ace90ddabcbe09ab591116349b637de51f4f11fe4cceae21e8a7b45c9941f"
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
    "restQSha256": "3718177917dd68d5be3ca66fff743350d29b9eb3d88022fc17f724f0a6992083"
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
    "restQSha256": "b789382fb9a54955c3e312d192b14efb95070620f081ae1f52aec153ef5d107b"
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
    "restQSha256": "4af928965e11802d4bca01e5e0c830eaeef09cd879fdda943b160abeb9dab413"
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
    "restQSha256": "3977b6a6c47b1ddc47108e645ceda408bb1d7535aee6b9b7121a2654619f287b"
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
    "restQSha256": "b7d20faf18dd9846a058c8cd17228441e7f675fa621221c9b5224834be6506d9"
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
    "restQSha256": "5c8f4f11053d409289757459bf18453f919649cb0779ccf012f227a200d2d73c"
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
    "restQSha256": "a79823884b3c409412002417fca608347af3bc40f104d177191349f4ef08f5a6"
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
    "restQSha256": "fbec170e8c030984a2c0244f74bfcb3d6baba2e8bb5bddc0ff66b1a17a8bd0be"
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
    "restQSha256": "4a99850bdf05b821aa9497b15defd2ada1c9f844f62eafd22ca568aee7b1ce7b"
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
    "restQSha256": "4791c0f2e95e082435df1f3f5fc4866ea554a5a67b65fb81cbe5ad0930f4c817"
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
    "restQSha256": "d7decb3d8c6fe5a94416e16cef9436aa1fa5741467c7646555e453a3587fde40"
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
    "restQSha256": "7ad84e8f9ecd040e4d728518f7f2a363efcd213be928ba059e07aee7f961b77b"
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
    "restQSha256": "9cf6fe45b657420e8f2209c6dd1041510395e3a23b96a810a42c031a6256bbcd"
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
    "restQSha256": "002bfad1e5511a9afb37e2a4f5f9b49daea930be19ed6382358cf9a92904b524"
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
    "restQSha256": "eae1ac113e54c619b047f8fecb0debc8d3d4da318a6eb280bc32f6befda83e34"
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
    "restQSha256": "b55270cb026ff6e6bef2db00691021dd919a48639c3c8e67f4c824bb8b169dd4"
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
    "restQSha256": "eec8417cbdfa7a05c1dd19bf8a4db4d6d944a0c99302023ffd86c92c458ac6e2"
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
    "restQSha256": "aa54fcc69be75801965a26013ef2620ca28da4728d87f61f7fdcf3e18b6c2917"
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
    "restQSha256": "2f49434025cc00953bd7fa85bcd6b7126238230215b5eef17d8564d9e294b1f2"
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
    "restQSha256": "64ec78201b204648d6705984e0bdb310d39cde9be4cce1397ba3643c387c75f9"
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
    "restQSha256": "f08aa9ae42cf5ffcc03d0053fa1cc1b2a5b93ef9f9ed269c56bd8eeecd293063"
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
    "restQSha256": "23474b496b894bc24d4e0584596b11d01e42c3f7b8d78fe7a2cb9ed1f3f17499"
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
    "restQSha256": "1baedad70e5cb1487dc64e695457f7e6ee2272ddec4483ad4ce8019713a3f95a"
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
    "restQSha256": "81137b0c5378354f765e29283342746f1d223e1bd81304f008cda8c7bd9e8d23"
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
    "restQSha256": "ea2530843f706dc5ef03f58f5f9070708f46d13821b11cd48522d1ed2af5dc74"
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
    "restQSha256": "f3a9e4cbd31b0a624ae3eeacf09843a6274760094e40435635ce31f8e5bd8190"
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
    "restQSha256": "6438f11fbb4aaf696207fa98f893a4aabfce3cd73f06b86608b054b0c5b55eed"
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
    "restQSha256": "90c38c7a55171d21020e02ad1b89502438b4f2dbe65036ee7366f4a57bc05442"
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
    "restQSha256": "fd9c7d3b4ae8b016bd0667f88d035aca28865c543e29ebf0ac8d6ae65066b848"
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
    "restQSha256": "bdba1cf7cc8f3b77ed8490f99b720a8d0b87d8ba7fd1faf041cf82ef1c6d74b3"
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
    "restQSha256": "cce0f287163384f4a55ee4659147814e2282c98928600df5fd593aa3ea65aa5d"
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
    "restQSha256": "b503112c0d62c19bb5f2078866fa748125f4bc9a744880386f245223b54ff00c"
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
    "restQSha256": "22c0ba3b2a28eb5d4296a8685a20b8262203165272be7f37eba3886b4ba44ebb"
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
    "restQSha256": "d42ddf4ad8bc67e7f7a3a1096b3ff2803de85da7093801118852513c11ce072c"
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
    "restQSha256": "1bd6408962ebebeb5ed99595a4e496a5970f83a59a546041d834202afec815dd"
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
    "restQSha256": "fcfd703c7b9975f0c1a209a61e81a8a6123c139d3c7a7f3b69db4010c80b2d3c"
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
    "restQSha256": "f379fb7746d3e6d3545b13523f3720d0b5a535c9fbdfaa969926c497487b672f"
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
    "restQSha256": "d1eecad7cb91d901420cfec85f497bb3774fb562911bf677ab0bb6f3e3528e38"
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
    "restQSha256": "1e4a6a9b1164f3a0e8ef9a5c31de8dfba13e62f4245038b93e9060575f45692f"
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
    "restQSha256": "20b8721b886944347fa5f3c2aff7256cb9b5ccd6240dc03b44bad8d3c9237e2c"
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
    "restQSha256": "896357cce2d72c6595a486db59f944db787ad28957cdb73d44db0c671f1a05cc"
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
    "restQSha256": "86bdd018f428d776203e46dba9de817eab1de03a8ce093e4d87694c317129326"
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
    "restQSha256": "e369297ea21ba1cf7bc3fcb7c9e43368047eb74ae5e19230578c56369854fe06"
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
    "restQSha256": "5a18b4b1034478a5a023034cebfbd7d11e1607a2fef0c56e492e6c48c631113d"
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
    "restQSha256": "c51ec63504125de057a629a20921eeb3042ec081a6b603fef8c2b64ee283c579"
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
    "restQSha256": "40e2921609ca0b372a7500d6a2b9b28e21bd6dd6a0999d0824433452e4647805"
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
    "restQSha256": "efcf620e1f1666626f7fa4a7b1fa63e1bf4764e067aa818468f0859f21557c3a"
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
    "restQSha256": "7baf83ad025ec0fa9704d2c6901364f16b50b8e308ab9b251b64ba83b6b99c8a"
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
    "restQSha256": "f1a5c942a611c7cd93f7b81ab32956e3c3ed68f656b6afd09a9704cea8fcdcb5"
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
    "restQSha256": "09eeb59f8bf44c434ef0a3283401a90395a09bb55de0a40f8851bd36a6958f96"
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
    "restQSha256": "b6457de84c6790b1742922e3974146c53e932d2a224ad7d864f57b4cc854dd1f"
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
    "restQSha256": "acb5d0916f575761e96c1192550b174268a739cd5f6d952841c7566a8474b82e"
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
    "restQSha256": "556f82c85feb74d32ad7fea9e19f336890edd191b8fc53a6c16f9d0e5f69cc92"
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
    "restQSha256": "d6f13b9189a699af9cca225a2fc545b17a01d1ae19087c68ba781b38d3b51728"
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
    "restQSha256": "49ccb542617085ad4f7f2a401a129187f44fc7aa3c4f543a1f33d37d548e0783"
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
    "restQSha256": "a8c8b35d60818ef34fcac98704d2aaaf22696f4561deb48655bef765e1beea7e"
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
    "restQSha256": "47fee12073b90ebd3209b5b917abe369d3742831afefc3ad91789c8b9bb7f67b"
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
    "restQSha256": "7bbb367b5a28b7ced140b0bfb57ef9a80dc27b0a255734c705ef766fbcf5be81"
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
    "restQSha256": "ff9ba180335598e50a50b85433490134b2d361b416f8fd97e99634244dd15cff"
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
    "restQSha256": "8c1eb7c8af281bb046023477119aa22ab18b7c0938019ded5be8d30aa90a1873"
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
    "restQSha256": "5e865dda7dd80a00173f4fb23cc4acdf451f2701dc7f20bea9ca1c3c28aa6c19"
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
    "restQSha256": "91e3299874b4b589461fe27e21f07aba06a29e6edfc826602718f7b65f0828a7"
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
    "restQSha256": "0ab0a416fc69abf95d8f37f413840cab1543f1bfb73eb3756784d69909bde586"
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
    "restQSha256": "9847addd92f771ccb3a559c59e1e02322935d7ba0e8a09d5781058f9f649bb11"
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
    "restQSha256": "9f76fd186bcaf17a6f4a5ef91c324e85ab559c39ed81f30f3f921739cab624a2"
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
    "restQSha256": "907bc0e2b1c39fa4a2b3bfa31ed8612966fb010c623f25dba0fcad089c2d5546"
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
    "restQSha256": "89e7e2cb94ac923377edb7e1396b5d803dbf9978d566a534e5e2506b45ac2fc4"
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
    "restQSha256": "94d3f060b6f8c9466530297d81d5743795626c840b02d04c6792717adde0ae91"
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
    "restQSha256": "a0ab63e439bc225cde0b81ed3656ae29777cfed2bd7a2728f5b0aeceb45fe8db"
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
    "restQSha256": "327a3bd399105235ddabe010dceddb3c45be9b93afa80ea61ef029b5dd06a556"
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
    "restQSha256": "d556e876f48f06e539f57457b5b94e13225aa7cd9970a6c1e27d691e1f7af28d"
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
    "restQSha256": "514ac106ead5474b60b05b918d079d28c6aa036db663052faeeaafb70f9aa050"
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
    "restQSha256": "d228da3b66b8fe35a9005c7edb2016e34174d902b658053077315d7c21101944"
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
    "restQSha256": "b41c18eca79d242f1c029f00c9c43f3b178862e69a1904dce311a9a3b2a8e33b"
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
    "restQSha256": "8f3fc8ca69f045cd031a655149c7d08a5fba1b0c592f7d885420bbf5ece9cf46"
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
    "restQSha256": "57d50475da0fa9cc00eee38f81c6ac3942869d812f7e1c8bd77bd888adc8c071"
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
    "restQSha256": "04014856c23c2e7238f76e7f8d37a6f63aabea879ecddda2b5ceb7539bdd64c9"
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
    "restQSha256": "c3906650c267c77e8b5948906f3e683d245acf748008376d23664bdee2d4110d"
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
    "restQSha256": "e833e81b5bd44fff418cd12325a394b67f0f1993ff8659170ec1d7a9f5765209"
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
    "restQSha256": "993b327ff40a1ab223dbb3bdf63734be6fe91b01857ae46a673a44d4dd21bf85"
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
    "restQSha256": "8d5ec438cb95e061c344991eddf052a809eefd2509166f85647f992157c4bd6a"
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
    "restQSha256": "5a7239027bf72a9c022530b05deb9fcd728a91c609a5607c73598feddb9c77db"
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
    "restQSha256": "8c57b38592a6bb57a43735791f806e5e82f2ba16467f5a835f1c02b44dcddee1"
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
    "restQSha256": "c9385b944802f5fd4b889cc2eaf189c1854ef833d6974faca806bb8d63c82ba6"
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
    "restQSha256": "15b156fe0638c92f614e43b20343a400cb36f6abbb1666eaa5edd4d6c9f13443"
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
    "restQSha256": "7ef8a775e478c3c8c9b5fc35dbfc3dd79704996131a3549992fd1084831dcb99"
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
    "restQSha256": "c83d610d67193da9876fa7e17fe207e1f001e0d0425e4bc7b5de19be24bbff75"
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
    "restQSha256": "043cd8dfba06db28e9178278d2c42968db93a676ffe71b660fb686822c15646d"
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
    "restQSha256": "1550b15b1616a81352cce8c44edfbc5db987eacb5219aecce67300183a7abb5c"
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
    "restQSha256": "f9f22b3ff8a4c864db083957548f6e47677550dff016ff5190603f3caee3cfd7"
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
    "restQSha256": "06366029a6f6a172052ca64d93311514766a241fa3ab04aae527379b145b6383"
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
    "restQSha256": "a64a2baf0af90d1ba56a10a3e5e6b51ba2c1a824184e7572b130074e1b7e1a6d"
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
    "restQSha256": "10b6954b377c9bdea0f66854aaababd63fc934eb89538ee4e94eef3f9c654dc4"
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
    "restQSha256": "e1d74816732364d7abfdbd3cb669d9bc868d82f190ef39160032e7cdd8a19c67"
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
    "restQSha256": "0afb9a4b91992f958a1af0ccd46b320cf645077671bfb2e0990f40756f61cd35"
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
    "restQSha256": "2d2da9af359b0142b3ea10675e9c8c0c344ccdbf4404065e22ed44be596882a3"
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
    "restQSha256": "86368379f4272fbb4a331aebee4de7aa1038a27895273ee5b6b1bef83b51e7ed"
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
    "restQSha256": "0845efad14408ddcf1027b448b32405ba3e1db5b4fbee42324067c4840201977"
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
    "restQSha256": "148d63d06d33c93068dd43abb170e7df4a318cc3cfcd87a694f2878045d9da76"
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
    "restQSha256": "0f390e67e0ac047cc69324bf3ce2799d0d438fa636144f7a05ca0a3d6ffc7eb5"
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
    "restQSha256": "bf2513b07e20f0fafc7ae135bba821a1087e6cadf32af2dc2435b8bc70e70286"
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
    "restQSha256": "c1fe1695f301e745b1efd76a058c5d88ca40229f41e372e15e07220793f61350"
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
    "restQSha256": "7b13488acaac3c3299aa409aa59130f17740384c088ea8ea49ce612349621df5"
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
    "restQSha256": "d554a55e5dece50486716694195352d2cc6c6d7625e41e01b2d15554709f4d93"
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
    "restQSha256": "eb125b479234b46b2e2aed8764cf4600b5659ee1f8944d9c3f51d735c3bc4aa9"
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
    "restQSha256": "4dc4e513619be897f27042fd9eb516aeaa8a555bf0561423ce7e307a22f174d4"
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
    "restQSha256": "2addb83d6d2beede0c5fdae6aacaaff35e50f70636c3a2ee79a44316dde3ae49"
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
    "restQSha256": "1f4317541686797d1eb132edf1c2cae348605a766f5c2ef36c56d31fe4c92f9a"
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
    "restQSha256": "e08e89308cbad9b0474fe33b6ca72b520f2ebf1bfd4419831efeaba63dbb5fb6"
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
    "restQSha256": "7a4b8cf1a581c9f61b982e64128771476af1607a8d155c5015d6fe35bcae8c9f"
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
    "restQSha256": "a11d38c69ef143a338df73211a0514b5db9df0c3a24c5523919270154a9536dd"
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
    "restQSha256": "8b8978ac7b9e191d0b7ccc7651b5349719dc9ad4a104559ca6d75d04c8c27ed2"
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
    "restQSha256": "1240e8c88940925b5af8e3db18debccc35e67cb4793c55c08ad10ebec7363632"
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
    "restQSha256": "670988c16a5bdbdc92198231adde08a10a2c5c580b0190f708f3f39e135445a3"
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
    "restQSha256": "b701e2e6edb11555633f9ef846ea9dfeca377f4c4eea97f2c53b98e83c81530b"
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
    "restQSha256": "38113ef8a9a220cbcff0fcabbf48d1e74932801cb1b98a9a53b5a649162ef078"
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
    "restQSha256": "51784304b1222e81796eafd99d90c5f1636d438fc01e17686a8bf51f7c8d5a9c"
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
    "restQSha256": "e695081fb0633f0bba504675d6d2ff9bc05bdc9c501e948219d094208817f11e"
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
    "restQSha256": "58a3897f6e4616139cc142a31dfe56b12ac47cf461aa37b47e44027b535ba667"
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
    "restQSha256": "0cb46fc3ad1b4e75eee1735309a3753415c8c6277531b5b8353d3cd66e3242f9"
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
    "restQSha256": "81c1ec56efacffc7b8d58ede32ea7687cccfdb40b7ad9cd1b23eb31092f59739"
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
    "restQSha256": "2c4e4ba9ee6bee3f93adc08a1beada0ba552112e09eac4801c86d0c68a6dbe5c"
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
    "restQSha256": "031d2a5537ea13253f078d2b4ea515e8b7be1e3062ca886fda1814b79268738b"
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
    "restQSha256": "b65543f63e7cb74e93df5a9f129873d46c6374287ac8d44764aff001f5c5bf19"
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
    "restQSha256": "ed532de71b47faea9483b90bee7e494b4c52a9730fe9e3f324ff48771d621193"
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
    "restQSha256": "932056cca50fe75acab07a5f5c6c8fb72848f831cdec874d02ada0eb5dbe4c6d"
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
    "restQSha256": "e80c6e683a39c2561f476c6d7cfe51e38697e9dbf037764c37994c58e7890553"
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
    "restQSha256": "4c9cf14c1a53976dcca9b0c878f8fdc5c6bc14120cd3dea49d5f74d9070fd169"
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
    "restQSha256": "eeac4a2e9e9324b51d6b492fce232e8e662d5ad705d035377f3b721a05d26a5a"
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
    "restQSha256": "18ce80e828a9fa44288da5e469af6f23b1d5bb82230aa482ec099280464b9888"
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
    "restQSha256": "8526177ede608154f46e650161b1875cc3c272ff6361a615c328dbefafb13b32"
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
    "restQSha256": "4b491f3dddbffd23a33d757a8a06624d9116fe8c5360272f86b6e755f0a085c4"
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
    "restQSha256": "8aff006b40f906b6fae3fc04e50cec390f6a49ce3d862d83ca88079eda3a532c"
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
    "restQSha256": "96b8a0f141edddf7bab779f92378dba4f0d27e6bc0c2b563b190355e63bb9172"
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
    "restQSha256": "f7e394a090460e2d35761521c01c88838b54984a36ca3d8346b6f629363de6b9"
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
    "restQSha256": "043ace645a21b9373fc9f840ab0619ff7d25087120e8bd14112c63c5a84fc93c"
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
    "restQSha256": "cdfee6e35453d2cb8973e615a63669c03eecdf85168da33a6157d668d3966aae"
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
    "restQSha256": "853899f1dfdea0e2641b651c322e4dc157da0173deba6b95396a5bab961b366e"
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
    "restQSha256": "5f844690a5440f2cb12cc436cbcc3d94ec29cb7f24d851f098d1b1112e753b60"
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
    "restQSha256": "cd283708f480569cf208d90fac2bdee66a184663895be3672b6444717a4fd280"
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
    "restQSha256": "45b412ad46762c652cf395d3710f289cdb5a8a82752934fdfd5ad2d8af795b50"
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
    "restQSha256": "5a7a498f16e3f326fb770b71afed2cdbdf4b5d4146cd413965b4fd9f9248364e"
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
    "restQSha256": "72c33adc855c2a7359d8f9082e357428bd89a947f581374c86fcd2b337a9425b"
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
    "restQSha256": "3d4cf9482954d18feacf292f6589e49bd90b608e300303209fbb16117db3b3c6"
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
    "restQSha256": "e481f1a4a7020d77d9eb3fa8ca0d21431c9c37c838ec5149a0747eb43cfd22a7"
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
    "restQSha256": "b0a93d4c093966e54b9c8675fbebd6a2c64daf1bf098e78548f6e85ad4d247eb"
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
    "restQSha256": "01480953f41890c4b761a61e49f611e67b68e6192008120d95c6f996f5c9aca6"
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
    "restQSha256": "c87db3c94a9ddef6845928380a57fb5e25f4b7dd604917e133b1dbffb3db3ee0"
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
    "restQSha256": "5474eac2d53543dada6ee09a4173204bfdf9d96b91a4e0fec2db981f1f1a204a"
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
    "restQSha256": "fefc3becf58893a0e62d87b26f15f9f6d90382dee06608d8d1290fdfd3b0df39"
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
    "restQSha256": "c0f77ed13f6fc1feea095ad141d73b011aaea06d37a2db63b5d323a028226d9f"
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
    "restQSha256": "7bc7061b485bccffde89bc975ee2159852a83c07c98a4b0925ee01ed0284d0ea"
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
    "restQSha256": "b107dd1a3a625cfcf5307d0aaa06f189f47f09e3eb161ab60844c64e4e2f3793"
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
    "restQSha256": "0fd1708bb7254658701f659fd5142b607ba26e42fafe89dabff2d41e1518810d"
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
    "restQSha256": "e3d52aed5ee98b57985c901cdfdc09f45c0fee706df67a5af3764ef2ac0d4fdd"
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
    "restQSha256": "fc18637fd00ba8c31a0f1435b0a11ee98697a7b0e4f2112ac546ffe10e9e9ac9"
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
    "restQSha256": "7aef6ae8d9444f9829c145c3f51b181acb55337e472a888076d43832b38c9e58"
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
    "restQSha256": "065e7f4ac81fe3b5fb359011d347e29c8b2e8b05ebf1213a1e4bc42d36b01aab"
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
  const unrelated = lis.filter(p => !targetPassageSet.has(p.id) && !WS_J_BATCH1_TARGET_IDS.has(p.id) && !WS_J_BATCH2_TARGET_IDS.has(p.id) && !WS_J_BATCH3_TARGET_IDS.has(p.id));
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
