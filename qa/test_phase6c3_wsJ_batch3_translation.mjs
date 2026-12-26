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
const EXPECTED_ASSETS_SHA256 = 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1';
const EXPECTED_DATA_AGG_SHA256 = '1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a';

const WS_J_BATCH1_TARGET_IDS = new Set([
  'part3-budget-review', 'part3-interview-arrangement', 'part3-software-upgrade',
  'part4-safety-announcement', 'part4-product-launch',
  'part3-shipping-delay', 'part3-business-trip', 'part3-interview-schedule',
  'part3-invoice-error', 'part3-facility-repair', 'part3-client-presentation',
  'part3-procurement-quotation', 'part3-hotel-reservation', 'part3-marketing-campaign',
  'part3-elevator-maintenance', 'part4-office-announcement', 'part4-conference-update',
  'part4-quarterly-town-hall', 'part4-customer-voicemail', 'part4-warehouse-safety-briefing',
  'part4-training-registration', 'part4-travel-service-update', 'part4-quarterly-inventory-report'
]);

const WS_J_BATCH2_TARGET_IDS = new Set([
  'mega-part3-04', 'lr-part3-05', 'lr-part3-06', 'lr-part3-07', 'lr-part3-08',
  'lr-part4-05', 'lr-part4-06', 'lr-part4-07', 'lr-part4-08', 'lr-part4-09', 'lr-part4-10',
  'lr-part4-11', 'lr-part4-12', 'lr-part4-13', 'lr-part4-14', 'lr-part4-15', 'lr-part4-42'
]);

const WS_F_BATCH1_TARGET_IDS = new Set([
  "lr-part3-51","lr-part3-52","lr-part3-53","lr-part3-54","lr-part3-55","lr-part3-56","lr-part3-57","lr-part3-58",
  "lr-part4-41","lr-part4-42","lr-part4-43","lr-part4-44","lr-part4-45","lr-part4-46","lr-part4-47"
]);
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
const EXPECTED_NON_BATCH123_COUNT = 187;
const EXPECTED_NON_BATCH123_DIGEST = 'fe9f24d04976183a0714f5fe987e7fc5002052c0182a4478056ef5ed2b7fbdcb';

