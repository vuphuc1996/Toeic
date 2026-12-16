# BÁO CÁO KIỂM ĐỊNH ĐỊA ĐIỂM, BỐI CẢNH, NHÂN VẬT, ĐƠN VỊ & HÌNH ẢNH

Báo cáo này kiểm tra trực tiếp từng bức ảnh Part 1 (`view_file`), văn bản Reading (162 bài) và Listening (337 bài) để phát hiện mâu thuẫn địa điểm, nhân vật, vai trò, thời gian/thứ-ngày, tiền tệ/toán học và nhãn tiêu đề.

---

## 1. Kiểm định trực quan toàn bộ 12 ảnh Part 1 (`assets/listening/part1-*.jpg`)

| ID | Trạng thái | Nguồn ảnh (`ATTRIBUTION.csv`) | Quan sát trực tiếp từ ảnh | Khớp câu đúng (`segments[ans]`) & Tiêu đề? | Hành động đề xuất |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `part1-meeting-documents` | Active | Pexels (Mikhail Nilov) | Hai đồng nghiệp ngồi bàn họp xem tài liệu bìa kẹp xanh/vàng | **KHỚP** (`A: Two employees are reviewing documents at a table.`) | Giữ nguyên |
| `part1-warehouse-box` | Active | Pexels (cottonbro studio) | Nam nhân viên đội mũ len vàng đưa hai tay sắp thùng carton lên kệ đỏ | **KHỚP** (`B: A worker is organizing cartons on a warehouse shelf.`) | Giữ nguyên |
| `part1-technician-inspection` | Active | Pexels (Pacheco Cortes) | Kỹ thuật viên đeo khẩu trang kiểm tra đồng hồ áp suất bên cục nóng điều hòa ngoài trời | **KHỚP** (`C: A technician is repairing an air-conditioning unit outdoors.`) | Giữ nguyên |
| `part1-airport-suitcase` | Active | Pexels (Gustavo Fring) | Hành khách mặc áo khoác kẻ cầm vé/hộ chiếu, kéo vali đen bên ngoài nhà ga kính | **KHỚP TƯƠNG ĐỐI** (`D: pulling a suitcase through the terminal` vs `imageAlt: beside an airport terminal`) | Chấp nhận được; có thể giữ nguyên hoặc chuẩn hóa chữ `beside` |
| `part1-presentation-room` | Active | Pexels (Pavel Danilyuk) | Phòng hội nghị trống, hàng ghế lưới xám hướng về màn chiếu `"Analysis"` phía trước | **KHỚP** (`A: A presentation screen has been set up at the front of the room.`) | Giữ nguyên |
| `part1-reception-plant` | Active | Pexels (Anastasiya Gepp) | Phụ nữ mặc áo sơ mi ca-rô, tạp dề đỏ có bảng tên, băng đô hoa, cầm bình tưới đỏ tưới cây trước phông nền đen có hình tòa nhà trắng (bối cảnh studio/tiệm hoa, **không phải quầy lễ tân văn phòng**) | **LỆCH TIÊU ĐỀ** (Câu B `"A woman is watering a potted plant indoors."` & `imageAlt` đã sửa đúng, nhưng `title` vẫn là `"Watering a plant at reception"`) | Sửa `title` thành `"Watering an indoor plant"` (giữ nguyên ID `part1-reception-plant`) |
| `part1-restaurant-setting` | Active | Pexels (Western Skyline Hotel) | Nhân viên nữ mặc vest đen, đeo bảng tên đang sắp xếp dao nĩa/khăn ăn đỏ trên bàn tiệc nhà hàng | **KHỚP** (`C: A restaurant employee is setting the table.`) | Giữ nguyên |
| `part1-photocopier` | Active | Pexels (Mikhail Nilov) | Cận cảnh nhân viên mở nắp máy photocopy trắng bằng một tay và bấm màn hình cảm ứng bằng tay kia | **LỆCH TIÊU ĐỀ** (Câu D `"An employee is operating a photocopier."` & `imageAlt` đúng, nhưng `title` vẫn sót chữ cũ `"Collecting printed documents"`) | Sửa `title` thành `"Operating a photocopier"` (giữ nguyên ID `part1-photocopier`) |
| `part1-office-cleaning` | Reserve | AI (OpenAI ChatGPT) | Nam công nhân mặc đồng phục xanh đậm dùng chổi quét sàn hành lang gạch bóng, bên cạnh có xe xô đen | **KHỚP** (`A: A maintenance worker is sweeping the floor in a hallway.`) | Đủ điều kiện duyệt độc lập |
| `part1-construction-plans` | Reserve | AI (Google Imagen) | Kỹ sư nữ đội mũ bảo hộ trắng, áo phản quang cam cầm bản vẽ khổ lớn tại công trường có cần cẩu, biển `HARD HAT AREA` | **KHỚP** (`A: A site engineer is reviewing a set of building plans.`) | Đủ điều kiện duyệt độc lập |
| `part1-laboratory-bench` | Reserve | AI (Google Imagen) | Nữ kỹ thuật viên áo blouse trắng, găng xanh nhìn qua kính hiển vi; chữ nhỏ trên thẻ tên hơi nhòe (`PIOTA SOAMA`) | **KHỚP CẢNH CHÍNH** (`B: A laboratory technician is looking through a microscope.`) | Chấp nhận được hoặc làm mờ nhẹ bảng tên nếu muốn hoàn hảo |
| `part1-supermarket-shelf` | Reserve | AI (Google Imagen) | Nhân viên cầm máy quét mã vạch kiểm tra hộp súp trên kệ siêu thị; **biển treo lối đi viết sai chính tả `"Soups & Vegetsbles"`**, nhãn hộp méo chữ (`AOMY'S`, `Mel Moote`) | **LỖI TEXT AI TRONG ẢNH** (Câu C đúng hành động nhưng ảnh lộ lỗi chính tả `"Vegetsbles"`) | Khuyến nghị thay ảnh stock thật hoặc tạo lại ảnh không lỗi chữ trước khi duyệt khỏi `reserve` |

