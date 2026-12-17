# GRAMMAR PEDAGOGY AUDIT REPORT

- **Nguồn kiểm định trực tiếp:** `data/grammar/lessons.json`, `assets/js/modules/content.js`, `assets/js/modules/shared.js`, `assets/css/components.css`
- **Trạng thái dữ liệu gốc:** KHÔNG SỬA `data/**` (mọi đề xuất chỉnh sửa lưu riêng tại `docs/reports/GRAMMAR_CONTENT_CORRECTIONS_PROPOSED.json`).
- **Ghi chú Git cục bộ:** Working copy `/app/applet` không có thư mục `.git` (`localGitVerificationStatus = LOCAL_GIT_UNVERIFIED`).

## 1. Tổng hợp định lượng toàn bộ kho Ngữ pháp (154 bài · 770 câu)

- **Tổng số bài học:** `154` bài (`VERB: 37`, `CLAUSE: 30`, `WORD: 28`, `MODIFIER: 26`, `SENTENCE: 15`, `TENSE: 10`, `OTHER: 8`).
- **Tổng số câu hỏi (`questions[]`):** `770` câu (`5` câu/bài, `0` lỗi cấu trúc `choices`/`answerIndex`, `0` câu rỗng).
- **Câu hỏi có `q.id` vs thiếu `q.id`:** `525` có `q.id` (`105` bài) · `245` thiếu `q.id` (`49` bài `toeic-*`, dùng field `prompt` thay vì `question`).
- **Cụm câu hỏi trùng nguyên văn (normalized stem):** `36` cụm, phủ `352` lượt câu (`316` lượt dư thừa).
- **Nhóm bài dùng chung bộ 5 câu mẫu theo category:** `7` nhóm phủ `70` bài học (`350` slot câu hỏi — gồm `17 + 15 + 11 + 10 + 6 + 6 + 5` bài).
- **Bài học giữ lại bộ câu gốc trong `exercises[]`:** `58` bài (`0` câu trùng trong toàn bộ `exercises[]`), nhưng UI runtime đang đọc `l.questions || l.exercises` nên `58` bộ `exercises[]` đúng mục tiêu bị bộ `questions[]` trùng đè lên.
- **Chất lượng giải thích đáp án:** `688/770` (`89.4%`) chỉ giải thích vì sao đáp án đúng đúng mà chưa phân tích vì sao các đáp án nhiễu A/B/C/D sai; `41` câu trong nhóm `toeic-*` giải thích rất ngắn (`< 35` ký tự, ví dụ `toeic-modal-verbs-advice-necessity` Q2: `"'ought + to + V0'."`).

## 2. Đánh giá chuẩn sư phạm 9 bước & Kiểm tra UI/Logic (`content.js`, `shared.js`)

| Tiêu chí sư phạm | Kết quả thực tế trong mã & dữ liệu | Đánh giá |
|---|---|---|
| 1. Mục tiêu bài rõ ràng (`title`, `summary`, `level`) | 154/154 bài có đủ `title`, `summary`, `level` | PASS |
| 2. Công thức & ký hiệu trực quan (`formula` + `renderGrammarFormulaBlock`) | 154/154 bài có công thức, UI tách nhóm + chú giải ký hiệu | PASS |
| 3. Giải thích bản chất & bối cảnh sử dụng (`explanation`) | 154/154 bài có giải thích tiếng Việt; UI tô màu `hlText()` | PASS |
| 4. Ví dụ chuẩn + dịch nghĩa + `breakdown` | 154/154 bài có ≥5 ví dụ; 0 thiếu bản dịch; 0 `breakdown` rỗng (nhưng `examples[1..4]` ở 70 bài bị trùng mẫu category) | PARTIAL (Cần làm sạch ví dụ trùng ở 70 bài) |
| 5. Mẹo học & bẫy TOEIC (`tips`, `q.tip`) | Dữ liệu có ở 154/154 bài (`tips[]`) và 525/770 câu (`q.tip`), nhưng UI `grammarCard()` & `renderGrammarQuiz()` hiện chưa hiển thị | GAP ĐÃ PHÁT HIỆN (Đã bổ sung hiển thị an toàn ở runtime) |
| 6. Câu hỏi kiểm tra đúng mục tiêu từng bài | 84/154 bài đúng mục tiêu; **70/154 bài bị dùng chung 7 bộ câu mẫu theo category**, gây lệch mục tiêu nghiêm trọng ở các bài nền tảng (`sentence-svo`, `modal-verbs`, `present-perfect`, v.v.) | FAIL (Đã lập đề xuất sửa ở JSON đi kèm) |
| 7. Giải thích chi tiết ĐÚNG & SAI từng lựa chọn | Mới có 82/770 câu nêu đối chiếu đáp án sai; 688/770 câu mới nêu lý do chọn đáp án đúng | NEEDS IMPROVEMENT |
| 8. Xáo trộn đáp án không rò rỉ, giữ nguyên khi tính điểm & reload | `displayPerm('G:'+l.id+':'+qi, ch.length)` dùng hash ổn định, `grammarAns()` ghi chỉ số gốc `oi` và `formatExplanationHtml()` ánh xạ đúng chữ cái A/B/C/D sau xáo | PASS |
| 9. Chấm điểm, lưu tiến độ & đồng bộ Review Bank | Đã tích hợp lưu `grammar` / `grammarScore` và kết nối `recordQuestionReview` với khóa dự phòng deterministic cho 245 câu thiếu `q.id` | PASS (Sau nâng cấp Phase 4) |

