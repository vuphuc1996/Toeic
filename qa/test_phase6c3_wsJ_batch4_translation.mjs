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

const WS_J_BATCH3_TARGET_IDS = new Set([
  'lr-part3-09', 'lr-part3-10', 'lr-part3-11', 'lr-part3-13', 'lr-part3-14',
  'lr-part4-44', 'lr-part4-45', 'lr-part4-46', 'lr-part4-47', 'lr-part4-48', 'lr-part4-49',
  'lr-part4-50', 'lr-part4-51', 'lr-part4-52', 'lr-part4-53', 'lr-part4-54', 'lr-part4-55'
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
const EXPECTED_NON_BATCH1234_COUNT = 187;
const EXPECTED_NON_BATCH1234_DIGEST = 'fe9f24d04976183a0714f5fe987e7fc5002052c0182a4478056ef5ed2b7fbdcb';

const EXPECTED_TARGETS = {
  'lr-part3-53': {
    idx: 219, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: 'af52628067fd8e5466519993ddf28b2023f81b15ee984adeb161fd358a4e01d7',
    ttSha256: '86f53b267c05faf91dcb13304f2afd3ccb55258428a56579c3142d1319c67b8f',
    expectedText: "Nam: Priya ơi, bản kê khai ghi có mười hai kiện pallet gạch men đã đến, nhưng tôi chỉ đếm được mười một kiện ở Bến số 3.\nNữ: Để tôi kiểm tra nhật ký máy quét xem — ồ, kiện Pallet số 12 đã bị đánh dấu do sứt góc và được chuyển sang khu vực kiểm tra rồi.\nNam: Phát hiện kịp đấy; vậy tôi có nên giữ lại phần còn lại của đơn hàng không?\nNữ: Không cần đâu, anh hãy xếp mười một kiện pallet đạt chuẩn lên Xe số 7 và gửi email ảnh chụp kiện thứ mười hai cho nhà cung cấp.",
    mustInclude: ['Priya', 'mười hai', 'mười một', 'Bến số 3', 'nhật ký máy quét', 'Pallet số 12', 'Phát hiện kịp đấy', 'Xe số 7'],
    forbidden: ['Bến 3.']
  },
  'lr-part3-54': {
    idx: 220, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: '3bcf82f32d61807eea53ebdbe97d61ace9b281b31c661bbc39a6ae0a93981227',
    ttSha256: '7cb6c102914681e18f2142ddb6844eca8b3410d2571c06d87f483189faf7b09c',
    expectedText: "Nữ: Nhà in đã xác nhận đơn hàng 2.000 cuốn tờ rơi cho hội chợ thương mại của chúng ta chưa?\nNam: Rồi chị ạ, sáng nay họ đã gửi bản in thử kỹ thuật số, và mọi thứ đều trông rất sắc nét ngoại trừ số gian hàng ở trang 4 — nó vẫn ghi là B12 thay vì B18.\nNữ: Thật may vì anh đã phát hiện ra lỗi đó; hãy gọi cho họ ngay lập tức để cập nhật lại trước khi họ cho chạy máy in.\nNam: Tôi sẽ gọi ngay; họ đã hứa giao hàng trước 3 giờ chiều thứ Năm.",
    mustInclude: ['2.000', 'hội chợ thương mại', 'bản in thử kỹ thuật số', 'trang 4', 'B12', 'B18', 'chạy máy in', '3 giờ chiều thứ Năm'],
    forbidden: ['tờ rơi hội chợ chưa?']
  },
  'lr-part3-58': {
    idx: 240, part: 'Part 3', segCount: 3, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman'],
    restSha256: '6229727086dbaab5acd7309a94c8c307ae9a6b485d58857d80c07c486fb1ce82',
    ttSha256: 'b51be9e3127ec0ebbdd2167b7b8c42e1db5f03b839677cadf584270ea89ce744',
    expectedText: "Nữ: Mark ơi, đáng lẽ năm phút nữa chúng ta phải tham gia cuộc gọi với văn phòng London, nhưng loa hội nghị ở Phòng 3B lại không thu được âm thanh.\nNam: Để tôi kiểm tra xem — ồ, nút tắt tiếng bị kẹt rồi, và dây cáp cũng có vẻ bị lỏng nữa; chúng ta hãy chuyển sang Phòng 3A ở phía đối diện hành lang vì chưa có ai đặt phòng đó cho đến tận 11 giờ.\nNữ: Ý kiến hay đấy; anh có thể gửi email đường liên kết phòng họp mới cho nhóm ở London trong lúc tôi đi lấy máy tính xách tay của mình không?",
    mustInclude: ['Mark', 'London', 'Phòng 3B', 'nút tắt tiếng', 'Phòng 3A', 'đối diện hành lang', '11 giờ', 'máy tính xách tay'],
    forbidden: ['sang phòng 3A đối diện đi']
  },
  'lr-part3-74': {
    idx: 290, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Man', 'Woman', 'Man', 'Woman'],
    restSha256: '4ebfcf5d0d7d98dc5039c53cd055c056af5dbcb63aff8f06d0e620a6a27dc930',
    ttSha256: '4cf6792389e08852f8185591041a044c87ffa1bd24f00d85a7a74304161afa89',
    expectedText: "Nam: Xin chào, chúng tôi vừa nhận thấy rằng Đơn hàng #5109 gồm 30 chiếc ghế văn phòng đã vô tình bị xuất hóa đơn tới địa chỉ cũ của chúng tôi trên đường Oak Street.\nNữ: Để tôi mở hệ thống theo dõi vận đơn lên kiểm tra; tin vui là xe tải vẫn chưa rời khỏi trung tâm trung chuyển khu vực, nên hôm nay tôi có thể chuyển hướng đơn hàng sang kho hàng mới trên đại lộ Maple Avenue của anh được.\nNam: Thật nhẹ nhõm quá — việc đó có làm chậm trễ tiến độ giao hàng không?\nNữ: Hoàn toàn không đâu ạ, hàng vẫn sẽ được giao đến vào chiều mai.",
    mustInclude: ['Xin chào', '#5109', '30 chiếc ghế văn phòng', 'bị xuất hóa đơn tới', 'Oak Street', 'hệ thống theo dõi vận đơn', 'trung tâm trung chuyển khu vực', 'kho hàng mới trên đại lộ Maple Avenue', 'chiều mai'],
    forbidden: ['bị ghi nhầm địa chỉ cũ']
  },
  'lr-part3-75': {
    idx: 291, part: 'Part 3', segCount: 4, qCount: 3, mockFalse: 0,
    speakers: ['Woman', 'Man', 'Woman', 'Man'],
    restSha256: '81c84e46604ae72e075c505cab49546e62887c59078f30612a5a9c787ce8849e',
    ttSha256: '4f166c90894fb487a243f8f0d995209bad261b2993e12ce74337a0581657caa7',
    expectedText: "Nữ: Kevin ơi, máy điều hòa ở khu văn phòng mở trên tầng ba đã thổi ra hơi nóng từ 9 giờ sáng đến giờ rồi.\nNam: Tôi đã gửi phiếu yêu cầu ưu tiên cho bộ phận Bảo trì Tòa nhà rồi; kỹ thuật viên của họ vừa nhắn tin báo rằng anh ấy đang làm nốt một việc ở Tầng 5 và sẽ xuống đây trong mười lăm phút nữa.\nNữ: Tuyệt quá, trong thời gian chờ đợi chúng ta có nên mở các cửa sổ hướng ra sân trong không?\nNam: Thực ra là bộ phận Cơ sở vật chất đã yêu cầu chúng ta đóng kín các cửa sổ trong khi họ kiểm tra luồng không khí.",
    mustInclude: ['Kevin', 'khu văn phòng mở', 'tầng ba', '9 giờ sáng', 'Tầng 5', 'mười lăm phút', 'Tuyệt quá', 'Thực ra là', 'luồng không khí'],
    forbidden: ['máy lạnh tầng 3 thổi gió nóng']
  },
  'lr-part4-56': {
    idx: 275, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '1c4088fada0059fb0bd6553169c4bc88f6453a1478ddacccbf847a3343f3033a',
    ttSha256: '304e71f8c8224448870dc24487c4db6ebfc670d5bd9cdc9d498d4d26a710ed83',
    expectedText: "Chào mọi người, tôi có một thông báo nhanh về sáng kiến văn phòng xanh của chúng ta. Bắt đầu từ hôm nay, chúng tôi đã bố trí các trạm phân loại rác tái chế ba màu tại mọi phòng nghỉ: màu xanh dương cho giấy, màu xanh lá cho thủy tinh và lon, và màu xám cho rác thải thông thường. Xin vui lòng tráng sạch cốc cà phê và hộp đựng thực phẩm trước khi bỏ vào thùng màu xanh lá để chúng ta tránh làm nhiễm bẩn toàn bộ mẻ rác tái chế.",
    mustInclude: ['xanh dương', 'xanh lá', 'màu xám', 'tráng sạch', 'tránh làm nhiễm bẩn toàn bộ mẻ rác tái chế'],
    forbidden: ['bỏ vào thùng xanh lá.']
  },
  'lr-part4-57': {
    idx: 276, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '3f9a2ef11205f793f98fb8310fbb19d6bd8697a6d9c69b2915afcfb994d87f1d',
    ttSha256: '442d7ae3d9b0ba6c69dd52e955a25f99af09b801fafbbfd7387cf1d63a243550',
    expectedText: "Bạn đã mệt mỏi vì phải tìm kiếm các hóa đơn giấy mỗi mùa kê khai thuế? Hãy dùng thử phần mềm CloudBooks Accounting! Chỉ cần chụp ảnh bất kỳ hóa đơn nào bằng điện thoại của bạn và máy quét thông minh của chúng tôi sẽ tự động ghi lại ngày tháng, nhà cung cấp và tiền thuế. Phần mềm đồng bộ trực tiếp với hơn 300 ngân hàng. Hãy đăng ký ngay tuần này để dùng thử miễn phí 30 ngày — không yêu cầu thẻ tín dụng — tại địa chỉ cloudbooks.example.",
    mustInclude: ['CloudBooks Accounting', '300 ngân hàng', '30 ngày', 'không yêu cầu thẻ tín dụng', 'cloudbooks.example'],
    forbidden: ['Dùng thử miễn phí 30 ngày tuần này.']
  },
  'lr-part4-59': {
    idx: 278, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '4825ed0dcdcbc30f969c7cb90d198045b14994acf2960629d1f1649d2d2b742c',
    ttSha256: '99298c526fb09387035c27f10f1b84a5a278a13f1b06d27b0fcde1e8bb26f2c0',
    expectedText: "Xin lưu ý quý khách đang mua sắm tại TechZone! Chỉ duy nhất trong hôm nay, tất cả tai nghe không dây và loa Bluetooth đều được giảm giá 20% tại Lối đi số 4. Ngoài ra, khách hàng mua bất kỳ máy tính xách tay nào có giá trên 700 đô la sẽ được tặng kèm miễn phí một túi chống sốc bảo vệ tại quầy thanh toán. Các chuyên viên kỹ thuật của chúng tôi tại Quầy Xanh (Green Desk) luôn sẵn lòng hỗ trợ quý khách so sánh các mẫu máy hoặc chuyển dữ liệu từ thiết bị cũ sang.",
    mustInclude: ['TechZone', '20%', 'Lối đi số 4', '700 đô la', 'túi chống sốc', 'Quầy Xanh', 'Green Desk', 'chuyên viên kỹ thuật'],
    forbidden: ['mua laptop trên 700 đô la', 'hỗ trợ so sánh mẫu']
  },
  'lr-part4-61': {
    idx: 298, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: 'e3df9dfb40c85ff8ace58f489e60adf07fc09333ffdf3ba3042531b1ac302039',
    ttSha256: 'daf35ebad0dde6841012e53b75eb22f0c7b4200f745484b6abe855b5c5156b05',
    expectedText: "Xin lưu ý quý hành khách đang chờ chuyến xe khách liên tỉnh lúc 1 giờ 15 chiều đi Đà Lạt. Do công tác bảo dưỡng phanh định kỳ trên Xe số 12, chuyến khởi hành của quý khách đã được chuyển từ Cổng số 3 sang Cổng số 8. Việc lên xe sẽ bắt đầu sau năm phút nữa. Xin vui lòng chuẩn bị sẵn vé mã QR trên điện thoại di động của quý khách để phục vụ việc quét mã.",
    mustInclude: ['1 giờ 15 chiều', 'Đà Lạt', 'Xe số 12', 'Cổng số 3', 'Cổng số 8', 'năm phút', 'vé mã QR', 'quét mã'],
    forbidden: ['Lên xe sau 5 phút nữa.']
  },
  'lr-part4-62': {
    idx: 299, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '06cdbb551b1a6680f012edc60b10d7a92cc82c67912d06165e75f1aa54c4ff2a',
    ttSha256: 'b3487c2cfa9fd7684fcea648b3bb855e4575bc3be24dca704703dd42f5c96587',
    expectedText: "Xin chào, tôi là nhân viên từ Cửa hàng Kính mắt ClearView Optical gọi cho anh Chen. Cặp kính cận theo đơn mới của anh đã sẵn sàng để nhận tại cửa hàng của chúng tôi trên phố Main Street. Hôm nay chúng tôi mở cửa đến 7 giờ tối, và ngày mai mở cửa từ 9 giờ sáng đến 6 giờ chiều. Vui lòng mang theo phiếu đặt hàng khi anh ghé qua, và chúng tôi sẽ điều chỉnh độ vừa vặn của gọng kính hoàn toàn miễn phí.",
    mustInclude: ['ClearView Optical', 'Chen', 'Main Street', 'đến 7 giờ tối', 'từ 9 giờ sáng đến 6 giờ chiều', 'miễn phí'],
    forbidden: ['9h sáng–6h tối']
  },
  'lr-part4-63': {
    idx: 300, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '1c42dfcc1aa2655616b139d728bb3d753c5bd4ff36ff819fa327a44857a1df79',
    ttSha256: '9c05863d9edf181144a44c4eef9a58df31b24a1e39d757e5f888a238bb23f7b0',
    expectedText: "Chào buổi sáng toàn thể nhân viên. Dựa trên phản hồi từ cuộc khảo sát tháng trước, căng-tin ở tầng hai của chúng ta sẽ mở rộng khung giờ phục vụ bắt đầu từ thứ Hai. Quầy phục vụ bữa sáng giờ sẽ mở cửa sớm hơn vào lúc 7 giờ sáng, và quầy salad cùng bánh mì mang đi nhanh của chúng ta sẽ mở cửa đến 3 giờ 30 chiều để phục vụ những người ăn trưa muộn. Các phần cơm tối nóng hổi dành cho nhóm nhân viên làm ca chiều tối vẫn có thể được đặt trước muộn nhất vào lúc 2 giờ chiều.",
    mustInclude: ['tháng trước', 'tầng hai', '7 giờ sáng', '3 giờ 30 chiều', 'ăn trưa muộn', 'cơm tối nóng hổi', 'ca chiều tối', '2 giờ chiều'],
    forbidden: ['ca đêm']
  },
  'lr-part4-64': {
    idx: 301, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '3b1bbe835123d8c0fdb82eb3d97d237f838799e5e29064d3b9b1063a5bfbb0fb',
    ttSha256: 'b673418526a0ec73b36551d3ee22c57b92792ab21a17a120fcfc214661bc4af1',
    expectedText: "Bạn đang cần thay dầu nhớt hay đảo lốp xe trước chuyến đi đường dài vào cuối tuần? Hãy ghé ngay Trung tâm Bảo dưỡng Ô tô QuickFix Auto Service trên đường River Road! Không cần đặt lịch hẹn trước — hầu hết các quy trình kiểm tra an toàn 20 hạng mục chỉ mất chưa đến 30 phút trong lúc bạn thư giãn tại phòng chờ có Wi-Fi của chúng tôi. Hãy nhắc đến quảng cáo trên đài phát thanh này trước Chủ nhật để được giảm giá 15 đô la cho bất kỳ gói thay dầu tổng hợp nào.",
    mustInclude: ['QuickFix Auto Service', 'River Road', '20 hạng mục', '30 phút', 'thư giãn tại phòng chờ có Wi-Fi', 'Chủ nhật', '15 đô la'],
    forbidden: ['mất dưới 30 phút.']
  },
  'lr-part4-65': {
    idx: 302, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '2115271dd38f33cf4b8103bc307d9dfd539896469edee142e37f39432474461a',
    ttSha256: 'fd8241c46822341dce5f4dc20e75534a8e345433da6304bc527767aac4866551',
    expectedText: "Chào mừng quý vị đến với phiên thảo luận buổi chiều của chúng ta về chủ đề Bao bì Bền vững. Tôi rất hân hạnh được giới thiệu Tiến sĩ Kenji Sato, Nhà khoa học Vật liệu trưởng tại EcoPack Labs. Tiến sĩ Sato đang nắm giữ 14 bằng sáng chế về polymer có nguồn gốc thực vật và trước đây từng dẫn dắt các dự án thiết kế lại bao bì cho ba thương hiệu đồ uống nằm trong danh sách Fortune 500. Hôm nay ông sẽ chia sẻ cách thức xốp sợi nấm có thể thay thế nhựa xốp polystyrene với mức chi phí cạnh tranh. Xin mời quý vị cùng tôi nồng nhiệt chào đón Tiến sĩ Sato.",
    mustInclude: ['Kenji Sato', 'EcoPack Labs', '14 bằng sáng chế', 'thiết kế lại bao bì', 'ba thương hiệu đồ uống', 'Fortune 500', 'xốp sợi nấm', 'polystyrene', 'nồng nhiệt chào đón Tiến sĩ Sato'],
    forbidden: ['thay thế polystyrene với chi phí cạnh tranh.', '3 thương hiệu đồ uống']
  },
  'lr-part4-66': {
    idx: 303, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: '0893658fdf277bd3297b42b89f7a7c97df5f113989d9dad3fcab465dafb8a0fe',
    ttSha256: '954078717c212000a2466712ff27dd2d7ad29bb8c6ada9f9d2a0c4fe7e321291',
    expectedText: "Xin lưu ý quý bạn đọc đang có mặt tại Thư viện Trung tâm: tòa nhà của chúng tôi sẽ đóng cửa sau hai mươi phút nữa vào lúc 8 giờ tối. Xin vui lòng hoàn tất việc mượn bất kỳ cuốn sách nào còn lại tại các ki-ốt tự làm thủ tục mượn sách ở Tầng 1. Các máy tính sẽ tự động đăng xuất vào lúc 7 giờ 55 tối, vì vậy hãy lưu dữ liệu làm việc của bạn vào ổ USB hoặc bộ nhớ đám mây ngay bây giờ. Ngày mai chúng tôi sẽ mở cửa đón khách vào lúc 9 giờ sáng.",
    mustInclude: ['Thư viện Trung tâm', '8 giờ tối', 'Tầng 1', '7 giờ 55 tối', 'ổ USB', 'bộ nhớ đám mây', 'Ngày mai chúng tôi sẽ mở cửa đón khách vào lúc 9 giờ sáng'],
    forbidden: ['lưu tài liệu ngay.']
  },
  'lr-part4-67': {
    idx: 304, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Announcer'],
    restSha256: 'fad73b9295bc1289947c850ed552c5fe642003a4f880b9d9ffd5953ae4c81222',
    ttSha256: '47cfc9facad492dfbb68b72c6109ab63bf864069727822f390a77b3da62cd51a',
    expectedText: "Cảm ơn quý khách đã gọi đến Bộ phận Hỗ trợ SmartLocker. Nếu cửa tủ khóa của quý khách không mở sau khi đã quét mã QR nhận hàng, vui lòng nhấn phím 1 và nhập mã số tủ gồm 4 chữ số được in ở phía trên màn hình. Đối với các mã nhận hàng đã hết hạn — xảy ra sau 72 giờ kể từ thời điểm giao hàng — hãy nhấn phím 2 để yêu cầu gia hạn miễn phí thêm 24 giờ. Đối với tất cả các thắc mắc khác, xin vui lòng giữ máy để được kết nối với nhân viên tổng đài.",
    mustInclude: ['SmartLocker', 'phím 1', '4 chữ số', 'phía trên màn hình', '72 giờ', 'phím 2', '24 giờ', 'nhân viên tổng đài'],
    forbidden: ['miễn phí 24 giờ.']
  },
  'lr-part4-550-03': {
    idx: 329, part: 'Part 4', segCount: 1, qCount: 3, mockFalse: 0,
    speakers: ['Speaker'],
    restSha256: '79c5240714191889e8434b7142895fa0ef68d69ece0dae87bcbab8cb3861fe14',
    ttSha256: '28aeedf3c9896cd9354a4dc03bb1c3286cf7637d7c6ca8a04947b1f1451de389',
    expectedText: "Xin chào, tôi là Marcus từ công ty chuyển phát RapidCourier gọi cho cô Linh. Chúng tôi đã cố gắng giao một kiện hàng cần ký nhận đến văn phòng của cô vào lúc 10 giờ 20 sáng, nhưng quầy lễ tân lúc đó đang đóng cửa. Chúng tôi sẽ thử giao lại vào ngày mai trong khung giờ từ 9 giờ đến 11 giờ sáng. Nếu cô muốn đến nhận hàng trực tiếp tại kho hàng khu trung tâm thành phố của chúng tôi, vui lòng gọi lại cho chúng tôi theo số 555-0194 trước 5 giờ chiều.",
    mustInclude: ['Marcus', 'RapidCourier', 'Linh', '10 giờ 20 sáng', '9 giờ đến 11 giờ sáng', 'kho hàng khu trung tâm thành phố', '555-0194', 'trước 5 giờ chiều'],
    forbidden: ['9:00 đến 11:00 sáng.']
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
  assert.equal(targetIds.length, 16);
  assert.equal(new Set(targetIds).size, 16);

  // Verify 73 Workstream J passages across Batches 1-4 have 0 overlap
  const allWsJ = [
    ...WS_J_BATCH1_TARGET_IDS,
    ...WS_J_BATCH2_TARGET_IDS,
    ...WS_J_BATCH3_TARGET_IDS,
    ...targetIds
  ];
  assert.equal(allWsJ.length, 73);
  assert.equal(new Set(allWsJ).size, 73);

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
  assert.equal(p4Count, 11);
  assert.equal(totalTargetSegments, 30);
  assert.equal(totalTargetQuestions, 48);
  assert.equal(totalMockFalseOnTargets, 0);
  assert.equal(totalEngChars, 5305);

  // Verify all 73 Workstream J passages are active missing with complete 1:1 Vietnamese pairing
  const allWsJSet = new Set(allWsJ);
  let wsJReserveP34 = 0;
  for (const r of lis) {
    if (allWsJSet.has(r.id)) {
      assert.equal(r.editorialStatus, undefined, `WSJ ${r.id} must remain missing`);
      const tt = String(r.transcriptTranslation || '').trim();
      assert(tt.length > 0 && viRegex.test(tt), `WSJ ${r.id} missing Vietnamese translation`);
      const paired = pairTranscriptTranslations(r.segments || [], tt);
      assert.equal(paired.length, (r.segments || []).length, `WSJ ${r.id} pairing mismatch`);
      for (const segTxt of paired) assert(segTxt && segTxt.trim().length > 20 && viRegex.test(segTxt));
    }
    if ((r.part === 'Part 3' || r.part === 'Part 4') && r.editorialStatus === 'reserve-pending-independent-review') {
      wsJReserveP34++;
    }
  }
  assert.equal(wsJReserveP34, 52);

  // Global counts & immutability of all 264 non-(Batch 1/2/3/4) passages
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

  const nonBatch1234 = lis.filter(p => !allWsJSet.has(p.id) && !WS_F_BATCH1_TARGET_IDS.has(p.id) && !WS_F_BATCH2_TARGET_IDS.has(p.id) && !WS_F_BATCH3_TARGET_IDS.has(p.id) && !WS_F_BATCH4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B1_TARGET_IDS.has(p.id) && !WS_F_SUPP_B2_TARGET_IDS.has(p.id) && !WS_F_SUPP_B3_TARGET_IDS.has(p.id) && !WS_F_SUPP_B4_TARGET_IDS.has(p.id) && !WS_F_SUPP_B5_TARGET_IDS.has(p.id));
  assert.equal(nonBatch1234.length, EXPECTED_NON_BATCH1234_COUNT);
  assert.equal(
    sha256(Buffer.from(nonBatch1234.map(p => JSON.stringify(p)).join('\n'), 'utf8')),
    EXPECTED_NON_BATCH1234_DIGEST,
    'Non-(Batch 1/2/3/4) Listening passages mutated'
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
    assert.equal(rtCheck.loadedTargets, 16);
    await ctx.close();
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log(JSON.stringify({
    status: 'PASS',
    targetsVerified: 16,
    partBreakdown: { part3: p3Count, part4: p4Count },
    targetSegmentsAligned: totalTargetSegments,
    targetQuestionsUnchanged: totalTargetQuestions,
    targetMockFalsePreserved: totalMockFalseOnTargets,
    totalEngChars,
    totalViChars,
    wsJTotalPassagesVerified: 73,
    wsJReserveP34Preserved: wsJReserveP34,
    nonBatch1234Verified: EXPECTED_NON_BATCH1234_COUNT,
    manifestSha1: lisSha1,
    listeningSha256: lisSha256,
    dataAggregateSha256: dataTree.sha256,
    protectedMediaSha256: assetsTree.sha256,
    manifestEntriesOk: 88,
    eligibleCount: 0
  }));
}

main().catch(err => {
  console.error('PHASE_6C_3_4_8_WSJ_BATCH4_FAIL', err);
  process.exit(1);
});