const EXPECTED_TARGETS = {
  'lr-part3-09': {
    idx: 174, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: 'e7b25703978211a4d93ad2251d17ab601ea2514d7adfe2785e986a0324241ea4',
    ttSha256: '350d043593ce1a09dad12a41cab8850a325bf462b1c30e78627a4dc66a96c299',
    expectedText: "Nữ: Mark ơi, hai máy quét mã vạch cầm tay của chúng ta không đồng bộ được với ứng dụng quản lý tồn kho.\nNam: Để tôi kiểm tra — ồ, chúng vẫn đang chạy phần mềm hệ thống từ tháng trước; tôi sẽ cắm chúng vào đế sạc và đẩy bản cập nhật lên.\nNữ: Việc đó sẽ mất bao lâu vậy; 20 phút nữa xe tải buổi chiều của chúng ta sẽ tới rồi?\nNam: Chỉ khoảng năm phút thôi; chị sẽ có lại máy từ rất sớm trước khi xe tải vào bến.",
    mustInclude: ['Mark', 'mã vạch cầm tay', 'tháng trước', 'đế sạc', 'năm phút', '20 phút'],
    forbidden: ['app kho', '20 phút nữa. -']
  },
  'lr-part3-10': {
    idx: 187, part: 'Part 3', segCount: 3, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman'],
    restSha256: '384eff4404804d7d7e86f958cba649a67a90ed223a1f2a9be8f9e4b92856069e',
    ttSha256: '50fd51c4ee85fc2674d7a75f8f0142fad20d01d922f2d4e5f659e002773c954f',
    expectedText: "Nữ: Với đợt kiểm toán cuối năm bắt đầu vào thứ Hai tới, nhóm kế toán của chúng ta thực sự đang thiếu nhân lực.\nNam: Tôi đồng ý; chúng ta có nên yêu cầu một trợ lý thời vụ qua công ty BrightStaff Agency trong hai tuần không?\nNữ: Ý kiến hay đấy; hãy yêu cầu người có kinh nghiệm sử dụng QuickBooks để họ có thể bắt đầu làm việc ngay lập tức.",
    mustInclude: ['thứ Hai tới', 'Tôi đồng ý', 'BrightStaff Agency', 'hai tuần', 'QuickBooks', 'ngay lập tức'],
    forbidden: ['BrightStaff 2 tuần']
  },
  'lr-part3-11': {
    idx: 188, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: 'ae809c21e24be24e0083f8ed66147627a814fba7367a3f276626939bfa1d79a4',
    ttSha256: '711019687ee851bc4c1dbe80c217601b5618a5fb1872ff881bc66f608fb4de75',
    expectedText: "Nam: Chào Elena, phòng họp ở tầng năm hôm nay cảm thấy rất nóng.\nNữ: Vậy sao, để tôi kiểm tra cài đặt bộ điều nhiệt xem — ồ, có ai đó đã chuyển nó sang chế độ chỉ chạy quạt thay vì làm lạnh rồi.\nNam: Thảo nào; chúng ta có thể hạ nhiệt độ xuống 22 độ trước cuộc họp với khách hàng lúc 2 giờ chiều được không?\nNữ: Xong ngay; phòng sẽ mát xuống trong vòng mười phút nữa.",
    mustInclude: ['Elena', 'tầng năm', 'Vậy sao', 'bộ điều nhiệt', 'chỉ chạy quạt', '22 độ', '2 giờ chiều', 'mười phút'],
    forbidden: ['tầng 5']
  },
  'lr-part3-13': {
    idx: 190, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: '7ef3b5446b676490d09770484018ceeb822ee0b03f87c4cf0ae91c1f8bc09ffe',
    ttSha256: 'c85368da45449ee6f910c2573c3344374117214b6588a5f2e18fa9011e30f7f0',
    expectedText: "Nam: Chào Maya, sáng mai tôi cần vận chuyển bốn gian hàng trưng bày đến Trung tâm Hội nghị Harbor.\nNữ: Xe tải giao hàng nhỏ của chúng ta đang ở xưởng để bảo dưỡng lốp, nên anh sẽ cần đặt chiếc xe tải chở hàng lớn hơn.\nNam: Được rồi, tôi đến đâu để lấy chìa khóa vậy?\nNữ: Anh hãy ghi nhận lượt đặt xe trên cổng Fleet Portal, rồi bộ phận Bảo vệ sẽ giao chìa khóa cho anh tại Cổng 1.",
    mustInclude: ['Maya', 'bốn gian hàng', 'Trung tâm Hội nghị Harbor', 'bảo dưỡng lốp', 'chìa khóa', 'Fleet Portal', 'Cổng 1'],
    forbidden: ['4 gian hàng']
  },
  'lr-part3-14': {
    idx: 191, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: '934ba3476ec34c3d78979644318270f39986f753c5ac71240a7d56b56597ea3f',
    ttSha256: '46e5650b1e2040869d6fc82af2243d454c006336a84dfcd728535effc1c5397b',
    expectedText: "Nữ: Khách hàng đang gọi đến báo rằng mã khuyến mãi 'SPRING20' của chúng ta không áp dụng được ở bước thanh toán.\nNam: Để tôi kiểm tra bảng điều khiển quản trị xem — à, quy tắc giảm giá đã vô tình bị cài đặt loại trừ các mặt hàng giảm giá, trong khi biểu ngữ của chúng ta lại ghi áp dụng toàn trang.\nNữ: Anh có thể cập nhật lại quy tắc đó ngay lập tức không?\nNam: Được rồi, tôi vừa kích hoạt áp dụng toàn trang xong; chị tải lại trang là mã sẽ hoạt động ngay bây giờ.",
    mustInclude: ['SPRING20', 'bảng điều khiển quản trị', 'loại trừ các mặt hàng giảm giá', 'toàn trang', 'ngay lập tức', 'tải lại trang'],
    forbidden: ['tải lại trang là chạy']
  },
  'lr-part4-44': {
    idx: 227, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '03d535407aff7c5051d42e606279633aeb8f73e7a37081ab7a874bda57138bb2',
    ttSha256: 'c68bd9c8d06a9e52c4d1a12bb154122452f48f39accf987be6c8c096152516d9',
    expectedText: "Chào mừng mọi người đến với Vườn Bách thảo Riverfront. Chuyến tham quan đi bộ có hướng dẫn viên của chúng tôi kéo dài 90 phút và đi qua nhà kính trồng lan, hồ cá koi Nhật Bản và khu vườn bậc thang trồng thảo dược. Việc chụp ảnh có đèn flash được phép ở khu vực ngoài trời, mặc dù chân máy ảnh không được phép mang vào bên trong nhà kính. Nhà vệ sinh và quán cà phê nằm ngay cạnh cửa hàng quà tặng, nơi chuyến tham quan của chúng ta sẽ kết thúc.",
    mustInclude: ['Riverfront', '90 phút', 'hồ cá koi', 'đèn flash', 'ngoài trời', 'chân máy ảnh', 'nhà kính', 'cửa hàng quà tặng'],
    forbidden: ['Được chụp ảnh ngoài trời nhưng']
  },
  'lr-part4-45': {
    idx: 228, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: 'da0611b6a8486103706c3e27a8aa98068876abc4b1d8f4c05c7f079df9546896',
    ttSha256: '99c4d203aeabc49fcf7df0ed7ca99695151fc8cb89c59bd48d39471fd3135ecb',
    expectedText: "Bạn đang cần in nhanh bìa kẹp tài liệu thuyết trình hay băng rôn? SwiftPrint hiện đảm bảo nhận hàng trong ngày đối với mọi đơn hàng đặt trực tuyến trước 11 giờ sáng. Hãy tải lên tệp PDF của bạn, chọn định lượng giấy và đến nhận hàng tại bất kỳ cửa hàng nào trong sáu địa điểm của chúng tôi trong thành phố sau 4 giờ chiều. Các tài khoản doanh nghiệp lần đầu sử dụng dịch vụ được giảm 25% khi nhập mã khuyến mãi SWIFT25 từ nay đến hết tháng này.",
    mustInclude: ['SwiftPrint', '11 giờ sáng', 'PDF', 'định lượng giấy', 'sáu địa điểm', '4 giờ chiều', '25%', 'SWIFT25'],
    forbidden: ['tại 6 cửa hàng']
  },
  'lr-part4-46': {
    idx: 229, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '4bccb205635ff4b32c2e75dd11104d0b8d1a85018ed235415a63219fda1ac098',
    ttSha256: 'd0155f7477edc8985533bfb75bb4a4ef5f61d6545c0ea85d0481384076ee5b65',
    expectedText: "Xin lưu ý tất cả nhân viên vận hành tại Nhà máy 2: Bắt đầu từ thứ Hai, tất cả các dung môi tẩy rửa phải được cất trả lại vào các tủ thông gió màu vàng tại Khoang số 4 ngay sau mỗi ca làm việc. Tuyệt đối không để các bình chứa không có nhãn mác trên bàn làm việc. Các giám sát viên sẽ tiến hành kiểm tra đột xuất hai lần mỗi tuần, và bất kỳ trường hợp thiếu nhãn mác nào phải được báo cáo ngay cho Văn phòng An toàn theo số máy lẻ 310.",
    mustInclude: ['Nhà máy 2', 'thứ Hai', 'màu vàng', 'Khoang số 4', 'không có nhãn mác', 'hai lần mỗi tuần', 'Văn phòng An toàn', '310'],
    forbidden: ['hai lần một tuần.']
  },
  'lr-part4-47': {
    idx: 248, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: 'f3b39f464b463f424357ec6894476e3e21981ecbb74fd687e16ab7c9b171ce7d',
    ttSha256: '100c486b1ee76edb09a77e996f6cdaf9f212ab014f77c923f0c3891ffdaf981d',
    expectedText: "Xin lưu ý hành khách tại Sân ga số 2. Chuyến tàu Airport Express lúc 9 giờ 15 sáng hiện đang tiến vào ga. Chuyến tàu này chỉ dừng tại Chợ Trung tâm và Nhà ga số 1 trước khi kết thúc hành trình tại Nhà ga số 2. Quý khách vui lòng đứng phía sau vạch an toàn màu vàng cho đến khi cửa tàu mở hoàn toàn, và giữ cho lối đi thông thoáng, không để vali cỡ lớn cản trở.",
    mustInclude: ['Sân ga số 2', 'Airport Express', '9 giờ 15 sáng', 'Chợ Trung tâm', 'Nhà ga số 1', 'Nhà ga số 2', 'vạch an toàn màu vàng', 'mở hoàn toàn', 'vali cỡ lớn'],
    forbidden: ['đứng sau vạch vàng an toàn.']
  },
  'lr-part4-48': {
    idx: 249, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '3379ae7646fbf902faa206dbf425e89db07954c050047e7ef55e21199d886390',
    ttSha256: '606063875a96e83ba4c51c6c13ac08d15894beeb4eec9817d4d0ce15b5723a92',
    expectedText: "Xin chào, tôi là Nadia từ FreshBite Catering gọi cho ông Brooks. Chúng tôi đã nhận được đơn đặt hàng 50 hộp cơm trưa của ông cho buổi hội thảo vào thứ Sáu, nhưng nhà cung cấp của chúng tôi tuần này đã hết cá hồi xông khói. Chúng tôi có thể thay thế 12 hộp cá hồi đó bằng gà nướng thảo mộc hoặc món cuốn rau củ nướng được không? Vui lòng gọi lại cho tôi theo số 555-0184 trước 3 giờ chiều hôm nay.",
    mustInclude: ['Nadia', 'FreshBite Catering', 'Brooks', '50 hộp cơm trưa', 'thứ Sáu', 'cá hồi xông khói', '12 hộp cá hồi', '555-0184', '3 giờ chiều hôm nay'],
    forbidden: ['trước 3h chiều nay nhé']
  },
  'lr-part4-49': {
    idx: 250, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '7968a3d0660ac593cd24bca5d8c293193e902dbabfbc77787e956bbdb5deaaf3',
    ttSha256: 'f539e9fa505efde6f2a1bf2898359cbc19765c5df67b8bafab63e72e3318068a',
    expectedText: "Xin lưu ý quý khách đang mua sắm tại Cửa hàng Bách hóa Horizon: hiện giờ là 9 giờ 45 tối, và cửa hàng chúng tôi sẽ đóng cửa sau 15 phút nữa vào lúc 10 giờ tối. Xin vui lòng mang các sản phẩm quý khách đã chọn đến quầy thu ngân ở tầng trệt. Ngày mai chúng tôi sẽ mở cửa trở lại lúc 9 giờ sáng với sự kiện xả hàng cuối tuần dành cho các thiết bị gia dụng. Cảm ơn quý khách đã mua sắm cùng chúng tôi.",
    mustInclude: ['Horizon', '9 giờ 45 tối', '15 phút', '10 giờ tối', 'tầng trệt', '9 giờ sáng', 'Cảm ơn quý khách đã mua sắm cùng chúng tôi'],
    forbidden: ['xả hàng gia dụng cuối tuần.']
  },
  'lr-part4-50': {
    idx: 251, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '83b6027f2619b9b82a3210e1107e1b233b0819839819c51e4a63e64748b2a3d2',
    ttSha256: 'b8174252f721fd20190654ecfac4664f68ac1cce42f4f099e14d5de5ad572d8b',
    expectedText: "Chào buổi sáng tất cả mọi người. Là một phần trong chương trình nâng cấp phúc lợi thường niên của chúng ta, bắt đầu từ tháng tới, mỗi nhân viên toàn thời gian sẽ nhận được khoản trợ cấp chăm sóc sức khỏe 50 đô la mỗi tháng. Các bạn có thể sử dụng khoản này cho thẻ hội viên phòng tập gym, các lớp học yoga hoặc thiết bị làm việc tại nhà chuẩn công thái học. Chỉ cần tải hóa đơn của bạn lên qua thẻ Phúc lợi (Benefits) trên WorkPortal trước ngày 25 hằng tháng để được hoàn trả tự động qua bảng lương.",
    mustInclude: ['nâng cấp phúc lợi thường niên', 'toàn thời gian', '50 đô la', 'gym', 'yoga', 'WorkPortal', 'ngày 25 hằng tháng', 'hoàn trả tự động qua bảng lương'],
    forbidden: ['$50/tháng']
  },
  'lr-part4-51': {
    idx: 252, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '09405fbf2d1033cbe747944f8da188e051b3816dd55bfc42596c8b161950d04c',
    ttSha256: '207eaf2f7f0f867fb8137128fca687cce83f187e219a47262c116321e323e88f',
    expectedText: "Chào mừng quý khách đến với Phòng trưng bày số 4: Lịch sử Thương mại Hàng hải. Trong tủ kính trưng bày ở chính giữa, quý khách sẽ thấy một chiếc la bàn bằng đồng từ thế kỷ 19 được trục vớt từ một con tàu buôn. Xin lưu ý rằng việc chụp ảnh có đèn flash bị nghiêm cấm nhằm bảo vệ các tấm bản đồ bằng lụa mỏng manh dọc theo bức tường bên trái. Khi tham quan xong tại đây, quý khách hãy đi theo cầu thang bên tay phải xuống khu triển lãm tương tác về xưởng đóng tàu.",
    mustInclude: ['Phòng trưng bày số 4', 'thế kỷ 19', 'tàu buôn', 'đèn flash', 'bản đồ bằng lụa', 'bức tường bên trái', 'cầu thang bên tay phải', 'triển lãm tương tác'],
    forbidden: ['la bàn bằng đồng thế kỷ 19.']
  },
  'lr-part4-52': {
    idx: 253, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '21f2db58e524d75d083b7937de179b85c2f412da6e5862d9b904c6725c5dceb6',
    ttSha256: 'c162ffd14ed8a10c97430ec2e324267e9ff095598a34022e5e1e778d7704a661',
    expectedText: "Đây là thông báo tự động từ bộ phận Công nghệ Thông tin Tập đoàn (Corporate IT). Vào 11 giờ tối thứ Bảy tuần này, chúng tôi sẽ tiến hành nâng cấp cổng đăng nhập một lần. Khi đăng nhập vào sáng thứ Hai, bạn sẽ được nhắc tạo một mật khẩu mới gồm 12 ký tự có chứa ít nhất một ký hiệu đặc biệt. Các mật khẩu đã sử dụng trong vòng một năm qua sẽ không thể dùng lại. Nếu tài khoản bị khóa, hãy gọi đến bàn hỗ trợ IT theo số máy lẻ 100.",
    mustInclude: ['Corporate IT', '11 giờ tối thứ Bảy', 'thứ Hai', '12 ký tự', 'ký hiệu đặc biệt', 'một năm qua', '100'],
    forbidden: ['không dùng lại mật khẩu trong 1 năm qua.']
  },
  'lr-part4-53': {
    idx: 254, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '93b11cc5a1e1ab4291d60230c33d7bfe8b0aa03cb96f09c62d5c994d14ea6298',
    ttSha256: '8703830c18e8735892c15155f1f7edbaa5cc27ec6deeb6b4ff807790fe3b0909',
    expectedText: "Chào mừng quý khách đến với Nhà máy Lắp ráp của Zenith Motors. Trước khi bước vào khu vực sàn nhà xưởng, xin vui lòng đeo kính bảo hộ và mặc áo gi-lê phản quang được cung cấp sẵn tại giá treo. Luôn đi bên trong các làn đường màu xanh lá dành cho người đi bộ và giữ tay tránh xa các băng chuyền đang chuyển động. Chuyến tham quan của chúng ta sẽ kéo dài 40 phút và kết thúc tại Phòng trưng bày Đổi mới, nơi quý khách có thể trải nghiệm thử mẫu xe điện mới nhất của chúng tôi.",
    mustInclude: ['Zenith Motors', 'kính bảo hộ', 'giá treo', 'làn đường màu xanh lá', 'băng chuyền đang chuyển động', '40 phút', 'Phòng trưng bày Đổi mới', 'mẫu xe điện mới nhất'],
    forbidden: ['tại Phòng trưng bày Đổi mới.']
  },
  'lr-part4-54': {
    idx: 273, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '0c653fc887750cb07a0c73c1d0212cab7f18d743c57530ea2ea9f5b5ef1dc8c5',
    ttSha256: 'e6fc50c7fe969c5a9cc516323fcf881ec16c4a7a3572a355dcafa0b6de8aa47f',
    expectedText: "Chào mừng quý khách lên chuyến phà tốc hành Harbor Express lúc 10 giờ 30 sáng đi Đảo Bắc. Chuyến vượt biển của chúng ta mất 25 phút. Áo phao được cất giữ bên dưới mỗi hàng ghế dài, đồng thời cà phê nóng và đồ ăn nhẹ có bán tại quầy ở boong trên. Xin vui lòng tiếp tục ngồi yên tại chỗ cho đến khi thủy thủ đoàn cố định xong cầu dẫn hành khách tại Bến Bắc (North Pier).",
    mustInclude: ['10 giờ 30 sáng', 'Harbor Express', 'Đảo Bắc', '25 phút', 'Áo phao', 'boong trên', 'cầu dẫn hành khách', 'North Pier'],
    forbidden: ['cố định cầu dẫn.']
  },
  'lr-part4-55': {
    idx: 274, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '4b74acde7a709f1cbaee899e16a300c84b83366eeb6f1113a36562a4ce3fca97',
    ttSha256: '07ada4d36326717277648e9396ea3812a01a9805022fc5cbc4340f99c5308faa',
    expectedText: "Xin chào, đây là lời nhắc lịch hẹn từ Phòng khám Nha khoa Oakwood gửi tới cô Taylor. Cô có lịch khám kiểm tra định kỳ vào ngày mai, thứ Tư lúc 2 giờ 30 chiều với bác sĩ Nguyễn. Vui lòng đến sớm mười phút để cập nhật biểu mẫu bảo hiểm của cô, và nhớ mang theo giấy tờ tùy thân có ảnh. Nếu cô cần đổi lịch hẹn, vui lòng gọi số 555-0166 trước 5 giờ chiều hôm nay.",
    mustInclude: ['Oakwood', 'Taylor', 'thứ Tư', '2 giờ 30 chiều', 'bác sĩ Nguyễn', 'mười phút', 'giấy tờ tùy thân có ảnh', '555-0166', '5 giờ chiều hôm nay'],
    forbidden: ['BS. Nguyễn']
  }
};