## 3. Phân tích các bài trọng điểm bị lệch mục tiêu

### 3.1. `sentence-svo` (Cấu trúc câu cơ bản: S + V + O · SENTENCE · A2–B1)
- **Nguyên nhân:** Dùng chung bộ 5 câu mẫu nhóm `SENTENCE` với 5 bài khác (`question-forms`, `parallel-structure-toeic`, `text-cohesion-part6-toeic`, `batch025-parallel-structure-toeic`, `batch025-inversion-negative-adverbials-toeic`).
- **Thực trạng từng câu:** Q1 (`reviewed`) chạm nhẹ vị trí V trong SVO; Q2 (`and folders`) và Q4 (`easy`) kiểm tra **Parallel Structure**; Q3 (`Should you need...`) kiểm tra **Đảo ngữ điều kiện loại 1** (C1!); Q5 (`before leaving`) kiểm tra **Giới từ/Liên từ trước V-ing**.
- **Hệ quả:** Học viên mới học bài `S + V + O` bị hỏi đảo ngữ `Should` và cấu trúc song song; trong khi 2 câu `exercises[]` gốc phân biệt S / V / O rất chuẩn thì lại bị ẩn.
- **Đề xuất:** Thay trọn bộ 5 câu trong `GRAMMAR_CONTENT_CORRECTIONS_PROPOSED.json` tập trung vào nhận diện Chủ ngữ, Ngoại động từ, Tân ngữ trực tiếp/gián tiếp và trật tự S-V-O.

### 3.2. `modal-verbs` (Động từ khuyết thiếu · VERB · B1)
- **Nguyên nhân:** Dùng chung bộ 5 câu mẫu nhóm `VERB` với 16 bài khác (`subject-verb-agreement`, `auxiliaries`, `passive-voice`, `gerund-infinitive`, `causative`, `subjunctive`, ...).
- **Thực trạng từng câu:** Q1 (`must be submitted`) kiểm tra **Bị động (V3)** chứ không kiểm tra chọn modal verb; Q2 (`The number of ... has`) kiểm tra **Hòa hợp chủ-vị**; Q3 (`recommended that ... attend`) kiểm tra **Thức giả định**; Q4 (`have an electrician inspect`) kiểm tra **Cầu khiến**; Q5 (`plans to launch`) kiểm tra **Động từ theo sau bởi to-V** — **0/5 câu thực sự kiểm tra cách dùng Modal Verbs**!
- **Đề xuất:** Đã viết lại 5 câu hỏi kiểm tra chọn đúng modal (`must` vs `might`, `could + V0`, `may` vs `ought to`, `must not` vs `don't have to`, `should`) kèm giải thích 4 lựa chọn.

### 3.3. `present-perfect` (Thì hiện tại hoàn thành · TENSE · B1–B2)
- **Nguyên nhân:** Dùng chung bộ 5 câu mẫu nhóm `TENSE` với 5 bài khác (`present-simple`, `past-simple`, `future-forms`, `perfect-tense-sequence-toeic`, `toeic-part5-time-tense-markers`).
- **Thực trạng:** Chỉ Q1 (`since last year -> has opened`) kiểm tra Hiện tại hoàn thành; Q2 (`last Friday -> attended`) kiểm tra Quá khứ đơn; Q3 (`By next quarter -> will have completed`) kiểm tra Tương lai hoàn thành; Q4 (`every thirty minutes -> departs`) kiểm tra Hiện tại đơn; Q5 (`Currently -> is upgrading`) kiểm tra Hiện tại tiếp diễn. Vì vậy các bài `present-simple`, `past-simple`, `future-forms`, `present-perfect` đều có 4/5 câu lạc thì!
- **Đề xuất:** Đã soạn đầy đủ 5 câu riêng cho từng bài `present-perfect`, `past-simple`, `present-simple`, `future-forms` trong `GRAMMAR_CONTENT_CORRECTIONS_PROPOSED.json`.

## 4. Danh mục 7 nhóm bài học trùng bộ câu hỏi mẫu & trùng lặp chuyên đề

