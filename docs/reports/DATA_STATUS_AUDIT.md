# KIỂM ĐỊNH TRẠNG THÁI DỮ LIỆU & LUỒNG NẠP RUNTIME (DATA STATUS AUDIT)

- **Mục tiêu:** Đối chiếu toàn bộ trạng thái biên tập (`editorialStatus`, `mockEligible`), số lượng bản ghi đang hoạt động (active), dự trữ (`reserve-pending-independent-review`), lưu trữ (`archived-*`), dữ liệu thiếu nhãn trạng thái, và độ khớp với bộ lọc trong code runtime + số liệu hiển thị tại `#/data`.
- **Nguồn đối chiếu:** Kiểm tra trực tiếp `data/**`, `assets/js/data/loader.js`, `assets/js/modules/content.js`, `assets/js/modules/learn.js`, `assets/js/modules/dictionary.js`, và `assets/js/modules/screens.js`.

---

## 1. Bảng tổng hợp trạng thái trên đĩa vs. Runtime thực tế

| Kho dữ liệu | Tổng trên đĩa | Đang hoạt động (Active) | Dự trữ (`reserve-pending-independent-review`) | Lưu trữ (`archived-*`) | Thiếu `editorialStatus` | Hành vi bộ lọc Runtime thực tế |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Từ vựng chính A–Z (`data/vocabulary/[A-Z].json`)** | `2.384` từ (`2.546` senses) | `2.384` | `0` | `0` | `2.384` (không dùng field này) | Khớp 100% `data/manifest.json` (`totalWords: 2384`; A1 `65`, A2 `264`, B1 `488`, B2 `877`, C1 `690`). |
| **Batch Vocabulary (`data/vocabulary/batch-*.json`)** | `39` tệp (`842` mục dict) | `0` nạp riêng | `0` | `0` | `—` | Không được JS import; `842/842` từ đã hợp nhất vào 26 shard A–Z. |
| **Học thuật C1–C2 (`data/ielts/academic-vocab-c1-c2.json`)** | `720` từ | `720` | `0` | `0` | `720` | Tải ở `#/dictionary` tab `Học thuật C1-C2`. |
| **Thuật ngữ liên quan (`data/related-terms.json`)** | `2.422` mục | `2.422` | `0` | `0` | `2.422` | Tải ở `#/dictionary` tab `Thuật ngữ liên quan`. |
| **Ngữ pháp (`data/grammar/lessons.json`)** | `154` bài (`770` Qs + `169` legacy `exercises`) | `154` bài (`462` Q hiển thị / `770` Q trên đĩa) | `0` | `0` | `154` | `content.js:314` cắt `.slice(0, 3)` → ẩn **308 câu Q4–Q5**. Trước khi sửa UI, `49` bài (`245` Q) trắng câu dẫn do dùng `prompt`. |
| **Động từ bất quy tắc (`data/verbs/irregular-verbs.json`)** | `150` mục | `150` | `0` | `0` | `150` | Nạp đủ ở `#/grammar` tab `150 Động từ bất quy tắc`. |
| **Nghe hiểu (`data/listening/listening-library.json`)** | `337` bài (`710` Q) | **`243`** (`512` Q; `499` `mockEligible !== false`) | **`94`** (`198` Q: P1 `4`, P2 `38`, P3 `28`, P4 `24`) | `0` | **`243`** (toàn bộ bài active chưa gán `editorialStatus`) | `content.js:415` & `learn.js:292` lọc bỏ `editorialStatus === 'reserve-pending-independent-review'` → dùng `243` bài (`512` Q luyện nghe; `499` Q trong Mock Test do `13` Q có `mockEligible: false`). |
| **Đọc hiểu (`data/readings/reading-library.json`)** | `162` bài (`810` Q) | **`127`** (`635` Q; `607` `mockEligible !== false`) | **`22`** (Part 7, `110` Q) | **`13`** (`archived-reading-part5`, `65` Q) | **`28`** (`4` Part 6 + `24` Part 7 đang active vì không thuộc 2 nhóm loại trừ) | `loader.js:30` loại `archived-reading-part5` (`149`); `content.js:532` & `learn.js:304` loại thêm `reserve-pending-independent-review` → còn **`127` bài active** (`approved: 77`, `verified: 12`, `internal-editorial-reviewed: 10`, `<missing>: 28`). Toàn bộ `28` bài Part 6 có 5 câu trong đó câu 5 gắn `mockEligible: false` (`635 - 28 = 607` Q vào Mock Test). |
| **Part 5 (`data/practice/part5-sentence-completion.json`)** | `4.003` câu | **`3.897`** (`approved: 3.389`, `verified: 508`) | `0` | **`106`** (`archived-duplicate`) | `0` | `loader.js:32` loại `archived-duplicate` → `3.897` câu; `learn.js:281` chỉ đưa `approved`/`verified` và `mockEligible !== false` vào Mock Test (`3.897` câu, trường `mockEligible` hiện vắng mặt nên mặc định đều vào pool). |
| **Speaking (`data/ielts/speaking-bank.json`)** | `17` bộ | `17` | `0` | `0` | `17` | Tải ở `#/speaking` (`content.js:102`). Nội dung là IELTS Speaking Parts 1–3; `sampleAnswer`, `usefulPhrases`, `prepNotes` không được render trên UI. |
| **Writing (`data/ielts/writing-prompts.json`)** | `140` đề | `140` | `0` | `0` | `140` | Tải ở `#/writing` (`content.js:699`). Thiếu `title`/`topic` (dùng `type`), bỏ qua `outline`, `keyVocabulary`, `modelEssay`, `tips`. |
| **Lộ trình & Đầu vào (`data/learning-path/*.json`)** | `11` tệp | `3` tệp (`pre-a1-a1.json` 23 bài, `b1-c1.json` 30 bài, `placement-diagnostic.json` 20 câu) | `8` tệp JSON bổ sung chưa nối runtime | `0` | `—` | `content.js:122` chỉ tải `pre-a1-a1.json` & `b1-c1.json`, plus `placementDiagnostic()`. |

