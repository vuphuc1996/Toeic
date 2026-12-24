# PHASE 6A — PART 5 CONTENT DEVELOPMENT & EDITORIAL QUALITY IMPROVEMENT REPORT

- **Ngày thực hiện:** `2026-12-23`
- **Repository:** `vuphuc1996/Toeic`
- **Branch chính thức:** `main`
  - Baseline trước Phase 6A: `b5505fff9647f8340c1f5648040038c3bccdab0d`
  - Commit Phase 6A trên `main`: `d580cadd542b8153a2a036e98a0ddce3edb48475` (`COMMIT: COMMITTED`, `PUSH: PUSHED`)
  - GitHub Actions Run `51489621267` (trên `d580cadd542b8153a2a036e98a0ddce3edb48475`): `CI: FAILED` tại `qa/test_p1b.mjs:130` (`DEPLOY: SKIPPED`) — giữ nguyên lịch sử lỗi này
  - Commit Phase 6A.1 trên `main`: `c8f7cd10cdfd6d034efa12481c97e741c7640579` (`FIX_COMMIT: COMMITTED`, `FIX_PUSH: PUSHED`)
  - GitHub Actions Run `51491974197` (trên `c8f7cd10cdfd6d034efa12481c97e741c7640579`): `CI_RUN_51491974197: SUCCESS` · `QA_JOB_159129781461: SUCCESS` · `DEPLOY_JOB_159131673675: SUCCESS` (GitHub Pages xác nhận `build-sha.txt` khớp `c8f7cd10cdfd6d034efa12481c97e741c7640579` và deployment báo `success`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái phát hành cuối cùng (`RELEASE_STATUS`):** **`COMPLETE_AND_DEPLOYED`** (Phase 6A.2 dọn 19 artifact QA tự động về baseline `d580cadd542b8153a2a036e98a0ddce3edb48475` và đóng báo cáo)

## 1. Bảng KPI Trước / Sau Phase 6A

| KPI | Trước Phase 6A | Sau Phase 6A | Trạng thái |
| :--- | :---: | :---: | :---: |
| `TOTAL_ITEMS` | 4.003 | **4.003** (`0` xóa, `0` đổi `id`/`wordId`, `118` `wordId` giữ nguyên) | PASS |
| `ACTIVE_ITEMS` | 3.897 (`508` verified + `3.389` approved) | **3.897** (`508` verified + `3.389` approved) | PASS |
| `ARCHIVED_DUPLICATE` | 106 | **106** (giữ nguyên) | PASS |
| `MISSING_SINGLE_ANSWER_REASON` | 2.441 | **0 / 3.897** (bổ sung `2.441` + nâng cấp `17` câu ngắn) | PASS |
| `MISSING_OPTION_EXPLANATIONS` | 2.441 (`9.764` lựa chọn) | **0 / 3.897** (`9.764` mới + nâng cấp `193` câu `p5-sc-*` sáo rỗng/ngắn) | PASS |
| `MISSING_OR_BOILERPLATE_TIPS` | 2.441 thiếu + 99 mẫu chung + 168 ngắn | **0 / 3.897** (`2.441` mới + `267` câu `p5-sc-*` nâng cấp theo ngữ cảnh) | PASS |
| `NONWORD_AND_GRAMMAR_DEFECTS` | 8 lỗi (`launchs`, `eligiblely`, `behalfs/behalfed`, `officials needs`, `workshop delivered`, viết hoa) | **0** | PASS |
| `TRUNCATED_OR_MIXED_VI_TRANSLATIONS` | 1.325 (`65` mega6 + `1.260` p5-new) | **0 / 3.897** | PASS |
| `TRUE_ACTIVE_DUPLICATES_REWRITTEN` | 11 cặp trùng thực sự | **11 câu viết lại** (`0` trùng nguyên văn, `0` cặp cùng đáp án Jaccard >= 0.75) | PASS |
| `RUNTIME_RENDERING_GAP` | `optionExplanations` / `singleAnswerReason` / Mock-Review `tip` bị bỏ qua | **Đã vá sạch** (`shared.js`, `learn.js`, `review-bank.js`) | PASS |
| `DATA_MANIFEST_SHA1` | 88 / 88 | **88 / 88** khớp disk | PASS |
| `BUILD_&_LINT` | — | `npm run build` PASS · `npm run lint` (`0 warnings, 0 errors`) | PASS |
| `QA_SCRIPTS` | — | **18 / 18** script trong `npm run qa` PASS trên GitHub Actions Run `51491974197` (`QA_JOB_159129781461`: `SUCCESS`) | PASS |
| `PROTECTED_DATA` | — | **9 / 9** thư mục bảo vệ khác khớp SHA-256 baseline 100% | PASS |

## 2. Hoàn thiện giải thích & mẹo cho 2.441 câu thiếu + nâng cấp p5-sc-*

- Toàn bộ **2.441** câu active thiếu trường (`p5-new-001` .. `p5-new-2443`, xem danh sách ID đầy đủ trong `completedEnrichedIds` của tệp JSON báo cáo) đã được bổ sung đồng bộ:
  - **2.441** `singleAnswerReason` giải thích lý do đáp án đúng dựa trực tiếp trên ngữ cảnh trái/phải quanh `_____` và điểm ngữ pháp thực tế.
  - **9.764** `optionExplanations` (4/4 lựa chọn/câu, phân biệt `Đúng:` và 3 `Sai:` cụ thể theo từ loại, ngữ pháp, kết hợp từ và ngữ nghĩa).
  - **2.441** `tip` mẹo làm bài 5 giây TOEIC đặc hiệu theo dấu hiệu câu.
  - Bổ sung `grammarCategory` chuẩn hóa trên toàn bộ 2.441 câu `p5-new-*`.
- Đồng thời nâng cấp triệt để **267** `tip` rập khuôn/quá ngắn, **193** bộ `optionExplanations` chứa câu sáo rỗng (`"Không phù hợp về ngữ pháp hoặc ngữ cảnh câu."` / nhãn quá ngắn) và **17** `singleAnswerReason` quá ngắn trên tập `p5-sc-*`.
- **Kiểm toán ngữ nghĩa độc lập (tác nhân/script kiểm toán tách rời bộ sinh):** xác minh **3.897 / 3.897** câu active đều không còn câu sáo rỗng, không lộ chữ cái `A./B./C./D.` cứng gây sai khi xáo trộn phương án, không còn từ sai chính tả và không còn bản dịch cụt/pha tiếng Anh.

## 3. Nhật ký sửa lỗi thực chất trên câu `verified` & `approved`

| ID | Trạng thái | Trường | Trước khi sửa | Sau khi sửa | Lý do sửa |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `p5-sc-1463` | `verified` | `sentence` | City transit officials needs to open the new express bus lane _____ Friday afternoon. | City transit officials need to open the new express bus lane _____ Friday afternoon. | Sửa lỗi hòa hợp chủ-vị: 'City transit officials' là danh từ số nhiều nên phải dùng 'need', không dùng 'needs'. |
| `p5-sc-1449` | `verified` | `sentence` | _____ the tight schedule, the it department still managed to install new firewall software. | _____ the tight schedule, the IT department still managed to install new firewall software. | Chuẩn hóa viết hoa danh từ viết tắt 'IT' ('the IT department'). |
| `p5-sc-1459` | `verified` | `sentence` | _____ the tight schedule, the hr coordinator still managed to schedule five candidate interviews. | _____ the tight schedule, the HR coordinator still managed to schedule five candidate interviews. | Chuẩn hóa viết hoa danh từ viết tắt 'HR' ('the HR coordinator'). |
| `p5-sc-1472` | `verified` | `sentence` | The workshop must be _____ before the end of the day. | The breakfast boxes must be _____ before the end of the day. | Sửa lỗi logic ngữ nghĩa: buổi hội thảo ('workshop') không thể 'be delivered' (được giao); đổi chủ ngữ thành 'The breakfast boxes' cho khớp ngữ cảnh câu p5-sc-1471..1475. |
| `p5-sc-1482` | `verified` | `choices[2]` | launchs | launches | Sửa lỗi chính tả từ không tồn tại 'launchs' thành động từ chia ngôi thứ ba số ít đúng chính tả 'launches'. |
| `p5-sc-1523` | `verified` | `choices[1]` | eligiblely | ineligibility | Thay thế phương án nhiễu không có thật trong tiếng Anh ('eligiblely') bằng danh từ có thật 'ineligibility' (sự không đủ điều kiện). |
| `p5-new-809` | `approved` | `choices` | behalfs,behalfed,behaving,behalf | behavior,beholding,behaving,behalf | Thay thế 2 từ không tồn tại trong tiếng Anh ('behalfs', 'behalfed') bằng từ có thật ('behavior', 'beholding') trên toàn bộ 63 câu Collocation (on behalf of). |
| `p5-new-829` | `approved` | `choices` | behalf,behalfs,behalfed,behaving | behalf,behavior,beholding,behaving | Thay thế 2 từ không tồn tại trong tiếng Anh ('behalfs', 'behalfed') bằng từ có thật ('behavior', 'beholding') trên toàn bộ 63 câu Collocation (on behalf of). |

- Ngoài các lỗi riêng lẻ trên:
  - Sửa đồng bộ **65 / 65** bản dịch `translationVi` pha tiếng Anh/giữ chỗ trong nhóm `p5-sc-1446` .. `p5-sc-1510` (`verified`).
  - Sửa đồng bộ **63 / 63** câu `Collocation (on behalf of)` chứa từ không có thật `behalfs` / `behalfed` → `behavior` / `beholding`.
  - Sửa đồng bộ **1.260 / 1.260** bản dịch `translationVi` bị cắt mất phần vế mở rộng ở 63 nhóm kịch bản `p5-new-794` .. `p5-new-2093`.

## 4. Rà soát & xử lý câu gần trùng (Near-Duplicate Audit)

- Toàn bộ 3.897 câu active được quét theo Jaccard tập từ >= 0.75 (257 cặp sau xử lý):
  - **11 cặp trùng thực sự (cùng cấu trúc & cùng đáp án)** → viết lại hoàn toàn 11 câu ở trạng thái `approved`, giữ nguyên `id`, `editorialStatus` và tổng `3.897` câu active:
| ID viết lại | Trùng với | Trạng thái | Câu trước | Câu sau | Lý do |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `p5-sc-705` | `p5-sc-480` | `approved` | We hired temporary staff to clear the _____ of holiday orders. | All international freight shipments must undergo _____ at the port of entry before inland transport begins. | Trùng gần như nguyên văn với p5-sc-480 ('clear the _____ of holiday orders' -> 'backlog'). Viết lại thành câu Logistics mới kiểm tra cụm từ 'customs clearance'. |
| `p5-new-576` | `p5-sc-770` | `approved` | _____ you need technical assistance, please dial extension 402. | _____ the zoning board reviewed the revised blueprint earlier, construction would have begun in April. | Trùng nguyên văn với p5-sc-770 ('_____ you need technical assistance, please dial extension 402.' -> 'Should'). Viết lại thành câu đảo ngữ điều kiện loại 3 mới. |
| `p5-sc-340` | `p5-sc-145` | `approved` | Please handle all fragile laboratory samples with _____. | Forklift operators must exercise extreme _____ when navigating the loading ramp in wet weather. | Trùng gần như nguyên văn với p5-sc-145 (verified: 'Please handle all fragile laboratory samples with (extreme) _____.'). Viết lại theo ngữ cảnh vận hành xe nâng tại kho. |
| `p5-new-002` | `p5-sc-145` | `approved` | All laboratory technicians must handle chemical samples with extreme _____. | All warehouse personnel must wear steel-toed boots inside the loading zone without _____. | Trùng cấu trúc và mục tiêu với p5-sc-145 (verified: 'handle chemical/laboratory samples with extreme _____'). Viết lại câu An toàn lao động mới với 'without exception'. |
| `p5-new-561` | `p5-sc-115` | `approved` | The committee has not yet decided _____ to host the summit in Hanoi or Da Nang. | Purchasing managers must evaluate _____ to renew the existing fleet lease or switch to electric vans. | Gần trùng với p5-sc-115 (verified: 'The committee has not yet decided _____ to host the annual gala/summit in Hanoi or Da Nang.' -> 'whether'). Viết lại theo ngữ cảnh ký hợp đồng nhà cung cấp. |
| `p5-new-571` | `p5-sc-185` | `approved` | Staff members are encouraged to _____ energy by turning off idle monitors. | Department heads are encouraged to _____ surplus travel funds toward staff training workshops. | Gần trùng với p5-sc-185 (verified: 'Staff members are encouraged to _____ energy by turning off monitors...' -> 'conserve'). Viết lại với động từ tài chính 'allocate'. |
| `p5-sc-766` | `p5-sc-216` | `approved` | The seminar was _____ informative that staff requested a follow-up. | The new inventory dashboard proved _____ intuitive that warehouse clerks mastered it in a single afternoon. | Gần trùng với p5-sc-216 (verified: 'The seminar was _____ informative that attendees/staff requested a follow-up.' -> 'so'). Viết lại với ngữ cảnh ra mắt phần mềm. |
| `p5-sc-940` | `p5-sc-494` | `approved` | The warranty does not cover damage caused by _____ installation. | Routine lubrication prevents _____ wear on high-speed conveyor bearings. | Gần trùng với p5-sc-494 ('The warranty does not cover damage caused by _____ use/installation.' -> 'improper'). Viết lại với ngữ cảnh từ vựng an toàn thiết bị. |
| `p5-sc-671` | `p5-sc-533` | `approved` | Ms. Kim is familiar _____ the new payroll software. | The updated accounting plugin is fully compatible _____ our existing cloud invoicing platform. | Gần trùng với p5-sc-533 ('(Is) Ms. Kim (is) familiar _____ the new inventory/payroll software.' -> 'with'). Viết lại với cụm giới từ 'capable of' / 'compatible with'. |
| `p5-new-1122` | `p5-sc-1060` | `approved` | _____ you need a replacement badge, visit Security on the ground floor. | _____ any vendor fail to meet the delivery window, a penalty fee will be deducted automatically. | Gần trùng với p5-sc-1060 ('_____ you need a replacement badge, visit Security on Floor 1 / the ground floor.' -> 'Should'). Viết lại với ngữ cảnh đảo ngữ điều kiện loại 1 hoàn toàn mới. |
| `p5-new-619` | `p5-new-261` | `approved` | Employees may carry over up to five unused vacation days _____ the next year. | All legacy customer records will be migrated _____ the encrypted cloud database this weekend. | Gần trùng với p5-new-261 ('Employees may carry over up to five unused vacation days _____ the next (calendar) year.' -> 'into'). Viết lại theo ngữ cảnh giới từ chuyển đổi hệ thống IT. |
  - **6 cặp biến thể cùng khuôn mẫu khác động từ** (`p5-sc-1472/1487/1492/1497`): giữ nguyên sau khi sửa chủ ngữ câu `p5-sc-1472`.
  - **251 cặp False Positive:** dùng chung bối cảnh công việc nhưng kiểm tra các điểm ngữ pháp và đáp án hoàn toàn khác nhau — giữ nguyên.

## 5. Vá lỗi hiển thị Runtime (Mục 8)

- **Bằng chứng lỗi trước khi sửa:**
  1. `assets/js/modules/shared.js` (`formatExplanationHtml`) chỉ đọc `q.choiceExplanations`, bỏ qua hoàn toàn `q.optionExplanations` và `q.singleAnswerReason` của Part 5.
  2. `assets/js/modules/learn.js` tại màn hình Review bài thi thử (`#/mocktest`) gọi `formatExplanationHtml` mà thiếu `includeTip: true` và `dedupeLetterLines: true`, khiến `tip` và giải thích từng đáp án không hiển thị; đồng thời `pendingReviews` và Review Bank bỏ sót `optionExplanations` và `singleAnswerReason`.
  3. `assets/js/modules/review-bank.js` chưa lưu `singleAnswerReason` trong `STRING_SNAPSHOT_KEYS` và chưa lấy dự phòng `snapshot.optionExplanations`.
- **Sửa tối giản & kiểm chứng không hồi quy:**
  - Cập nhật `shared.js`, `learn.js`, `review-bank.js` theo đúng phạm vi lỗi.
  - Kiểm thử toàn bộ **24 hoán vị** (`4!`) trên `formatExplanationHtml` (cả Part 5 lẫn toàn bộ bộ test Grammar `test_grammar_shuffle_explanations`, `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`) — **PASS 100%**, không làm ảnh hưởng Grammar/Reading/Listening.

## 6. Phân bố ngân hàng câu hỏi Part 5 sau Phase 6A (3.897 câu active)

### Theo cấp độ (Level)
| Cấp độ | Số câu |
| :--- | :---: |
| B1 | 1673 |
| B2 | 1287 |
| A2 | 729 |
| C1 | 199 |
| A1 | 9 |

### Theo nhóm ngữ pháp / kỹ năng hàng đầu (`grammarCategory` — 69 nhóm)
| Nhóm | Số câu |
| :--- | :---: |
| Word Forms | 882 |
| Collocations | 371 |
| Prepositions | 349 |
| Vocabulary | 306 |
| Conjunctions | 282 |
| Passive Voice | 219 |
| Verb Patterns | 196 |
| Pronouns & Determiners | 179 |
| Relative Clauses | 152 |
| Comparatives | 140 |
| Verb Tenses | 88 |
| Conditionals | 73 |
| Subject-Verb Agreement | 52 |
| Modal Verbs | 51 |
| Prepositions and Collocations | 47 |
| WORD | 41 |
| Adjectives and Adverbs | 35 |
| Modifiers | 31 |

### Theo chủ đề hàng đầu (`topic` — 245 chủ đề)
| Chủ đề | Số câu |
| :--- | :---: |
| Finance | 278 |
| HR | 276 |
| Logistics | 242 |
| Facilities | 162 |
| Marketing | 150 |
| Legal | 145 |
| Operations | 139 |
| IT | 130 |
| Events | 122 |
| Sales | 95 |
| Service | 92 |
| Business | 88 |
| Technology | 87 |
| Procurement | 79 |
| Training | 75 |

## 7. Checksums & Bảo vệ dữ liệu

- `data/practice/part5-sentence-completion.json`:
  - Trước Phase 6A: SHA-256 `11f37784b8bf19defb564b33e861a09d244ef36e33f0f8c6c348a9e2702a8400` · SHA-1 `dfbd67fdffb58b0c6fdba3b7ad992c8926c879d5`
  - Sau Phase 6A: **SHA-256 `9716685f04d82b05925a575f6ead38726115639b14b13002872cb052cbab1465`** · **SHA-1 `7ff9ab7cbc15327b94cff5f61a84c808fca99230`**
- `data/**` (`89` tệp) SHA-256:
  - Trước Phase 6A: `45297185e4862076228131cfc14acfd2265d08ef8f367334cee8e8403b42a6c1`
  - Sau Phase 6A: **`5a25944d0d3971a11bf2ef6130a7ba3261ecc86c5d571badc85fb4dee1581df4`**
- `data/practice/**` (`1` tệp) SHA-256: **`ce2b4930dd0b0fe7a3dd610c2cb6146c61dc4b75a28448e12866a43e4b06c361`**

### 9 thư mục bảo vệ ngoài phạm vi (KHỚP 100% baseline)
| Thư mục | Số tệp | SHA-256 | Trạng thái |
| :--- | :---: | :--- | :---: |
| `data/vocabulary` | 65 | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | UNCHANGED |
| `data/grammar` | 1 | `ced8f40a0bd95f7a695896348ba46eb90b1e64b245f6d2c687f723d4225acd57` | UNCHANGED |
| `data/readings` | 1 | `7189ef7fcc6dc7c90341c471c10a68f0e12f1b2f069f7540c77887b1da7ed7c0` | UNCHANGED |
| `data/listening` | 1 | `8f36695afa74b8082d2c2deb0c4dee2f3ec54c347da48daecb1b848757d4089c` | UNCHANGED |
| `data/ielts` | 4 | `f1dad3b1e1b6fea709ab81057e8e70cafa957389e8d36a517b78be99884fb41d` | UNCHANGED |
| `data/learning-path` | 11 | `a1a24f8c21a83615a5ebce03400189dba2028f8f24cc6d5345faf4c3fc52c751` | UNCHANGED |
| `data/robot` | 1 | `96ed76c6909d2a4a35721f7bb1d450cf0a50069920ed061eb587d4224b22ba89` | UNCHANGED |
| `data/verbs` | 1 | `577acf27b31f28f4a5c0eea6c06919d9078ccadb1741bd118b584aa87df18090` | UNCHANGED |
| `assets/listening` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | UNCHANGED |

## 8. Kết quả kiểm thử, SRS, Ổn định CI (Phase 6A.1) & Đóng phát hành (Phase 6A.2)

### Lịch sử CI trên Phase 6A (`d580cadd542b8153a2a036e98a0ddce3edb48475`)
- GitHub Actions Run `51489621267`: Build, Lint (`0 warnings, 0 errors`), Protected data checks, Grammar Phase 4A/4B, Vocabulary Phase 5, Phase 6A Part 5, Data cache, Storage integrity, P0, P1A đều **PASS**.
- Thất bại tại `qa/test_p1b.mjs:130`: `Expected 6/7 badge in lesson list, got ''` trong khi `grammarScore` đã đúng `{ correct: 6, total: 7 }` → job `deploy` bị `SKIPPED`. Lịch sử thất bại này được giữ nguyên và đã được khắc phục hoàn toàn ở Phase 6A.1.

### Khắc phục & Xác minh CI Phase 6A.1 (`c8f7cd10cdfd6d034efa12481c97e741c7640579`)
- **Nguyên nhân gốc (race condition trong test):** Khi click `[data-act=gdone]`, `screens.js:445` gọi `grammarDone()` (cập nhật đồng bộ `ctx.progress.grammarScore[id]`), sau đó chạy `await withLoading({ fn: async () => { await persistProgress(); redraw(); } })`. Vì `persistProgress()` ghi IndexedDB bất đồng bộ trước khi `redraw()` vẽ lại `#gres`, lệnh cũ `pg.waitForSelector('.badge-ok, .badge-warn')` (dòng 121 và mẫu tương tự ở dòng 168) khớp ngay với badge phản hồi đã có sẵn trong `#gram-quiz` trước khi `#gres` kịp cập nhật.
- **Sửa tối giản (`qa/test_p1b.mjs`, giữ nguyên đến hiện tại):**
  - Mục 5 (dòng 121–144): thay bằng `pg.waitForFunction(...)` chờ đúng hàng bài học đích trong `#gres button[data-act="gsel"]` khớp `initInfo.id` có `data-status="warn"` và `.badge-warn` chứa `'6/7'`; bổ sung khối chẩn đoán khi timeout (`lessonId`, `lessonRowDom`, `currentRowDom`, `currentSelArg`, `grammarScore`, `grammarDone`, `grammarPartial`) mà không hạ chuẩn assertion.
  - Mục 6 (dòng 197–202): thay `waitForSelector('.badge-ok')` bằng `pg.waitForFunction(...)` chờ đúng hàng `lid` trong `#gres` có `data-status="ok"` và `.badge-ok` chứa `'100%'`.
- **Xác minh GitHub Actions & GitHub Pages thực tế:**
  - `FIX_COMMIT: COMMITTED` (`c8f7cd10cdfd6d034efa12481c97e741c7640579`) · `FIX_PUSH: PUSHED` lên `main`
  - `CI_RUN_51491974197: SUCCESS`
  - `QA_JOB_159129781461` (`Syntax, Lint & Playwright QA`): `SUCCESS`
  - `DEPLOY_JOB_159131673675` (`Deploy Verified Build to GitHub Pages`): `SUCCESS`
  - GitHub Pages deployment `8809730188` báo `success` tại `https://vuphuc1996.github.io/Toeic/`, `build-sha.txt` khớp chính xác `c8f7cd10cdfd6d034efa12481c97e741c7640579`.
  - `RELEASE_STATUS: COMPLETE_AND_DEPLOYED`.

### Dọn artifact QA tự động (Phase 6A.2)
- Đối chiếu diff giữa `d580cadd542b8153a2a036e98a0ddce3edb48475` và `c8f7cd10cdfd6d034efa12481c97e741c7640579` xác nhận có **19** tệp QA sinh tự động từ `npm run qa` (`qa/REPORT_LATEST.md` + `18` ảnh PNG trong `qa/screenshots/`) bị đưa vào commit Phase 6A.1:
  - `qa/REPORT_LATEST.md`, `1024x768-dashboard.png`, `1180x820-dashboard.png`, `1366x768-buddy-report.png`, `1366x768-dashboard.png`, `1366x768-eval.png`, `1366x768-onboarding.png`, `1440x900-dashboard.png`, `1920x1080-dashboard.png`, `320x740-eval.png`, `375x812-eval.png`, `390x844-dictionary-open.png`, `390x844-dictionary.png`, `430x932-dashboard.png`, `600x900-dashboard.png`, `768x1024-dashboard.png`, `768x1024-eval.png`, `820x1180-dashboard.png`, `844x390-dashboard.png`.
- Tất cả **19 / 19** tệp trên đã được khôi phục nguyên trạng về đúng phiên bản (khớp Git blob SHA 100%) trong commit cha `d580cadd542b8153a2a036e98a0ddce3edb48475`.
- Giữ nguyên `qa/test_p1b.mjs`, toàn bộ bài kiểm thử QA, `data/**` (`89` tệp, SHA-256 `5a25944d0d3971a11bf2ef6130a7ba3261ecc86c5d571badc85fb4dee1581df4`), `assets/listening/**` (`13` tệp, SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`), `sw.js` (`CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r19'`) và nhánh `candidate` (`120259d96773bca267c0f9e918e4c398a45f14ba`).
- Kiểm tra sau dọn dẹp (không chạy lại `npm run qa` để tránh ghi đè lại `qa/REPORT_LATEST.md` & ảnh QA): `npm run build` **PASS**, `npm run lint` **PASS** (`0 warnings, 0 errors`).

## 9. Kết thúc & đồng bộ Phase 6A.2

> Trạng thái Phase 6A & 6A.1: **`COMPLETE_AND_DEPLOYED`** (commit `c8f7cd10cdfd6d034efa12481c97e741c7640579` đang chạy trên GitHub Pages).

Lệnh commit/push cho bản đóng hồ sơ & dọn artifact Phase 6A.2:

```bash
git checkout main
git add \
  qa/REPORT_LATEST.md \
  qa/screenshots \
  docs/reports/PHASE_6A_PART5_DEVELOPMENT_REPORT.md \
  docs/reports/PHASE_6A_PART5_DEVELOPMENT_REPORT.json
git commit -m "chore(qa): finalize phase 6a release reports and clean artifacts"
git push origin main
```


