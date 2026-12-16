# BÁO CÁO NGHIỆM THU ĐỐI CHIẾU CUỐI CÙNG (FINAL ACCEPTANCE AUDIT · P0–P2)

- **Dự án:** TOEIC Dictionary & Workspace (`v2.96.18`)
- **Phạm vi vòng này:** **READ-ONLY AUDIT + REPORT CORRECTION** (chỉ cập nhật/tạo báo cáo trong `docs/reports/`; **`0` sửa đổi `data/**`, `0` sửa đổi runtime `assets/**` / `sw.js` / `index.html`, `0` xóa báo cáo cũ**)
- **Kết luận tổng thể:** **`ACCEPTED_WITH_MANUAL_QA_PENDING`** — **KHÔNG CẤP `FINAL PASS`** cho tới khi hoàn tất kiểm thử âm thanh Web Speech API thực tế trên thiết bị vật lý (P0) và có quyết định phê duyệt biên tập/schema cho P1-C, P2-A, P2-B.
- **Giới hạn Git & Triển khai:** **KHÔNG commit · KHÔNG push · KHÔNG tạo PR · KHÔNG deploy · KHÔNG chạm `main`.**

---

## 1. Đối chiếu GitHub Remote & Working Copy cục bộ

| Thuộc tính | Giá trị đã đối chiếu | Nguồn xác nhận |
| :--- | :--- | :--- |
| Working copy cục bộ | `/app/applet` | Kiểm tra trực tiếp hệ thống tệp |
| Thư mục `.git` cục bộ | **Không tồn tại (`false`)** | Kiểm tra trực tiếp hệ thống tệp |
| `localGitVerificationStatus` | **`NOT_VERIFIED_NO_DOT_GIT`** | Không thể chạy lệnh Git cục bộ kiểm tra HEAD/branch |
| Kho GitHub & nhánh | `vuphuc1996/Toeic` · nhánh `candidate` | Đối chiếu GitHub remote được cung cấp ở vòng rà soát |
| Commit tham chiếu cũ | `22a21ce67def78e926033ca924c6b0166b1eeb97` | Đối chiếu GitHub remote |
| Commit trung gian | `bc22aac464b8aec9109a2970490d4c02f0893d71` | Đối chiếu GitHub remote |
| **Remote HEAD (`candidate`)** | **`add75a07ec957d3b60e83fe0da1d1a0641403356`** (Parent: `bc22aac464b8aec9109a2970490d4c02f0893d71`) | Đối chiếu GitHub remote |
| **`main` HEAD đã kiểm tra** | `8c8ade38fab21a0177edc585afb24e12e83adcb0` | Đối chiếu GitHub remote |
| So sánh `22a21ce` -> `add75a07` | `2` commits ahead, `0` behind; `38` files changed (`8` source/SW, `18` reports, `12` QA, `0` `data/**`, `0` deleted reports) | Đối chiếu GitHub remote (không quy kết tác giả cho 2 commit trên remote) |

> **Lưu ý minh bạch:** Vì `/app/applet` không có `.git`, mọi khẳng định về trạng thái `22a21ce -> bc22aac -> add75a0` và diff `38` tệp trên GitHub remote được ghi nhận theo kết quả đối chiếu GitHub độc lập trong yêu cầu nghiệm thu, **tách biệt rõ ràng** với những gì xác minh trực tiếp bằng đĩa cứng trên `/app/applet`.

---

## 2. Đặc tả thuật toán `SOURCE_TREE_SHA256` & Danh mục Hash Runtime / QA