---

## 2. Chi tiết phân tích theo nhóm trạng thái

### 2.1 Listening (`data/listening/listening-library.json`)
| `editorialStatus` | Part 1 | Part 2 | Part 3 | Part 4 | Tổng bài | Tổng câu hỏi |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| *(Thiếu trường / Active)* | 8 | 107 | 68 | 60 | **243** | **512** (`499` `mockEligible !== false`) |
| `reserve-pending-independent-review` | 4 | 38 | 28 | 24 | **94** | **198** |
| **Tổng cộng** | **12** | **145** | **96** | **84** | **337** | **710** |

**Vấn đề phát hiện:**
1. `#/data` (`screens.js:246`) trước đây ghi cứng `335 mục`, sai cả tổng trên đĩa (`337`) lẫn số bài đang mở (`243`).
2. `243` bài đang chạy thực tế hoàn toàn **chưa có nhãn `editorialStatus`** (`approved`/`verified`), gây khó kiểm soát quy trình QA nội bộ.
3. Trong `243` bài active có `13` câu hỏi gắn `mockEligible: false`, giúp giảm tỉ lệ vào Mock Test nhưng vẫn hiển thị khi luyện ở `#/listening`.

### 2.2 Reading (`data/readings/reading-library.json`)
| `editorialStatus` | Part 5 | Part 6 | Part 7 | Tổng bài | Tổng câu hỏi | Đưa vào `#/reading`? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `approved` | 0 | 16 | 61 | **77** | 385 | Có |
| `verified` | 0 | 4 | 8 | **12** | 60 | Có |
| `internal-editorial-reviewed` | 0 | 4 | 6 | **10** | 50 | Có |
| *(Thiếu trường)* | 0 | 4 | 24 | **28** | 140 | Có |
| `reserve-pending-independent-review` | 0 | 0 | 22 | **22** | 110 | Không (bị lọc ở `content.js:532` & `learn.js:304`) |
| `archived-reading-part5` | 13 | 0 | 0 | **13** | 65 | Không (bị lọc ở `loader.js:30`) |
| **Tổng cộng** | **13** | **28** | **121** | **162** | **810** | **127 active** (`635` Qs) |

