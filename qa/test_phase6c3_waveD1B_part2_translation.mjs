import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const NON_TARGET_COUNT = 318;
const EXPECTED_NON_TARGET_DIGEST = "5588343bb9cb03d92c29061918768523b53d1cfc1d1b3d2e5b8121bd170ad07b";
const EXPECTED_MANIFEST_SHA1 = "899f0c13291a6a0717af34e11e8ddcefce68d3fe";

const EXPECTED_TARGETS = {
  "lr-part2-51": {
    "sourceSegmentText": "When does the morning shuttle to the airport depart?",
    "beforeTranslation": "When does the morning shuttle to the airport depart?",
    "afterTranslation": "Xe trung chuyển buổi sáng ra sân bay khởi hành khi nào?",
    "prompt": "Choose the best response:",
    "choices": [
      "At six-thirty from the main lobby.",
      "About forty minutes.",
      "Yes, it's complimentary."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: When does the morning shuttle to the air",
    "restSha256": "2bed22217a83698ee26b002370034bd274c4f49fe85ff58a935a3a93281fcb95"
  },
  "lr-part2-52": {
    "sourceSegmentText": "Where should I put the signed purchase orders?",
    "beforeTranslation": "Where should I put the signed purchase orders?",
    "afterTranslation": "Tôi nên đặt các đơn đặt hàng đã ký ở đâu?",
    "prompt": "Choose the best response:",
    "choices": [
      "In the blue tray on my desk.",
      "Before five o'clock.",
      "We ordered fifty units."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Where should I put the signed purchase o",
    "restSha256": "ece1e92ded266999c9ac06e4ffd1ec5a4571f6ebbc2e2a514d8ed71a8a97b7d1"
  },
  "lr-part2-53": {
    "sourceSegmentText": "Who approved the new travel reimbursement policy?",
    "beforeTranslation": "Who approved the new travel reimbursement policy?",
    "afterTranslation": "Ai đã phê duyệt chính sách hoàn trả chi phí công tác mới?",
    "prompt": "Choose the best response:",
    "choices": [
      "The Chief Financial Officer did.",
      "Effective next month.",
      "Yes, all receipts are needed."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Who approved the new travel reimbursemen",
    "restSha256": "321125cb02d09655a8db0766ce33243e77d7acc232ca3f762bb44eaa7bf29826"
  },
  "lr-part2-54": {
    "sourceSegmentText": "Would you like me to reserve a larger conference room?",
    "beforeTranslation": "Would you like me to reserve a larger conference room?",
    "afterTranslation": "Bạn có muốn tôi đặt một phòng hội nghị lớn hơn không?",
    "prompt": "Choose the best response:",
    "choices": [
      "Yes, please—we have twenty guests.",
      "The agenda was emailed.",
      "At ten-fifteen."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Would you like me to reserve a larger co",
    "restSha256": "41c89534525dd80e5b8048fa2ea4f6aaf3d94e5b0ad3498bf50e9e5985ff6075"
  },
  "lr-part2-55": {
    "sourceSegmentText": "Why was the product launch pushed back to May?",
    "beforeTranslation": "Why was the product launch pushed back to May?",
    "afterTranslation": "Tại sao lễ ra mắt sản phẩm bị lùi sang tháng Năm?",
    "prompt": "Choose the best response:",
    "choices": [
      "Packaging tests took longer than expected.",
      "In Singapore and Tokyo.",
      "Around two thousand units."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Why was the product launch pushed back t",
    "restSha256": "8465e0f9bae6ab548c7dd64cae50f711348c255aae529aac07e8b1a533a450b6"
  },
  "lr-part2-57": {
    "sourceSegmentText": "Didn't the technician already inspect the elevator?",
    "beforeTranslation": "Didn't the technician already inspect the elevator?",
    "afterTranslation": "Chẳng phải kỹ thuật viên đã kiểm tra thang máy rồi sao?",
    "prompt": "Choose the best response:",
    "choices": [
      "Actually, he's coming tomorrow morning.",
      "On the fourth floor.",
      "Yes, the stairs are open."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Didn't the technician already inspect th",
    "restSha256": "81be619c443c3d85d2ebb696e3db1d847f398377d128cc4a86e15a45dcb952f5"
  },
  "lr-part2-58": {
    "sourceSegmentText": "Should we ship the samples by sea or by air?",
    "beforeTranslation": "Should we ship the samples by sea or by air?",
    "afterTranslation": "Chúng ta nên gửi hàng mẫu bằng đường biển hay đường hàng không?",
    "prompt": "Choose the best response:",
    "choices": [
      "Send them by air so they arrive Friday.",
      "Yes, we shipped them.",
      "To the Berlin office."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Should we ship the samples by sea or by ",
    "restSha256": "55c212c76027bc3648fbec8982df93369bd8474c91b12d5679e48b05de268500"
  },
  "lr-part2-59": {
    "sourceSegmentText": "Have you heard whether our booth location changed?",
    "beforeTranslation": "Have you heard whether our booth location changed?",
    "afterTranslation": "Bạn đã nghe tin vị trí gian hàng của chúng ta có thay đổi không?",
    "prompt": "Choose the best response:",
    "choices": [
      "Yes, we moved to Hall B.",
      "For three days.",
      "It's an annual expo."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Have you heard whether our booth locatio",
    "restSha256": "6463b428f1a9d9ad3568fc75a0e82df8431deedd2ffafe4a77efda12e9f27330"
  },
  "lr-part2-60": {
    "sourceSegmentText": "Could you double-check the totals on Page 3?",
    "beforeTranslation": "Could you double-check the totals on Page 3?",
    "afterTranslation": "Bạn có thể kiểm tra lại các số tổng ở Trang 3 được không?",
    "prompt": "Choose the best response:",
    "choices": [
      "Sure, I'll look at them right after lunch.",
      "I printed three pages.",
      "No, the printer is working."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Could you double-check the totals on Pag",
    "restSha256": "dab2e2e476e83149f4ae5fab832d4a4a3d437e579f80127235ad72c86cf69efa"
  },
  "lr-part2-61": {
    "sourceSegmentText": "When did the new quality inspector start?",
    "beforeTranslation": "When did the new quality inspector start?",
    "afterTranslation": "Nhân viên kiểm tra chất lượng mới bắt đầu làm việc từ khi nào?",
    "prompt": "Choose the best response:",
    "choices": [
      "Last Monday morning.",
      "In Building 3.",
      "Yes, she inspected it."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: When did the new quality inspector start",
    "restSha256": "70187a04e8209bb76cb47c99ff4712fe811ce29afee8d6d7b628dd798a2be219"
  },
  "lr-part2-62": {
    "sourceSegmentText": "Where is the nearest pharmacy to the hotel?",
    "beforeTranslation": "Where is the nearest pharmacy to the hotel?",
    "afterTranslation": "Hiệu thuốc gần khách sạn nhất nằm ở đâu?",
    "prompt": "Choose the best response:",
    "choices": [
      "Just two blocks down on Oak Street.",
      "Open until nine.",
      "I picked up medicine."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Where is the nearest pharmacy to the hot",
    "restSha256": "82ac5a931535dc5c703879551b3ce5bb06ff509d8ba6562d6c4b861ffffce424"
  },
  "lr-part2-63": {
    "sourceSegmentText": "Who will chair tomorrow's budget committee?",
    "beforeTranslation": "Who will chair tomorrow's budget committee?",
    "afterTranslation": "Ai sẽ chủ trì ủy ban ngân sách ngày mai?",
    "prompt": "Choose the best response:",
    "choices": [
      "Ms. Alvarez is leading it.",
      "At ten o'clock.",
      "In Conference Room A."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Who will chair tomorrow's budget committ",
    "restSha256": "09e0558e2d6deed66d5dfcb8c0c446770cc02a38eed4524e1157f19855ba80f5"
  },
  "lr-part2-64": {
    "sourceSegmentText": "Would you like me to forward the revised floor plan?",
    "beforeTranslation": "Would you like me to forward the revised floor plan?",
    "afterTranslation": "Bạn có muốn tôi chuyển tiếp sơ đồ mặt bằng đã chỉnh sửa không?",
    "prompt": "Choose the best response:",
    "choices": [
      "Yes, please send it to my inbox.",
      "The office is on Floor 4.",
      "No, I moved yesterday."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Would you like me to forward the revised",
    "restSha256": "ebe4f099cc9d58e133d64a961caa1892883f0953a32d11fd4887db9eb2a748e6"
  },
  "lr-part2-65": {
    "sourceSegmentText": "Why didn't the printer receive my document?",
    "beforeTranslation": "Why didn't the printer receive my document?",
    "afterTranslation": "Tại sao máy in không nhận được tài liệu của tôi?",
    "prompt": "Choose the best response:",
    "choices": [
      "Check if you're on the guest Wi-Fi.",
      "Twenty pages.",
      "Next to the break room."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Why didn't the printer receive my docume",
    "restSha256": "8d013f417a465e408366e5144ea87c8058b437c7001f016c7629217c4587d3ad"
  },
  "lr-part2-66": {
    "sourceSegmentText": "How soon can the lab deliver the test report?",
    "beforeTranslation": "How soon can the lab deliver the test report?",
    "afterTranslation": "Phòng thí nghiệm có thể giao báo cáo kiểm nghiệm sớm nhất khi nào?",
    "prompt": "Choose the best response:",
    "choices": [
      "By three o'clock this afternoon.",
      "About fifty dollars.",
      "At the main clinic."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: How soon can the lab deliver the test re",
    "restSha256": "0858e55a8100814aa344c97134c5bb9baafd13513792d9c9a613aa676db40047"
  },
  "lr-part2-67": {
    "sourceSegmentText": "Aren't you flying to Singapore this Thursday?",
    "beforeTranslation": "Aren't you flying to Singapore this Thursday?",
    "afterTranslation": "Chẳng phải thứ Năm này bạn sẽ bay sang Singapore sao?",
    "prompt": "Choose the best response:",
    "choices": [
      "Actually, my trip was moved to Friday.",
      "Yes, Seat 12A.",
      "At Terminal 2."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Aren't you flying to Singapore this Thur",
    "restSha256": "d2259f5aae3caa8310669aa04973677896e59161d3a6eb2a1ba7de13a058f3e0"
  },
  "lr-part2-68": {
    "sourceSegmentText": "Should we order boxed lunches or a buffet?",
    "beforeTranslation": "Should we order boxed lunches or a buffet?",
    "afterTranslation": "Chúng ta nên đặt cơm hộp hay tiệc buffet?",
    "prompt": "Choose the best response:",
    "choices": [
      "Boxed lunches are easier to distribute.",
      "Yes, for thirty people.",
      "At twelve-thirty."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Should we order boxed lunches or a buffe",
    "restSha256": "0b5818643d19f11538ac13f2766cb541aa113f78815fa5a17fbcc652c7f121d7"
  },
  "lr-part2-69": {
    "sourceSegmentText": "Have all forty badges been printed yet?",
    "beforeTranslation": "Have all forty badges been printed yet?",
    "afterTranslation": "Tất cả bốn mươi thẻ tên đã được in xong chưa?",
    "prompt": "Choose the best response:",
    "choices": [
      "Only five left to go.",
      "On thick cardstock.",
      "Yes, at the expo."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Have all forty badges been printed yet?",
    "restSha256": "f7157c0df5cc9e1cd2cd7b14bb19cad7497a786ef6c439fec4504a0c978d3e53"
  },
  "lr-part2-70": {
    "sourceSegmentText": "Could you lock the supply closet before leaving?",
    "beforeTranslation": "Could you lock the supply closet before leaving?",
    "afterTranslation": "Bạn có thể khóa tủ vật tư trước khi rời đi không?",
    "prompt": "Choose the best response:",
    "choices": [
      "Sure, I have the spare key right here.",
      "Every Friday afternoon.",
      "No, it's already ordered."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Could you lock the supply closet before ",
    "restSha256": "f4c70601dca1e469b56ea984df8961fffc205d3b1c0fca7db62013a7b91cb9d6"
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
  "lr-part2-56": {
    "editorialStatus": "archived-duplicate",
    "transcriptTranslation": "How many copies of the handout should I print?",
    "sha256": "fc78696d8136319185199619cb7f7a69236157da9c95043d3f57f5e5c58f1cae"
  }
};

const EXPECTED_D1A_SUBSET = {
  "lr-part2-31": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Cuộc họp rà soát ngân sách quý được lên lịch vào khi nào?",
    "sha256": "c58b1cfa84b4bac3341256627904268b91fc6290e29a3f397240a3cceb369d00"
  },
  "lr-part2-32": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tôi nên cất hộp mực máy in dự phòng ở đâu?",
    "sha256": "f65b10e2af5740a1cc45518e33fb109711693815423a1dde488104466d485f6c"
  },
  "lr-part2-33": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Ai sẽ chủ trì buổi phổ biến an toàn buổi sáng?",
    "sha256": "30a15bef1c9fb35f1d1b0a2000df4bb074e404e04ffc08eb89c151d71b4a4278"
  },
  "lr-part2-34": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Bạn có muốn tôi in các bản sao chương trình cuộc họp không?",
    "sha256": "5594bc6a5328723643105f7a0bdb4c32a75e1660b8de397910ffcafc12a155c8"
  },
  "lr-part2-35": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tại sao lô hàng vận chuyển bị chậm trễ?",
    "sha256": "cf124159db35afc5640555179993ef04f1edfb805d5d5558db863ff705619aaa"
  },
  "lr-part2-36": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tàu tốc hành mất bao lâu để đến khu trung tâm?",
    "sha256": "e1f116fa6e75d6018d81eaefe222a8b2532c183c978e65b9eb4cea36ecb1982a"
  },
  "lr-part2-37": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Chẳng phải ông Kim đã ký gia hạn hợp đồng thuê rồi sao?",
    "sha256": "800e9ade87cb415f3afa1b9300bbbb0ccd6bd8db0fcb9b1f0defab72f1178c2c"
  },
  "lr-part2-38": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Chúng ta nên đặt hội trường lớn hay phòng hội thảo?",
    "sha256": "e8372e0539bcf2b4eb53028ef6263ab15ad6682dd83da2b9490a25b41a69b7c5"
  },
  "lr-part2-39": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Các thẻ an ninh mới đã được chuyển đến chưa?",
    "sha256": "5f89f9c3a07f7b9c3ff775d4a7c28b6db8c1b51d2cde32bf07c665a5d548ecc0"
  },
  "lr-part2-40": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Bạn có thể kiểm tra xem máy chiếu có đang hoạt động không?",
    "sha256": "6feb51f66f3e814ab7c42696809fc1a15799266a0c559e62b3ab0b068142d0af"
  },
  "lr-part2-41": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Ai phụ trách việc đặt mua văn phòng phẩm?",
    "sha256": "1a4b5f7b9d4bd7984e3706f68b3a62eb4307bf7318880d6ca8f1191b2f528cd9"
  },
  "lr-part2-42": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Các máy quét mã vạch mới có giá bao nhiêu?",
    "sha256": "b25695a74acc35e0c491e04fd7176da6044a2c0008ebdd0be3c38279f61dcb04"
  },
  "lr-part2-43": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Chuyến bay đi Tokyo khởi hành từ cổng nào?",
    "sha256": "ec6084447baea61075874e33e9163db7005090ede027aa37fd1b23e0d9e08c64"
  },
  "lr-part2-44": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Bạn thích cà phê hay trà xanh hơn?",
    "sha256": "f74086b7b89213bfc7e2181c1ba4e40f1225b3207c071653723d300f0970abff"
  },
  "lr-part2-45": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Khi nào bản ngân sách sửa đổi sẽ sẵn sàng?",
    "sha256": "617dff5f49e25ef1d4f98a55961aaab7ea04b7312058ecc6c59272d74a5a3bd0"
  },
  "lr-part2-46": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tại sao bãi đỗ xe phía bắc hôm nay đóng cửa?",
    "sha256": "c8e8a4eb20462e70c72c444dd4165672c73cc21ce4e23dc2dfa3fab59d474d31"
  },
  "lr-part2-47": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Khách hàng vẫn chưa ký hợp đồng sao?",
    "sha256": "d373c67bc03d69acb05afc943d512587ab410ad3f0717bd4903af8547383dd0b"
  },
  "lr-part2-48": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Bạn có thể gửi cho tôi đường liên kết đến thư mục dùng chung được không?",
    "sha256": "16afc62a7e2fd3ed444ecb392414fd66636cdb357df6b3af3496447680c22c70"
  },
  "lr-part2-49": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Chúng ta sao lưu cơ sở dữ liệu khách hàng bao lâu một lần?",
    "sha256": "f22ea842c82a7336a97e06f96b2820fbeed9711d928cafa50681f4ad52918bd5"
  },
  "lr-part2-50": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tôi có thể đóng dấu xác nhận vé đỗ xe của mình ở đâu?",
    "sha256": "8d43149b4265129afbbf755d6353f594fb46e1c153ad9bfba0bececa5a1a8e8e"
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

  // === GLOBAL INVENTORY, STATUSES & QUESTION IDs ===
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

  // === 19 APPROVED D.1B TARGETS & EXACT FIELD-LEVEL PRESERVATION ===
  const targetIds = Object.keys(EXPECTED_TARGETS);
  assert.equal(targetIds.length, 19);
  assert.equal(new Set(targetIds).size, 19);
  assert(!targetIds.includes('lr-part2-56'), 'lr-part2-56 must stay excluded');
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

  // Fidelity checks for proper entities / negations / quantities preserved in translations
  assert(byId.get('lr-part2-55').transcriptTranslation.includes('tháng Năm'), 'lr-part2-55 must preserve May');
  assert(byId.get('lr-part2-57').transcriptTranslation.includes('Chẳng phải'), 'lr-part2-57 must preserve negative question');
  assert(byId.get('lr-part2-60').transcriptTranslation.includes('Trang 3'), 'lr-part2-60 must preserve Page 3');
  assert(byId.get('lr-part2-67').transcriptTranslation.includes('Singapore'), 'lr-part2-67 must preserve Singapore');
  assert(byId.get('lr-part2-67').transcriptTranslation.includes('thứ Năm'), 'lr-part2-67 must preserve Thursday');
  assert(byId.get('lr-part2-67').transcriptTranslation.includes('Chẳng phải'), 'lr-part2-67 must preserve negative question');
  assert(byId.get('lr-part2-69').transcriptTranslation.includes('bốn mươi'), 'lr-part2-69 must preserve forty');

  // Verify zero remaining active (missing) Part 2 passages have English-only transcriptTranslation
  const remainingActivePart2EnOnly = lis.filter(r =>
    r.part === 'Part 2' &&
    !(typeof r.editorialStatus === 'string' && r.editorialStatus.trim()) &&
    !viRegex.test(String(r.transcriptTranslation || ''))
  );
  assert.equal(remainingActivePart2EnOnly.length, 0, 'Active missing Part 2 English-only backlog must now be 0');

  // === NON-TARGET IMMUTABLE DIGEST & EXPLICIT EXCLUSIONS ===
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

  for (const [id, exp] of Object.entries(EXPECTED_D1A_SUBSET)) {
    const r = byId.get(id);
    assert(r, `Missing D.1A passage ${id}`);
    assert.equal(r.editorialStatus || 'missing', exp.editorialStatus, `D.1A passage ${id} status mutated`);
    assert.equal(r.transcriptTranslation, exp.transcriptTranslation, `D.1A passage ${id} translation mutated`);
    assert.equal(sha256(Buffer.from(JSON.stringify(r), 'utf8')), exp.sha256, `D.1A passage ${id} hash mutated`);
  }

  // === MANIFEST INTEGRITY & PROTECTED MEDIA ===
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

  // === RUNTIME RELEASE ELIGIBILITY & REVIEW BANK UNCHANGED ===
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
      const k = 'listening:lr-part2-51:q0';
      recordQuestionReview(k, {
        kind: 'listening',
        sourceId: 'lr-part2-51',
        prompt: 'Choose the best response:',
        choices: ['At six-thirty from the main lobby.', 'About forty minutes.', "Yes, it's complimentary."],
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
    d1aVerified: Object.keys(EXPECTED_D1A_SUBSET).length,
    remainingActivePart2EnOnly: remainingActivePart2EnOnly.length,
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
  console.error('PHASE_6C_3_4_1B_WAVE_D1B_FAIL', err);
  process.exit(1);
});
