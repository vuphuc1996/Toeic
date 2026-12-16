# BÁO CÁO GIA CỐ ĐỘ TIN CẬY THỐNG KÊ DỮ LIỆU P1-A (`#/data` & `DATA_STATS`)

- **Trạng thái nghiệm thu:** **`ACCEPTED_AUTOMATED_TESTED`**
- **Vấn đề gốc:** `DATA_STATS` trước đó dùng chung một biến cờ `ready` và khởi tạo sẵn các con số cứng (`vocab: 2384`, `listeningActive: 243`, `readingActive: 127`, `part5Active: 3897`, ...). Chỉ cần **1 trong 5 nguồn** JSON tải được, trang `#/data` đánh dấu `ready = true` cho toàn bộ trang và âm thầm in con số mặc định giả cho những nguồn bị lỗi mạng hoặc JSON hỏng.

---

## 1. Các thay đổi đã triển khai

1. **`assets/js/data/loader.js`** (`SHA256: c101570af20cf3539a388ab242304dcaf20fb8ec14f00d61fa7b948bfe8d762f`)
   - Theo dõi nguồn gốc tải (`srcMeta[path]`: `'network'` vs `'cache'` — tự chuyển `'cache'` khi `navigator.onLine === false` hoặc lỗi mạng rơi về cache).
   - Export `DATA_PATHS`, `dataSourceKind(path)`, và tham số `fresh = false` (`cache: 'no-store'` khi người dùng bấm thử lại / kiểm tra lại) cho `loadJSON`, `manifest`, `grammarLessons`, `listeningLibrary`, `readingLibrary`, `practicePart5`, `irregularVerbs`.

2. **`assets/js/modules/screens.js`** (`SHA256: 03fcd58b904edf2b993f7c8d1d4f1ca46b26d1e9110e72b370e4d1f35e22c475`)
   - Thay toàn bộ các hằng số đếm mặc định bằng bản đồ trạng thái độc lập cho 6 nguồn (`vocab`, `grammar`, `verbs`, `listening`, `reading`, `part5`) khởi tạo từ `EMPTY_SRC()` (`status: 'idle' | 'loading' | 'loaded' | 'cache' | 'error' | 'unknown'`).
   - Dùng `Promise.allSettled` độc lập cho từng nguồn: nguồn nào thành công và đúng schema mới tính số đếm và gắn `loaded` hoặc `cache`; nguồn lỗi gắn `error`; JSON sai cấu trúc gắn `unknown` (`Chưa xác định`).
   - Không tự gọi lại vô hạn hoặc fetch trùng khi mở lại `#/data` (chỉ tự nạp nguồn đang `idle`).
   - Hiển thị banner trạng thái offline khi mất mạng, phân biệt nhãn `Đã tải` / `Từ bộ nhớ đệm` / `Lỗi` / `Chưa xác định`, và bổ sung nút **`Thử lại mục lỗi`** (`dataretry`) + **`Kiểm tra lại dữ liệu`** (`datarefresh`).

3. **`sw.js`** (`SHA256: 804f3e20d7818f247d142446203d3d040c8bf01c73187907c531db1181ba8a57`)
   - Tăng `CACHE_VERSION` từ `toeic-workspace-shell-v2.96.18-r8` lên **`toeic-workspace-shell-v2.96.18-r9`**.

---

## 2. Giới hạn đã đối chiếu về `DATA_STATS.vocab` & phương án đề xuất (`PROPOSED_ONLY`)

- **Thực tế trong `screens.js:258` và `loader.js:28-38`:** Nguồn `DATA_STATS.vocab` hiện nạp `DATA_PATHS.manifest` (`data/manifest.json`) qua `manifest(f)` và lấy `Number(m?.totalWords)` (`2.384`).
- **Cách gọi chính xác:** Đây là **Tổng số từ theo manifest**, KHÔNG phải kết quả đếm trực tiếp từ 26 tệp shard `data/vocabulary/A.json` đến `Z.json`.
- **Giới hạn hiện tại:** Trạng thái `Đã tải` / `Từ bộ nhớ đệm` ở dòng `Từ vựng (chính)` hiện mới xác nhận `data/manifest.json` đọc được và hợp lệ; **chưa xác nhận tính sẵn sàng hoặc tính toàn vẹn của từng shard `A.json`..`Z.json`**.
- **Phương án đề xuất cho vòng nâng cấp sau (chưa sửa code ở vòng đối chiếu này):**
  1. Giữ nguyên Dashboard không tự tải 26 shard mỗi lần mở để tránh tốn băng thông/I/O.
  2. Trên `#/data`, đổi nhãn hiển thị dòng đầu thành `"Từ vựng (Tổng số từ theo manifest)"`, đồng thời thêm nút kiểm tra theo yêu cầu (**`"Kiểm tra 26 shard A–Z"`**) chạy `Promise.allSettled(letterList(m).map(...))` chỉ khi người dùng bấm, báo riêng `ok/26` shard, tổng từ thực đếm từ `words.length`, và liệt kê chữ cái lỗi nếu thiếu/hỏng.

---

## 3. Kết quả kiểm thử tự động (`qa/test_p1a.mjs`)

Chạy thực tế qua Playwright (`node qa/test_p1a.mjs`, exit code `0`):

| Kịch bản kiểm thử | Mô tả & xác minh | Kết quả |
| :--- | :--- | :---: |
| `1_all_sources_loaded` | Cả 6 nguồn nạp thành công -> hiển thị số đếm (`2.384` tổng số từ theo manifest, `154` ngữ pháp, `150` động từ, `243/337` nghe, `127/162` đọc, `3.897/4.003` Part 5) với nhãn `Đã tải`. | **PASS** |
| `2_single_fail_no_fake` | Chặn 1 tệp JSON (`503`) -> 5 nguồn còn lại hiển thị bình thường, nguồn lỗi báo `Lỗi` / `Chưa xác minh`, tuyệt đối không in số giả cũ. | **PASS** |
| `8_no_infinite_or_dup_fetch_on_reopen` | Rời `#/data` và quay lại không kích hoạt thêm request dư thừa hoặc vòng lặp vô hạn. | **PASS** |
| `7_retry_recovers` | Gỡ chặn lỗi và bấm `Thử lại mục lỗi` -> chỉ nguồn lỗi được fetch lại với `no-store` và phục hồi trạng thái `Đã tải`. | **PASS** |
| `3_4_multi_fail_and_single_ok` | Chặn 5/6 nguồn -> chỉ đúng 1 nguồn thành công hiển thị số; 5 nguồn kia báo lỗi độc lập. | **PASS** |
| `5_offline_with_partial_cache` | Chuyển `offline` khi mới cache trước một số JSON -> nguồn có cache hiện `Từ bộ nhớ đệm`, nguồn chưa cache hiện `Lỗi` kèm thông báo offline. | **PASS** |
| `6_offline_without_cache` | Mở `#/settings` khi online (chưa nạp JSON `#/data`), chuyển `offline` rồi mở `#/data` -> toàn bộ 6 nguồn báo lỗi trung thực, không treo hoặc hiện số giả. | **PASS** |
| `9_malformed_json_unknown` | Trả về JSON sai cấu trúc (`{"broken":true}`) -> gắn trạng thái `Chưa xác định` (`unknown`), không làm sập trang. | **PASS** |