### 2.1 Đặc tả tái lập đầy đủ `SOURCE_TREE_SHA256` (Ứng dụng + Dữ liệu)
1. **Thư mục gốc quét:** `/app/applet` (chuẩn hóa thành đường dẫn POSIX tương đối, không có `./` ở đầu).
2. **Thư mục loại trừ:** `node_modules/`, `.git/`, `.aistudio/`, `screenshots/`, `docs/`, `qa/` (loại trừ `docs/` và `qa/` giúp dấu vân tay Ứng dụng + Dữ liệu bất biến khi bổ sung/đính chính báo cáo).
3. **Thứ tự sắp xếp:** Sắp xếp tăng dần theo mã ký tự Unicode/UTF-8 (`entries.sort(key=lambda x: x[0])`).
4. **Định dạng dòng:** Với mỗi tệp đọc nhị phân (`rb`) tính SHA256 hex chữ thường, ghép thành chuỗi `<posix_path>:<sha256_hex>\n` (ký tự xuống dòng LF).
5. **Kết quả cuối:** Mã hóa UTF-8 toàn bộ danh sách dòng và băm SHA256:
   - Tổng số tệp: **`138` tệp** (`data`: `89`, `assets`: `41`, `<root>`: `7`, `public`: `1`).
   - **`SOURCE_TREE_SHA256` (App + Data):** **`4b25964d3ac02f6a8c0836efcdc010ba8a4fb874b5f7b8cabe3231a913653ad8`**

### 2.2 SHA256 8 tệp runtime/SW & kịch bản QA đã kiểm tra trên working copy

| Nhóm | Đường dẫn | SHA256 |
| :--- | :--- | :--- |
| Runtime / SW | `assets/js/modules/shared.js` | `c5c25a5e87009b8b48d5d45654a275c52d3ad1f1ff1fb45b100851f53fe3c177` |
| Runtime / SW | `assets/js/modules/learn.js` | `bb2db992f33c476a41064f3726402c5af87b83ebfe5abde4fbc5fbbfb3101b63` |
| Runtime / SW | `assets/js/ui/buddy.js` | `3c2df3e5fd91f89324c4cde81616e18da1ce22539f99bbe9081990463017d8ba` |
| Runtime / SW | `assets/js/modules/content.js` | `13a8feda99521af3eab1c5d54844f62bede2a765384e87a1f1bc794c04f2e060` |
| Runtime / SW | `assets/js/modules/screens.js` | `03fcd58b904edf2b993f7c8d1d4f1ca46b26d1e9110e72b370e4d1f35e22c475` |
| Runtime / SW | `assets/js/data/loader.js` | `c101570af20cf3539a388ab242304dcaf20fb8ec14f00d61fa7b948bfe8d762f` |
| Runtime / SW | `assets/css/components.css` | `d42be95c03f489a49800b70da78be6ea1d6fd78c058fb78dfbefe1e4f4b220d3` |
| Runtime / SW | `sw.js` | `804f3e20d7818f247d142446203d3d040c8bf01c73187907c531db1181ba8a57` |
| QA Playwright | `qa/test_p0.mjs` | `36266f144eb68c8e5834fc6d7c905e0af02d6349a31b24de50dae975df7e1213` |
| QA Playwright | `qa/test_p1a.mjs` | `57b5f7b765405fff8929de5606349e1f7cb0ef8211451c09824e1e62a498b941` |
| QA Playwright | `qa/test_p1b.mjs` | `16e238881ed7e89ed5973ef737ecdd80eb6854efb543ab5e66873cf839c07590` |
| QA Playwright | `qa/run_qa.mjs` | `47d864fa43910576f0c7e39da5f24e631526a2b0438ac22b76e2078ea0e8b115` |

---

## 3. Nghiệm thu từng hạng mục P0–P2