**Vấn đề phát hiện:**
1. `loader.js:30` tạo hàm `readingLibraryActive()` lọc `archived-reading-part5` (`162 - 13 = 149`), nhưng `content.js:532` lọc tiếp `reserve-pending-independent-review` (`149 - 22 = 127`). Vì vậy con số `149 mục hoạt động` hardcode trong `screens.js:246` và comment ở `content.js:528` là **số cũ trước khi bổ sung 22 bài reserve**.
2. Toàn bộ `28` bài Part 6 đều có `5` câu hỏi: câu `1..4` là bài điền chỗ trống chuẩn Part 6, câu `5` gắn `mockEligible: false` và UI `#/reading` hiển thị đúng huy hiệu `"Câu bổ trợ – không thuộc 4 câu Part 6 chuẩn"`. Tuy nhiên `learn.js:360-369` (`restoreMockPool`) thiếu check `q.mockEligible===false` đối với Reading (mặc dù `buildMockPool` ở dòng `309` có check nên khóa đó không bao giờ được sinh mới).
3. `28` bài đang active thiếu `editorialStatus` (`4` Part 6 + `24` Part 7 gồm các bài đầu `office-schedule`, `meeting-notice`, `business-travel`, v.v.) cần được rà soát để gắn `approved`/`verified` đồng bộ.

### 2.3 Part 5 (`data/practice/part5-sentence-completion.json`)
| `editorialStatus` | Số câu | Đưa vào Mock Test? | Ghi chú |
| :--- | :---: | :---: | :--- |
| `approved` | `3.389` | Có | Bao gồm cả `6` câu bản giữ lại của 6 cặp trùng nguyên văn. |
| `verified` | `508` | Có | Bao gồm `p5-sc-1372` đã được sửa trước đó (`ans: 0`, `"acknowledge"`). |
| `archived-duplicate` | `106` | Không | `100` câu nhân bản kỹ thuật (`p5-sc-1251..1350`) + `6` bản trùng câu dẫn. |
| **Tổng cộng** | **`4.003`** | **`3.897` active** | `1.757/3.897` (**45.1%**) câu active có `answerIndex == 0` ở JSON thô (`p5-sc-*`: `60.7%`); hiện phụ thuộc vào `makePerms` xáo trộn trên runtime. |

### 2.4 Grammar (`data/grammar/lessons.json`) & Writing (`data/ielts/writing-prompts.json`)
- **Grammar (`154` bài):** `0` bài có `editorialStatus`; `49` bài thiếu `q.id` và dùng khóa `prompt` thay vì `question`; `70` bài dùng câu mẫu lặp 7 nhóm; `58` bài mang kèm `169` `exercises` legacy không được UI đọc.
- **Writing (`140` đề):** `0` bài có `editorialStatus`, `0` bài có `title`/`topic`.

---

## 3. Sai lệch hiển thị giữa số liệu thật và `#/data` + `#/dictionary` (đã xác nhận & khắc phục an toàn)

| Vị trí | Trước khi sửa | Thực tế dữ liệu đang chạy | Biện pháp xử lý an toàn (không đổi `data/**`) |
| :--- | :--- | :--- | :--- |
| `screens.js:246` (`#/data` — Bài nghe) | Hardcode `335 mục` | **`243` hoạt động / `337` tổng** (`94` dự trữ) | Đọc và đếm động từ `listeningLibrary()` (kèm fallback an toàn). |
| `screens.js:246` (`#/data` — Bài đọc) | Hardcode `149 mục hoạt động` | **`127` hoạt động / `162` tổng** (`22` dự trữ, `13` lưu trữ) | Đọc và đếm động từ `readingLibrary()` & `readingLibraryActive()`. |
| `screens.js:246` (`#/data` — Part 5) | Không hiển thị | **`3.897` hoạt động / `4.003` tổng** | Bổ sung dòng trạng thái Part 5 vào `#/data` từ `practicePart5()` & `practicePart5Active()`. |
| `dictionary.js:89` (`#/dictionary` subtitle) | `D.acad.length||100` · `D.terms.length||815` (không format dấu chấm ở `2422`) | **`720` học thuật · `2.422` thuật ngữ** | Dùng `.toLocaleString('vi-VN')` và chỉ hiển thị khi mảng đã nạp (`720`, `2.422`), bỏ hằng số lỗi thời `100` / `815`. |