- **Nhóm 1 (17 bài · 85 slot · category `VERB`):** `subject-verb-agreement`, `auxiliaries`, `modal-verbs`, `passive-voice`, `gerund-infinitive`, `verb-patterns-toeic`, `advanced-subject-verb-agreement-toeic`, `gerund-infinitive-business-verbs-toeic`, `passive-reporting-process-toeic`, `batch025-subjunctive-recommendation-toeic`, `batch025-causative-have-get-toeic`, `batch025-verb-complement-meaning-toeic`, `batch026-passive-operations-toeic`, `batch026-modals-policy-toeic`, `toeic-part5-causative-verbs`, `toeic-part5-subjunctive-mood`, `toeic-part5-subject-verb-agreement-complex`
- **Nhóm 2 (15 bài · 75 slot · category `CLAUSE`):** `conditionals`, `relative-clauses`, `relative-clause-reference-toeic`, `reduced-relative-participial-clauses-toeic`, `conditional-forms-business-toeic`, `reported-speech-workplace-toeic`, `relative-clauses-reference-toeic`, `batch025-noun-clause-connectors-toeic`, `batch025-reduced-adverbial-clauses-toeic`, `batch026-conditionals-toeic`, `batch026-relative-clauses-toeic`, `batch026-reported-speech-toeic`, `toeic-part5-preposition-vs-conjunction`, `toeic-part5-inversion-conditionals`, `toeic-part5-relative-pronouns`
- **Nhóm 3 (11 bài · 55 slot · category `WORD`):** `parts-of-speech`, `nouns-countability`, `articles`, `adjective-adverb`, `participial-adjectives-toeic`, `determiners-quantifiers-toeic`, `pronouns-reference-agreement-toeic`, `countability-quantifiers-toeic`, `batch025-articles-institutional-nouns-toeic`, `batch026-quantifiers-toeic`, `toeic-part5-noun-suffixes`
- **Nhóm 4 (10 bài · 50 slot · category `MODIFIER`):** `prepositions-time`, `prepositions-place`, `comparatives`, `dependent-prepositions-business-toeic`, `comparatives-business-reporting-toeic`, `prepositions-time-deadlines-toeic`, `batch026-comparatives-toeic`, `toeic-part5-adjective-suffixes`, `toeic-part5-adverb-placement`, `toeic-part5-participle-adjectives`
- **Nhóm 5 (6 bài · 30 slot · category `SENTENCE`):** `sentence-svo`, `question-forms`, `parallel-structure-toeic`, `text-cohesion-part6-toeic`, `batch025-parallel-structure-toeic`, `batch025-inversion-negative-adverbials-toeic`
- **Nhóm 6 (6 bài · 30 slot · category `TENSE`):** `present-simple`, `past-simple`, `future-forms`, `present-perfect`, `perfect-tense-sequence-toeic`, `toeic-part5-time-tense-markers`
- **Nhóm 7 (5 bài · 25 slot · category `OTHER`):** `conjunctions`, `transition-connectors-part6-toeic`, `batch025-concessive-contrast-connectors-toeic`, `batch026-contrast-connectors-toeic`, `toeic-part5-correlative-conjunctions`

- **Trùng câu lẻ ngoài 7 nhóm trên:** `toeic-prepositions-of-time-by-until-within` (Q2) và `toeic-prep-time-by-until-within` (Q2) dùng cùng câu `"The exhibition will remain open _____ Sunday evening."` (cùng đáp án `until`). Ngoài ra bộ 3 bài `toeic-time-prepositions-by-until`, `toeic-prepositions-of-time-by-until-within`, `toeic-prep-time-by-until-within` đang trùng lặp chủ đề trực tiếp.

## 5. Phương án xử lý cho từng vấn đề

1. **Không sửa `data/grammar/lessons.json` trực tiếp trong đợt này**, giữ nguyên toàn bộ ID, `answerIndex`, cấu trúc dữ liệu gốc.
2. **Tại runtime ứng dụng:** Tạo khóa danh tính ổn định `grammar:<lessonId>:q<index>` kèm `fingerprint` nội dung để cả `245` câu thiếu `q.id` đều được theo dõi chuẩn xác trong `review-bank.js`, đồng thời lọc trùng theo `fingerprint` trong hàng đợi Ôn tập để học viên không gặp cùng 1 câu lặp lại nhiều lần từ các bài khác nhau trong 1 phiên.
3. **Tại UI Ngữ pháp (`content.js`):** Hiển thị thêm khối `l.tips` (chỉ khi bài có dữ liệu thật) và `q.tip` sau khi học viên đã chọn đáp án, giúp tận dụng hết tri thức sư phạm đang có sẵn trong JSON.
4. **Cho vòng cập nhật dữ liệu tiếp theo:** Áp dụng `docs/reports/GRAMMAR_CONTENT_CORRECTIONS_PROPOSED.json` (ưu tiên 58 bài khôi phục `exercises[]` gốc + bổ sung 2–3 câu mới/bài, viết mới cho 12 bài `toeic-part5-*`, và chuẩn hóa giải thích 4 lựa chọn cho 688 câu còn lại).