| Mã | Hạng mục | Trạng thái | Tóm tắt bằng chứng & Giới hạn |
| :--- | :--- | :---: | :--- |
| **P0** | Listening Part 2 Runtime Answer Shuffle (`#/listening`, `#/mocktest`, `speechSynthesis` text remap, `formatExplanationHtml`) | **`ACCEPTED_WITH_MANUAL_QA_PENDING`** | `qa/test_p0.mjs` (`10/10` PASS) xác minh thứ tự chuỗi text đẩy vào **TTS stub** (`window.__ttsSpoken`). **Chưa kiểm thử nghe âm thanh thực tế trên thiết bị vật lý (`NOT TESTED`).** |
| **P1-A** | `DATA_STATS` Resilience (`#/data`, `loader.js`, `sw.js` `r9`) | **`ACCEPTED_AUTOMATED_TESTED`** | `qa/test_p1a.mjs` (`8/8` PASS). Lưu ý: `DATA_STATS.vocab` chỉ đọc `DATA_PATHS.manifest` (`manifest.totalWords = 2384` — nhãn *Tổng số từ theo manifest*), không kiểm tra tình trạng 26 shard `A.json..Z.json`. Đã đề xuất tùy chọn nút thủ công *Kiểm tra 26 shard A–Z* trong `P1_DATA_STATS_RESILIENCE_REPORT.md` (không gọi khi mở Dashboard). |
| **P1-B** | UX Quiz Ngữ pháp (`#/grammar`: bỏ `.slice(0,3)`, 770 câu, `.chip.ok/.bad`, `q.explanation`) | **`ACCEPTED_AUTOMATED_TESTED`** | `qa/test_p1b.mjs` (`8/8` PASS). Mở khóa toàn bộ 308 câu Q4–Q5 mà không chỉnh sửa `lessons.json`. |
| **P1-C** | Thẩm định biên tập 351 đề xuất Grammar (`71` bài, `6` đợt) | **`REVIEW_COMPLETED_NO_SOURCE_CHANGE`** / **`PROPOSED_ONLY`** | `351/351` bản gốc `duplicate_exact`; `342` đề xuất đạt `distinct_learning_objective`; `9` mục giữ ở trạng thái `needs_editorial_review *(Chưa duyệt)*` (đã hiệu đính `present-perfect-q2` loại bỏ đề xuất `ago`/`since` sai thì). Không sửa `data/grammar/lessons.json`. |
| **P2-A** | Thẩm định 5 cặp near-duplicate Part 5 | **`REVIEW_COMPLETED_NO_SOURCE_CHANGE`** / **`PROPOSED_ONLY`** | Phân tách rõ `3` cặp `near_duplicate_same_objective` (`533/671`, `185/new-571`, `216/766`) và `2` cặp **`semantic_duplicate_same_objective`** (`400/new-160` khác `30`/`thirty`, `480/705` khác `workers`/`staff`). Không sửa/archive dữ liệu. |
| **P2-B** | Kiểm kê `editorialStatus` & `mockEligible` toàn bộ 89 tệp `data/**` | **`REVIEW_COMPLETED_NO_SOURCE_CHANGE`** / **`PROPOSED_ONLY`** | Chia 3 nhóm applicability: **Nhóm 1** bắt buộc workflow (`243` Listening active + `28` Reading active [`4` P6 + `24` P7] thiếu status + `13` `foundation-reading-extended` chờ duyệt; bảo toàn `94` Listening reserve, `22` Reading reserve, `13` Reading archived, `106` Part 5 archived duplicate); **Nhóm 2** không dùng status (`irregular-verbs`, `categories`, `manifest`, `robot`, `ielts-bridge`, 9 tệp `learning-path`, 39 tệp `batch-*`); **Nhóm 3** chưa chốt applicability (`A–Z` 267/2384 approved, `grammar`, `academic`, `related-terms`, `speaking`, `writing`, `placement`). |

---

## 4. Bảng SHA256 độc lập toàn bộ `89/89` tệp `data/**/*.json`

Toàn bộ `89` tệp JSON trong `data/**` đều hợp lệ về cú pháp (`JSON.parse` PASS) và nguyên vẹn (`0` chỉnh sửa).

