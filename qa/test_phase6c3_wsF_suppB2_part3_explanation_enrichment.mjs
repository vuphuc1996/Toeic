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
const EXPECTED_NON_TARGET_COUNT = 293;
const EXPECTED_NON_TARGET_DIGEST = '0f770e9336c67b6705ad7231d261d6e860e63bcbb4b2ac50f8b636780d1b6c7c';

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

const WS_F_SUPP_B3_TARGET_IDS = new Set(["lr-part3-550-01","lr-part3-550-02","lr-part3-550-03","lr-part3-550-04","lr-part3-550-05","lr-part3-550-06","lr-part3-550-07","lr-part3-550-08","lr-part3-550-09","lr-part3-550-10"]);
const WS_F_SUPP_B4_TARGET_IDS = new Set(["mega-part4-01","mega-part4-02","mega-part4-03","mega-part4-04","lr-part4-05","lr-part4-07","lr-part4-08","lr-part4-09","lr-part4-10","lr-part4-11","lr-part4-12","lr-part4-13","lr-part4-14","lr-part4-15"]);
const WS_F_SUPP_B5_TARGET_IDS = new Set(["lr-part4-550-01","lr-part4-550-02","lr-part4-550-03","lr-part4-550-05","lr-part4-550-06","lr-part4-550-07","lr-part4-550-08"]);