function loadRuntimePairFn() {
  const src = fs.readFileSync('assets/js/modules/content.js', 'utf8');
  const start = src.indexOf('function pairTranscriptTranslations(');
  const end = src.indexOf('export async function listeningLoad()', start);
  assert(start >= 0 && end > start, 'Could not locate pairTranscriptTranslations in content.js');
  const fnBody = src.slice(start, end);
  return new Function(`${fnBody}\nreturn pairTranscriptTranslations;`)();
}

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
  const pairTranscriptTranslations = loadRuntimePairFn();
  const lisBuf = fs.readFileSync('data/listening/listening-library.json');
  const lis = JSON.parse(lisBuf.toString('utf8')).listening || [];

  const targetIds = Object.keys(EXPECTED_TARGETS);
  assert.equal(targetIds.length, 17);
  assert.equal(new Set(targetIds).size, 17);

  const viRegex = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

  let p3Count = 0;
  let p4Count = 0;
  let totalTargetSegments = 0;
  let totalTargetQuestions = 0;
  let totalMockFalseOnTargets = 0;
  let totalEngChars = 0;
  let totalViChars = 0;

  for (const id of targetIds) {
    const exp = EXPECTED_TARGETS[id];
    const matches = lis.filter(x => x.id === id);
    assert.equal(matches.length, 1, `Expected single occurrence of ${id}, got ${matches.length}`);
    const idx = lis.findIndex(x => x.id === id);
    assert.equal(idx, exp.idx, `${id} passage index moved (${idx} !== ${exp.idx})`);

    const p = matches[0];
    assert.equal(p.part, exp.part, `${id} part changed`);
    assert.equal(p.editorialStatus, undefined, `${id} must remain missing (unset editorialStatus)`);
    assert.equal(p.mockEligible, undefined, `${id} passage mockEligible mutated`);

    if (p.part === 'Part 3') p3Count++;
    else if (p.part === 'Part 4') p4Count++;

    const segs = p.segments || [];
    assert.equal(segs.length, exp.segCount, `${id} segment count changed`);
    assert.deepEqual(segs.map(s => s.speaker), exp.speakers, `${id} speaker labels changed`);
    totalTargetSegments += segs.length;

    const qs = p.questions || [];
    assert.equal(qs.length, exp.qCount, `${id} question count changed`);
    const mockFalse = qs.filter(q => q.mockEligible === false).length;
    assert.equal(mockFalse, exp.mockFalse, `${id} mockEligible:false count changed`);
    totalTargetQuestions += qs.length;
    totalMockFalseOnTargets += mockFalse;

    const rest = {};
    for (const [k, v] of Object.entries(p)) {
      if (k !== 'transcriptTranslation') rest[k] = v;
    }
    assert.equal(sha256(Buffer.from(JSON.stringify(rest), 'utf8')), exp.restSha256, `${id} non-translation property mutated`);

    const tt = String(p.transcriptTranslation || '').trim();
    assert(tt.length > 0, `${id} missing transcriptTranslation`);
    assert(viRegex.test(tt), `${id} missing Vietnamese diacritics`);
    assert.equal(p.transcriptTranslation, exp.expectedText, `${id} exact authorized translation mismatch`);
    assert.equal(sha256(Buffer.from(p.transcriptTranslation, 'utf8')), exp.ttSha256, `${id} transcriptTranslation hash mismatch`);

    const engLen = segs.map(s => s.text || '').join(' ').length;
    totalEngChars += engLen;
    totalViChars += tt.length;

    for (const f of exp.forbidden) {
      assert(!tt.includes(f), `${id} retained forbidden phrase: ${f}`);
    }
    for (const reqStr of exp.mustInclude) {
      assert(tt.includes(reqStr), `${id} missing required factual entity/detail: ${reqStr}`);
    }

    const paired = pairTranscriptTranslations(segs, tt);
    assert.equal(paired.length, segs.length, `${id} pairTranscriptTranslations length mismatch`);
    if (segs.length > 1) {
      const splitCount = tt.split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(Boolean).length;
      assert.equal(splitCount, segs.length, `${id} did not use clean sentence-per-segment alignment`);
    }
    for (let i = 0; i < segs.length; i++) {
      assert(paired[i] && paired[i].trim().length > 20, `${id} segment ${i + 1} paired translation missing or too short`);
      assert(viRegex.test(paired[i]), `${id} segment ${i + 1} missing Vietnamese text`);
      if (p.part === 'Part 3') {
        const expectedPrefix = segs[i].speaker === 'Man' ? 'Nam:' : 'Nữ:';
        assert(paired[i].startsWith(expectedPrefix), `${id} segment ${i + 1} speaker prefix mismatch (${expectedPrefix})`);
      }
    }
  }
  assert.equal(p3Count, 5);
  assert.equal(p4Count, 12);
  assert.equal(totalTargetSegments, 31);
  assert.equal(totalTargetQuestions, 51);
  assert.equal(totalMockFalseOnTargets, 0);
  assert.equal(totalEngChars, 5597);

  // Global counts & immutability of all 280 non-(Batch 1/2/3) passages
  assert.equal(lis.length, 337);
  let totalQ = 0, totalSeg = 0, qOnly = 0, pOnly = 0, hasQId = 0, missingQId = 0;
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
    }
  }
  assert.equal(totalQ, 710);
  assert.equal(totalSeg, 647);
  assert.equal(qOnly, 705);
  assert.equal(pOnly, 5);
  assert.equal(hasQId, 46);
  assert.equal(missingQId, 664);
  assert.deepEqual(counts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });

  const targetSet = new Set(targetIds);
  const nonBatch123 = lis.filter(p => !targetSet.has(p.id) && !WS_J_BATCH1_TARGET_IDS.has(p.id) && !WS_J_BATCH2_TARGET_IDS.has(p.id) && !WS_F_BATCH1_TARGET_IDS.has(p.id) && !WS_F_BATCH2_TARGET_IDS.has(p.id) && !WS_F_BATCH3_TARGET_IDS.has(p.id) && !WS_F_BATCH4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonBatch123.length, EXPECTED_NON_BATCH123_COUNT);
  assert.equal(
    sha256(Buffer.from(nonBatch123.map(p => JSON.stringify(p)).join('\n'), 'utf8')),
    EXPECTED_NON_BATCH123_DIGEST,
    'Non-(Batch 1/2/3) Listening passages mutated'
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
      const loadedTargets = ids.filter(id => lib.some(p => p.id === id && typeof p.transcriptTranslation === 'string' && p.transcriptTranslation.length > 200)).length;
      return {
        allowlist: [...LISTENING_RELEASE_STATUSES].sort(),
        eligibleCount: lib.filter(isListeningReleaseEligible).length,
        loadedTargets
      };
    }, targetIds);

    assert.deepEqual(rtCheck.allowlist, ['approved', 'verified']);
    assert.equal(rtCheck.eligibleCount, 0);
    assert.equal(rtCheck.loadedTargets, 17);
    await ctx.close();
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log(JSON.stringify({
    status: 'PASS',
    targetsVerified: 17,
    partBreakdown: { part3: p3Count, part4: p4Count },
    targetSegmentsAligned: totalTargetSegments,
    targetQuestionsUnchanged: totalTargetQuestions,
    targetMockFalsePreserved: totalMockFalseOnTargets,
    totalEngChars,
    totalViChars,
    nonBatch123Verified: EXPECTED_NON_BATCH123_COUNT,
    manifestSha1: lisSha1,
    listeningSha256: lisSha256,
    dataAggregateSha256: dataTree.sha256,
    protectedMediaSha256: assetsTree.sha256,
    manifestEntriesOk: 88,
    eligibleCount: 0
  }));
}

main().catch(err => {
  console.error('PHASE_6C_3_4_7_WSJ_BATCH3_FAIL', err);
  process.exit(1);
});
