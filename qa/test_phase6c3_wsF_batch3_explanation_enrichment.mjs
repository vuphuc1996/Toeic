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
const EXPECTED_NON_TARGET_COUNT = 241;
const EXPECTED_NON_TARGET_DIGEST = '271f96782fc6d5465a9ca226f78e5b46223c8881ed9a9f7f0307a75e8da3659a';
const EXPECTED_ASSETS_SHA256 = 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1';
const EXPECTED_DATA_AGG_SHA256 = '1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a';

const EXPECTED_TARGETS = {
  "lr-part3-67": {
    "idx": 266,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "60889ca9c5e351be6111c7d9a6a659f26fd0e474bdc76a6d3b959f8dedc4a720",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "3ef5e24c481dc58b654b4f7b7d28be61ee31250c825085210ccc4b5fcc470cbd",
        "restQSha256": "68ac1c5cb2195b4ea3e51eef207d90a98da101d23557fcb9227da4499161f61e",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "58ea8edc90ea4f1e39f30ab1a1962f28d21d57a6105c59145cd227334022ccb2"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "5893caefe6f5d4e83a8eacffaca6e351362c1ca189c17fe9ff65cf6cc9b0439d",
        "restQSha256": "98ab75c7d53a4ccfdca9aaa7f5c5242c7b886aaf6cef7a1a0a20bb29fbd743b2",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "bcf7a7d338ed9ab0e001ad91823470ce77beac49fa79b196ec4fa724fcb4e98c"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "5d532c7d8ddc6c872c39652dcece3db9f11c28f26bcc4960a8f1c20e46effd2d",
        "restQSha256": "b5018c1af0f450493e0895f12581ae9ae8b6706ba3291cec769b9809af361d1e",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "e767bcf3654e8ded7ca4441e678bc53fdb2843b255e7cd5da232df93c179ee21"
      }
    ]
  },
  "lr-part3-68": {
    "idx": 267,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "9bce2df0ad27d1537d1ffe4745b95c2fd0cbbc082529dff6019c517970996034",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "1c0ae78123eac4dcf54bd8a063de3790c79ad72038de67502746c485d7079595",
        "restQSha256": "0ea01a9ea4a291b90893a25fa6a90d6c85b25a10ffec95efcb83030b393f2157",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "b400c8a6c17d19a8144f13664d164ac79439b0765f2e0601b9992e537eac8d3b"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "00f9656526e5eb682ef0d554defa38b001627d7769e139ad96d0d5c8f64d300c",
        "restQSha256": "757a8519fddcab4d5674af657fdc7c7c5645358bf9bd82488925840e6939db33",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "e33fd8e8ca4afe107c46c5347577b353308ab70d31eb7afdfd022747c60925a8"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "82311c7aaba94f3503c73dbab9e4c9343d46e687d51571e0c171c6c8bc982fc8",
        "restQSha256": "626f4473e34641c2ac999241530a64db23c1c230e2d2ad6c1f39758639cb47b5",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "4c09b1711b3a2b82096cd8575ef66f98e1d51cdb585d1083aa648462fd1a6efc"
      }
    ]
  },
  "lr-part3-69": {
    "idx": 268,
    "part": "Part 3",
    "segCount": 3,
    "qCount": 3,
    "restPSha256": "4dba693d555c82df435d504b1c0ba3cd48542c38e1109d8f92d92af2b2a8cbf8",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "89df5af605d9b48cf8b0b0c34dcc2ec9b5744e07ddf4c6ff57ad84f05edf1c44",
        "restQSha256": "a585c89b8572819abe703e2b30d80c5808ba338b2721e85587fac20734a715ca",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "d237411bf42f2c57b866b7923e3fa095850b918334f48a3d0ec233cc8d159206"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "821b493f6bdee01fa96e8b61bd03257bd000e6a9885ccb84d5b345212d476710",
        "restQSha256": "0b5dc1bb08a52109319a0290d978ca7fd9f55487764c86535d65ae4dd4d9aaec",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "7b38ef068b4aca35b238e2e33d3f0f2d8265f52d4a234e81fe4643cba5e7e4df"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "58c5a31ecb8ac7ca3b8271b371eba6b0da1c510885a04680e6f3d5e1742c5e9c",
        "restQSha256": "4c35e6b1fa53025b6b2d1a8322202cafe77a692a46c03190eace73395aece1d5",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "2191b8905448140b2e41ac53f2ec6b3a2a85c3bb5a25c121a143f4844b8c0a26"
      }
    ]
  },
  "lr-part3-70": {
    "idx": 269,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "df47907a796dceb4b55f75a457959189f80ae7fb9dfe3f730f64a007edb5b818",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "2f98df308518d0638b604a88c3ada0c7ef59c71010d6df40078b294ebea3b53d",
        "restQSha256": "960d9942e76019f0f886ea648344af842d42a462c0bae0e012bed8e339a1a8bb",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "ae3a53b55c9e4c9c160c0f83ff8c1136b28bb2e3bd1e0041ab81a4698943c43e"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "d9f6210c8903ee45d44cfb6cf43d5fd039e58b0ab10db73eaf5074703797f179",
        "restQSha256": "d9fc5cfe3eb67592217aa12ffa80192a3e458b66559065e526dd3dd9cbb780c7",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "d15f8d7bd89737a93a594a86a732ff5216ff956b70bd77516f9ca4717a58baa2"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "e0eaf57a163e0309c606dc0031a4d055f46422057c677fbc745fe9e522713529",
        "restQSha256": "4cdae68cd76b88ec47eefc1fb29839ef03d520c5b59b5348d926e1ce9da25215",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "95d9f716df4388f6713249eed5cf852328a1d22e8a3d9ab44d2ccfca8ab7eb7b"
      }
    ]
  },
  "lr-part3-71": {
    "idx": 270,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "f86fc720c3807a1b7758bcbee5b63fb31e25da68cae54848046ca396b9aeeb2e",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "16ae6b97ec9830d54d5689e096f6fc36f46ba74ebd0f384a655a935cc9a9ebd3",
        "restQSha256": "8ff674769978ba61b84325418562e0f075837ebbba9cff75b1620e5f4dc47d03",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "e70b96ebb11535361c667c2548a9285314f0a1b2cffb213acf55ba792254e734"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "6eac804ca61d3d9a51c188fdce4bef7b0917371b80a2189490644c0516ca01e2",
        "restQSha256": "53c806498d54d1c7359d71408ee00dcb6dbb6dc1f9f6f12837d838d4c48b6916",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "8cc3f193a90d43731836ab07861cc426b0d6205e02d7213981d7dc9ccb7ecc8c"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "00524889275b5866be75d9f53ab631b036b6177a8e8ba864a4e49af7d37d2534",
        "restQSha256": "3e3da8da7c865e1d21440b002026b6b759a276bc09b442b2bd85fc2e587b766b",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "beac67d783c482321c9e485fbeedaa7f7f50c88f32f3e253370d3b0c89f35a7d"
      }
    ]
  },
  "lr-part3-72": {
    "idx": 271,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "e91450b7e081b17ee8b7a4f21d17fc47b4d04886f86deb42cc26873df82fe676",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "b897495a200ac0ed9f772b9127c2552a8b9735f5d538e12c6a4319818153b9a4",
        "restQSha256": "82dbf851aba39f222120501506cb1e829bb4fc328d6fd33cada16f8fd2843307",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "4508e524b81ccde087e43ae299c7c01063fcd11bf511fcadf9f3edb573145d9c"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "364b8cd186ec538cdab435bcaa2841a2b073faa58c90d888cd7e6c0ca5a43256",
        "restQSha256": "366b8a50c0ad51cc8030a75809fd27a9553df4e1461916e2fbdfb0d0075a993a",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "67e1bca0889ba21ce995cb2e05f0a0f19aad003a39ddcd8a336eaadb9c8a1b4f"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "2bff380fec119c5870a10f047b3977c12b5eca5c97d794aa7ec6bb98a2954f2c",
        "restQSha256": "fda3bc953740d505bd44fce5792c03039db49fcb35ef724b87f0850f73ef77b9",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "1db906784b5b8c5006b298b1a4c6966f8d4316884bc25706bab3f071c1f7dd65"
      }
    ]
  },
  "lr-part3-73": {
    "idx": 272,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "9e3b09a02fb0c72f1d29d5bda67ed995a50f3d3023e12d5210081fb51670e2a9",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "ea9759949b1c2df1121f869a0d09a46847458f233a5fbd308574b10a29a45d75",
        "restQSha256": "822d33a5a0bdcb70e86942e7aa7a7f4c643700d3b9be413a64bd902557888234",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "3111311b99e8e8f2dc9a4e0a624214b6211a7b58fe38af7ec764fd13ed54fdc3"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "f50979a7793b32ea63cd91064706aea8e43cf037e0ea73cd069b86cc916e34ac",
        "restQSha256": "d7d781fa89145afef01650c84b6680bd9711ed4719a16300a029cd0944fcef65",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "91d5b46572815ddc625f558f2a4380d4635cae6d527583f0770fa080e42f2163"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "572bc5139e35515f1b0fab082ae9ec96994521eb8e4341d8ad3374f3738c5c52",
        "restQSha256": "a3be16449ae5b8137e96728bc1ea8c8e29c534877839a146f4ec99528fa61c12",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "24908b1e04cce39179b05172f7a681e9286974ce334fab44a81408d8133891aa"
      }
    ]
  },
  "lr-part3-74": {
    "idx": 290,
    "part": "Part 3",
    "segCount": 4,
    "qCount": 3,
    "restPSha256": "60e31a665e2fde897b856a4484ef48531154113e05cebb109685d5b55adcf199",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "0cdbcd0872aa6bec4b14055b74f4a7dde7cbe99a51339a3c348205cf50be3012",
        "restQSha256": "4170b786ab724ab5c5d760744f3f8bc5a05e49e7aa631b6388010db8e681891c",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "ff7ff21ff0de210edfb184d91ab63539fd7501114e1f305d9df987e1d2f15dad"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "146c301397c7a7cf69b483f5f41f7c34e32391a8305cdebf7ab740f1c9855c5f",
        "restQSha256": "f5ee16506828dfdbc5a5e690055819574f2dfcbe44e5d87f2b58690727a29317",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "46ea76fe4cb52c5d2fec17d95f440e63e29942b6232e91ed66267386484aab83"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "0a6f5f54c0c01559cd5f9e8296400e22c0ba15b5cc8a4ab3b5aef87390f4964f",
        "restQSha256": "269c0f8747676348bf163c9eee173f3f072ae083086efabc593641214c15f5cd",
        "origExpl": "Theo nội dung hội thoại.",
        "correctChoiceSha256": "440bf78322097a5cce4dcdaa7b84704dc71a6789292fbccaeb469c192257cc1e"
      }
    ]
  },
  "lr-part4-55": {
    "idx": 274,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "a0a9922f29a57cb2fd91ec85419aed41b11e466bab42dfe66bded6bdee7cc6cd",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "f455f8fcdf9f91990985fe9b08b947f50fcba054188f06baaada89c32575fad3",
        "restQSha256": "e6b6b7867cc491385b0eff562f8003efc73768b315b5735496361661fa541570",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "4e85475e84b73216e0d48db1ee87c4364a68346586862b6ddaa0637cc356f9d8"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "2fb8e19d248c7ea8dddc64663b028edb4eebece5ee28ebc8808bc08bb6bf4e99",
        "restQSha256": "74519c3a29785825f844a0c23e5b9f3fa1671f8fe15986f2142c41a4a9788023",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "4626b387c6bb1795915c54a024071d174b8c2a78548db9f0e87bcfb0b746e33b"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "8f07d1a131552e1f38b5013d09b87d7a3eb59bf233edbdc5ecae0a3a66f1eb04",
        "restQSha256": "0431a2c525f7cf28c025de2d6cc0094394487e6c4979d6ac7b06405652aa6f5f",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "3538edc141f3e5a34ddf7a57dfba0cc4b1090151f0382c94f53e969dbd95d02d"
      }
    ]
  },
  "lr-part4-56": {
    "idx": 275,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "d5c91b1ebf5f380c17123efa023e434c24e3b5f106f8fc4e69e1aeca9f91e405",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "4b0ac503200b986cbc02ef2b1a521c1793d944098e6912797597b10c11f1747c",
        "restQSha256": "fa135ee78806d0be146c96b4c54be5e7bcf1c8515b217f3293a85e5ec8a62f12",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "5970a16812f59632df8ab28e4159ca54fabacac29f239472394ad43e6e5c2869"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "f2885e7b3aef55588361ae0baded5c1565bbe72ad1c7c2c1e35b49a7938b383e",
        "restQSha256": "04d2f1ced508285c56e19843666a728d388f1a36749e2427450332b045a4f5d3",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "24551e6c79f4bf1011aa337caf72402e3b92761d6bcbf95f61f09c6a04e45cd5"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "0709f30f081e5fd5b6955ec87557e6a543d06f623317b0868fa73b53f82c852b",
        "restQSha256": "f0a249411f155df9b94dc5a064ac835924af9ec84d0d1d97893fd2e3663e2e3f",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "46c9484ac8212b5d3474dbed519168f2f44ae05d731d53222c0ec12af0e6b8a5"
      }
    ]
  },
  "lr-part4-57": {
    "idx": 276,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "c7bea680e1a79b2e70a8eaf7e8ddb9cb8fe9e755e73a77192b869962dd3414b3",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "3bfb0a5bb46da88c3aaa77cb1fa338f0d8135e7ab39bfe5b6d61f71d1b15e352",
        "restQSha256": "f4daa1b06f2b9fb50d1723fb7eeeece697c9d70419f314f628ee616db830ae7f",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "a85af4c1d66281fcdea5be694d1442e9b33f4d611e5db27e12d7278a0ccb3899"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "133cef375d2477b4afd57fd8b2249465fb7caa38c6078784cb1c139f52eb3b90",
        "restQSha256": "11f9b369c989bd1430ef80e1a857f6ead82c803e00037376262a134a33665b9b",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "eb453407c6e27b30173f6ad93044dd31e4cfb72e378119ec6de532c084b7cf01"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "fd6981617b2eb28b8b0dd2661002c09883a3ffd4d8bc682d9d220c14775bded9",
        "restQSha256": "e3947bb1976915177ff62e5c4aebd8177e4ec6eabc838564b3087b8ff9515dde",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "dc33573e595b53f1b5d1aae38c5af4c5ccb0b07824f63a7eff66f8797e21aaaa"
      }
    ]
  },
  "lr-part4-58": {
    "idx": 277,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "4fbdfb97c16c7e7328c5f8fd4cec5abffb1847130bcf4b25c4634b1a5912049d",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "bff6d36d05323bf48ee114beb979010400f476920d289b5a6629a03e93848b2f",
        "restQSha256": "25b3c51e2d7d66e791f3db5560aaae3b7cfee70bbbeded1e7f9c4dda937fd147",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "28802ad7aa240cad6ee99487b1bfd0a7f5ce3088c1a51672a30f0c1739a660fc"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "500cbbd1af010f62a17e93374128eb60b4b044312099cb4c9efee7b606e027dd",
        "restQSha256": "d1e6006440acd4cc71f90ea92929a850b322f8ed445416a7c8dfa37cf373d99f",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "c53d5e53ccbcc658ae443037eee34b48b5c03eb121a6bd3adebc00466aa34848"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "61cf08a40085953a4153d0468bf232aa8406fcfd641eb93d17c7ff44037e99a8",
        "restQSha256": "74c27333fd05e1c5f06a970c6da1d15728a22aaf126cea8dbef311ce825376bd",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "6fcaaeaf07b60e317a5066eb360432a2b671303a5f8cd8164985601f72bc42be"
      }
    ]
  },
  "lr-part4-59": {
    "idx": 278,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "9f90684468166e659067608da06b38fcf111849e764eedd85c7281d82924e319",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "667f17f14aa9fd05ba2ae4f44e7376a67d648d659441966033801f18c350d6d2",
        "restQSha256": "cade9dc28182ec6b620cdce3dd722d24ecc7e343d057bedb75764bde8eaaf507",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "da5ad27fadb56d5b43ab369224721f36d0adc3e0f219dac79018bb04dafcd51f"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "24321362ebdc2c579b4f24f28529becef2f6ba94a6dfd2bcfb63dcdbf9e51087",
        "restQSha256": "18471202abe08cb7a066343b31498020f7541882393dcd0bc0079a9f54598633",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "7a992d41e637e9b83ab125007a2c334a9640245a2d337a66cdbbb3c5a08ccee2"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "43855ed617596f2bf7312d2bdf1a3796fbc4a878cf8c0b7c3126689cf5ba1f1b",
        "restQSha256": "8f5042dd1c0ce0b608fbc9d0cef289853f2c6e1ad7df6eb0788ee42d81b560ed",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "b70b11d78b083d2302dc25d5b89939ec7b75a15885f998acdbfda4a8416ac92d"
      }
    ]
  },
  "lr-part4-60": {
    "idx": 279,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "dda515236fa96e6cc1324a2a52ac7aea8f298c1c3c12fb77086af91e35b9f3ff",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "92ecd0d264f32a5dbe509cc3aa66c1845865b3724a44ffb7ea0fb6c13e213488",
        "restQSha256": "b3f6cff29526d7c881dd704b5d3ee41272123207c77095a1db6d95aed4cf089f",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "62950974ccaa152c6bb15356c18415fd761bc2d7a18d4a5579e8855dee3cd9ef"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "5645ffe53308f76cfdfb6402f64ebe18253c3e391e84717897762e1d386eb88d",
        "restQSha256": "9170be563655bf2a4333fa9e8186647b58b6e0cc46b7cb6ea088b7c3625dbb1e",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "bafb7351f4bcc70c79c3487d824704017028d6c434259e5429fdd77ce63aaf87"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "bf0250567559c55dd796456efa52d0eb59cec30fb8c3710849949eec3ec097f8",
        "restQSha256": "bd34c4bd23497d425d458f51c9daef2f76fca5540a5cbdf887002d0751b13971",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "0224adfd470905a7e96448fd5143c537e6d7be5df69a047aac21699e6b418a05"
      }
    ]
  },
  "lr-part4-61": {
    "idx": 298,
    "part": "Part 4",
    "segCount": 1,
    "qCount": 3,
    "restPSha256": "9f914779938f7635b444768a8c94dd0c370e301d57fa3f86f0eccad7e889839c",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "95d1f76cc03647ed5fa9bc12feab56f18da604a0efe2c4c91d6b27644a4e09e8",
        "restQSha256": "3a03630ce77287a9f12857393caf23ca6c51cb60fc69f05e643d8f6753ea7a61",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "e2d0631023c5e11bba8d109981e8824ca57297c146195173340612847c294200"
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "e67a21459674261594b41741bacbc2b351a5a0223f4c789edc3a948f4b6251c1",
        "restQSha256": "19b7afae685499b949955a36b7be01d0a55ba1ba074d67e66e5555788af0bd6e",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "73b404d89dfc3435d48252091e62a040dcdbb96036f33fb61e29fb87bd362c99"
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "b8b71d0bc3c9c111ecf8ce9de2305b1e562fb6761c70be182d604a4c782bac13",
        "restQSha256": "a98f03e9b631102d6534427b4bea19b51936b2678ebe28416665943cf9995219",
        "origExpl": "Theo nội dung bài nói.",
        "correctChoiceSha256": "7799414032125a9909e48cff6cab45f7468524cc999bd01cdff49e62213dd625"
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
      // Mask literal location proper noun "Exit B" (source airport exit) before option-position letter check
      const masked = expl.replace(/\bExit B\b/g, 'EXIT_LOC');
      assert(!letterRefRe.test(masked), `${id} Q${i + 1} contains hardcoded A/B/C/D option reference: ${expl}`);
      assert(!bareLetterRe.test(masked), `${id} Q${i + 1} contains bare A/B/C/D letter reference: ${expl}`);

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
  const nonTargets = lis.filter(p => !targetSet.has(p.id) && !WS_F_BATCH4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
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
