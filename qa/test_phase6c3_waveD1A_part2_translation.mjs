import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const NON_TARGET_COUNT = 317;
const EXPECTED_NON_TARGET_DIGEST = "c0cde22decbd8ba0cdc3df465b85498c0d80aee54678c16fe6219ea37789686e";

const EXPECTED_TARGETS = {
  "lr-part2-31": {
    "sourceSegmentText": "When is the quarterly budget review scheduled?",
    "beforeTranslation": "When is the quarterly budget review scheduled?",
    "afterTranslation": "Cuộc họp rà soát ngân sách quý được lên lịch vào khi nào?",
    "prompt": "Choose the best response:",
    "choices": [
      "Next Tuesday at 10:00 a.m.",
      "In the main conference room.",
      "Yes, I reviewed it."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: When is the quarterly budget review sche",
    "restSha256": "593396105886135e4ff1dc473e5f859729d84163eca972836d8b11eef2789eac"
  },
  "lr-part2-32": {
    "sourceSegmentText": "Where should I store the extra printer toner?",
    "beforeTranslation": "Where should I store the extra printer toner?",
    "afterTranslation": "Tôi nên cất hộp mực máy in dự phòng ở đâu?",
    "prompt": "Choose the best response:",
    "choices": [
      "On the top shelf in Room 204.",
      "About twenty cartridges.",
      "They were delivered Monday."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Where should I store the extra printer t",
    "restSha256": "107a4ef0c8e5e87ddc59bac740560e261c244cfc285e8ad2a996fa22fb3f107c"
  },
  "lr-part2-33": {
    "sourceSegmentText": "Who is leading the morning safety briefing?",
    "beforeTranslation": "Who is leading the morning safety briefing?",
    "afterTranslation": "Ai sẽ chủ trì buổi phổ biến an toàn buổi sáng?",
    "prompt": "Choose the best response:",
    "choices": [
      "Ms. Patel from Operations.",
      "At eight-thirty sharp.",
      "It lasted twenty minutes."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Who is leading the morning safety briefi",
    "restSha256": "4b972d161d05d1501b252286f94ad648088691a999f9a0c792bdcff1dbe3053d"
  },
  "lr-part2-34": {
    "sourceSegmentText": "Would you like me to print copies of the agenda?",
    "beforeTranslation": "Would you like me to print copies of the agenda?",
    "afterTranslation": "Bạn có muốn tôi in các bản sao chương trình cuộc họp không?",
    "prompt": "Choose the best response:",
    "choices": [
      "Yes, fifteen copies please.",
      "The meeting was moved.",
      "I printed it yesterday."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Would you like me to print copies of the",
    "restSha256": "f053c6bfb6898b748822e3f58131047b8e64bbb26f9ce1c833391bd2afbc2805"
  },
  "lr-part2-35": {
    "sourceSegmentText": "Why was the cargo shipment delayed?",
    "beforeTranslation": "Why was the cargo shipment delayed?",
    "afterTranslation": "Tại sao lô hàng vận chuyển bị chậm trễ?",
    "prompt": "Choose the best response:",
    "choices": [
      "Because of fog at the port.",
      "To the Osaka warehouse.",
      "Around four hundred boxes."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Why was the cargo shipment delayed?",
    "restSha256": "d6405ba9093c92361c27f1f751576882fa3daac019973ab9fa7aae70f3860391"
  },
  "lr-part2-36": {
    "sourceSegmentText": "How long does the express train take to reach downtown?",
    "beforeTranslation": "How long does the express train take to reach downtown?",
    "afterTranslation": "Tàu tốc hành mất bao lâu để đến khu trung tâm?",
    "prompt": "Choose the best response:",
    "choices": [
      "Roughly twenty-five minutes.",
      "Every fifteen minutes.",
      "Ticket prices went up."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: How long does the express train take to ",
    "restSha256": "8e96f8c77ed917809e4681aae8a0c1ae3494976fe5ceca9e55d5378bc090f7ef"
  },
  "lr-part2-37": {
    "sourceSegmentText": "Didn't Mr. Kim already sign the lease renewal?",
    "beforeTranslation": "Didn't Mr. Kim already sign the lease renewal?",
    "afterTranslation": "Chẳng phải ông Kim đã ký gia hạn hợp đồng thuê rồi sao?",
    "prompt": "Choose the best response:",
    "choices": [
      "No, he's reviewing it today.",
      "On the third floor.",
      "Yes, the office is larger."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Didn't Mr. Kim already sign the lease re",
    "restSha256": "8246846509b053c94e985d156ddb9d438366a756607adae261e5c64be8e06b45"
  },
  "lr-part2-38": {
    "sourceSegmentText": "Should we book the large auditorium or the seminar room?",
    "beforeTranslation": "Should we book the large auditorium or the seminar room?",
    "afterTranslation": "Chúng ta nên đặt hội trường lớn hay phòng hội thảo?",
    "prompt": "Choose the best response:",
    "choices": [
      "Let's reserve the seminar room.",
      "Yes, we booked it.",
      "On Thursday afternoon."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Should we book the large auditorium or t",
    "restSha256": "43bd12abea0f463bc3c99e77aa1636d1db6d7a629f1dcdbce293c18428ecee98"
  },
  "lr-part2-39": {
    "sourceSegmentText": "Have the new security badges arrived yet?",
    "beforeTranslation": "Have the new security badges arrived yet?",
    "afterTranslation": "Các thẻ an ninh mới đã được chuyển đến chưa?",
    "prompt": "Choose the best response:",
    "choices": [
      "They're still at reception.",
      "In the parking garage.",
      "Yes, every employee."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Have the new security badges arrived yet",
    "restSha256": "b3a692d8546ef210bf0cfe4e715788485499c3368a9e6e7485c443ca1e15e3fd"
  },
  "lr-part2-40": {
    "sourceSegmentText": "Could you check if the projector is working?",
    "beforeTranslation": "Could you check if the projector is working?",
    "afterTranslation": "Bạn có thể kiểm tra xem máy chiếu có đang hoạt động không?",
    "prompt": "Choose the best response:",
    "choices": [
      "Sure, I'll test it right now.",
      "The presentation is at two.",
      "No, I checked out early."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Could you check if the projector is work",
    "restSha256": "50e5f1c539f1724f327f037883e3d5d9d2f180887c97ba8768d85a76a361ad67"
  },
  "lr-part2-41": {
    "sourceSegmentText": "Who is in charge of ordering office supplies?",
    "beforeTranslation": "Who is in charge of ordering office supplies?",
    "afterTranslation": "Ai phụ trách việc đặt mua văn phòng phẩm?",
    "prompt": "Choose the best response:",
    "choices": [
      "That would be Kevin in Admin.",
      "Every Monday morning.",
      "Yes, we ordered paper."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Who is in charge of ordering office supp",
    "restSha256": "38605aae64e027abb53052310014eb4839e41f433e03134827204952ea401165"
  },
  "lr-part2-42": {
    "sourceSegmentText": "How much did the new barcode scanners cost?",
    "beforeTranslation": "How much did the new barcode scanners cost?",
    "afterTranslation": "Các máy quét mã vạch mới có giá bao nhiêu?",
    "prompt": "Choose the best response:",
    "choices": [
      "About four hundred dollars each.",
      "On the second floor.",
      "They arrived yesterday."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: How much did the new barcode scanners co",
    "restSha256": "361af3a15046ee1e4627c37148775536a7c38a16baa4d65b016842d4d79f66ac"
  },
  "lr-part2-43": {
    "sourceSegmentText": "Which gate does the flight to Tokyo leave from?",
    "beforeTranslation": "Which gate does the flight to Tokyo leave from?",
    "afterTranslation": "Chuyến bay đi Tokyo khởi hành từ cổng nào?",
    "prompt": "Choose the best response:",
    "choices": [
      "Gate 22B, down the hall.",
      "At 11:45 a.m.",
      "Yes, it's a direct flight."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Which gate does the flight to Tokyo leav",
    "restSha256": "fdf666f9e389040bf2b317cd87e2dd1fe1c1f10c290ac96dd55cfae104759090"
  },
  "lr-part2-44": {
    "sourceSegmentText": "Would you prefer coffee or green tea?",
    "beforeTranslation": "Would you prefer coffee or green tea?",
    "afterTranslation": "Bạn thích cà phê hay trà xanh hơn?",
    "prompt": "Choose the best response:",
    "choices": [
      "Green tea sounds great, thanks.",
      "In the break room.",
      "No, I didn't order lunch."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Would you prefer coffee or green tea?",
    "restSha256": "aac22edf488422c9d9214aaaf0308672b4f67e0ab0af27593f2a168714549669"
  },
  "lr-part2-45": {
    "sourceSegmentText": "When will the revised budget be ready?",
    "beforeTranslation": "When will the revised budget be ready?",
    "afterTranslation": "Khi nào bản ngân sách sửa đổi sẽ sẵn sàng?",
    "prompt": "Choose the best response:",
    "choices": [
      "By five o'clock this afternoon.",
      "Mr. Sato prepared it.",
      "For the marketing team."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: When will the revised budget be ready?",
    "restSha256": "0d70ec5f8059d05d49aca95e0cc1bcbfa9b600a8c6a1a94cf6301e40c176179b"
  },
  "lr-part2-46": {
    "sourceSegmentText": "Why is the north parking lot closed today?",
    "beforeTranslation": "Why is the north parking lot closed today?",
    "afterTranslation": "Tại sao bãi đỗ xe phía bắc hôm nay đóng cửa?",
    "prompt": "Choose the best response:",
    "choices": [
      "They're repaving the surface.",
      "Near the main entrance.",
      "Only for staff members."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Why is the north parking lot closed toda",
    "restSha256": "2c2abcb212476f5b898f4015b1b6cc7cba0eb5f0daab97cfd8b3fa9b8cbee1af"
  },
  "lr-part2-47": {
    "sourceSegmentText": "Hasn't the client signed the contract yet?",
    "beforeTranslation": "Hasn't the client signed the contract yet?",
    "afterTranslation": "Khách hàng vẫn chưa ký hợp đồng sao?",
    "prompt": "Choose the best response:",
    "choices": [
      "No, their legal team is still reviewing it.",
      "Yes, on the top shelf.",
      "In ten business days."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Hasn't the client signed the contract ye",
    "restSha256": "bed072a3a74028183cb524287c61bae11b21cf6c2ab34d6b62157abc459ddf46"
  },
  "lr-part2-48": {
    "sourceSegmentText": "Could you send me the link to the shared folder?",
    "beforeTranslation": "Could you send me the link to the shared folder?",
    "afterTranslation": "Bạn có thể gửi cho tôi đường liên kết đến thư mục dùng chung được không?",
    "prompt": "Choose the best response:",
    "choices": [
      "Sure, I'll message it to you now.",
      "The folder is blue.",
      "At three o'clock."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Could you send me the link to the shared",
    "restSha256": "347f91ba533f0c6accba91cd237aa22e20101fcd4560c006b3754c78b41c8337"
  },
  "lr-part2-49": {
    "sourceSegmentText": "How often do we back up the customer database?",
    "beforeTranslation": "How often do we back up the customer database?",
    "afterTranslation": "Chúng ta sao lưu cơ sở dữ liệu khách hàng bao lâu một lần?",
    "prompt": "Choose the best response:",
    "choices": [
      "Automatically every night at midnight.",
      "In the cloud server.",
      "About two terabytes."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: How often do we back up the customer dat",
    "restSha256": "e7d651a884cdaef85da5079dfa584d6779f3c2f5ee3896fa9dddc3fa80e3d4cb"
  },
  "lr-part2-50": {
    "sourceSegmentText": "Where can I validate my parking ticket?",
    "beforeTranslation": "Where can I validate my parking ticket?",
    "afterTranslation": "Tôi có thể đóng dấu xác nhận vé đỗ xe của mình ở đâu?",
    "prompt": "Choose the best response:",
    "choices": [
      "At the reception desk in the lobby.",
      "For three hours.",
      "Yes, parking is free."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Where can I validate my parking ticket?",
    "restSha256": "10d3597827a535b839f8b7ec1ebb7d487602e1333a4daf3e2bdbf835b5225c8d"
  }
};

const EXPECTED_PROTECTED_SUBSET = {
  "part2-monitor-delivery-arrival": {
    "editorialStatus": "reserve-pending-independent-review",
    "transcriptTranslation": "Màn hình thay thế đã được giao đến chưa? — Chưa; đơn vị chuyển phát dự kiến giao sau bữa trưa.",
    "sha256": "3cff86e3f68ac7cad5b12e883da26aee6a5e3965cd452d5aca4a6c98607b2f08"
  },
  "part2-revised-budget-approval": {
    "editorialStatus": "reserve-pending-independent-review",
    "transcriptTranslation": "Ai cần phê duyệt ngân sách đã điều chỉnh? — Giám đốc khu vực.",
    "sha256": "2ec38c4f1812376351f0363f5c379ae8d0f06de26a5a1be77c8ee0ac048ff076"
  },
  "part2-training-session-reschedule": {
    "editorialStatus": "reserve-pending-independent-review",
    "transcriptTranslation": "Bạn có phiền chuyển buổi đào tạo sang thứ Năm không? — Được thôi; giảng viên rảnh vào ngày đó.",
    "sha256": "dbb876f8dddd77d3487482a320239f065813693d0fc1e30550a44f8df0c3ce44"
  },
  "part2-customer-survey-sent": {
    "editorialStatus": "reserve-pending-independent-review",
    "transcriptTranslation": "Bạn vẫn chưa gửi khảo sát khách hàng à? — Tôi gửi rồi; sáng nay tôi đã gửi email đến danh sách nhận thư.",
    "sha256": "53c01ec1604155bd962f8276e4b41cbf3dcbc538c8161267d844aef679706ee3"
  },
  "part2-vendor-credit-note": {
    "editorialStatus": "reserve-pending-independent-review",
    "transcriptTranslation": "Nhà cung cấp đã phát hành phiếu ghi có chưa? — Chưa; bộ phận kế toán dự kiến sẽ nhận được vào ngày mai.",
    "sha256": "c72fe920fdff104f17827fb99ef0c85db9dce25af259839dd03d88c0fb6eaccc"
  },
  "part2-warehouse-shipment-hold": {
    "editorialStatus": "reserve-pending-independent-review",
    "transcriptTranslation": "Bạn có thể nhờ kho giữ lô hàng đến thứ Hai không? — Được, tôi sẽ thông báo cho bộ phận điều phối xuất hàng.",
    "sha256": "a53446f1baebb2f708d428cb7f6d6bffef2e34d76aacf465f0adf2eba1f83d48"
  },
  "part2-purchase-order-return": {
    "editorialStatus": "reserve-pending-independent-review",
    "transcriptTranslation": "Tại sao đơn đặt hàng mua bị trả lại? — Vì thiếu mã trung tâm chi phí.",
    "sha256": "b30dddcfe4e0730314dc10241017b5ae09e0e1c21606e902b254372116fd662c"
  },
  "part2-orientation-leader": {
    "editorialStatus": "reserve-pending-independent-review",
    "transcriptTranslation": "Ai sẽ phụ trách buổi định hướng nhân viên mới? — Cô Alvarez thuộc bộ phận Nhân sự.",
    "sha256": "a4f45f82a50cdca2e729ffa687899641f5337d51a0cdfa5a345f8c20969a3562"
  },
  "part2-inventory-report-frequency": {
    "editorialStatus": "reserve-pending-independent-review",
    "transcriptTranslation": "Báo cáo tồn kho được cập nhật bao lâu một lần? — Vào mỗi chiều thứ Sáu.",
    "sha256": "575f2a7842bce29c0b760e2527bddc046029a03a1a118d1eaaf95d12a7944869"
  },
  "part2-visitor-parking": {
    "editorialStatus": "archived-duplicate",
    "transcriptTranslation": "Khách nên đỗ xe ở đâu trong thời gian sửa chữa? — Trong nhà để xe đối diện lối vào chính.",
    "sha256": "59dacc1a3e50ce8776c794581c3b38337ee4cfc8309c97d2b8c532e3893087c7"
  },
  "lr-part2-51": {
    "editorialStatus": "missing",
    "transcriptTranslation": "When does the morning shuttle to the airport depart?",
    "sha256": "168cd744e931b021aaf08ca090bbd9f837c336bc1d8201c700f2fa8f7cb1b4f8"
  },
  "lr-part2-52": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Where should I put the signed purchase orders?",
    "sha256": "363c84320ac1226daf8951d3dd85b101b0c2967d414109e4f6ae01f131822eaa"
  },
  "lr-part2-53": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Who approved the new travel reimbursement policy?",
    "sha256": "10ffbdd6744e101b832b244641f3cf7edd1fde4ee4b0f07ce72d62c9581498be"
  },
  "lr-part2-54": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Would you like me to reserve a larger conference room?",
    "sha256": "a74a5e431c06a26079354659ef8373d967b217d5d5af483eeca437f3206a6d77"
  },
  "lr-part2-55": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Why was the product launch pushed back to May?",
    "sha256": "89baf1450bb056e427b502f3f3b4f0788a19cccb6fde6c55803d8bdbfeed2674"
  },
  "lr-part2-57": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Didn't the technician already inspect the elevator?",
    "sha256": "aa2ddd8db7f66a0e4381acf9f35f86b82fedddeb66116f93404c5356aac5bc58"
  },
  "lr-part2-58": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Should we ship the samples by sea or by air?",
    "sha256": "4f1287749058ed5892c3618317add15f47652cf5460503c1bcba4bdbf012ef4a"
  },
  "lr-part2-59": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Have you heard whether our booth location changed?",
    "sha256": "b475f32fd8ea5f49963f416e6a3b0789f44e21a0f6980442671d26bfe3b4c3ea"
  },
  "lr-part2-60": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Could you double-check the totals on Page 3?",
    "sha256": "b520a61b052c714d8e9eb17a8d04be74adb25367e12ffe9674b8fbb8285fe7a4"
  },
  "lr-part2-61": {
    "editorialStatus": "missing",
    "transcriptTranslation": "When did the new quality inspector start?",
    "sha256": "621eab7e9054b2f05293725882fac2acaabaf572f63ac7ac00d82a9e5e206c5a"
  },
  "lr-part2-62": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Where is the nearest pharmacy to the hotel?",
    "sha256": "4fe2d741b0eced57c7cc564cd171d9dcc93250707f5d0ac84425a12263b4d42c"
  },
  "lr-part2-63": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Who will chair tomorrow's budget committee?",
    "sha256": "c04558715b61158cd4d118921cabb715bc71a9fefe895262e67747367add1f29"
  },
  "lr-part2-64": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Would you like me to forward the revised floor plan?",
    "sha256": "5180e9b75383a6d44bf0847ebf4094540062486872ab3e894bb4fbc5217958a4"
  },
  "lr-part2-65": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Why didn't the printer receive my document?",
    "sha256": "62c9a5673b6880f34def20ed363c1d1d9b9f380a4c4cd8208fa2f1698e37e0c0"
  },
  "lr-part2-66": {
    "editorialStatus": "missing",
    "transcriptTranslation": "How soon can the lab deliver the test report?",
    "sha256": "7406cd154e093cc883bf15b0d9b253b39d553ea0c89dcfbb4e7f673394d038dd"
  },
  "lr-part2-67": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Aren't you flying to Singapore this Thursday?",
    "sha256": "5d1fbd5d4c78dae51e1b916d1cb2735967af7c54fddb44ded16b8bc32ff43de2"
  },
  "lr-part2-68": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Should we order boxed lunches or a buffet?",
    "sha256": "a4cdeccd3a7d490f9c4f3522d54699836fbb6a18c604d3ae94128bd617f52aee"
  },
  "lr-part2-69": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Have all forty badges been printed yet?",
    "sha256": "4371857c09146fad1d257ba403e803850b92a1eae8aa60ad1c0091e0a980faa4"
  },
  "lr-part2-70": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Could you lock the supply closet before leaving?",
    "sha256": "705977f80b98ff3882bd5d37e2da600c4be791a8d40b328efa8ee0a6c3e7021c"
  },
  "lr-part2-56": {
    "editorialStatus": "archived-duplicate",
    "transcriptTranslation": "How many copies of the handout should I print?",
    "sha256": "fc78696d8136319185199619cb7f7a69236157da9c95043d3f57f5e5c58f1cae"
  }
};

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
  const byId = new Map(lis.map(x => [x.id, x]));

  // === GLOBAL INVENTORY, STATUSES & QUESTION IDs (17, 18, 19) ===
  assert.equal(lis.length, 337);
  let totalQ = 0, totalSeg = 0, hasQId = 0, missingQId = 0;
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
    }
  }
  assert.equal(totalQ, 710);
  assert.equal(totalSeg, 647);
  assert.deepEqual(counts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });
  assert.equal(hasQId, 46);
  assert.equal(missingQId, 664);

  // === 20 APPROVED TARGETS & EXACT FIELD-LEVEL PRESERVATION (1..13) ===
  const targetIds = Object.keys(EXPECTED_TARGETS);
  assert.equal(targetIds.length, 20);
  assert.equal(new Set(targetIds).size, 20);
  const viRegex = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

  for (const id of targetIds) {
    const exp = EXPECTED_TARGETS[id];
    const r = byId.get(id);
    assert(r, `Missing target ${id}`);
    assert.equal(r.part, 'Part 2');
    assert.equal(r.editorialStatus, undefined, `${id} must remain missing`);
    assert.equal(r.segments.length, 1);
    assert.equal(r.questions.length, 1);

    const q = r.questions[0];
    assert.equal(r.segments[0].text, exp.sourceSegmentText, `${id} segments[0].text mutated`);
    assert.equal(q.prompt, exp.prompt, `${id} q.prompt mutated`);
    assert.equal(q.question, undefined, `${id} must not add q.question`);
    assert.deepEqual(q.choices, exp.choices, `${id} choices mutated`);
    assert.equal(q.answerIndex, exp.answerIndex, `${id} answerIndex mutated`);
    assert.equal(q.id, undefined, `${id} must not backfill q.id`);
    assert.equal(r.title, exp.title, `${id} title mutated`);

    // Immutable hash of every field except transcriptTranslation must match pre-change fixture
    const withoutTr = { ...r };
    delete withoutTr.transcriptTranslation;
    const actualRestHash = sha256(Buffer.from(JSON.stringify(withoutTr), 'utf8'));
    assert.equal(actualRestHash, exp.restSha256, `${id} modified field outside transcriptTranslation`);

    // Translation fidelity & anti-spoiler checks
    const tr = String(r.transcriptTranslation || '');
    assert.equal(tr, exp.afterTranslation, `${id} translation mismatch`);
    assert(tr.length > 10 && viRegex.test(tr), `${id} translation must be non-empty Vietnamese`);
    assert.notEqual(norm(tr), norm(exp.sourceSegmentText), `${id} still equals English source`);
    assert(!tr.includes(' — ') && !tr.includes(' - '), `${id} translation contains answer-spoiler separator`);
    assert(tr.endsWith('?'), `${id} question translation should end with ?`);
    const ansNorm = norm(q.choices[q.answerIndex]);
    if (ansNorm.length > 6) {
      assert(!norm(tr).includes(ansNorm), `${id} translation leaked answer text`);
    }
  }

  // Fidelity checks for proper entities / negations preserved in translations
  assert(byId.get('lr-part2-37').transcriptTranslation.includes('Kim'), 'lr-part2-37 must preserve Mr. Kim');
  assert(byId.get('lr-part2-37').transcriptTranslation.includes('Chẳng phải'), 'lr-part2-37 must preserve negative question');
  assert(byId.get('lr-part2-43').transcriptTranslation.includes('Tokyo'), 'lr-part2-43 must preserve Tokyo');
  assert(byId.get('lr-part2-47').transcriptTranslation.includes('chưa'), 'lr-part2-47 must preserve negation');
  assert(byId.get('lr-part2-50').transcriptTranslation.includes('đỗ xe'), 'lr-part2-50 (DEC-03) must preserve parking ticket meaning');

  // === NON-TARGET DIGITS & EXPLICIT EXCLUSIONS (14, 15, 16) ===
  const nonTargets = lis.filter(p => !(p.id in EXPECTED_TARGETS));
  assert.equal(nonTargets.length, NON_TARGET_COUNT);
  const actualNonTargetDigest = sha256(Buffer.from(nonTargets.map(p => JSON.stringify(p)).join('\n'), 'utf8'));
  assert.equal(actualNonTargetDigest, EXPECTED_NON_TARGET_DIGEST, 'Non-target passages were not byte-identical');

  for (const [id, exp] of Object.entries(EXPECTED_PROTECTED_SUBSET)) {
    const r = byId.get(id);
    assert(r, `Missing protected passage ${id}`);
    assert.equal(r.editorialStatus || 'missing', exp.editorialStatus, `Protected passage ${id} status mutated`);
    assert.equal(r.transcriptTranslation, exp.transcriptTranslation, `Protected passage ${id} translation mutated`);
    assert.equal(sha256(Buffer.from(JSON.stringify(r), 'utf8')), exp.sha256, `Protected passage ${id} hash mutated`);
  }

  // === MANIFEST INTEGRITY & PROTECTED MEDIA ===
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  assert.equal(manifest.version, '2.96.6');
  const lisSha1 = sha1(lisBuf);
  assert.equal(manifest.integrity['data/listening/listening-library.json'], lisSha1);
  for (const [rel, exp] of Object.entries(manifest.integrity || {})) {
    assert.equal(sha1(fs.readFileSync(rel)), exp, `Manifest integrity mismatch for ${rel}`);
  }
  const audioTree = dirTreeDouble('assets/listening');
  assert.equal(audioTree.count, 13);
  assert.equal(audioTree.sha256, 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1');

  // === RUNTIME RELEASE ELIGIBILITY & REVIEW BANK UNCHANGED (20) ===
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
      const { LISTENING_RELEASE_STATUSES, isListeningReleaseEligible } = await import('./assets/js/modules/shared.js');
      const { listeningLibrary } = await import('./assets/js/data/loader.js');
      const { recordQuestionReview, getQuestionReviewBank, buildUnifiedReviewQueue } = await import('./assets/js/modules/review-bank.js');

      const lib = await listeningLibrary();
      const k = 'listening:lr-part2-50:q0';
      recordQuestionReview(k, {
        kind: 'listening',
        sourceId: 'lr-part2-50',
        prompt: 'Choose the best response:',
        choices: ['At the reception desk in the lobby.', 'For three hours.', 'Yes, parking is free.'],
        answerIndex: 0
      }, false);
      const bank = getQuestionReviewBank();
      const built = buildUnifiedReviewQueue({}, [], { limit: 12 });
      return {
        allowlist: [...LISTENING_RELEASE_STATUSES].sort(),
        eligibleCount: lib.filter(isListeningReleaseEligible).length,
        hasKey: Boolean(bank.items[k]),
        inQueue: (built.queue || []).some(x => x.reviewKey === k)
      };
    });

    assert.deepEqual(rtCheck.allowlist, ['approved', 'verified']);
    assert.equal(rtCheck.eligibleCount, 0);
    assert.equal(rtCheck.hasKey, true);
    assert.equal(rtCheck.inQueue, true);
    await ctx.close();
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log(JSON.stringify({
    status: 'PASS',
    targetsVerified: targetIds.length,
    nonTargetsVerified: NON_TARGET_COUNT,
    protectedVerified: Object.keys(EXPECTED_PROTECTED_SUBSET).length,
    passages: lis.length,
    questions: totalQ,
    segments: totalSeg,
    qIds: { hasQId, missingQId },
    manifestSha1: lisSha1,
    manifestEntriesOk: Object.keys(manifest.integrity).length,
    releaseAllowlist: ['approved', 'verified'],
    eligibleCount: 0,
    reviewBankOk: true
  }));
}

main().catch(err => {
  console.error('PHASE_6C_3_4_1A_WAVE_D1A_FAIL', err);
  process.exit(1);
});
