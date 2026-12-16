# LỘ TRÌNH PHÁT TRIỂN DỮ LIỆU ƯU TIÊN CHẤT LƯỢNG (DATA DEVELOPMENT ROADMAP)

**Nguyên tắc cốt lõi:** Ngưng mở rộng số lượng máy móc; ưu tiên làm sạch, sửa lỗi hiển thị, đồng bộ hóa schema, chuẩn hóa phân loại và nâng chiều sâu học thuật cho kho dữ liệu hiện có trước khi bổ sung nội dung mới.

---

## 10 Hạng mục ưu tiên (Xếp hạng theo tác động thực tế tới người học)

| Thứ tự | Hạng mục | Tác động | Khối lượng mục tiêu | Tiêu chí nghiệm thu (Definition of Done) |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Khắc phục 49 bài Ngữ pháp trắng câu hỏi & dọn 36 câu lặp 119 bài** | **P0** | `49` bài (`prompt` → `question` + `q.id`) & `70` bài Groups 1–7 (`350` câu) + `2` bài `by/until` | 100% bài Ngữ pháp hiển thị đúng câu hỏi; 0 câu hỏi trùng lặp sai chủ điểm giữa các bài; giải thích hiện rõ cho từng lựa chọn. |
| **2** | **Sửa kết nối `#/writing` & `#/speaking` với dữ liệu IELTS/TOEIC sẵn có** | **P1** | `140` đề Writing + `17` bộ Speaking | `#/writing` hiện tên chủ đề (`type`), bộ lọc theo `task`, có `<details>` xem `outline` / `keyVocabulary` / `modelEssay`; `#/speaking` tách rõ nhãn IELTS vs TOEIC Speaking. |
| **3** | **Thay 720 `definition_en` tiếng Việt trong `academic-vocab-c1-c2.json`** | **P1** | `720` từ học thuật C1–C2 | 0% mục có `definition_en == meaning_vi`; chuẩn hóa liên kết với `407` từ trùng trong kho TOEIC A–Z. |
| **4** | **Chuẩn hóa tiêu đề, `editorialStatus` & phân bố đáp án Nghe/Đọc** | **P1** | `part1-photocopier`, `part1-reception-plant`, `28` Part 6, `243` Listening thiếu status, `111` Part 2 `ans=0`, `39` Reading `ans=0` | Mọi bài active có `editorialStatus` rõ ràng (`approved`/`verified`); sửa 2 tiêu đề Part 1; cân bằng A/B/C/D ở JSON gốc; disambiguate 2 bài `Junior Supply Chain Analyst` và 6 bài `"Part 7"`. |
| **5** | **Làm sạch & kiểm duyệt độc lập gói Reserve (Listening 94 + Reading 22)** | **P1** | `94` Listening + `22` Reading + ảnh `part1-supermarket-shelf.jpg` | Thay ảnh `part1-supermarket-shelf.jpg` (lỗi `"Vegetsbles"`), bỏ trùng `batch025-part2-*-v2`, kiểm duyệt chéo trước khi bật active. |
| **6** | **Bổ sung UK IPA thực & Synonyms/Antonyms/Collocations cho Từ điển A–Z** | **P2** | `2.384` từ A–Z (`1.903` thiếu UK, `481` UK=US, `2.384` thiếu syn/ant) | Tối thiểu nhóm từ lõi A1–B2 (~`800–1.000` từ) có UK IPA phân biệt (khi khác US), ≥2 `synonyms`, ≥1 `antonym` (nếu có), và `collocations` thực tế. |
| **7** | **Hợp nhất biến thể từ vựng trùng (`per diem`, `non-compliance`)** | **P2** | `per-diem-n`/`perdiem-n`, `non-compliance*`/`noncompliance*` | Gộp thành 1 ID chuẩn cho `per diem` (giữ bản chuyển hướng ID cũ trong progress nếu người dùng đã học) và thống nhất CEFR cho cặp có/không gạch nối. |
| **8** | **Chuẩn hóa hệ chủ đề (Topic Taxonomy) Listening & Reading về `categories.json`** | **P2** | `~90` nhãn Reading + `~130` nhãn Listening | Quy về 32 mã trong `categories.json` (hoặc trường `topicId` + `topicLabel` tách biệt) để lọc liên thông Từ vựng ↔ Nghe ↔ Đọc. |
| **9** | **Kích hoạt hoặc dọn dẹp hệ Foundation & Objective Maps (`learning-path/`)** | **P2** | `8` tệp JSON (`alphabet-sounds`, `foundation-*`, `objective-*`) | Hoặc nối `alphabet-sounds.json`, `foundation-listening.json`, `foundation-reading*.json` vào tab `"Nền tảng PRE-A1"` của `#/roadmap`, hoặc đóng gói lưu trữ nếu không phát triển tiếp. |
| **10** | **Nâng cấp Mock Test Part 5 & cân bằng phân bố đáp án thô** | **P3** | `3.897` câu Part 5 active (`5` cặp gần trùng + gán `mockEligible`) | Loại 5 cặp gần trùng (`p5-sc-533/671`, `p5-sc-185/new-571`, `p5-sc-216/766`, `p5-sc-400/new-160`, `p5-sc-480/705`), cân bằng tỷ lệ đáp án A (`45.1%` → ~`25%`) ở JSON gốc. |