---

## 2. Bảng bằng chứng bối cảnh, tiêu đề, số liệu & trùng lặp (Listening & Reading)

| ID | Tệp | Tiêu đề hiện tại | Địa điểm / Bối cảnh | Bằng chứng trong text / ảnh / audio | Vấn đề | Đề xuất chỉnh sửa | Độ tin cậy |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `part1-photocopier` | `data/listening/listening-library.json` | `Collecting printed documents` | Văn phòng / máy photocopy | Ảnh cho thấy nhân viên nâng nắp & bấm màn hình máy photocopy; audio đáp án D: `"An employee is operating a photocopier."` | Tiêu đề mô tả sai hành động (lấy giấy in thay vì vận hành máy photocopy). | Đổi `title` → `"Operating a photocopier"` | **Cao (100%)** |
| `part1-reception-plant` | `data/listening/listening-library.json` | `Watering a plant at reception` | Trong nhà / studio | Ảnh không có quầy lễ tân văn phòng; nhân viên mặc tạp dề đỏ đứng trước phông nền mô hình nhà trắng trên nền đen. | Tiêu đề còn giữ chữ `"at reception"` không có trong ảnh. | Đổi `title` → `"Watering an indoor plant"` | **Cao (100%)** |
| `part1-supermarket-shelf` | `data/listening/listening-library.json` | `Checking products in a supermarket aisle` | Siêu thị (lối đi số 7) | Biển treo phía trên kệ in sai chính tả tiếng Anh: `"Soups & Vegetsbles"`. | Lỗi chính tả hiển thị ngay trong ảnh học tiếng Anh. | Thay ảnh trước khi bỏ trạng thái `reserve-pending-independent-review` | **Cao (100%)** |
| `mega-part7-recruitment-ad` | `data/readings/reading-library.json` | `Job Posting: Junior Supply Chain Analyst` | GreenLeaf Foods (Portland, Hybrid) | Toàn bộ nội dung nói về GreenLeaf Foods ở Portland, hạn nộp June 20, không yêu cầu SQL bắt buộc. | Trùng y hệt `title` với `lr-part7-job-posting-supply-analyst` (hai bài hoàn toàn khác nội dung trong danh sách dropdown chọn bài!). | Đổi `title` → `"Job Posting: Junior Supply Chain Analyst (GreenLeaf Foods)"` | **Cao (100%)** |
| `lr-part7-job-posting-supply-analyst` | `data/readings/reading-library.json` | `Job Posting: Junior Supply Chain Analyst` | Vanguard Logistics (Hai Phong Port) | Toàn bộ nội dung nói về Vanguard Logistics tại Cảng Hải Phòng, hạn nộp August 20, song ngữ Anh–Việt. | Trùng y hệt `title` với `mega-part7-recruitment-ad` + cả 5 câu `answerIndex: 0`. | Đổi `title` → `"Job Posting: Junior Supply Chain Analyst (Vanguard Logistics)"` | **Cao (100%)** |
| `part7-double-training-registration` | `data/readings/reading-library.json` | `Part 7` | Đào tạo nội bộ | Đoạn 1–2 là lịch đào tạo & email đăng ký (`reserve-pending-independent-review`). | Tiêu đề chung chung `"Part 7"`, người học không nhận biết được nội dung trong dropdown. | Đổi `title` → `"Double Passage: Staff Training Registration"` | **Cao (100%)** |
| `part7-double-delivery-reschedule` | `data/readings/reading-library.json` | `Part 7` | Giao hàng Harbor Office (`HO-8842`) | Yêu cầu dời lịch giao hàng sang Aug 12 (10 A.M.–noon). | Tiêu đề chung chung `"Part 7"`. | Đổi `title` → `"Double Passage: Delivery Appointment Reschedule"` | **Cao (100%)** |
| `part7-single-office-closure` | `data/readings/reading-library.json` | `Part 7` | Tầng 3 văn phòng | Thông báo đóng tầng 3 ngày Friday, Nov 21 để kiểm tra điện đến 3 P.M. | Tiêu đề chung chung `"Part 7"`. | Đổi `title` → `"Notice: Third-Floor Office Electrical Inspection"` | **Cao (100%)** |
| `part7-single-expense-guideline` | `data/readings/reading-library.json` | `Part 7` | Quy định công tác phí | Hạn nộp 10 ngày, hóa đơn gốc cho chi phí trên $25. | Tiêu đề chung chung `"Part 7"`. | Đổi `title` → `"Internal Guideline: Travel Expense Submissions"` | **Cao (100%)** |
| `part7-double-product-recall` | `data/readings/reading-library.json` | `Part 7` | Northstar Electronics (AX-40 scanner) | Thu hồi máy quét AX-40 mua từ Feb 1–May 30 do lỗi quá nhiệt. | Tiêu đề chung chung `"Part 7"`. | Đổi `title` → `"Double Passage: AX-40 Scanner Product Recall"` | **Cao (100%)** |
| `part7-single-recruitment-fair` | `data/readings/reading-library.json` | `Part 7` | Riverside Training Center (Career Open House) | Sự kiện tuyển dụng Saturday, Sept 13, 9 A.M.–1 P.M. | Tiêu đề chung chung `"Part 7"`. | Đổi `title` → `"Event Announcement: Career Open House"` | **Cao (100%)** |
| `batch025-part2-client-appointment` & `-v2` | `data/listening/listening-library.json` | Part 2 Appointment | Văn phòng | Cả 2 cùng hỏi: `"Could we move the client appointment to Thursday afternoon?"` (`-v2` đang `reserve` hoặc cần kiểm tra). | Trùng nguyên văn câu hỏi Part 2 giữa bản gốc và bản `-v2`. | Giữ bản chính, đánh dấu bản còn lại hoặc thay câu hỏi khác chủ đề. | **Cao (100%)** |
| `batch025-part2-equipment-status` & `-v2` | `data/listening/listening-library.json` | Part 2 Printer | Chi nhánh | Cả 2 cùng hỏi: `"Has the replacement printer arrived at the branch yet?"` | Trùng nguyên văn câu hỏi Part 2 giữa bản gốc và bản `-v2`. | Như trên. | **Cao (100%)** |