| # | Đường dẫn tệp (`data/**`) | Kích thước (bytes) | Hợp lệ JSON | SHA256 |
| :---: | :--- | :---: | :---: | :--- |
| 1 | `data/categories.json` | 5000 | OK | `6ea7f70d8d609f9bb774d891d178d1e6fb7110d9d80a3c507127b38e6f54db4e` |
| 2 | `data/grammar/lessons.json` | 822747 | OK | `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d` |
| 3 | `data/ielts/academic-vocab-c1-c2.json` | 604829 | OK | `65617c2b837ed0238257d03db398b45daaa8a9f4081f30d674e7205eb7aa00e5` |
| 4 | `data/ielts/ielts-bridge.json` | 3004 | OK | `407fdcb50ea1d7d0951ae04c40df34478110e0f977a78bb6efaac9bd1c1ef617` |
| 5 | `data/ielts/speaking-bank.json` | 26833 | OK | `6ff03e2ab77939a11d992c04f40f2f5ad574c20b19177c53b4c55062aa2c794a` |
| 6 | `data/ielts/writing-prompts.json` | 249971 | OK | `0f1998b837d183e0d41fd27613412c6724eef6648b0825f2849659bf810c82ef` |
| 7 | `data/learning-path/alphabet-sounds.json` | 10970 | OK | `7ad902ffaa67b3e8a611c24468e912ead5155c8ec3f5093507cc390a72e55b1a` |
| 8 | `data/learning-path/b1-c1.json` | 267124 | OK | `d294350c9c4eafb397a9cfd9609e1ab0a4587c24f161b6e38d78ebafb6a1be06` |
| 9 | `data/learning-path/foundation-listening.json` | 112709 | OK | `a940e42665acf973c172266c652ee8798ece993a520379b01d95692a356f3fc8` |
| 10 | `data/learning-path/foundation-reading-extended.json` | 39199 | OK | `e2736258b4fe515d0cd0e080dcfbfae7ae57a7145cf4c835ac4c4c76251660f4` |
| 11 | `data/learning-path/foundation-reading.json` | 48632 | OK | `31a0bb801bf7443afd1cd04cf8b5c43f1009cb48603b4290495de61e342e9032` |
| 12 | `data/learning-path/objective-criterion-map.json` | 476626 | OK | `1184d358b6ffc1f1c64040689e7f0a2c1f1697799a89840985467caec9d42cfe` |
| 13 | `data/learning-path/objective-outcomes.json` | 29649 | OK | `8cafba0f3dd672d65e84c685a832c92d2acc76dd3ce8f1d3712a7eff66ad815c` |
| 14 | `data/learning-path/objective-resource-map.json` | 17608 | OK | `242c046508cec5e6212c5304a33e9829bc768daaea19a613051e2eb0db7f3a98` |
| 15 | `data/learning-path/placement-diagnostic.json` | 10528 | OK | `2aee2cc2c6302c2b890eabb5939e48d3696b67e1ec8a93a38c6ef4fbf5468a43` |
| 16 | `data/learning-path/placement-objective-map.json` | 4150 | OK | `77b0de02b133453160bb91c88ea2997e9b48bf8530154fa768a7aaefa3b76df4` |
| 17 | `data/learning-path/pre-a1-a1.json` | 227226 | OK | `6883d3f9e190337384434c9272336cad37bb736a85a0bc69521ff232a696501f` |
| 18 | `data/listening/listening-library.json` | 949868 | OK | `4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656` |
| 19 | `data/manifest.json` | 157142 | OK | `f1b41ffca1788284e1a1b1d360c7d0a4586203b627af67759425ce3fad08ab4e` |
| 20 | `data/practice/part5-sentence-completion.json` | 3978171 | OK | `11f37784b8bf19defb564b33e861a09d244ef36e33f0f8c6c348a9e2702a8400` |
| 21 | `data/readings/reading-library.json` | 884510 | OK | `375c3bdedac91408fdc8450f4f017252f7544c319d29281dde7cca0b0be9b212` |
| 22 | `data/related-terms.json` | 806098 | OK | `02637a1d62360a69482921c77dd03b7ca68117373c8f995dc613c2993104350a` |
| 23 | `data/robot/robot-library.json` | 111180 | OK | `5dea76f6d26a5dd2f5b0616ce76e91a26636cf3bda0dddff3533bc31e4bbae44` |
| 24 | `data/verbs/irregular-verbs.json` | 24138 | OK | `e1f2792d877a995bda622ee3e2c4b9a502a8ebb22f70503f1a0b862d50dc786b` |
| 25 | `data/vocabulary/A.json` | 291616 | OK | `42c4bf861b1e29a662676161dc157bbbf68a21aeae1c33f615159c19d6b0403f` |
| 26 | `data/vocabulary/B.json` | 130727 | OK | `64b7017fa3d51c00c1c9a3e3f2b077ac5a85ab8b70c96e634913d7d24765a143` |
| 27 | `data/vocabulary/C.json` | 373206 | OK | `0e48d48dcb49408525f3a4c7cfea645d9d4b0fe168ebdbeef647c479a9f5643a` |
| 28 | `data/vocabulary/D.json` | 217027 | OK | `f8bf578aad333fee5458e655d48175a4e393d1a80006c895de7c59f1507d0130` |
| 29 | `data/vocabulary/E.json` | 181219 | OK | `ffa59d366afc392ec8d8d1ef47d0795f9ec9de30c8822314a3f4c02f51eed52d` |
| 30 | `data/vocabulary/F.json` | 101631 | OK | `5e1101ff5abd37eb44a6ff554470ce20e0ac6858c02213a4dc8487fa5c0e24af` |
| 31 | `data/vocabulary/G.json` | 53373 | OK | `088635b78a0c56dddc7a79464c98f848e6a29748f41cbed2b12c73c2fc0e6445` |
| 32 | `data/vocabulary/H.json` | 48578 | OK | `9830557605a0b06b4dafcfa52d57c0a1150cd165f0bb80c25d653697fa566416` |
| 33 | `data/vocabulary/I.json` | 135602 | OK | `bfa5aeda3a4d87f6b43129a3d78190b6f0dbd157de97726684f1d40f49e8fc8f` |
| 34 | `data/vocabulary/J.json` | 25584 | OK | `46e611a623f38d0bc04e2a50a4e429b7b625fbba3754f397d329e2f5a752e400` |
| 35 | `data/vocabulary/K.json` | 17743 | OK | `9e624bd74d904f6a7c7168ec89422fbc01a6c3c424868c4de785d964174f4551` |
| 36 | `data/vocabulary/L.json` | 72836 | OK | `74f3a75082507cae8168fde0451e9ce0a17f10788876e3b5a5c25aaca40d6bb0` |
| 37 | `data/vocabulary/M.json` | 76727 | OK | `41ea8b88395dc2c31604edbb9b56c0aa4289bcf5bff68673e8bd806ed004f1f4` |
| 38 | `data/vocabulary/N.json` | 49530 | OK | `13918b2b3d5e815d5b7118b901eb7db080650802363c4c06384741b1180b5c25` |
| 39 | `data/vocabulary/O.json` | 84488 | OK | `8d90675e6716c3ee903fadc8a69606e38aa49fc721b8b6db3fd8fd812cf27ad7` |
| 40 | `data/vocabulary/P.json` | 181562 | OK | `a287fcd83e3d4af6ce67c935a05abcf53293b39b1dfb89b7ea74d6392f57cb9c` |
| 41 | `data/vocabulary/Q.json` | 18301 | OK | `de8598ab85d9902cb6f31dd6265762934bd354077af3ba6b72b2d114881d482f` |
| 42 | `data/vocabulary/R.json` | 192124 | OK | `d6d1c6e9eb4b86c7c702dd2501a149b2c9f3f460be799ea929e14c2c56645f26` |
| 43 | `data/vocabulary/S.json` | 192402 | OK | `99358e3110605017374310d810007e53790d7a58364f2d00ecd48e02adbfa4d7` |
| 44 | `data/vocabulary/T.json` | 99271 | OK | `9077303ad1236cf1046fa123808ff8a319b00fb14a971f92a9deee26658db1f8` |
| 45 | `data/vocabulary/U.json` | 46852 | OK | `96770fb1861cc9adc9a95c03b6dddbeb11e1e78ae11d7a570da65746b1c639af` |
| 46 | `data/vocabulary/V.json` | 45519 | OK | `e80a9e37da5fb81c62da3aed8d617a416e738f81355f0210cc9b17084350530c` |
| 47 | `data/vocabulary/W.json` | 56497 | OK | `ec6423123ec6e6f7746f3b8e400d9c82eddb1a3d4258f4a26429dae553d26e24` |
| 48 | `data/vocabulary/X.json` | 1111 | OK | `65ced463821deddccdc1e2f34cf781d0d32e6ec5f6afe2a1cc60979dfd2a3499` |
| 49 | `data/vocabulary/Y.json` | 7745 | OK | `f83d7bcd95e9a02eba19e91dd8fde2ecd31ee4c8a00b47cad1e7ebf2d4daf51e` |
| 50 | `data/vocabulary/Z.json` | 6745 | OK | `726401ce1d095dd729e2db02014266d198179d9ab63cbc60fae7c7c282aa4084` |
| 51 | `data/vocabulary/batch-001.json` | 1157 | OK | `f612e7456034f0e693b00646ebac2cca1db7dec638941cde5d95cc30e6eb676d` |
| 52 | `data/vocabulary/batch-002.json` | 1494 | OK | `21b8ce07ee8793e27142872bc0140446e8968e03b6e76cfec4210e20ef1c7715` |
| 53 | `data/vocabulary/batch-003.json` | 2225 | OK | `0b7b3a82ca83143ada55617c91ab6d852660ce975b2335c42e7d89c22845caf6` |
| 54 | `data/vocabulary/batch-004.json` | 68928 | OK | `a0c87747a0d7ecae5f9bc214e03605286a6449fbdc53a62108d70b4d307b179c` |
| 55 | `data/vocabulary/batch-005.json` | 105621 | OK | `9327d9f9870f17bfdd88501d27945ad3fbc2ca877800928565a2856c9748c7cc` |
| 56 | `data/vocabulary/batch-006.json` | 46613 | OK | `71c15a6b66202350bc8ce2403b9ace3c488515f656b7aaf370e05cd8d13c3d5e` |
| 57 | `data/vocabulary/batch-007.json` | 7793 | OK | `e233d8392462c4214ffe2581c8df38a64a9386900b6a6757186e2b69f6bd4770` |
| 58 | `data/vocabulary/batch-008.json` | 15236 | OK | `a11c530e1dca95cdf252f32ceec988444723bc02f905cff8a1f673c62fabde10` |
| 59 | `data/vocabulary/batch-009.json` | 40854 | OK | `14817c93cb81eff4e233d50bfc5208e9ab9df2dcb2ee8664df6348566b92bd32` |
| 60 | `data/vocabulary/batch-010.json` | 47472 | OK | `ecfae51e40ab3a57b5d7bb6ca8d32ea14e56b889e56efe64b23e1d193c2eca1a` |
| 61 | `data/vocabulary/batch-011.json` | 43625 | OK | `909c41646246f08f0b5df8c1ccddcc50f638269d450a3b01ecf4d475ca433a1a` |
| 62 | `data/vocabulary/batch-012.json` | 44749 | OK | `9d550239bce8b93fef83b92ec073bfb1291ab04f6a42465add1343bae7423325` |
| 63 | `data/vocabulary/batch-013.json` | 5668 | OK | `e240cf20d55bd9d97a9e7223cd52fcfd818493413f8331ba537fbb7c5dcd8f59` |
| 64 | `data/vocabulary/batch-014.json` | 13859 | OK | `afed111e2113baeda6536915274c724ce8a9c4035afbfca61312e58ed39c1f41` |
| 65 | `data/vocabulary/batch-015.json` | 975 | OK | `88a4375dfa06dda7e71f92cad78e7db8ce15c2a09e9a03c2e93d2c1454f7b79b` |
| 66 | `data/vocabulary/batch-016.json` | 8320 | OK | `88dc175d75ddc2d3c884e3f431a2198dd98260ad4b7f9fe8126ffcf9197c890f` |
| 67 | `data/vocabulary/batch-017.json` | 16141 | OK | `4e5a5b050fe2e262a9f2a81e97ee1a82c73cdd6719b5090459779d7799b0c788` |
| 68 | `data/vocabulary/batch-018.json` | 1891 | OK | `ef893358e4573fd25c3aa1194e3f37605e7797cbc4ed06a7bc81be6b2025c51d` |
| 69 | `data/vocabulary/batch-019.json` | 1546 | OK | `116f78c5763256c7cb5bb50f4ea519573f6c5b44f2940fa03e57ca8584c5577d` |
| 70 | `data/vocabulary/batch-020.json` | 1642 | OK | `1de4e5254e0112246c56a782ba2564e0e2101e139b56354ebd5d311065f7a088` |
| 71 | `data/vocabulary/batch-021.json` | 4508 | OK | `68f616174d85e71cfd4a226ff5902a6d46d3f731caae4836c9f43708e0dd06aa` |
| 72 | `data/vocabulary/batch-022.json` | 2167 | OK | `5844656c0ba21ba366d01f4611b1c41b74612a1b5c150a988439a0fce3f6425a` |
| 73 | `data/vocabulary/batch-023.json` | 4389 | OK | `05f5ca3738ba628d52a2d6aee3f3ba0f812427363451aeb25f3ff1a441d37087` |
| 74 | `data/vocabulary/batch-024.json` | 4407 | OK | `9229f2752f309a8d93882732e11024037cae1815d5a1f4ac6d6794508594d6d8` |
| 75 | `data/vocabulary/batch-025.json` | 3884 | OK | `ee23f1f459b2461ff42d84216da2aa57b173544167e9cc49b8a093afeb1d82f6` |
| 76 | `data/vocabulary/batch-026.json` | 50160 | OK | `5c40dadcf2977ba66cb2477631064a4c2dd73dce67b808eca4f4c24cf533c23f` |
| 77 | `data/vocabulary/batch-028.json` | 44451 | OK | `3109a1d129b7c75a8edcc0cb7500808b8c4fbedbba498c5f5ad9b5ceff9e0499` |
| 78 | `data/vocabulary/batch-029.json` | 64786 | OK | `a48770ff2409cbd468ace259d4330a5f03814b8dd317af081761948c0d909a18` |
| 79 | `data/vocabulary/batch-030.json` | 20735 | OK | `97c1150910c0da4fa550f2a98ab73a63dfa1f50bd5bb4b82ffadb34969505e07` |
| 80 | `data/vocabulary/batch-031.json` | 40823 | OK | `49e46d4bcc983d031d0ed9c67dad8b7f0fbb2792472035cbb451a8ec0d05aa48` |
| 81 | `data/vocabulary/batch-032.json` | 47235 | OK | `c60d875c7047aec97604ed5e965ad617e6e3027ded92b4247b5d90ee8049e93e` |
| 82 | `data/vocabulary/batch-033.json` | 70020 | OK | `5778e0b75d4592288995f766449e6e3b6cf068bd4ffe56bab780a159211e1507` |
| 83 | `data/vocabulary/batch-034.json` | 71697 | OK | `d1caed969f70716b20c5d3673ff3610e7e072392e32d1e7a4503aaa522a3ed2b` |
| 84 | `data/vocabulary/batch-035.json` | 13423 | OK | `68c8d5904fca30d3930527a0078f07a9bc6323c8fee60c9061b90d43b218b9f3` |
| 85 | `data/vocabulary/batch-036.json` | 85337 | OK | `be02a3adaa00934e56a1490486e99b1d2b54505c2708ae7559fe4c44080e3d0e` |
| 86 | `data/vocabulary/batch-037.json` | 18935 | OK | `0a1dfede39528336b519676e83295bf3ff8e550ad4a5a5d1331fbd1752f0b882` |
| 87 | `data/vocabulary/batch-038.json` | 19439 | OK | `326448390da5b7ee76ae1d685d7a59ae96f22d1417471506b21836889b643420` |
| 88 | `data/vocabulary/batch-039.json` | 59066 | OK | `bf370ce226b7803831f12769535e0b64a2e5e2f27436a7f2049bc7222047f5c6` |
| 89 | `data/vocabulary/batch-040.json` | 59670 | OK | `b50a6afe930f1dec45eff30138171c58eef9d88542da582f9bcb06167a7db0e8` |

