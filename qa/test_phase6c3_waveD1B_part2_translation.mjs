import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const D2_TARGET_PASSAGE_IDS = new Set(["lr-part2-31","lr-part2-32","lr-part2-33","lr-part2-34","lr-part2-35","lr-part2-36","lr-part2-37","lr-part2-38","lr-part2-39","lr-part2-40","lr-part3-51","lr-part3-52","lr-part3-53","lr-part3-54","lr-part3-55","lr-part3-56","lr-part3-57","lr-part4-41","lr-part4-42","lr-part4-43","lr-part4-44","lr-part4-45","lr-part4-46","lr-part2-41","lr-part2-42","lr-part2-43","lr-part2-44","lr-part2-45","lr-part2-46","lr-part2-47","lr-part2-48","lr-part2-49","lr-part2-50","lr-part3-58","lr-part3-59","lr-part3-60","lr-part3-61","lr-part3-62","lr-part3-63","lr-part3-64","lr-part3-65","lr-part4-47","lr-part4-48","lr-part4-49","lr-part4-50","lr-part4-51","lr-part4-52","lr-part4-53","lr-part2-51","lr-part2-52","lr-part2-53","lr-part2-54","lr-part2-55","lr-part2-57","lr-part2-58","lr-part2-59","lr-part2-60","lr-part3-66","lr-part3-67","lr-part3-68","lr-part3-69","lr-part3-70","lr-part3-71","lr-part3-72","lr-part3-73","lr-part4-54","lr-part4-55","lr-part4-56","lr-part4-57","lr-part4-58","lr-part4-59","lr-part4-60","lr-part2-61","lr-part2-62","lr-part2-63","lr-part2-64","lr-part2-65","lr-part2-66","lr-part2-67","lr-part2-68","lr-part2-69","lr-part2-70","lr-part3-74","lr-part3-75","lr-part3-76","lr-part3-77","lr-part3-78","lr-part3-79","lr-part3-80","lr-part3-81","lr-part4-61","lr-part4-62","lr-part4-63","lr-part4-64","lr-part4-65","lr-part4-66","lr-part4-67","lr-part2-550-02","lr-part2-550-03","lr-part2-550-04","lr-part2-550-05","lr-part2-550-06","lr-part2-550-07","lr-part2-550-08","lr-part2-550-09","lr-part2-550-10","lr-part2-550-11","lr-part2-550-12","lr-part3-550-01","lr-part3-550-02","lr-part3-550-03","lr-part3-550-04","lr-part3-550-05","lr-part3-550-06","lr-part3-550-07","lr-part3-550-08","lr-part3-550-09","lr-part3-550-10","lr-part4-550-01","lr-part4-550-02","lr-part4-550-03","lr-part4-550-05","lr-part4-550-06","lr-part4-550-07","lr-part4-550-08"]);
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
const NON_TARGET_COUNT = 158;
const EXPECTED_NON_TARGET_DIGEST = "265cefb4dbd6268b843adf61d2d1da9dbd60613429666cfc288ef50542b75cb6";
const EXPECTED_MANIFEST_SHA1 = "4cae3f84a52b658cce25d2c8868cea9659c1dda3";