---

## 3. Kiểm tra toán học, ngày-thứ, tiền tệ & ngữ cảnh đa tài liệu

- **Toán học & Hóa đơn (kiểm tra 100% các bài tài chính/đơn hàng):**
  - `lr-part7-double-catering-order`: `40×$12 ($480) + 20×$11 ($220) + 3×$25 ($75) = $775` → **Chính xác**.
  - `lr-part7-double-hotel-conference`: Ban đầu `80×$35 ($2,800) + $1,800 + $400 = $5,000`; cập nhật `100×$35 ($3,500) + $1,800 + $150 = $5,450` → **Chính xác**.
  - `lr-part7-triple-conference-refund`: `$350 + $90 = $440`; gửi ngày `Oct 12` sau mốc `Oct 10` nên không hoàn 50%, chuyển miễn phí sang Maya Lin → **Chính xác**.
  - `lr-part7-550-03`: `$1,800 - 10% ($180) = $1,620` → **Chính xác**.
  - `lr-part7-550-07`: `30×$19 = $570`; 48 giờ trước `Thursday, Oct 24, 12:00 P.M.` là `Tuesday, Oct 22, 12:00 P.M.` → **Chính xác**.
  - `batch026-part3-training-room`: `"fifteen minutes before nine"` ↔ đáp án `"8:45"` → **Chính xác**.
- **Ngày–Thứ có năm cụ thể & Tiền tệ hỗn hợp:** Không phát hiện lỗi lệch thứ-ngày theo lịch dương hoặc trộn hai đơn vị tiền tệ mâu thuẫn trong cùng một bài đọc/bài nghe.
- **Nhất quán phân loại chủ đề (`topic`):** Phát hiện phân mảnh nặng giữa nhãn chuẩn (`CAREER`, `SHIPPING`, `HOTEL`,...) và nhãn tự do Title Case (`HR & Careers`, `Shipping & Logistics`, `Office & Administration`...), làm `listeningTopicLabel()` phải dùng 21 regex để gom nhóm còn Reading hiện chưa gom chuẩn.