---

## 5. Bảng tổng hợp nghiệm thu theo 5 nhóm bắt buộc

| Nhóm tổng hợp | Nội dung cụ thể |
| :--- | :--- |
| **1. Đã xác minh trên working copy** | • Toàn bộ `89/89` tệp `data/**/*.json` hợp lệ JSON và khớp bảng SHA256 độc lập.<br>• Cây Ứng dụng + Dữ liệu (`138` tệp) đạt `SOURCE_TREE_SHA256 = 4b25964d3ac02f6a8c0836efcdc010ba8a4fb874b5f7b8cabe3231a913653ad8` (bất biến, `0` sửa đổi runtime/data ở vòng đối chiếu).<br>• Đã kiểm tra mã nguồn `screens.js` (xác nhận `DATA_STATS.vocab` chỉ đọc `manifest.totalWords`), `loader.js`, `content.js`, `shared.js`, `learn.js`, `buddy.js`, `sw.js`, `qa/test_p0.mjs`, `qa/test_p1a.mjs`, `qa/test_p1b.mjs` và kết quả chạy trước đó (`build/lint`, `qa/test_p0` 10/10, `qa/test_p1a` 8/8, `qa/test_p1b` 8/8, `qa/run_qa` 15 viewports).<br>• Đã cập nhật/bổ sung đầy đủ bộ báo cáo đính chính trong `docs/reports/` (`25` tệp tổng cộng, `0` tệp bị xóa). |
| **2. Đã xác minh trên GitHub remote** | • Theo kết quả đối chiếu GitHub độc lập được cung cấp: `vuphuc1996/Toeic` nhánh `candidate` đã đi từ `22a21ce67def78e926033ca924c6b0166b1eeb97` qua `bc22aac464b8aec9109a2970490d4c02f0893d71` tới **Remote HEAD `add75a07ec957d3b60e83fe0da1d1a0641403356`** (`2` ahead, `0` behind; `38` files changed: `8` source/SW, `18` reports, `12` QA, `0` `data/**`, `0` deleted); `main` ở `8c8ade38fab21a0177edc585afb24e12e83adcb0`. *(Lưu ý: `/app/applet` không có `.git` nên `localGitVerificationStatus = NOT_VERIFIED_NO_DOT_GIT` và không quy kết tác giả cho các commit remote.)* |
| **3. Chỉ có báo cáo tự khai, chưa độc lập xác minh** | • Khớp chính xác trạng thái commit cục bộ so với `add75a07` trên remote (do thiếu `.git` trong `/app/applet`).<br>• Chất lượng phát âm thực tế của `speechSynthesis` qua loa thiết bị (test `qa/test_p0.mjs` chạy bằng TTS stub `window.__ttsSpoken`, chỉ xác minh chuỗi text chứ chưa xác minh âm thanh vật lý).<br>• Tính toàn vẹn từng shard của 26 tệp `data/vocabulary/A.json..Z.json` khi vận hành trên màn `#/data` (hiện `#/data` chỉ hiển thị `manifest.totalWords`). |
| **4. Các hạng mục cần kiểm thử thủ công** | • **Bắt buộc trước FINAL PASS:** Kiểm thử phát âm Listening Part 2 trên thiết bị thật (Desktop Chrome, Safari iOS PWA/browser, Android Chrome): kiểm tra thứ tự đọc đúng với các lựa chọn A/B/C đã tráo, nhấn Tạm dừng/Dừng/Tải lại không lệch audio, đọc đúng nhãn giải thích.<br>• Kiểm thử trực quan màn `#/grammar` (5 câu/bài, chip xanh/đỏ, box giải thích) và `#/data` (ngắt mạng/offline) trên mobile 320–390px và iPad. |
| **5. Các hạng mục nội dung còn chờ phê duyệt** | • **P1-C Grammar:** Phê duyệt áp dụng `342` đề xuất đạt chuẩn + xử lý/duyệt riêng `9` câu `needs_editorial_review` (bao gồm phương án đã hiệu đính cho `present-perfect-q2`).<br>• **P2-A Part 5:** Quyết định `archive` hay viết lại câu thứ hai trong `5` cặp (`3` `near_duplicate_same_objective` + `2` `semantic_duplicate_same_objective`).<br>• **P2-B Governance & Schema:** Chốt quy chuẩn `editorialStatus` cho Nhóm 3 (2.117 từ `A–Z`, `grammar/lessons`, `academic`, `related-terms`, `speaking`, `writing`, `placement`) và phê duyệt rà soát gán status cho `243` Listening active, `28` Reading active (`4` P6 + `24` P7) và `13` `foundation-reading-extended`. |