const EXPECTED_TARGETS = {
  "lr-part2-51": {
    "sourceSegmentText": "When does the morning shuttle to the airport depart?",
    "beforeTranslation": "When does the morning shuttle to the airport depart?",
    "afterTranslation": "Xe trung chuyển buổi sáng ra sân bay khởi hành khi nào?",
    "question": "Choose the best response:",
    "choices": [
      "At six-thirty from the main lobby.",
      "About forty minutes.",
      "Yes, it's complimentary."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: When does the morning shuttle to the air",
    "restSha256": "ea6579720b54caf15a8e11c50f58b9d33543ee49aebca7684f354d6c0e4872e1"
  },
  "lr-part2-52": {
    "sourceSegmentText": "Where should I put the signed purchase orders?",
    "beforeTranslation": "Where should I put the signed purchase orders?",
    "afterTranslation": "Tôi nên đặt các đơn đặt hàng đã ký ở đâu?",
    "question": "Choose the best response:",
    "choices": [
      "In the blue tray on my desk.",
      "Before five o'clock.",
      "We ordered fifty units."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Where should I put the signed purchase o",
    "restSha256": "f023a6ce990691bf29cc86c9c64358947ce870341aca54e7dfa4425078a012ac"
  },
  "lr-part2-53": {
    "sourceSegmentText": "Who approved the new travel reimbursement policy?",
    "beforeTranslation": "Who approved the new travel reimbursement policy?",
    "afterTranslation": "Ai đã phê duyệt chính sách hoàn trả chi phí công tác mới?",
    "question": "Choose the best response:",
    "choices": [
      "The Chief Financial Officer did.",
      "Effective next month.",
      "Yes, all receipts are needed."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Who approved the new travel reimbursemen",
    "restSha256": "ad58cf98f4693b09792765d4c4587dd4d1916f7787fff4786dd123849f24cdcd"
  },
  "lr-part2-54": {
    "sourceSegmentText": "Would you like me to reserve a larger conference room?",
    "beforeTranslation": "Would you like me to reserve a larger conference room?",
    "afterTranslation": "Bạn có muốn tôi đặt một phòng hội nghị lớn hơn không?",
    "question": "Choose the best response:",
    "choices": [
      "Yes, please—we have twenty guests.",
      "The agenda was emailed.",
      "At ten-fifteen."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Would you like me to reserve a larger co",
    "restSha256": "8a396cdd6e514020b7f5a7005f6a5f7624c0066d7fce1bf66d32718247d60fa6"
  },
  "lr-part2-55": {
    "sourceSegmentText": "Why was the product launch pushed back to May?",
    "beforeTranslation": "Why was the product launch pushed back to May?",
    "afterTranslation": "Tại sao lễ ra mắt sản phẩm bị lùi sang tháng Năm?",
    "question": "Choose the best response:",
    "choices": [
      "Packaging tests took longer than expected.",
      "In Singapore and Tokyo.",
      "Around two thousand units."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Why was the product launch pushed back t",
    "restSha256": "0ab088218e96920a39a4f416dac1c11885565737d65375dfef9653af043bc806"
  },
  "lr-part2-57": {
    "sourceSegmentText": "Didn't the technician already inspect the elevator?",
    "beforeTranslation": "Didn't the technician already inspect the elevator?",
    "afterTranslation": "Chẳng phải kỹ thuật viên đã kiểm tra thang máy rồi sao?",
    "question": "Choose the best response:",
    "choices": [
      "Actually, he's coming tomorrow morning.",
      "On the fourth floor.",
      "Yes, the stairs are open."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Didn't the technician already inspect th",
    "restSha256": "083d6a1938074b1861c084068f34bcc149f68156e810b61e6ccd274b156c5e1e"
  },
  "lr-part2-58": {
    "sourceSegmentText": "Should we ship the samples by sea or by air?",
    "beforeTranslation": "Should we ship the samples by sea or by air?",
    "afterTranslation": "Chúng ta nên gửi hàng mẫu bằng đường biển hay đường hàng không?",
    "question": "Choose the best response:",
    "choices": [
      "Send them by air so they arrive Friday.",
      "Yes, we shipped them.",
      "To the Berlin office."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Should we ship the samples by sea or by ",
    "restSha256": "5279299d0fc0098fe25b3f5bd7ad54772cf0a394a6a94e9b14a89dbaa41180fc"
  },
  "lr-part2-59": {
    "sourceSegmentText": "Have you heard whether our booth location changed?",
    "beforeTranslation": "Have you heard whether our booth location changed?",
    "afterTranslation": "Bạn đã nghe tin vị trí gian hàng của chúng ta có thay đổi không?",
    "question": "Choose the best response:",
    "choices": [
      "Yes, we moved to Hall B.",
      "For three days.",
      "It's an annual expo."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Have you heard whether our booth locatio",
    "restSha256": "61897bee0e251c1b787b1672c921c51866871cb84bb37025fe7423ece0d57f41"
  },
  "lr-part2-60": {
    "sourceSegmentText": "Could you double-check the totals on Page 3?",
    "beforeTranslation": "Could you double-check the totals on Page 3?",
    "afterTranslation": "Bạn có thể kiểm tra lại các số tổng ở Trang 3 được không?",
    "question": "Choose the best response:",
    "choices": [
      "Sure, I'll look at them right after lunch.",
      "I printed three pages.",
      "No, the printer is working."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Could you double-check the totals on Pag",
    "restSha256": "878eb9d5ebbeffb47cfa595ff3da0a3100983dbb9b9766f93c7e9cd755f4795d"
  },
  "lr-part2-61": {
    "sourceSegmentText": "When did the new quality inspector start?",
    "beforeTranslation": "When did the new quality inspector start?",
    "afterTranslation": "Nhân viên kiểm tra chất lượng mới bắt đầu làm việc từ khi nào?",
    "question": "Choose the best response:",
    "choices": [
      "Last Monday morning.",
      "In Building 3.",
      "Yes, she inspected it."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: When did the new quality inspector start",
    "restSha256": "d8d478af97473ce0c9092863b1d8e83abf5dc8cd6216552648e8ffed6c6cdc93"
  },
  "lr-part2-62": {
    "sourceSegmentText": "Where is the nearest pharmacy to the hotel?",
    "beforeTranslation": "Where is the nearest pharmacy to the hotel?",
    "afterTranslation": "Hiệu thuốc gần khách sạn nhất nằm ở đâu?",
    "question": "Choose the best response:",
    "choices": [
      "Just two blocks down on Oak Street.",
      "Open until nine.",
      "I picked up medicine."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Where is the nearest pharmacy to the hot",
    "restSha256": "0f19f9c68d2082ea1824349e9b64c44b4c80284a30d02695bc658a3f96ff7467"
  },
  "lr-part2-63": {
    "sourceSegmentText": "Who will chair tomorrow's budget committee?",
    "beforeTranslation": "Who will chair tomorrow's budget committee?",
    "afterTranslation": "Ai sẽ chủ trì ủy ban ngân sách ngày mai?",
    "question": "Choose the best response:",
    "choices": [
      "Ms. Alvarez is leading it.",
      "At ten o'clock.",
      "In Conference Room A."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Who will chair tomorrow's budget committ",
    "restSha256": "ab08335a07de8de0a71c40f48dd6f7d4810f314fecdd2068703e9b72d6f9e2e7"
  },
  "lr-part2-64": {
    "sourceSegmentText": "Would you like me to forward the revised floor plan?",
    "beforeTranslation": "Would you like me to forward the revised floor plan?",
    "afterTranslation": "Bạn có muốn tôi chuyển tiếp sơ đồ mặt bằng đã chỉnh sửa không?",
    "question": "Choose the best response:",
    "choices": [
      "Yes, please send it to my inbox.",
      "The office is on Floor 4.",
      "No, I moved yesterday."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Would you like me to forward the revised",
    "restSha256": "d4be545cf253cd656cc24a315e468f46698854a15c3bae22f05cdfbbe8dfbae8"
  },
  "lr-part2-65": {
    "sourceSegmentText": "Why didn't the printer receive my document?",
    "beforeTranslation": "Why didn't the printer receive my document?",
    "afterTranslation": "Tại sao máy in không nhận được tài liệu của tôi?",
    "question": "Choose the best response:",
    "choices": [
      "Check if you're on the guest Wi-Fi.",
      "Twenty pages.",
      "Next to the break room."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Why didn't the printer receive my docume",
    "restSha256": "8daeb128d27b8aff0ff417fb902c32840c87004c321c0df4a2e6ebbf7b27b57b"
  },
  "lr-part2-66": {
    "sourceSegmentText": "How soon can the lab deliver the test report?",
    "beforeTranslation": "How soon can the lab deliver the test report?",
    "afterTranslation": "Phòng thí nghiệm có thể giao báo cáo kiểm nghiệm sớm nhất khi nào?",
    "question": "Choose the best response:",
    "choices": [
      "By three o'clock this afternoon.",
      "About fifty dollars.",
      "At the main clinic."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: How soon can the lab deliver the test re",
    "restSha256": "25054f4e00baf2da0721f6fc348c49607cf4b9c6e828636049d8a0b391260f86"
  },
  "lr-part2-67": {
    "sourceSegmentText": "Aren't you flying to Singapore this Thursday?",
    "beforeTranslation": "Aren't you flying to Singapore this Thursday?",
    "afterTranslation": "Chẳng phải thứ Năm này bạn sẽ bay sang Singapore sao?",
    "question": "Choose the best response:",
    "choices": [
      "Actually, my trip was moved to Friday.",
      "Yes, Seat 12A.",
      "At Terminal 2."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Aren't you flying to Singapore this Thur",
    "restSha256": "9ba6080edb318dd9d68662875e431e5a483e1fff10421d8707f2dd52b6a347ea"
  },
  "lr-part2-68": {
    "sourceSegmentText": "Should we order boxed lunches or a buffet?",
    "beforeTranslation": "Should we order boxed lunches or a buffet?",
    "afterTranslation": "Chúng ta nên đặt cơm hộp hay tiệc buffet?",
    "question": "Choose the best response:",
    "choices": [
      "Boxed lunches are easier to distribute.",
      "Yes, for thirty people.",
      "At twelve-thirty."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Should we order boxed lunches or a buffe",
    "restSha256": "357b56c371545e58a1e379a10a1c8b8d777fb934fa5757a3c7e39945ba72d718"
  },
  "lr-part2-69": {
    "sourceSegmentText": "Have all forty badges been printed yet?",
    "beforeTranslation": "Have all forty badges been printed yet?",
    "afterTranslation": "Tất cả bốn mươi thẻ tên đã được in xong chưa?",
    "question": "Choose the best response:",
    "choices": [
      "Only five left to go.",
      "On thick cardstock.",
      "Yes, at the expo."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Have all forty badges been printed yet?",
    "restSha256": "d4e4620257109ff0a050e18b9a1bf506ccdb04182e59cd291dbb71754dfb415f"
  },
  "lr-part2-70": {
    "sourceSegmentText": "Could you lock the supply closet before leaving?",
    "beforeTranslation": "Could you lock the supply closet before leaving?",
    "afterTranslation": "Bạn có thể khóa tủ vật tư trước khi rời đi không?",
    "question": "Choose the best response:",
    "choices": [
      "Sure, I have the spare key right here.",
      "Every Friday afternoon.",
      "No, it's already ordered."
    ],
    "answerIndex": 0,
    "title": "Part 2 Q&A: Could you lock the supply closet before ",
    "restSha256": "177c507366eb51d9bedac4905b68a80a556223a435c087f041b566c6af8f7cdd"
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
    "sha256": "b6d18b3c453468ab62ba0469c2acd640811be98e0260e289b310fe1064ff1f4d"
  },
  "lr-part2-32": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tôi nên cất hộp mực máy in dự phòng ở đâu?",
    "sha256": "37aa618c764d054bfb40839ddfb1ccc36f4ce0a4f2b9d07c6a1350ec3b6e5f78"
  },
  "lr-part2-33": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Ai sẽ chủ trì buổi phổ biến an toàn buổi sáng?",
    "sha256": "cc0626aad8e88936a42fc97dfcce4193579f5b334fcd1691a9faa9800668112a"
  },
  "lr-part2-34": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Bạn có muốn tôi in các bản sao chương trình cuộc họp không?",
    "sha256": "8469ae53b8239ca405d5abc474ed580762a5eb1f2422a09b8e6615aa0e06ddc6"
  },
  "lr-part2-35": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tại sao lô hàng vận chuyển bị chậm trễ?",
    "sha256": "f385ab2fd9285ec7df50e878e0d0770d0a9628973f58f40deeb2f86f0aedabf1"
  },
  "lr-part2-36": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tàu tốc hành mất bao lâu để đến khu trung tâm?",
    "sha256": "6e645afd3c72900b312d6ad082b5acef1a8ac78e827fee1726b4a82cfc9a307f"
  },
  "lr-part2-37": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Chẳng phải ông Kim đã ký gia hạn hợp đồng thuê rồi sao?",
    "sha256": "178b803a70da3f94a5f75d9810f72731735662987d8992a71d9bfbb426daee20"
  },
  "lr-part2-38": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Chúng ta nên đặt hội trường lớn hay phòng hội thảo?",
    "sha256": "fcf01ddbde51a5e924898842f774864af2153966c4cb87172661cc77ba952b99"
  },
  "lr-part2-39": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Các thẻ an ninh mới đã được chuyển đến chưa?",
    "sha256": "c252e46a6571881d5a8eb7e0affe40df2ce932aea967d0696a94cab9a75b1304"
  },
  "lr-part2-40": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Bạn có thể kiểm tra xem máy chiếu có đang hoạt động không?",
    "sha256": "3841deaf28d6d04799a61806acbb742f78f79f567a9a7a45bcd52f9020326645"
  },
  "lr-part2-41": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Ai phụ trách việc đặt mua văn phòng phẩm?",
    "sha256": "c4c90cab3fe3de717a158b455d896c37272983b509bdc1d382295bc24fccd899"
  },
  "lr-part2-42": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Các máy quét mã vạch mới có giá bao nhiêu?",
    "sha256": "abfba1d8d23e5c767540ce2b4dca367bd77c278d3bc1aaea09a82e52aaeb2466"
  },
  "lr-part2-43": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Chuyến bay đi Tokyo khởi hành từ cổng nào?",
    "sha256": "b031416ad300478cbfb47b45313006dfa2b2804779399a43aaed97154ac306c3"
  },
  "lr-part2-44": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Bạn thích cà phê hay trà xanh hơn?",
    "sha256": "33c518c0bf3338ade0cce05eac0b6d12aacfa6fc53379857f70ad142bca5dc95"
  },
  "lr-part2-45": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Khi nào bản ngân sách sửa đổi sẽ sẵn sàng?",
    "sha256": "ddb2b7e9e0884fdcdd6bcb6dbe9f5495a174b6989a9d79bc9f62afab70f6fa7b"
  },
  "lr-part2-46": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tại sao bãi đỗ xe phía bắc hôm nay đóng cửa?",
    "sha256": "700b06e50b4c179ab857dd249a37bb1744a027e8d2caadbd7a84759e5303e59f"
  },
  "lr-part2-47": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Khách hàng vẫn chưa ký hợp đồng sao?",
    "sha256": "c1685de16636d9a1c91f599f6864ed7c748a693db4671c5bf7e7737b1413fbbc"
  },
  "lr-part2-48": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Bạn có thể gửi cho tôi đường liên kết đến thư mục dùng chung được không?",
    "sha256": "81f608f824797ca8b0d8900ee769ad7f688ab55812e70ec80e6231e67e77aeb0"
  },
  "lr-part2-49": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Chúng ta sao lưu cơ sở dữ liệu khách hàng bao lâu một lần?",
    "sha256": "4594b1fef8ef72b131b5028a9f5c59830659b4db5f16b481f384e3f12e952d8a"
  },
  "lr-part2-50": {
    "editorialStatus": "missing",
    "transcriptTranslation": "Tôi có thể đóng dấu xác nhận vé đỗ xe của mình ở đâu?",
    "sha256": "de182ce9aaa20b57b3f50204c984c0ef06cd0b8c0e184b2cf2fe18244fa85ff5"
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
    assert.equal(q.question, exp.question, `${id} q.question mutated after Wave D.2 normalization`);
    assert.equal(q.prompt, undefined, `${id} must not retain legacy q.prompt`);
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
  const nonTargets = lis.filter(p => !(p.id in EXPECTED_TARGETS) && !D2_TARGET_PASSAGE_IDS.has(p.id) && !WS_J_BATCH1_TARGET_IDS.has(p.id) && !WS_J_BATCH2_TARGET_IDS.has(p.id) && !WS_J_BATCH3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id));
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