const EXPECTED_TARGETS = {
  "mega-part3-02": {
    "idx": 153,
    "restPSha256": "23cd06e00de960b9ca304ad4cd8ae9b13df6376f41b28f04047ab1437822c065",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "f373a0a4a9ec01fb4b65a03ccea4a01b4bb127c6e06570950525773e384237cc",
        "restQSha256": "4c03746a7b768326fe4006fdeb74978f84d21fd6e884708c3698c56037639dee",
        "correctChoiceSha256": "2ae7f2998ede05a6b3f4541fafdc25333459dc3d3c5f417276c685190c22550e",
        "origExpl": "Thiếu hộp mực in (toner cartridges).",
        "requiredCues": [
          "toner cartridges are missing",
          "Only the paper boxes arrived."
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "66380e50142112c01db9f1cce95774feb5382f8bf9321b83e6e95fbaf7688c22",
        "restQSha256": "d36c8180486d263b18ec14cc7dac466aa6c64ce36cd0fd3c94d5aaedba09ab30",
        "correctChoiceSha256": "1bd9d482e8911c039d92e31b5ce8d00938d265e0094fbda70f418145d9c4d28a",
        "origExpl": "Cô ấy kiểm tra phiếu đóng gói (packing slip).",
        "requiredCues": [
          "packing slip",
          "three toner cartridges"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 1,
        "explSha256": "764bc70991d328b3bc1b4db2fcd531d168a011ea016622862bc7844ed3f4de40",
        "restQSha256": "5c145211ba583054846459f607bc44f69451cd8a1abfe624d3c8ab353662f09b",
        "correctChoiceSha256": "02be2d91bc5ad089e4e1d6bcff18452e36cfd857f31338ed02b5d8d94c5af9c2",
        "origExpl": "Cô ấy bảo yêu cầu giao bù hỏa tốc (express replacement).",
        "requiredCues": [
          "#OM-512",
          "express replacement"
        ]
      }
    ]
  },
  "mega-part3-03": {
    "idx": 154,
    "restPSha256": "17e610de4193275470b94b87b5816e891fa0269d68562c38c49ff04b6aacb25d",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "57a54f6dba2774c4f285a39d31f71561a4bcb571a0158a275e337917328f0f10",
        "restQSha256": "b6450fe4c84d08715e01110cea8ba9eb7b5959dfa4784438dfe70ebb54bb8a98",
        "correctChoiceSha256": "90b212984960e778ce48779c997222140f2ea7695a39787518c8d75b0bd899b1",
        "origExpl": "Khách sạn nằm ngay đối diện trung tâm hội nghị.",
        "requiredCues": [
          "right across from the convention center",
          "Riverfront Hotel"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 2,
        "explSha256": "c185f7a83d9d9b82fc11f258de9c0f8aa36e8ef571c930fc0fec81bdf6565492",
        "restQSha256": "6d8a01e7aa6af927eaf7bc9bf1de75ec59dc2404bccbb31b66eb518d07d17e96",
        "correctChoiceSha256": "12f5aedc5d39035cfd80b4569a521de7b4b577cf206326a6fced1572006c4b04",
        "origExpl": "Còn 4 phòng trống.",
        "requiredCues": [
          "four rooms left",
          "Four"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 2,
        "explSha256": "59c8b23d8ba57b45141e3ce02d102ebebfe49ea4a132f572e5c12fd4c08ea2ab",
        "restQSha256": "2fa01fec9f6c415a87cd9e01d4151156bedcc723e2d378ddd4ecd9460392cc2b",
        "correctChoiceSha256": "9ee1d9b0a8efba9b5877d7a0e34978b0e9f079e3dc1864e6bc13d2ab91583861",
        "origExpl": "Xe đưa đón sân bay giá $15/lượt.",
        "requiredCues": [
          "Breakfast is included",
          "$15 per ride",
          "Airport shuttle"
        ]
      }
    ]
  },
  "mega-part3-04": {
    "idx": 155,
    "restPSha256": "783a04665ae0ebc2a1a1c09bce5c0b2e640db8927540404328b617f43dee3de0",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "fd4798dd0635f87fa752b31d79d5c80f9924bf3666d18bf8f965b1153d958895",
        "restQSha256": "07dec4e82c8b53ff8d6cd1e6b449967f713fe881215fc2e7310e2ca907dcd31b",
        "correctChoiceSha256": "499480c291ffb2bb610e91a4b467417bc6a248979130efd71c01f26ba9e185f7",
        "origExpl": "Máy in bị kẹt giấy khi in hai mặt.",
        "requiredCues": [
          "keeps jamming every time I print double-sided",
          "Paper jams"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "2aa5c69783f431214af260474886d230456140064bb6ecd3131a054b3398a4d2",
        "restQSha256": "da687b5880728b01009ad2402df652484dcd053701852be1c6e87b1b41e6a6aa",
        "correctChoiceSha256": "e4a3715e283942c7992429f4ca78a36ad38601ee7111ff068052bcee698f6b15",
        "origExpl": "Cô ấy gợi ý gửi tệp sang máy in ở Phòng 210.",
        "requiredCues": [
          "printer in Room 210",
          "Using the printer in Room 210"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 2,
        "explSha256": "8be56fb235dfeaa95ee9a31547ac4c9546cc23a73acb17d1a8cde159bdb72046",
        "restQSha256": "53f427c386c0720729c3d754c72e7c0b618d181483d3263cc715e8f07e1ea6ca",
        "correctChoiceSha256": "a24edbaadc292383157d1a08fd229e34be28c22d16f756aae2389d7506c264cf",
        "origExpl": "Kỹ thuật viên sẽ đến lúc 2 giờ chiều nay.",
        "requiredCues": [
          "2:00 P.M. today",
          "At 2:00 P.M."
        ]
      }
    ]
  },
  "lr-part3-05": {
    "idx": 165,
    "restPSha256": "16f5b870680695bbf57a98e562de3e019f1d06da605591f267da429d9dd30676",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "61ec23ae55060f119b2389b24bfc5c2aea5f9e40d32722d70648735295217c3e",
        "restQSha256": "c67c46adf5561059639c76997e2bf79835b2c75939d60268e3fc7ed743064216",
        "correctChoiceSha256": "58ea8edc90ea4f1e39f30ab1a1962f28d21d57a6105c59145cd227334022ccb2",
        "origExpl": "Mua 6 chiếc bàn đứng ('six new standing desks').",
        "requiredCues": [
          "six new standing desks",
          "$420"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "421760a4598b3ed7e88c711fd47edc4b166bea46848d06d23cdc0369e5d7e6e4",
        "restQSha256": "65458c91d5b92a53625045f203bf17aa23ada15008e41058d7f7da2e5c380477",
        "correctChoiceSha256": "39ac7d2188741f5387ccbe483c82e6bdddb16daf9f11a9a605b4a048806af4c1",
        "origExpl": "Miễn phí lắp ráp ('free assembly').",
        "requiredCues": [
          "free assembly if we order by Friday",
          "Free delivery"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 1,
        "explSha256": "03488e53ac3c50d034012266370fbd9aa1e7197859b3a276c18666270c939ee0",
        "restQSha256": "ccbee695f0d61d77901a6c753dc3a3bbdaad042bd6694a3621baf0f61e7bd7fb",
        "correctChoiceSha256": "e67a16d0816e7ba5b3dc7210799525edaa2cd0bab8dda7553f53c2dc38ceb552",
        "origExpl": "Xin ký duyệt ngân sách từ bà Lee.",
        "requiredCues": [
          "get budget sign-off from Ms. Lee",
          "Get budget approval from Ms. Lee"
        ]
      }
    ]
  },
  "lr-part3-06": {
    "idx": 166,
    "restPSha256": "8b5abaddfc7ab5330ea2f48b979b6a24db4e1b1fceb8e5e5df114696942d6be6",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "e8a8ef66efe028b464b443340a1f5c984718737563119fbe8d5b80e10af15946",
        "restQSha256": "b5eb0ba3a976fa25c5cbae27770d905249536fe8ec542699977dd934a60cc9a1",
        "correctChoiceSha256": "b3dc8010d62f11f6ba24b88d12a0e9a4b7c40547d1fa54edd25109a31078bad6",
        "origExpl": "Micro không dây bị ngắt tiếng liên tục ('keeps cutting out').",
        "requiredCues": [
          "keeps cutting out",
          "Hall B"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "f38d3af683265968c037c85ce2cb49f1dbd88968b3fbde22e7258d1483b6c4a9",
        "restQSha256": "c7f51881ca21bcfa93318c621e20247f29f671e151775674784a386821a5eab7",
        "correctChoiceSha256": "53bc7657cb22853c10b6b7502386ea44c7d93bddce87d01b42f28cfa24b50349",
        "origExpl": "Đèn báo nhấp nháy đỏ ('blinking red').",
        "requiredCues": [
          "blinking red",
          "A blinking red light"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 1,
        "explSha256": "20e17cd7ab071cfe0b46caff3f4d874b60b744ff2b3e021067fecd0c24889320",
        "restQSha256": "c0ad2c2d091239ca9a7548d5c27b1a650253477c141a0465dce8041611cff7a5",
        "correctChoiceSha256": "563d65a146a1bafd2cdd7f1711e1e2b69be5dcb4f4e2560eda86055782dd6258",
        "origExpl": "Trong tủ thiết bị AV ngay sau bục phát biểu.",
        "requiredCues": [
          "AV cabinet right behind the podium",
          "spare charged batteries"
        ]
      }
    ]
  },
  "lr-part3-07": {
    "idx": 167,
    "restPSha256": "18c69b2761d36c8962a2257b33bc6a64718d8ba528c947a70e7dde695df505fa",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "353268ec6d20655a209a505b139e35f6ebf3f3973f90bdefee3b492cbb57e895",
        "restQSha256": "6e7e2e0d8d43657701fa6cfd3b518e2719996eec07c73262c73669f5c2e8690d",
        "correctChoiceSha256": "bd817389108ab651c5d086bc42729603425220b431589e3fa9110624ae8ffebe",
        "origExpl": "Muốn đổi chuyến bay về từ tối thứ Sáu sang sáng thứ Bảy.",
        "requiredCues": [
          "Friday evening to Saturday morning",
          "return flight"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "da7939612937ed77c767ae94eb748907f478c57088567f89909e0bec130f3158",
        "restQSha256": "d15a20a842a5f4789c9cb1de8cc37fd586bbb8390808d3f733e105a1dd0e8581",
        "correctChoiceSha256": "2cf31e7ff2e347396802c626c4676a0db94b0d114079b0c7ff7f55f31579de93",
        "origExpl": "Vì cô ấy mua hạng vé Flex ('booked a Flex fare').",
        "requiredCues": [
          "Flex fare",
          "no change fee"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 1,
        "explSha256": "8b266f14885c0a036b27d94bf66ed721ceff2855f979f7c4a5a8aca5b9a13605",
        "restQSha256": "819194aaca1f6d047a3d9d78be74e0b3e18ce95fa8e46e79a1b47bf63e95606e",
        "correctChoiceSha256": "710d47350209c0f645e39d602f361641127e3c1509bdcb4de76a330960aa3a95",
        "origExpl": "Chênh lệch giá vé là $25.",
        "requiredCues": [
          "fare difference",
          "Just $25",
          "Nothing"
        ]
      }
    ]
  },
  "lr-part3-08": {
    "idx": 173,
    "restPSha256": "d6ff0838fec156b5285b7f19087c5bcbd2dee79023a37a8441e80e37f535c137",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 0,
        "explSha256": "ab449aece217ca8fa4d3abb8212377b887e50d657b7ba5529d30a108252c7087",
        "restQSha256": "cbfc1dfb0c49ec9c301dbf9d8f703d7c90e2a4359c0efc7447430d6a2351e9ac",
        "correctChoiceSha256": "adb8bcfeceb5bc0bd84001208ec23d1cd02127841819c803472c6ad15c52582e",
        "origExpl": "Bistro Green báo giá $18/người.",
        "requiredCues": [
          "Bistro Green at $18",
          "$22"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "ee499cd28829a6e9a2e58878b4d326a2214c3d9b75c45ddc124a4557c46cb5f5",
        "restQSha256": "3b6de01ed1a8621a8d118cac704575cfab23d518f11b19d970cc5b14aa5424f9",
        "correctChoiceSha256": "26b2d4064f7ca3ee95b6988b19c2e53df10d4638cef0c8856a781425ee04da1d",
        "origExpl": "Đã bao gồm cà phê và tráng miệng thuần chay.",
        "requiredCues": [
          "coffee service and vegan desserts",
          "charges extra for drinks"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 1,
        "explSha256": "1ba6afe8ba53adf3122f4ae6ed6185a3b3fe5aebe962554752c18d047eb50a37",
        "restQSha256": "46f814d10eda5fd85abb0d97e944014db5c9883610e265fc286e41de988f75aa",
        "correctChoiceSha256": "108e0ea4319a395b1fcbe4138409812aba349538027d947c331126eebed761f4",
        "origExpl": "Họ quyết định đặt Savory Kitchen vì tính cả đồ uống sẽ rẻ hơn.",
        "requiredCues": [
          "Once you add beverages",
          "Savory Kitchen actually saves us money"
        ]
      }
    ]
  },
  "lr-part3-09": {
    "idx": 174,
    "restPSha256": "7c3bb439ea8c417f41136ac79ac7fe49e0ce4359002c0114af342a488dfd4a2c",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "98141e44e0774841626470a39a2468c91d87e2479fa078ac3e0861176234b705",
        "restQSha256": "24a327928bfdcc485964ac4a6494bceda4a0da528127483350b7b4469221ff8c",
        "correctChoiceSha256": "7177bae35ac96203cf14e12fa1cc8cf8aed10865f4e39e369c77215c1798c975",
        "origExpl": "Không đồng bộ được với ứng dụng kiểm kho.",
        "requiredCues": [
          "aren't syncing with the inventory app",
          "barcode scanners"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 0,
        "explSha256": "0df87e5529f3bc03362e3d222d66690227deadbc05e2d6b54e703fad95bfec82",
        "restQSha256": "a9712057e15608bbbb5fa8a9b4cb7ba845332e1fd582f30a23e1cdbc2bf80845",
        "correctChoiceSha256": "e319d0f4aa7b09560402177884cd2fb7057cc231d3f06474df68a62886c801bd",
        "origExpl": "Đang chạy phần mềm điều khiển (firmware) cũ từ tháng trước.",
        "requiredCues": [
          "last month's firmware",
          "Outdated firmware"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 0,
        "explSha256": "6b703ff4aa47f4fdef0a744a0b52221cd9b89624fe0e69d48cb9ab3d9fcdf860",
        "restQSha256": "7fa222ba95fd85f5e820be8d935eb80b2930e7a2e843c7ee1c38844ab93a8f9a",
        "correctChoiceSha256": "3aa52001b8bb5a1c50e9de8a0726dc8f734e0141da15da368b5abe0aa06a29b3",
        "origExpl": "Chỉ mất khoảng 5 phút.",
        "requiredCues": [
          "Only about five minutes",
          "20 minutes"
        ]
      }
    ]
  },
  "lr-part3-10": {
    "idx": 187,
    "restPSha256": "02b7ccedbf67f5ba2b4ce9ce79fc38a6b0b6594edf8056eeeb6abf4468b04e5a",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "4d92c2ef192d2fc5104ab12bc1d37451a0faf89a84595f908f9392e6dcda4fa6",
        "restQSha256": "76a7a51d1e4015c58c4f0f38a6e6c0ecbe14ece2cdb7e69a0356acf4a7bedb30",
        "correctChoiceSha256": "92703da8ab7e9b6ad0545129bd9eaa8c54c83113712f15a7cdd20c1b39884c69",
        "origExpl": "Kiểm toán cuối năm bắt đầu thứ Hai tới và đang thiếu người.",
        "requiredCues": [
          "year-end audit starting next Monday",
          "short-staffed"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "a4209a3a2c1b41c74011c84e4100ead2ed5009105121b97fc05bec8bd049692d",
        "restQSha256": "9d9a1d9e02fac96ec00755541c67e7f9510ea95414f4008788bb840a825f58e1",
        "correctChoiceSha256": "1f6f5a8c01207903a8be888669b67eedecb2052cac709122cd75aa680b6f6fb2",
        "origExpl": "Thuê trong hai tuần ('for two weeks').",
        "requiredCues": [
          "BrightStaff Agency",
          "for two weeks"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 1,
        "explSha256": "16446620e1c9b7800d68f115a5563af85d31eba9f9687a0e8390c7eedc266bd0",
        "restQSha256": "6f3074b5666411382c7b558db5466f361dceabb83a792267ae10c26e3ada2502",
        "correctChoiceSha256": "bc39ef98e109fcd7dd6dc5f54c0fa1656b1467aefc0c7c07b6d1065bdd01260c",
        "origExpl": "Cần người có kinh nghiệm dùng QuickBooks.",
        "requiredCues": [
          "QuickBooks",
          "start immediately"
        ]
      }
    ]
  },
  "lr-part3-11": {
    "idx": 188,
    "restPSha256": "f79993fb1855579f79984a9b7334d69e6955c7c775eda977a29ea985f6569f96",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "09f89c6ecf9d89c98879618396fe86720625eb5f7eb8c3701bab3115712abb36",
        "restQSha256": "e8ec3d0567c9ad4826f3b2bcc5c8f725c277ba524f201bb973f2105b8ac40b45",
        "correctChoiceSha256": "cb600f4bfdc40f21fa6e9c609476f4fd84e64c2310f7c06c6f479317f7b9335f",
        "origExpl": "Phòng họp tầng 5 hôm nay rất nóng.",
        "requiredCues": [
          "fifth floor feels very warm",
          "Elena"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "0dd0dc632a730cd572b98b19b9291451dccd8deabbe316a752c2694fd44ed168",
        "restQSha256": "adafeada15358185958888a84b0e2ce4cc70e8a4d843fd918841558f6ae668f4",
        "correctChoiceSha256": "4d75fae68ac81548097b3092af111e1c40648d8677e0aef502bd08e4ad4a06dc",
        "origExpl": "Ai đó chỉnh sang chế độ chỉ quạt (fan-only).",
        "requiredCues": [
          "fan-only mode instead of cooling",
          "It was set to fan-only mode"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 2,
        "explSha256": "f2f3c91926d03021c839c52bc44baf31075db77ad64ef3cfb37144e6f5148f2b",
        "restQSha256": "271851978b07c01d631bfec829255656b57b844fca08b721b2a95ff1e42b5e75",
        "correctChoiceSha256": "a24edbaadc292383157d1a08fd229e34be28c22d16f756aae2389d7506c264cf",
        "origExpl": "Cuộc họp khách hàng lúc 2 giờ chiều.",
        "requiredCues": [
          "2:00 P.M. client meeting",
          "in ten minutes"
        ]
      }
    ]
  },
  "lr-part3-12": {
    "idx": 189,
    "restPSha256": "ff82e089691ac1cec727e8bd8163df628036342a7850362deb48dee51f8aeb04",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "a95b5a7622ce682d7ff09e38b429877675fd3d3742921fa7d61ba0345ba97345",
        "restQSha256": "5065dee81b91a1eeb6215a339bc98e4a35b42f29447fe7a893df6d6721e8777e",
        "correctChoiceSha256": "2cf9e4879a6e6dd3afd2ac4415bc7d97f687b8f0dec40aee5c16de5ffe704400",
        "origExpl": "Pháp chế yêu cầu phóng to cỡ chữ cảnh báo dị ứng.",
        "requiredCues": [
          "Legal asked us to enlarge the allergen warning font",
          "Not yet"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "ca9097e5ff28ba5c20890b9a4c32e0ad6937d45fd978574822bbb2f82d088dfe",
        "restQSha256": "e48627a98475a0dfe366e375c456806c6177d1de49db543dd0b1de652ec0e7ea",
        "correctChoiceSha256": "cdae9e31fdd2ae6cf3ad56823a59ecb74da7678834ddf0912a5d907a220bb4eb",
        "origExpl": "Ở mặt sau bao bì ('on the back panel').",
        "requiredCues": [
          "on the back panel",
          "allergen warning"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 1,
        "explSha256": "99de9bdba3d8af9284235a58dfa61a16343819d28482a4f1aef714d1e8661189",
        "restQSha256": "2cf1abd7bbeb90c6b499a515f926e38b9987e442d882b5f7585313c4a47b83ce",
        "correctChoiceSha256": "766d34fa79aad42a4bf4f13cfad904af4e0c8ed56586931080dbd7627ce570aa",
        "origExpl": "Chỉnh cỡ chữ và gửi PDF cuối cùng trước 4 giờ chiều.",
        "requiredCues": [
          "email the final PDF to you by 4:00 P.M.",
          "Email the final PDF"
        ]
      }
    ]
  },
  "lr-part3-13": {
    "idx": 190,
    "restPSha256": "549bd876bc5de7784dd472ae86e02923017660e0642719497469797ed2e7fcca",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "b98580be9498286bb2ab7c5e2ddefc4c088871b8466be0bcbc3957b3bf878540",
        "restQSha256": "9f567f0b201f3f39f30ac0729b015c2702368d96a6824f84a6789383ed04387c",
        "correctChoiceSha256": "4419f732a32e435c493592bd96e26441f6a6f8bc396c8bf70807ce2f8b815be7",
        "origExpl": "Chở 4 gian hàng trưng bày.",
        "requiredCues": [
          "four display booths",
          "Harbor Convention Center"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "8262cbfcc97d417bfff57e31696784ea5a1b3ecf3725f29dea267728312c33dc",
        "restQSha256": "6e13350a82259efd87664404326e569f399f208fbacfd3737a691979373195d0",
        "correctChoiceSha256": "e5072e3039d5702a2bb7a47ed37d4bd1b8022669f9d0c35ffc3fd78b3fb858da",
        "origExpl": "Đang ở xưởng bảo dưỡng lốp ('in the shop for tire service').",
        "requiredCues": [
          "in the shop for tire service",
          "larger cargo van"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 1,
        "explSha256": "907044a84346d97adec3a7db7637a628f6fbf6ecb543acf06df5e051c776d300",
        "restQSha256": "95d1fac0f433c735d4c0268e0a42bbed5e1f22e57bfe2e83adc902ae414f9f47",
        "correctChoiceSha256": "cbd3d2d69b45937c04b8f12157d2247e7925d44335b754d14993101e49f11672",
        "origExpl": "Bảo vệ tại Cổng 1 sẽ giao chìa khóa.",
        "requiredCues": [
          "Fleet Portal",
          "Security will hand you the keys at Gate 1"
        ]
      }
    ]
  },
  "lr-part3-14": {
    "idx": 191,
    "restPSha256": "3cbe806b207a095a41c92fd48737ff5e8c77b99abc33b61e7af15f5264fad9f5",
    "questions": [
      {
        "qi": 1,
        "answerIndex": 1,
        "explSha256": "4884322010503f1ba068273163776a515d073132af6839ce23bcd386deff43f1",
        "restQSha256": "69932a104cce550c047c258c89df2da009507c07abf9b302f47c005440d58c6b",
        "correctChoiceSha256": "2ad79d2643a5a6f0dfc1bb1395379149c4b604f5935c797557ef11f10cb4fcab",
        "origExpl": "Mã giảm giá SPRING20 không áp dụng được lúc thanh toán.",
        "requiredCues": [
          "SPRING20",
          "isn't applying at checkout"
        ]
      },
      {
        "qi": 2,
        "answerIndex": 1,
        "explSha256": "ea85d672186835ac3b1764c2dfefa7e22c3c7694ffaffcb9ec0a60556028c4bb",
        "restQSha256": "f0a8a6247cf3e74fa3cb6fa2af54d4209aee70cb0d815227c2975a94c19b7baa",
        "correctChoiceSha256": "f495528631b382ac32a9e43be1d500361a4242a930c4735cbdf3d286f8cdbedb",
        "origExpl": "Hệ thống bị cài đặt loại trừ hàng đang giảm giá.",
        "requiredCues": [
          "exclude sale items",
          "sitewide"
        ]
      },
      {
        "qi": 3,
        "answerIndex": 1,
        "explSha256": "f3fc5aec4264fe0915401e850bbf6e19edb83e1f45917e40a6e57516dcaa8228",
        "restQSha256": "84f61eca1e2810f5dfd6bb806ae4009f108a5a8eafe3861bb2914411c870fd96",
        "correctChoiceSha256": "9d174d46c1086ff93c906f468c59f7914a62f6363e93b00cd431fc2248bc170d",
        "origExpl": "Đã bật áp dụng toàn trang (sitewide).",
        "requiredCues": [
          "enabled it sitewide",
          "Refresh the page"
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
  assert.equal(targetIds.length, 13);
  assert.equal(new Set(targetIds).size, 13);
  const targetSet = new Set(targetIds);

  const df01 = lock.holdReview.defectFamilies.find(d => d.familyId === 'DF-01');
  const authT69 = new Set(df01.supplementaryTerseOrQuotedIds);
  const authB58 = new Set(df01.ids);
  for (const id of targetIds) {
    assert.equal(authT69.has(id), true, `${id} must belong to authoritative t69`);
    assert.equal(authB58.has(id), false, `${id} must not overlap Core b58`);
    assert.equal(WS_F_SUPP_B1_T69_IDS.has(id), false, `${id} must not overlap Supp B1`);
  }

  // Excluded & prior completed Part 2 records byte-identical
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-18'))), EXPECTED_LR_PART2_18_SHA256);
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-56'))), EXPECTED_LR_PART2_56_SHA256);
  assert.equal(sha256(JSON.stringify(lis.find(p => p.id === 'lr-part2-50'))), EXPECTED_LR_PART2_50_SHA256);

  const bareLetterRe = /\b(?:đáp án|lựa chọn|phương án|option|choice)\s*[ABCD]\b|\([ABCD]\)|^[ABCD][\.\)]/i;
  const viRe = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

  let totalQ = 0;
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
      assert.equal(q.answerIndex, eq.answerIndex);
      assert.equal(sha256(q.choices[q.answerIndex]), eq.correctChoiceSha256);
      assert.equal(sha256(q.explanation), eq.explSha256, `${id} Q${eq.qi} explanation SHA-256 mismatch`);
      assert.notEqual(q.explanation, eq.origExpl, `${id} Q${eq.qi} unchanged`);
      assert.equal(viRe.test(q.explanation), true);
      assert.equal(bareLetterRe.test(q.explanation), false, `${id} Q${eq.qi} contains hardcoded letter ref`);
      assert.equal(/Theo nội dung (hội thoại|bài nói)\./i.test(q.explanation), false);
      for (const cue of eq.requiredCues) {
        assert.equal(q.explanation.includes(cue), true, `${id} Q${eq.qi} missing cue: ${cue}`);
      }
      assert.deepEqual(Object.keys(q), ['question','choices','answerIndex','choiceIds','explanation']);
      for (const fk of FORBIDDEN_ADDED_KEYS) {
        assert.equal(Object.prototype.hasOwnProperty.call(q, fk), false);
      }
      assert.equal(sha256(JSON.stringify(stripKeys(q, ['explanation']))), eq.restQSha256, `${id} Q${eq.qi} non-explanation mutated`);
    });
  }
  assert.equal(totalQ, 39);

  const nonTargets = lis.filter(p => !targetSet.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonTargets.length, EXPECTED_NON_TARGET_COUNT);
  assert.equal(sha256(Buffer.from(nonTargets.map(p => JSON.stringify(p)).join('\n'), 'utf8')), EXPECTED_NON_TARGET_DIGEST);

  // Remaining t69 inventory: 69 - 23 B1 - 13 B2 - 1 F4 - 1 archived = 31 (Part 3: 10, Part 4: 21)
  const remainingT69 = [...authT69].filter(id => !targetSet.has(id) && !WS_F_SUPP_B1_T69_IDS.has(id) && id !== 'lr-part2-18' && id !== 'lr-part2-56');
  assert.equal(remainingT69.length, 31);
  assert.equal(remainingT69.filter(id => lis.find(p => p.id === id).part === 'Part 2').length, 0);
  assert.equal(remainingT69.filter(id => lis.find(p => p.id === id).part === 'Part 3').length, 10);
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
    batch: 'WS-F-SUPP-B2',
    targets: 13,
    questions: 39,
    remainingT69: remainingT69.length,
    remainingByPart: { Part2: 0, Part3: 10, Part4: 21 },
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
