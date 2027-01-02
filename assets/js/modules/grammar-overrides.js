// Runtime Grammar Overrides & Unmasking Resolver (preserves data/grammar/lessons.json unmodified).
// Resolves all 70 cloned category-template lessons:
//   - 6 basic/modal/tense lessons -> 5 curated topic-matched questions each
//   - 12 toeic-part5-* lessons missing exercises[] -> 5 curated topic-matched questions each
//   - 52 lessons with preserved original exercises[] -> unmasked & enriched with structured distractor explanations
// Also fixes the cross-lesson duplicate stem in toeic-prep-time-by-until-within & upgrades short <35-char toeic-* explanations.

const normStem = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const qStem = q => String(q?.question || q?.sentence || q?.prompt || '').trim();

// Exact 5-stem signatures of the 7 cloned category templates in data/grammar/lessons.json.
// Used strictly to avoid overwriting custom/mocked lesson payloads (e.g. unit tests overriding lessons[0].questions).
const CLONED_SIGNATURES = new Set([
  [
    'The regional manager _____ the quarterly sales report before the meeting.',
    'Our office needs to order paper, ink cartridges, and _____.',
    '_____ you need any technical assistance, please call extension 402.',
    'The software is fast, reliable, and _____ to configure.',
    'All staff members must sign the attendance sheet _____ leaving.'
  ].map(normStem).join('||'),
  [
    'The board reached a final _____ on the warehouse expansion.',
    'Please review the _____ instructions carefully before assembling the unit.',
    'Our customer service team responds _____ to all urgent inquiries.',
    'Mr. Park has _____ experience in international freight forwarding.',
    'There is a _____ of training workshops available this semester.'
  ].map(normStem).join('||'),
  [
    'All travel reimbursement forms must be _____ by Friday afternoon.',
    'The number of online subscribers _____ increased by twenty percent.',
    'The manager recommended that the intern _____ the safety briefing.',
    'We will have a certified electrician _____ the backup generator.',
    'The marketing team plans _____ a new loyalty program next month.'
  ].map(normStem).join('||'),
  [
    'Our logistics partner _____ three new hubs since last year.',
    'The CEO _____ the annual award ceremony last Friday evening.',
    'By next quarter, the factory _____ installing the automated line.',
    'The shuttle bus _____ from the main entrance every thirty minutes.',
    'Currently, the IT department _____ all office laptops to Windows 11.'
  ].map(normStem).join('||'),
  [
    'The updated manual is much _____ to follow than the previous edition.',
    'All confidential contracts must be filed _____ in the locked cabinet.',
    'The quarterly review meeting will begin promptly _____ 9:00 a.m.',
    'Customers were very _____ with the speed of our technical support.',
    "This year's conference attracted the _____ number of exhibitors ever."
  ].map(normStem).join('||'),
  [
    '_____ the heavy traffic, the courier delivered the parcel on schedule.',
    'The candidate _____ portfolio impressed the panel was hired immediately.',
    'The warranty is void _____ the product is serviced by an authorized dealer.',
    'Please let us know _____ the new schedule works for your team.',
    'The hotel _____ we stayed during the trade show was near the venue.'
  ].map(normStem).join('||'),
  [
    '_____ the Tokyo office and the Osaka branch exceeded their sales quotas.',
    'Sales grew by 15%; _____, operating costs also rose slightly.',
    'You may submit your feedback _____ by email or through the portal.',
    '_____ the printer was out of ink, we sent the handouts digitally.',
    'The shipment was delayed; _____, the client still renewed the contract.'
  ].map(normStem).join('||')
]);

export function isClonedTemplateQuestions(questions) {
  if (!Array.isArray(questions) || questions.length !== 5) return false;
  const sig = questions.map(q => normStem(qStem(q))).join('||');
  return CLONED_SIGNATURES.has(sig);
}

function makeQ(id, question, choices, answerIndex, explanation, choiceExplanations, tip, grammarRule = '', example = null) {
  const ansExp = explanation || (Array.isArray(choiceExplanations) ? choiceExplanations[answerIndex] : '') || '';
  return {
    id,
    question,
    choices,
    answerIndex,
    explanation: ansExp,
    answerExplanation: ansExp,
    choiceExplanations: Array.isArray(choiceExplanations) ? choiceExplanations : null,
    tip: tip || '',
    grammarRule: grammarRule || '',
    ...(example ? { example } : {})
  };
}

// 18 Curated 5-question lessons:
//   - 6 foundational lessons (replacing 2-item exercises[] / cloned 5-item templates)
//   - 12 toeic-part5-* lessons that lacked exercises[] in data/grammar/lessons.json
export const CURATED_LESSON_QUESTIONS = {
  'sentence-svo': [
    makeQ(
      'sentence-svo-q1',
      'The operations manager _____ a revised safety checklist every Monday morning.',
      ['reviews', 'review', 'reviewing', 'reviewer'],
      0,
      "A. 'reviews' đúng: câu cần động từ chính chia thì sau chủ ngữ số ít 'The operations manager' (S + V + O). B. 'review' sai hòa hợp chủ-vị (ngôi thứ ba số ít). C. 'reviewing' là phân từ/V-ing, không đứng làm V chính khi thiếu trợ động từ. D. 'reviewer' là danh từ, khiến câu thiếu động từ chính.",
      [
        "'reviews' đúng: câu cần động từ chính chia thì hiện tại đơn số ít sau 'The operations manager' (S + V + O).",
        "'review' là động từ nguyên mẫu/số nhiều, không hợp với chủ ngữ ngôi thứ ba số ít 'The operations manager'.",
        "'reviewing' là V-ing/phân từ, không thể đứng một mình làm động từ chính khi thiếu trợ động từ 'is/was'.",
        "'reviewer' là danh từ chỉ người, khiến câu thiếu động từ chính."
      ],
      'Bước 1: Tìm Chủ ngữ (S) số ít → cần Động từ chính (V) chia -s/es trước Tân ngữ (O).',
      'S (số ít) + V(-s/es) + O'
    ),
    makeQ(
      'sentence-svo-q2',
      "Our client approved _____ during yesterday's budget meeting.",
      ['the updated proposal', 'propose', 'proposed', 'importantly'],
      0,
      "A. 'the updated proposal' đúng: ngoại động từ 'approved' cần một cụm danh từ làm Tân ngữ (O). B. 'propose' là động từ, không làm tân ngữ. C. 'proposed' là động từ/tính từ đơn lẻ thiếu danh từ trung tâm. D. 'importantly' là trạng từ, không thể làm tân ngữ trực tiếp cho 'approved'.",
      [
        "'the updated proposal' đúng: ngoại động từ 'approved' cần cụm danh từ làm Tân ngữ (O).",
        "'propose' là động từ nguyên mẫu, không thể làm tân ngữ sau 'approved'.",
        "'proposed' là động từ quá khứ/tính từ đứng lẻ, thiếu danh từ trung tâm.",
        "'importantly' là trạng từ, không làm tân ngữ trực tiếp cho ngoại động từ."
      ],
      'Sau ngoại động từ (S + V + ___) thường cần Danh từ/Cụm danh từ làm Tân ngữ (O).',
      'S + V (ngoại động từ) + O (Cụm danh từ)'
    ),
    makeQ(
      'sentence-svo-q3',
      '_____ presented the quarterly revenue forecast to the board.',
      ['The finance director', 'Financially', 'Presenting', 'To the finance'],
      0,
      "A. 'The finance director' đúng: trước động từ chính 'presented' cần một cụm danh từ làm Chủ ngữ (S). B. 'Financially' là trạng từ, không làm chủ ngữ được. C. 'Presenting' thiếu danh từ/mệnh đề đi kèm nếu đứng đầu câu không có dấu phẩy. D. 'To the finance' là cụm giới từ, không làm chủ ngữ cho động từ 'presented'.",
      [
        "'The finance director' đúng: trước động từ chính 'presented' cần cụm danh từ làm Chủ ngữ (S).",
        "'Financially' là trạng từ, không thể đóng vai trò Chủ ngữ.",
        "'Presenting' là V-ing đứng lẻ trước 'presented' khiến câu sai cấu trúc S + V.",
        "'To the finance' là cụm giới từ, không thể làm chủ ngữ."
      ],
      'Đầu câu trước động từ chia thì cần Chủ ngữ (S) là Danh từ, Cụm danh từ hoặc Đại từ.',
      'S (Cụm danh từ) + V + O'
    ),
    makeQ(
      'sentence-svo-q4',
      'Which sentence follows the standard English S + V + O word order?',
      [
        'The technician repaired the printer quickly.',
        'Repaired the technician the printer quickly.',
        'The printer the technician repaired quickly.',
        'Quickly the technician the printer repaired.'
      ],
      0,
      "A đúng: trật tự chuẩn Chủ ngữ ('The technician') + Động từ ('repaired') + Tân ngữ ('the printer') + Trạng từ ('quickly'). B sai vì đưa động từ lên đầu câu trần thuật. C/D sai vì đặt cả S và O trước động từ chính.",
      [
        "Đúng: đúng trật tự chuẩn S ('The technician') + V ('repaired') + O ('the printer') + Adv ('quickly').",
        "Sai vì đảo động từ 'Repaired' lên đầu câu trần thuật.",
        "Sai vì đặt cả Tân ngữ và Chủ ngữ trước động từ chính.",
        "Sai vì đặt cả Chủ ngữ và Tân ngữ dồn về trước động từ 'repaired'."
      ],
      'Trật tự câu khẳng định cơ bản luôn là S → V → O (chỉ đặt trạng từ sau tân ngữ hoặc trước động từ).',
      'S + V + O (+ Adv)'
    ),
    makeQ(
      'sentence-svo-q5',
      'Ms. Tran sent _____ a confirmation email immediately after the interview.',
      ['every candidate', 'applying', 'to apply', 'promptly'],
      0,
      "A. 'every candidate' đúng: động từ 'sent' có 2 tân ngữ (send someone something), vị trí giữa 'sent' và 'a confirmation email' là Tân ngữ gián tiếp (O1). B/C là dạng động từ không làm tân ngữ chỉ người. D. 'promptly' là trạng từ, không làm tân ngữ gián tiếp.",
      [
        "'every candidate' đúng: cấu trúc 'send + O1 (người) + O2 (vật)', cần cụm danh từ chỉ người ở vị trí O1.",
        "'applying' là V-ing, không dùng làm tân ngữ chỉ người giữa 'sent' và 'a confirmation email'.",
        "'to apply' là to-infinitive, không đúng cấu trúc 'send someone something'.",
        "'promptly' là trạng từ, không làm tân ngữ gián tiếp."
      ],
      'Với cấu trúc S + V + O1 (người) + O2 (vật), cả O1 và O2 đều phải là danh từ/đại từ.',
      'S + send/give + O1 (người) + O2 (vật)'
    )
  ],

  'modal-verbs': [
    makeQ(
      'modal-verbs-q1',
      'All visitors _____ wear an identification badge while inside the laboratory.',
      ['must', 'might', 'would', 'could have'],
      0,
      "A. 'must' đúng: diễn tả quy định bắt buộc tại nơi làm việc/phòng thí nghiệm. B. 'might' chỉ khả năng không chắc chắn (có lẽ), sai sắc thái nội quy. C. 'would' dùng cho điều kiện/lời mời lịch sự. D. 'could have' chỉ khả năng trong quá khứ (cùng V3), sai ngữ pháp trước V0 'wear'.",
      [
        "'must' đúng: diễn tả quy định bắt buộc tại nơi làm việc/phòng thí nghiệm + V0 'wear'.",
        "'might' chỉ khả năng có lẽ (không chắc chắn), không diễn tả quy định bắt buộc.",
        "'would' dùng trong câu điều kiện hoặc lời đề nghị lịch sự.",
        "'could have' chỉ khả năng trong quá khứ và cần V3/ed, sai trước V0 'wear'."
      ],
      "Nội quy/bắt buộc → 'must / have to + V0'; khả năng thấp → 'may / might + V0'.",
      'must + V0 (quy định bắt buộc)'
    ),
    makeQ(
      'modal-verbs-q2',
      'Could you please _____ the revised contract to our legal team before 4:00 p.m.?',
      ['forward', 'forwarded', 'forwarding', 'to forward'],
      0,
      "A. 'forward' đúng: sau modal verb 'Could' luôn dùng động từ nguyên mẫu không 'to' (V0). B. 'forwarded' sai vì chia quá khứ sau modal. C. 'forwarding' là V-ing. D. 'to forward' sai vì không dùng 'to V' trực tiếp sau 'can/could/must/should'.",
      [
        "'forward' đúng: sau modal verb 'Could' luôn dùng động từ nguyên mẫu không 'to' (V0).",
        "'forwarded' sai vì động từ sau modal verb không chia quá khứ/-ed.",
        "'forwarding' sai vì sau modal verb không dùng V-ing trực tiếp.",
        "'to forward' thừa 'to'; 'could' đi thẳng với V0."
      ],
      'Mọi Modal Verb (can, could, may, might, must, should, will) đều đi với V0 nguyên mẫu.',
      'Modal + (S +) V0'
    ),
    makeQ(
      'modal-verbs-q3',
      'Since the storm disrupted regional flights, Mr. Kim _____ arrive later than scheduled.',
      ['may', 'must to', 'ought', 'had better to'],
      0,
      "A. 'may' đúng: diễn tả khả năng có thể xảy ra trong hiện tại/tương lai + V0 'arrive'. B. 'must to' sai ngữ pháp (không có 'to' sau 'must'). C. 'ought' bắt buộc phải có 'to' ('ought to arrive'). D. 'had better' đi trực tiếp với V0, không thêm 'to'.",
      [
        "'may' đúng: diễn tả khả năng có thể xảy ra + V0 'arrive'.",
        "'must to' sai ngữ pháp vì 'must' không đi kèm 'to'.",
        "'ought' thiếu 'to' (đúng phải là 'ought to arrive').",
        "'had better to' thừa 'to' ('had better' đi thẳng với V0)."
      ],
      "Kiểm tra đồng thời nghĩa (khả năng = may/might) và cấu trúc (có/không có 'to').",
      'may + V0 (khả năng có thể)'
    ),
    makeQ(
      'modal-verbs-q4',
      'Employees _____ park in the reserved executive spaces without a valid permit.',
      ['must not', "don't have to", 'might not to', "needn't to"],
      0,
      "A. 'must not' đúng: diễn tả sự cấm đoán nghiêm ngặt ('không được phép'). B. 'don't have to' mang nghĩa 'không cần thiết', sai logic câu 'without a valid permit'. C/D sai ngữ pháp vì 'might not' và 'needn't' không đi kèm 'to'.",
      [
        "'must not' đúng: diễn tả điều bị nghiêm cấm ('không được phép').",
        "'don't have to' nghĩa là 'không cần thiết', sai với ngữ cảnh cấm đỗ xe không có giấy phép.",
        "'might not to' sai vì sau 'might not' dùng V0, không dùng 'to'.",
        "'needn't to' sai vì 'needn't' đi trực tiếp với V0 (không có 'to')."
      ],
      "Phân biệt: 'must not' = bị cấm (không được làm); 'don't have to' = không cần thiết phải làm.",
      'must not + V0 (cấm đoán) ≠ don’t have to + V0 (không cần)'
    ),
    makeQ(
      'modal-verbs-q5',
      'You _____ back up all project files onto the company server before updating the software.',
      ['should', 'are should', 'should to', 'shoulded'],
      0,
      "A. 'should' đúng: đưa ra lời khuyên/khuyến nghị hợp lý trước V0 'back up'. B. 'are should' sai vì không dùng 'be' trước modal verb. C. 'should to' thừa 'to'. D. 'shoulded' sai vì modal verb không thêm '-ed'.",
      [
        "'should' đúng: khuyên/đề nghị nên làm gì + V0 'back up'.",
        "'are should' sai vì không đặt 'to be' trước modal verb.",
        "'should to' sai vì 'should' không có 'to' theo sau.",
        "'shoulded' sai vì modal verb không chia đuôi '-ed'."
      ],
      "Modal verb không chia -s/-ed/-ing và không đứng sau trợ động từ 'be/do'.",
      'should + V0'
    )
  ],

  'present-perfect': [
    makeQ(
      'present-perfect-q1',
      'Our logistics partner _____ three regional distribution hubs since last year.',
      ['has opened', 'opened', 'opens', 'will open'],
      0,
      "A. 'has opened' đúng: cụm 'since last year' nối hành động từ quá khứ đến hiện tại → Hiện tại hoàn thành (S số ít + has + V3). B. 'opened' dùng cho mốc quá khứ đã kết thúc hoàn toàn. C. 'opens' chỉ thói quen hiện tại. D. 'will open' chỉ tương lai.",
      [
        "'has opened' đúng: 'since last year' là dấu hiệu Hiện tại hoàn thành với chủ ngữ số ít 'partner'.",
        "'opened' là quá khứ đơn, dùng cho mốc quá khứ đã kết thúc hoàn toàn.",
        "'opens' là hiện tại đơn, chỉ thói quen lặp lại.",
        "'will open' là tương lai đơn, không khớp với 'since last year'."
      ],
      "Thấy 'since + mốc quá khứ' hoặc 'for + khoảng thời gian đến nay' → dùng have/has + V3.",
      'have/has + V3 + since + mốc quá khứ'
    ),
    makeQ(
      'present-perfect-q2',
      'Ms. Sato _____ for three different multinational banks over the past decade.',
      ['has worked', 'worked', 'works', 'is working'],
      0,
      "A. 'has worked' đúng: 'over the past decade' (trong thập kỷ vừa qua tính đến nay) là dấu hiệu kinh điển của Hiện tại hoàn thành. B. 'worked' chỉ mốc đã khép lại (như 'ten years ago'). C. 'works' là thói quen chung không nhấn mạnh quãng thời gian tích lũy. D. 'is working' không phù hợp với diễn tiến 'three different banks over the past decade'.",
      [
        "'has worked' đúng: 'over the past decade' diễn tả khoảng thời gian kéo dài tới hiện tại → Hiện tại hoàn thành.",
        "'worked' là quá khứ đơn, không nối tới hiện tại như 'over the past decade'.",
        "'works' không diễn tả quá trình trải qua nhiều nơi trong thập kỷ qua.",
        "'is working' chỉ hành động đang diễn ra tức thời, không hợp ngữ cảnh 3 ngân hàng qua nhiều năm."
      ],
      "Các cụm 'over the past / in the last + khoảng thời gian' luôn ưu tiên Present Perfect.",
      'over the past / in the last + duration → Present Perfect'
    ),
    makeQ(
      'present-perfect-q3',
      'Although the contract was drafted on Monday, the legal department has not signed it _____.',
      ['yet', 'ago', 'yesterday', 'last week'],
      0,
      "A. 'yet' đúng: dùng ở cuối câu phủ định/nghi vấn thì Hiện tại hoàn thành ('chưa'). B/C/D ('ago', 'yesterday', 'last week') là mốc quá khứ xác định, chỉ dùng với Quá khứ đơn, không đi với Hiện tại hoàn thành.",
      [
        "'yet' đúng: đặt cuối câu phủ định/nghi vấn của thì Hiện tại hoàn thành (has not signed it yet).",
        "'ago' chỉ đi với thì Quá khứ đơn.",
        "'yesterday' là mốc quá khứ xác định, không đi với 'has not signed'.",
        "'last week' là mốc quá khứ xác định, dùng cho Quá khứ đơn."
      ],
      'Phủ định Present Perfect ở cuối câu → \'yet\'; mốc quá khứ chấm dứt → không dùng với have/has + V3.',
      'have/has + not + V3 ... yet'
    ),
    makeQ(
      'present-perfect-q4',
      'This is the first time our branch _____ an international supply-chain conference.',
      ['has hosted', 'hosted', 'hosts', 'was hosting'],
      0,
      "A. 'has hosted' đúng: mẫu câu 'This is the first/second time + S + have/has + V3' diễn tả trải nghiệm tính đến hiện tại. B/D là thì quá khứ không khớp 'This is'. C. 'hosts' sai thì sau cấu trúc 'This is the first time'.",
      [
        "'has hosted' đúng: mẫu 'This is the first time + S + have/has + V3' dùng Hiện tại hoàn thành.",
        "'hosted' sai vì dùng Quá khứ đơn sau 'This is the first time'.",
        "'hosts' sai thì vì cấu trúc trải nghiệm tính đến hiện tại cần Hiện tại hoàn thành.",
        "'was hosting' sai thì quá khứ tiếp diễn."
      ],
      "Mẫu chuẩn: 'This is the first time + S + have/has + V3'.",
      'This is the first/second time + S + have/has + V3'
    ),
    makeQ(
      'present-perfect-q5',
      'Have you ever _____ a bilingual product brochure for an overseas trade fair?',
      ['designed', 'design', 'designing', 'to design'],
      0,
      "A. 'designed' đúng: câu hỏi trải nghiệm Hiện tại hoàn thành dùng cấu trúc 'Have/Has + S + (ever) + V3?'. B. 'design' là V0. C. 'designing' là V-ing. D. 'to design' là to-infinitive.",
      [
        "'designed' đúng: sau trợ động từ 'Have' trong Hiện tại hoàn thành cần phân từ V3/ed.",
        "'design' là V0, sai sau 'Have you ever ...'.",
        "'designing' là V-ing, thiếu 'been' nếu là hoàn thành tiếp diễn.",
        "'to design' là to-infinitive, không đứng sau 'Have you ever'."
      ],
      "Sau trợ động từ 'Have/Has' trong Present Perfect, động từ chính bắt buộc ở dạng V3/ed.",
      'Have/Has + S + (ever) + V3/ed?'
    )
  ],

  'past-simple': [
    makeQ(
      'past-simple-q1',
      'The CEO _____ the annual supplier award ceremony last Friday evening.',
      ['attended', 'has attended', 'attends', 'will attend'],
      0,
      "A. 'attended' đúng: 'last Friday evening' là mốc quá khứ đã kết thúc hoàn toàn → Quá khứ đơn (V2/ed). B. 'has attended' sai vì Present Perfect không đi với mốc quá khứ xác định. C/D sai thì.",
      [
        "'attended' đúng: 'last Friday evening' là mốc quá khứ đã chấm dứt → chia Quá khứ đơn (V2/ed).",
        "'has attended' sai vì Hiện tại hoàn thành không đi với mốc thời gian quá khứ xác định.",
        "'attends' là Hiện tại đơn, sai mốc 'last Friday evening'.",
        "'will attend' là Tương lai đơn, trái với mốc quá khứ."
      ],
      'Yesterday / last + time / ... ago / in + năm quá khứ → dùng Quá khứ đơn.',
      'S + V2/ed + (yesterday / last ... / ago)'
    ),
    makeQ(
      'past-simple-q2',
      'Did the procurement team _____ the delivery schedule with the vendor yesterday?',
      ['confirm', 'confirmed', 'confirming', 'confirms'],
      0,
      "A. 'confirm' đúng: trong câu hỏi Quá khứ đơn có trợ động từ 'Did', động từ chính quay về nguyên mẫu V0. B/C/D sai dạng động từ sau 'Did'.",
      [
        "'confirm' đúng: sau trợ động từ 'Did', động từ chính trở về nguyên mẫu V0.",
        "'confirmed' sai vì đã chia quá khứ ở 'Did', không thêm '-ed' lần nữa.",
        "'confirming' sai dạng sau 'Did + S'.",
        "'confirms' sai vì không chia '-s' sau 'Did'."
      ],
      "Câu phủ định/nghi vấn Quá khứ đơn: Did + S + V0 (không chia -ed lần nữa).",
      'Did + S + V0?'
    ),
    makeQ(
      'past-simple-q3',
      'Our R&D division _____ the prototype in 2022 before launching commercial sales.',
      ['completed', 'has completed', 'completes', 'completing'],
      0,
      "A. 'completed' đúng: năm 'in 2022' là mốc quá khứ xác định đã chấm dứt → dùng Quá khứ đơn. B. 'has completed' sai khi đi kèm 'in 2022'. C sai thì. D thiếu trợ động từ.",
      [
        "'completed' đúng: 'in 2022' là mốc thời gian quá khứ xác định → dùng Quá khứ đơn.",
        "'has completed' sai vì Hiện tại hoàn thành không đi với mốc năm đã kết thúc 'in 2022'.",
        "'completes' là Hiện tại đơn, sai thì.",
        "'completing' thiếu trợ động từ chia thì."
      ],
      "Thấy 'in + năm đã qua' → dùng Quá khứ đơn (V2/ed).",
      'in + năm quá khứ → Past Simple'
    ),
    makeQ(
      'past-simple-q4',
      'The courier _____ the signed contract at the reception desk twenty minutes ago.',
      ['left', 'leaves', 'has left', 'leaving'],
      0,
      "A. 'left' đúng: có 'twenty minutes ago' nên dùng quá khứ bất quy tắc của 'leave' là 'left'. B là hiện tại đơn. C sai vì có 'ago'. D là V-ing.",
      [
        "'left' đúng: 'twenty minutes ago' yêu cầu Quá khứ đơn (V2 của 'leave' là 'left').",
        "'leaves' là Hiện tại đơn, sai mốc 'ago'.",
        "'has left' sai vì 'ago' không đi với Hiện tại hoàn thành.",
        "'leaving' là V-ing, không làm động từ chính."
      ],
      "Cụm '... ago' luôn đi với Quá khứ đơn.",
      'thời lượng + ago → Past Simple (V2/ed)'
    ),
    makeQ(
      'past-simple-q5',
      'Unfortunately, the keynote speaker _____ able to join due to a flight cancellation.',
      ['was not', 'were not', 'did not', 'has not'],
      0,
      "A. 'was not' đúng: trước tính từ 'able' cần động từ 'be' chia quá khứ số ít cho 'the keynote speaker'. B. 'were not' sai số ít/nhiều. C. 'did not' phải đi với V0 (không đi với tính từ 'able'). D. 'has not' cần V3 ('been').",
      [
        "'was not' đúng: 'the keynote speaker' số ít, đứng trước tính từ 'able' → dùng 'was not'.",
        "'were not' dùng cho chủ ngữ số nhiều hoặc 'you'.",
        "'did not' cần động từ nguyên mẫu V0 theo sau, không đi với tính từ 'able'.",
        "'has not' thiếu phân từ V3 ('been') trước 'able'."
      ],
      "Phủ định của 'to be' ở quá khứ là 'was/were not' — không dùng 'did not' trước tính từ.",
      'S (số ít) + was not + Adj'
    )
  ],

  'present-simple': [
    makeQ(
      'present-simple-q1',
      'The company shuttle _____ from the main terminal every thirty minutes.',
      ['departs', 'depart', 'departed', 'departing'],
      0,
      "A. 'departs' đúng: lịch trình cố định lặp lại + chủ ngữ số ít 'The company shuttle' → Hiện tại đơn thêm -s. B không chia -s. C là quá khứ. D là V-ing.",
      [
        "'departs' đúng: lịch trình cố định ('every thirty minutes') với chủ ngữ số ít → thêm '-s'.",
        "'depart' sai vì chưa chia '-s' cho chủ ngữ ngôi 3 số ít.",
        "'departed' là quá khứ, không diễn tả lịch trình định kỳ hiện tại.",
        "'departing' thiếu trợ động từ 'is'."
      ],
      'Lịch trình tàu xe, giờ làm việc, sự thật lặp lại → chia Hiện tại đơn.',
      'S (số ít) + V(-s/es) + (every ...)'
    ),
    makeQ(
      'present-simple-q2',
      'Ms. Gomez _____ all incoming invoices before sending them to accounting.',
      ['verifies', 'verify', 'verified', 'is verify'],
      0,
      "A. 'verifies' đúng: thói quen công việc hằng ngày, chủ ngữ ngôi 3 số ít ('y' sau phụ âm 'f' đổi thành 'ies'). B thiếu -s. C là quá khứ. D sai cấu trúc 'be + V0'.",
      [
        "'verifies' đúng: động từ kết thúc bằng phụ âm + y đổi thành '-ies' với chủ ngữ số ít Ms. Gomez.",
        "'verify' thiếu '-s/-ies' cho chủ ngữ ngôi 3 số ít.",
        "'verified' chia quá khứ không phù hợp quy trình thường xuyên.",
        "'is verify' sai cấu trúc (không dùng 'is + V0')."
      ],
      'Động từ tận cùng bằng phụ âm + y → đổi y thành ies với ngôi thứ ba số ít.',
      'phụ âm + y → -ies (he/she/it)'
    ),
    makeQ(
      'present-simple-q3',
      'Our customer support desk _____ open until 8:00 p.m. on weekdays.',
      ['remains', 'remain', 'remaining', 'are remaining'],
      0,
      "A. 'remains' đúng: chủ ngữ số ít 'desk' + trạng thái thường xuyên ('on weekdays') → dùng 'remains'. B/D sai số ít. C thiếu trợ động từ.",
      [
        "'remains' đúng: chủ ngữ số ít 'desk' + lịch hoạt động cố định 'on weekdays'.",
        "'remain' sai hòa hợp chủ-vị với 'desk'.",
        "'remaining' thiếu trợ động từ chia thì.",
        "'are remaining' vừa sai số ít ('desk') vừa không tự nhiên với động từ trạng thái 'remain'."
      ],
      'Các động từ trạng thái (remain, stay, seem, cost) ít khi dùng tiếp diễn.',
      'Stative verb + Hiện tại đơn'
    ),
    makeQ(
      'present-simple-q4',
      'How often _____ the facilities team inspect the emergency exits?',
      ['does', 'do', 'is', 'has'],
      0,
      "A. 'does' đúng: câu hỏi Hiện tại đơn với động từ thường 'inspect' và chủ ngữ tập thể số ít 'the facilities team' → mượn trợ động từ 'does'. B dùng cho số nhiều. C/D sai vì 'inspect' là V0.",
      [
        "'does' đúng: câu hỏi Hiện tại đơn với V0 'inspect' và chủ ngữ số ít 'the facilities team'.",
        "'do' dùng cho chủ ngữ số nhiều hoặc I/you.",
        "'is' không đi với động từ nguyên mẫu 'inspect'.",
        "'has' cần V3 ('inspected'), không đi với V0 'inspect'."
      ],
      'Câu hỏi Hiện tại đơn với V thường: Do/Does + S + V0.',
      'Do/Does + S + V0?'
    ),
    makeQ(
      'present-simple-q5',
      'Quarterly safety workshops _____ mandatory for all warehouse staff.',
      ['are', 'is', 'do', 'be'],
      0,
      "A. 'are' đúng: chủ ngữ số nhiều 'workshops' + tính từ 'mandatory' → dùng 'are'. B dùng cho số ít. C dùng cho V thường. D là nguyên mẫu chưa chia.",
      [
        "'are' đúng: chủ ngữ số nhiều 'workshops' đi với 'are' trước tính từ 'mandatory'.",
        "'is' sai vì 'workshops' là danh từ số nhiều.",
        "'do' chỉ làm trợ động từ cho động từ thường, không đứng trước tính từ 'mandatory'.",
        "'be' là động từ nguyên mẫu chưa chia thì."
      ],
      "Xác định danh từ chính của chủ ngữ ('workshops' số nhiều) để chọn 'is/are'.",
      'S (số nhiều) + are + Adj'
    )
  ],

  'future-forms': [
    makeQ(
      'future-forms-q1',
      'The engineering team _____ the new tracking dashboard next Tuesday.',
      ['will launch', 'launched', 'launches having', 'launching'],
      0,
      "A. 'will launch' đúng: mốc thời gian tương lai 'next Tuesday' → 'will + V0'. B là quá khứ. C sai cấu trúc. D thiếu trợ động từ.",
      [
        "'will launch' đúng: mốc thời gian tương lai 'next Tuesday' dùng 'will + V0'.",
        "'launched' là quá khứ đơn, trái ngược 'next Tuesday'.",
        "'launches having' sai cấu trúc động từ.",
        "'launching' thiếu trợ động từ chia thì."
      ],
      "Next week/month, tomorrow, soon → kiểm tra cấu trúc 'will + V0' hoặc 'be going to + V0'.",
      'will + V0 + (next .../tomorrow)'
    ),
    makeQ(
      'future-forms-q2',
      'Look at those signed purchase orders—our supplier _____ a very busy week ahead.',
      ['is going to have', 'will having', 'had', 'has had'],
      0,
      "A. 'is going to have' đúng: dự đoán có căn cứ rõ ràng ngay ở hiện tại ('Look at those signed purchase orders'). B sai 'will + V-ing'. C/D là quá khứ/hiện tại hoàn thành.",
      [
        "'is going to have' đúng: dự đoán dựa trên dấu hiệu rõ ràng ở hiện tại ('Look at...').",
        "'will having' sai vì sau 'will' phải dùng V0 ('have'), không dùng V-ing.",
        "'had' là quá khứ, trái nghĩa 'week ahead'.",
        "'has had' là hiện tại hoàn thành, không hợp ngữ cảnh sắp tới."
      ],
      "Dự đoán có bằng chứng nhìn thấy ngay hiện tại → ưu tiên 'be going to + V0'.",
      'be going to + V0 (dự đoán có căn cứ)'
    ),
    makeQ(
      'future-forms-q3',
      'When the regional director _____ tomorrow morning, we will begin the audit.',
      ['arrives', 'will arrive', 'arrived', 'arriving'],
      0,
      "A. 'arrives' đúng: trong mệnh đề trạng ngữ chỉ thời gian ('when/before/after/as soon as'), KHÔNG dùng 'will' — dùng Hiện tại đơn để thay nghĩa tương lai. B sai quy tắc mệnh đề thời gian. C/D sai thì.",
      [
        "'arrives' đúng: trong mệnh đề thời gian bắt đầu bằng 'When', dùng Hiện tại đơn thay cho tương lai.",
        "'will arrive' sai vì không dùng 'will' trong mệnh đề trạng ngữ chỉ thời gian 'when/until/before'.",
        "'arrived' là quá khứ, không khớp với 'tomorrow morning'.",
        "'arriving' thiếu trợ động từ."
      ],
      "Trong mệnh đề 'when/if/until/before' nói về tương lai → dùng Hiện tại đơn, KHÔNG dùng 'will'.",
      'When + S + V(HTĐ), S + will + V0'
    ),
    makeQ(
      'future-forms-q4',
      'Please rest assured that we _____ your reimbursement request within three business days.',
      ['will process', 'process had', 'are process', 'processed'],
      0,
      "A. 'will process' đúng: lời cam kết/hứa hẹn hướng tới tương lai ('within three business days') dùng 'will + V0'. B/C sai ngữ pháp. D là quá khứ.",
      [
        "'will process' đúng: cam kết thực hiện trong tương lai ('within three business days') → 'will + V0'.",
        "'process had' sai ngữ pháp ghép hai động từ.",
        "'are process' sai vì 'are' không đi trực tiếp với V0 'process'.",
        "'processed' là quá khứ đơn."
      ],
      "Lời hứa, cam kết dịch vụ khách hàng → dùng 'will + V0'.",
      'will + V0 (cam kết / lời hứa)'
    ),
    makeQ(
      'future-forms-q5',
      'Are the technicians _____ to upgrade the conference room audio system this weekend?',
      ['going', 'will', 'go', 'went'],
      0,
      "A. 'going' đúng: cấu trúc câu hỏi kế hoạch tương lai 'Are + S + going + to V?'. B. 'will' không đi sau 'Are'. C/D sai mẫu 'be going to V'.",
      [
        "'going' đúng: hoàn chỉnh cấu trúc câu hỏi 'Are + S + going + to V?'.",
        "'will' không đứng sau trợ động từ 'Are'.",
        "'go' thiếu dạng tiếp diễn 'going' trong mẫu 'be going to V'.",
        "'went' là quá khứ của 'go', sai cấu trúc."
      ],
      "Khi câu đã có sẵn 'Am/Is/Are ... to V', chọn 'going'.",
      'Am/Is/Are + S + going to + V0?'
    )
  ],

  // --- 12 toeic-part5-* curated lessons lacking exercises[] ---
  'toeic-part5-noun-suffixes': [
    makeQ(
      'toeic-part5-noun-suffixes-q1',
      'The safety committee reached a unanimous _____ regarding the warehouse expansion.',
      ['decision', 'decide', 'decisive', 'decisively'],
      0,
      "A. 'decision' đúng: sau mạo từ 'a' và tính từ 'unanimous' cần một danh từ (-tion/-sion) làm tân ngữ. B. 'decide' là động từ. C. 'decisive' là tính từ. D. 'decisively' là trạng từ.",
      [
        "'decision' đúng: danh từ hậu tố -sion đứng sau cụm 'a unanimous ...'.",
        "'decide' là động từ, không đứng ở vị trí danh từ sau tính từ 'unanimous'.",
        "'decisive' là tính từ, câu bị thiếu danh từ chính sau mạo từ 'a'.",
        "'decisively' là trạng từ, không làm tân ngữ cho 'reached'."
      ],
      'Thấy mạo từ (a/an/the) + (Adj) + ___ → chọn Danh từ (-tion, -sion, -ment, -ness, -ity).',
      'a/an/the + (Adj) + Noun'
    ),
    makeQ(
      'toeic-part5-noun-suffixes-q2',
      'Regular equipment _____ helps prevent costly production delays.',
      ['maintenance', 'maintain', 'maintainable', 'maintained'],
      0,
      "A. 'maintenance' đúng: đứng sau tính từ 'Regular' và danh từ bổ nghĩa 'equipment' để làm chủ ngữ cho động từ số ít 'helps' cần danh từ hậu tố '-ance'. B. 'maintain' là động từ. C. 'maintainable' là tính từ. D. 'maintained' là V2/V3.",
      [
        "'maintenance' đúng: danh từ (-ance) làm chủ ngữ chính cho động từ 'helps'.",
        "'maintain' là động từ, không làm chủ ngữ ngay trước động từ chia thì 'helps'.",
        "'maintainable' là tính từ, thiếu danh từ làm chủ ngữ.",
        "'maintained' là động từ/phân từ, không phải danh từ."
      ],
      'Vị trí Chủ ngữ trước động từ chính (S + V) cần Danh từ hoặc Cụm danh từ.',
      'Adj + N + Noun (-ance/-ment) + V(số ít)'
    ),
    makeQ(
      'toeic-part5-noun-suffixes-q3',
      'Please contact our customer service _____ if your shipment arrives damaged.',
      ['representative', 'represent', 'representation', 'representatively'],
      0,
      "A. 'representative' đúng: chỉ người đại diện chăm sóc khách hàng (danh từ chỉ người hậu tố -ative) sau cụm 'customer service'. B. 'represent' là động từ. C. 'representation' là danh từ trừu tượng ('sự đại diện'), không hợp nghĩa liên hệ trực tiếp với một người. D. 'representatively' là trạng từ.",
      [
        "'representative' đúng: danh từ chỉ người ('nhân viên đại diện') hợp nghĩa với động từ 'contact'.",
        "'represent' là động từ nguyên mẫu, không làm tân ngữ cho 'contact'.",
        "'representation' chỉ sự đại diện nói chung, không tự nhiên bằng danh từ chỉ người khi 'contact'.",
        "'representatively' là trạng từ, không làm tân ngữ."
      ],
      'Phân biệt danh từ chỉ người (-er, -or, -ant, -ist, -ative) với danh từ chỉ vật/khái niệm (-tion, -ment).',
      'Noun (người) vs Noun (sự việc)'
    ),
    makeQ(
      'toeic-part5-noun-suffixes-q4',
      'All department heads praised Mr. Tanaka for his _____ during the system migration.',
      ['leadership', 'lead', 'leading', 'leaderly'],
      0,
      "A. 'leadership' đúng: sau tính từ sở hữu 'his' cần danh từ ('khả năng lãnh đạo', hậu tố -ship). B. 'lead' thường dùng làm động từ/danh từ vị trí dẫn đầu nhưng không diễn tả năng lực lãnh đạo bằng 'leadership'. C. 'leading' là tính từ/V-ing. D. 'leaderly' là tính từ hiếm dùng.",
      [
        "'leadership' đúng: sau tính từ sở hữu 'his' cần danh từ chỉ phẩm chất/năng lực (-ship).",
        "'lead' không diễn tả 'vai trò/năng lực lãnh đạo' trong suốt quá trình chuyển đổi hệ thống.",
        "'leading' là V-ing/tính từ, không đứng độc lập sau 'his' với nghĩa phẩm chất.",
        "'leaderly' là tính từ, thiếu danh từ đi kèm."
      ],
      'Sau tính từ sở hữu (my, his, her, our, their) hoặc giới từ (for, of, in) → chọn Danh từ.',
      'Possessive (his/their) + Noun (-ship/-ment/-ity)'
    ),
    makeQ(
      'toeic-part5-noun-suffixes-q5',
      'The clinic upgraded its scheduling portal to improve _____ for patients.',
      ['accessibility', 'access', 'accessible', 'accessibly'],
      0,
      "A. 'accessibility' đúng: sau ngoại động từ 'improve' cần danh từ chỉ tính chất/khả năng tiếp cận ('-ity'). B. 'access' nghĩa là quyền truy cập, nhưng 'accessibility' chuẩn TOEIC hơn cho tính dễ tiếp cận của hệ thống cho bệnh nhân; xét cấu trúc từ loại C ('accessible' là Adj) và D ('accessibly' là Adv) đều sai vì không phải danh từ.",
      [
        "'accessibility' đúng: danh từ hậu tố -ity ('tính dễ tiếp cận') làm tân ngữ cho 'improve'.",
        "'access' mang nghĩa quyền truy cập/lối vào nhưng kém tự nhiên hơn 'accessibility for patients' khi nói về cải thiện khả năng tiếp cận.",
        "'accessible' là tính từ, không đứng sau ngoại động từ 'improve' một mình.",
        "'accessibly' là trạng từ, không làm tân ngữ."
      ],
      'Hậu tố -ity / -ness biến tính từ (accessible) thành danh từ (accessibility) đứng sau động từ/giới từ.',
      'V (improve) + Noun (-ity/-ness)'
    )
  ],

  'toeic-part5-causative-verbs': [
    makeQ(
      'toeic-part5-causative-verbs-q1',
      'The facilities director will have an outside contractor _____ the ventilation ducts tomorrow.',
      ['inspect', 'to inspect', 'inspected', 'inspecting'],
      0,
      "A. 'inspect' đúng: cấu trúc cầu khiến chủ động 'have + O (người/nhà thầu) + V0'. B. 'to inspect' dùng với 'get + người', không dùng với 'have + người'. C. 'inspected' dùng cho 'have + VẬT + V3'. D. 'inspecting' sai mẫu cầu khiến chuẩn.",
      [
        "'inspect' đúng: mẫu 'have + O (người) + V0' (nhờ ai làm gì).",
        "'to inspect' sai vì 'have' đi với V0, chỉ 'get' mới đi với 'to V'.",
        "'inspected' dùng khi tân ngữ là VẬT bị tác động (have + thing + V3).",
        "'inspecting' không dùng trong cấu trúc cầu khiến 'have someone do'."
      ],
      'Nhớ nhanh: have + NGƯỜI + V0; get + NGƯỜI + to V; have/get + VẬT + V3.',
      'have + O (người) + V0'
    ),
    makeQ(
      'toeic-part5-causative-verbs-q2',
      'Ms. Patel got the IT specialist _____ the backup servers before noon.',
      ['to configure', 'configure', 'configured', 'configuring'],
      0,
      "A. 'to configure' đúng: cấu trúc cầu khiến chủ động 'get + O (người) + to V'. B. 'configure' (V0) dùng với 'have/make/let', không dùng với 'get + người'. C. 'configured' (V3) dùng khi O là VẬT. D. 'configuring' sai cấu trúc với 'the IT specialist'.",
      [
        "'to configure' đúng: cấu trúc 'get + O (người) + to V' (nhờ ai làm gì).",
        "'configure' (V0) sai với 'get + người' (chỉ dùng cho 'have + người + V0').",
        "'configured' (V3) chỉ dùng khi tân ngữ là VẬT (get the servers configured).",
        "'configuring' không khớp mẫu chuẩn 'get someone to do'."
      ],
      "Khác biệt lớn nhất giữa 'have' và 'get' khi O là người: have + O + V0, nhưng get + O + to V.",
      'get + O (người) + to V'
    ),
    makeQ(
      'toeic-part5-causative-verbs-q3',
      'We should have the quarterly brochure _____ before sending it to the trade show.',
      ['proofread', 'to proofread', 'proofreading', 'proofreads'],
      0,
      "A. 'proofread' đúng: 'the quarterly brochure' là VẬT được hiệu đính, nên dùng bị động cầu khiến 'have + O (vật) + V3' (V3 của 'proofread' viết là 'proofread', đọc /ˈpruːf.red/). B/C/D sai dạng V3 bị động.",
      [
        "'proofread' đúng: là phân từ V3 (bất quy tắc giống V1 mặt chữ) trong mẫu bị động 'have + vật + V3'.",
        "'to proofread' sai vì sau 'have + vật' phải là V3, không dùng 'to V'.",
        "'proofreading' là V-ing chủ động, không hợp với 'brochure'.",
        "'proofreads' là động từ chia thì, không đứng ở vị trí V3 cầu khiến."
      ],
      'Khi O là VẬT (không tự làm được hành động), cả have và get đều đi với V3/ed.',
      'have/get + O (vật) + V3/ed'
    ),
    makeQ(
      'toeic-part5-causative-verbs-q4',
      'The new automation tool lets analysts _____ financial forecasts in half the time.',
      ['generate', 'to generate', 'generated', 'generating'],
      0,
      "A. 'generate' đúng: động từ cho phép 'let + O + V0'. B. 'to generate' thừa 'to'. C. 'generated' sai dạng sau 'let + O'. D. 'generating' là V-ing.",
      [
        "'generate' đúng: cấu trúc 'let + O + V0' (cho phép ai/cái gì làm gì).",
        "'to generate' sai vì 'let' không đi với 'to V'.",
        "'generated' sai dạng sau 'let + O'.",
        "'generating' không dùng sau 'let + O'."
      ],
      'Cả make và let đều đi với động từ nguyên mẫu không to (V0): make/let + O + V0.',
      'let/make + O + V0'
    ),
    makeQ(
      'toeic-part5-causative-verbs-q5',
      'Unclear pricing terms often make prospective buyers _____ before signing an agreement.',
      ['hesitate', 'to hesitate', 'hesitated', 'hesitating'],
      0,
      "A. 'hesitate' đúng: cấu trúc chủ động 'make + O + V0' (khiến ai làm gì). B. 'to hesitate' chỉ dùng ở dạng bị động 'be made to V', không dùng sau 'make + O'. C/D sai cấu trúc 'make someone do'.",
      [
        "'hesitate' đúng: cấu trúc chủ động 'make + O + V0' (khiến khách hàng lưỡng lự).",
        "'to hesitate' sai ở câu chủ động (chỉ dùng 'be made to V' ở bị động).",
        "'hesitated' sai vì sau 'make + O' là V0.",
        "'hesitating' là V-ing, không đúng mẫu 'make + O + V0'."
      ],
      'Make + O + V0 (chủ động) vs be made + to V (bị động).',
      'make + O + V0'
    )
  ],

  'toeic-part5-subjunctive-mood': [
    makeQ(
      'toeic-part5-subjunctive-mood-q1',
      'The compliance officer recommended that every branch _____ its emergency plan annually.',
      ['update', 'updates', 'updated', 'updating'],
      0,
      "A. 'update' đúng: thức giả định sau động từ đề xuất 'recommended that + S + (should) + V0', dù chủ ngữ 'every branch' số ít và động từ chính ở quá khứ. B/C/D đều chia sai.",
      [
        "'update' đúng: thức giả định dùng động từ nguyên mẫu V0 sau 'recommended that + S'.",
        "'updates' sai vì trong thức giả định KHÔNG chia '-s/-es' dù chủ ngữ số ít.",
        "'updated' sai vì không lùi thì quá khứ trong mệnh đề giả định.",
        "'updating' thiếu động từ nguyên mẫu."
      ],
      'Sau suggest / recommend / insist / require / demand + that + S → luôn chọn V0 (không -s, không -ed).',
      'V (đề xuất/yêu cầu) + that + S + (should) + V0'
    ),
    makeQ(
      'toeic-part5-subjunctive-mood-q2',
      'It is essential that the logistics manager _____ informed of any customs delay immediately.',
      ['be', 'is', 'was', 'being'],
      0,
      "A. 'be' đúng: thức giả định bị động sau 'It is essential that + S + (should) + be + V3'. B/C/D không dùng được vì phải là nguyên mẫu 'be'.",
      [
        "'be' đúng: động từ 'to be' ở dạng nguyên mẫu trong cấu trúc 'It is essential that + S + be + V3'.",
        "'is' sai vì không chia 'is/are' sau cấu trúc giả định 'It is essential that'.",
        "'was' sai vì không chia quá khứ trong mệnh đề giả định.",
        "'being' là V-ing, không làm động từ trong mệnh đề giả định."
      ],
      'Khi thấy tính từ cấp thiết (essential, imperative, vital, necessary) + that + S + V3 → chọn V0 "be".',
      'It is essential/vital + that + S + be + V3'
    ),
    makeQ(
      'toeic-part5-subjunctive-mood-q3',
      'The safety board insisted that technicians _____ protective eyewear inside the plant.',
      ['wear', 'wore', 'wearing', 'to wear'],
      0,
      "A. 'wear' đúng: sau 'insisted that + S' dùng V0 nguyên mẫu ('wear'). B. 'wore' sai vì chia quá khứ. C. 'wearing' là V-ing. D. 'to wear' không dùng sau mệnh đề 'that'.",
      [
        "'wear' đúng: sau 'insisted that + S' dùng V0 nguyên mẫu trong thức giả định.",
        "'wore' sai vì động từ trong mệnh đề giả định không lùi thì theo 'insisted'.",
        "'wearing' sai vì không dùng V-ing sau 'that + S'.",
        "'to wear' sai vì sau mệnh đề 'that + S' phải là động từ nguyên mẫu không 'to'."
      ],
      'Động từ chính trước "that" chia quá khứ (insisted/suggested) nhưng động từ sau "that + S" vẫn giữ nguyên V0.',
      'insisted that + S + V0'
    ),
    makeQ(
      'toeic-part5-subjunctive-mood-q4',
      'The client requested that the invoice _____ before the end of the fiscal quarter.',
      ['not be issued', 'is not issued', 'not issued', 'does not issue'],
      0,
      "A. 'not be issued' đúng: phủ định của thức giả định là 'not + V0' (với bị động là 'not be + V3'), KHÔNG mượn 'do/does/is'. B/D sai vì dùng trợ động từ chia thì. C thiếu 'be' cho nghĩa bị động.",
      [
        "'not be issued' đúng: phủ định thức giả định dùng 'not + be + V3' (không mượn do/is).",
        "'is not issued' sai vì chia 'is' trong mệnh đề giả định.",
        "'not issued' thiếu 'be' để tạo dạng bị động nguyên mẫu.",
        "'does not issue' vừa sai vì mượn 'does' vừa sai nghĩa chủ động cho 'invoice'."
      ],
      'Phủ định trong thức giả định: đặt "not" trực tiếp trước V0 (not + V0 / not + be + V3).',
      'S1 + request that + S2 + not + (be + V3 / V0)'
    ),
    makeQ(
      'toeic-part5-subjunctive-mood-q5',
      'Management proposed that the training workshop _____ postponed until next month.',
      ['be', 'will be', 'was', 'has been'],
      0,
      "A. 'be' đúng: sau 'proposed that + S' dùng nguyên mẫu 'be' (+ V3 'postponed'). B/C/D sai vì chia thì tương lai/quá khứ/hoàn thành trong mệnh đề giả định.",
      [
        "'be' đúng: nguyên mẫu 'be' theo thức giả định sau 'proposed that + S'.",
        "'will be' sai vì không dùng 'will' trong cấu trúc giả định sau 'propose that'.",
        "'was' sai vì không chia quá khứ trong mệnh đề giả định.",
        "'has been' sai vì không chia hoàn thành trong mệnh đề giả định."
      ],
      'Động từ propose/suggest/recommend/demand + that + S + (should) + V0/be V3.',
      'propose that + S + (should) + be + V3'
    )
  ],

  'toeic-part5-subject-verb-agreement-complex': [
    makeQ(
      'toeic-part5-sva-complex-q1',
      'The number of international exhibitors at this year’s expo _____ grown by 25 percent.',
      ['has', 'have', 'are', 'were'],
      0,
      "A. 'has' đúng: 'The number of + N số nhiều' luôn đi với động từ SỐ ÍT ('has grown'). B/C/D đều là động từ số nhiều.",
      [
        "'has' đúng: 'The number of + N số nhiều' mang nghĩa 'con số/số lượng' → chia động từ số ít 'has'.",
        "'have' dùng cho 'A number of + N số nhiều' (nhiều...).",
        "'are' sai cả số ít lẫn dạng thì hoàn thành với V3 'grown'.",
        "'were' sai số ít và sai cấu trúc với 'grown'."
      ],
      'Phân biệt kinh điển: "The number of + N(pl) + V(số ít)" ≠ "A number of + N(pl) + V(số nhiều)".',
      'The number of + N(pl) + V(số ít)'
    ),
    makeQ(
      'toeic-part5-sva-complex-q2',
      'A number of regional managers _____ asked to submit updated staffing budgets.',
      ['have been', 'has been', 'was', 'is'],
      0,
      "A. 'have been' đúng: 'A number of + N số nhiều' (= nhiều, một số) đi với động từ SỐ NHIỀU ('have been'). B/C/D đều là động từ số ít.",
      [
        "'have been' đúng: 'A number of + N số nhiều' tương đương 'many', chia động từ số nhiều 'have been'.",
        "'has been' dùng cho 'The number of', không dùng cho 'A number of'.",
        "'was' là số ít.",
        "'is' là số ít."
      ],
      'A number of (= several/many) + N(số nhiều) + V(số nhiều).',
      'A number of + N(pl) + V(số nhiều)'
    ),
    makeQ(
      'toeic-part5-sva-complex-q3',
      'The project director, along with two senior engineers, _____ visiting the factory today.',
      ['is', 'are', 'were', 'have been'],
      0,
      "A. 'is' đúng: khi S1 nối với S2 qua 'along with / as well as / together with', động từ chia theo CHỦ NGỮ ĐẦU TIÊN S1 ('The project director' số ít → 'is'). B/C/D đều là số nhiều.",
      [
        "'is' đúng: chia theo chủ ngữ chính đầu câu 'The project director' (số ít), bỏ qua cụm bổ sung 'along with ...'.",
        "'are' sai vì bị đánh lạc hướng bởi danh từ số nhiều 'engineers' trong cụm 'along with'.",
        "'were' sai số ít và sai mốc 'today'.",
        "'have been' sai số ít và không hợp với V-ing 'visiting' ở ngữ cảnh lịch hôm nay."
      ],
      'Cụm "along with / as well as / together with + N" nằm giữa 2 dấu phẩy chỉ là phần phụ — chia V theo S1.',
      'S1 + along with / as well as + S2 + V(chia theo S1)'
    ),
    makeQ(
      'toeic-part5-sva-complex-q4',
      'Neither the branch manager nor the accountants _____ notified about the policy revision.',
      ['were', 'was', 'has been', 'is'],
      0,
      "A. 'were' đúng: với 'Neither A nor B' / 'Either A or B', động từ chia theo chủ ngữ GẦN ĐỘNG TỪ NHẤT ('the accountants' số nhiều → 'were'). B/C/D đều là số ít.",
      [
        "'were' đúng: với 'Neither A nor B', động từ chia theo chủ ngữ đứng gần hơn 'the accountants' (số nhiều).",
        "'was' chia sai theo 'manager' ở vế đầu.",
        "'has been' chia số ít.",
        "'is' chia số ít."
      ],
      'Either A or B / Neither A nor B / Not only A but also B → động từ chia theo B (gần động từ nhất).',
      'Neither A nor B + V(chia theo B)'
    ),
    makeQ(
      'toeic-part5-sva-complex-q5',
      'Every participant in the leadership seminars _____ a certificate upon completion.',
      ['receives', 'receive', 'are receiving', 'have received'],
      0,
      "A. 'receives' đúng: chủ ngữ bắt đầu bằng 'Every / Each + N(số ít)' luôn chia động từ SỐ ÍT ('receives'), dù phía sau có cụm giới từ số nhiều 'in the leadership seminars'. B/C/D đều chia số nhiều.",
      [
        "'receives' đúng: 'Every + danh từ đếm được số ít' luôn chia động từ số ít.",
        "'receive' sai vì bị nhầm bởi 'seminars' đứng trước chỗ trống.",
        "'are receiving' là số nhiều.",
        "'have received' là số nhiều."
      ],
      'Every / Each (+ of the + N) + V(số ít): gạch bỏ cụm giới từ "in/of..." trước chỗ trống để thấy S thật.',
      'Every / Each + N + (cụm giới từ) + V(số ít)'
    )
  ],

  'toeic-part5-time-tense-markers': [
    makeQ(
      'toeic-part5-time-markers-q1',
      'By the end of next month, the construction crew _____ the main warehouse roof.',
      ['will have repaired', 'repaired', 'repairs', 'has repaired'],
      0,
      "A. 'will have repaired' đúng: cụm 'By + mốc tương lai' ('By the end of next month') là dấu hiệu chuẩn của thì Tương lai hoàn thành (will have + V3). B/C/D sai thì.",
      [
        "'will have repaired' đúng: 'By + mốc thời gian tương lai' báo hiệu hành động hoàn tất trước mốc đó → Tương lai hoàn thành.",
        "'repaired' là quá khứ đơn, trái nghĩa 'next month'.",
        "'repairs' là hiện tại đơn.",
        "'has repaired' là hiện tại hoàn thành, không dùng với 'next month'."
      ],
      "Thấy 'By + mốc tương lai / By the time + HTĐ' → chọn Tương lai hoàn thành (will have + V3).",
      'By + mốc tương lai → will have + V3'
    ),
    makeQ(
      'toeic-part5-time-markers-q2',
      'Sales of energy-efficient appliances have risen steadily _____ our spring promotion began.',
      ['since', 'for', 'ago', 'during'],
      0,
      "A. 'since' đúng: phía trước là Hiện tại hoàn thành ('have risen'), phía sau là mệnh đề Quá khứ đơn ('our spring promotion began') → dùng 'since' nối mốc bắt đầu. B. 'for' đi với khoảng thời gian (for two months). C. 'ago' đứng cuối cụm thời gian quá khứ. D. 'during' là giới từ + cụm danh từ, không + mệnh đề S+V.",
      [
        "'since' đúng: nối Present Perfect (have risen) với mốc mệnh đề Quá khứ đơn (began).",
        "'for' phải đi với khoảng thời gian (for 3 years), không đứng trước mệnh đề S + V.",
        "'ago' chỉ dùng với thì Quá khứ đơn và đứng sau khoảng thời gian.",
        "'during' là giới từ + danh từ, không đi trước mệnh đề 'our spring promotion began'."
      ],
      'HTHT + since + Mốc/Mệnh đề QKĐ; HTHT + for + Khoảng thời gian.',
      'Present Perfect + since + Past Simple'
    ),
    makeQ(
      'toeic-part5-time-markers-q3',
      'The auditing firm reviewed our annual tax filings three weeks _____.',
      ['ago', 'since', 'already', 'recently'],
      0,
      "A. 'ago' đúng: động từ chia Quá khứ đơn ('reviewed') + khoảng thời gian ('three weeks') ở cuối câu → dùng 'ago'. B. 'since' đứng trước mốc thời gian và dùng với HTHT. C/D thường dùng với Hiện tại hoàn thành.",
      [
        "'ago' đúng: 'khoảng thời gian + ago' luôn đi với thì Quá khứ đơn ('reviewed').",
        "'since' đặt trước mốc thời gian, không đặt cuối cụm 'three weeks'.",
        "'already' không đứng sau 'three weeks' trong câu này.",
        "'recently' thường đi với Hiện tại hoàn thành và không ghép sau 'three weeks'."
      ],
      'Khoảng thời gian + ago + động từ V2/ed (Quá khứ đơn).',
      'V2/ed + khoảng thời gian + ago'
    ),
    makeQ(
      'toeic-part5-time-markers-q4',
      'Our IT help desk _____ currently upgrading the internal email servers.',
      ['is', 'was', 'has', 'will'],
      0,
      "A. 'is' đúng: trạng từ 'currently' (hiện tại, ngay lúc này) kết hợp V-ing 'upgrading' → Hiện tại tiếp diễn (is upgrading). B là quá khứ tiếp diễn. C thiếu 'been' trước V-ing. D thiếu 'be' trước V-ing.",
      [
        "'is' đúng: 'currently' + V-ing 'upgrading' → Hiện tại tiếp diễn (is + V-ing).",
        "'was' là quá khứ, không khớp 'currently' (đang diễn ra hiện nay).",
        "'has' cần 'been' nếu muốn thành hoàn thành tiếp diễn.",
        "'will' cần 'be' trước V-ing ('will be upgrading')."
      ],
      'Currently / at the moment / right now + V-ing → Hiện tại tiếp diễn (am/is/are + V-ing).',
      'am/is/are + currently + V-ing'
    ),
    makeQ(
      'toeic-part5-time-markers-q5',
      'Before the new branch opened in July, the marketing team _____ a local survey.',
      ['had conducted', 'conducts', 'will conduct', 'is conducting'],
      0,
      "A. 'had conducted' đúng: hành động xảy ra VÀ hoàn tất TRƯỚC một mốc quá khứ ('Before the new branch opened') → dùng Quá khứ hoàn thành (had + V3). B/C/D không đúng trình tự trước-sau trong quá khứ.",
      [
        "'had conducted' đúng: xảy ra trước hành động quá khứ 'opened' → Quá khứ hoàn thành.",
        "'conducts' là hiện tại đơn, sai bối cảnh quá khứ.",
        "'will conduct' là tương lai.",
        "'is conducting' là hiện tại tiếp diễn."
      ],
      'Before + S + V2/ed, S + had + V3/ed (hành động xảy ra trước dùng Quá khứ hoàn thành).',
      'Before + Past Simple, Past Perfect (had + V3)'
    )
  ],

  'toeic-part5-adjective-suffixes': [
    makeQ(
      'toeic-part5-adj-suffixes-q1',
      'Thanks to the new routing software, regional deliveries have become more _____.',
      ['efficient', 'efficiency', 'efficiently', 'efficiencies'],
      0,
      "A. 'efficient' đúng: sau linking verb 'become' (+ 'more') cần Tính từ để mô tả chủ ngữ 'deliveries'. B/D là danh từ. C là trạng từ.",
      [
        "'efficient' đúng: sau động từ liên kết 'become' (trở nên) và 'more' cần Tính từ.",
        "'efficiency' là danh từ, không dùng sau 'become more ...' để mô tả 'deliveries'.",
        "'efficiently' là trạng từ, không dùng sau linking verb 'become'.",
        "'efficiencies' là danh từ số nhiều."
      ],
      'Sau linking verbs (be, become, remain, seem, look, feel, appear) → chọn Tính từ.',
      'be/become/remain/seem + (more) + Adj'
    ),
    makeQ(
      'toeic-part5-adj-suffixes-q2',
      'Our engineering team designed a _____ backup battery for remote field offices.',
      ['reliable', 'rely', 'reliance', 'reliably'],
      0,
      "A. 'reliable' đúng: giữa mạo từ 'a' và cụm danh từ 'backup battery' cần Tính từ (hậu tố -able). B là động từ. C là danh từ. D là trạng từ.",
      [
        "'reliable' đúng: tính từ (-able) đứng trước danh từ ghép 'backup battery'.",
        "'rely' là động từ.",
        "'reliance' là danh từ ('sự phụ thuộc/tin cậy').",
        "'reliably' là trạng từ, cần tính từ chứ không phải trạng từ đứng trước danh từ."
      ],
      'Cụm danh từ chuẩn: a/an/the + Tính từ (-able/-ive/-al/-ous) + Danh từ.',
      'a/an/the + Adj + Noun'
    ),
    makeQ(
      'toeic-part5-adj-suffixes-q3',
      'Strict hygiene standards remain _____ across all food-processing facilities.',
      ['mandatory', 'mandate', 'mandates', 'mandatorily'],
      0,
      "A. 'mandatory' đúng: sau động từ liên kết 'remain' (vẫn duy trì trạng thái) cần Tính từ ('mandatory' = bắt buộc). B/C là danh từ/động từ. D là trạng từ.",
      [
        "'mandatory' đúng: sau linking verb 'remain' dùng Tính từ để mô tả 'standards'.",
        "'mandate' là danh từ/động từ, không hợp cấu trúc 'standards remain ...'.",
        "'mandates' là danh từ số nhiều/động từ số ít.",
        "'mandatorily' là trạng từ, không dùng sau 'remain'."
      ],
      'Gặp remain / stay / seem / feel + ___ → kiểm tra ngay Tính từ.',
      'remain + Adj'
    ),
    makeQ(
      'toeic-part5-adj-suffixes-q4',
      'The new packaging is much more _____ against moisture than the previous carton.',
      ['protective', 'protect', 'protection', 'protectively'],
      0,
      "A. 'protective' đúng: cấu trúc so sánh hơn sau 'is much more ___' dùng Tính từ hậu tố '-ive'. B là động từ. C là danh từ. D là trạng từ.",
      [
        "'protective' đúng: tính từ hậu tố -ive đứng sau 'is much more ...'.",
        "'protect' là động từ.",
        "'protection' là danh từ.",
        "'protectively' là trạng từ, không dùng sau động từ 'is'."
      ],
      'Hậu tố -ive (protective, productive, effective, comprehensive) là dấu hiệu nhận biết Tính từ phổ biến trong TOEIC.',
      'be + (much) more + Adj (-ive)'
    ),
    makeQ(
      'toeic-part5-adj-suffixes-q5',
      'Please verify that all safety exits are _____ before locking the main building.',
      ['accessible', 'access', 'accessibility', 'accessibly'],
      0,
      "A. 'accessible' đúng: sau 'are' cần Tính từ ('có thể tiếp cận/thông thoáng', hậu tố -ible). B là danh từ/động từ. C là danh từ. D là trạng từ.",
      [
        "'accessible' đúng: tính từ hậu tố -ible sau động từ 'are'.",
        "'access' là danh từ/động từ, không hợp nghĩa với tính chất của lối thoát hiểm sau 'are'.",
        "'accessibility' là danh từ, sai ngữ pháp trong 'exits are ...'.",
        "'accessibly' là trạng từ."
      ],
      'Các đuôi tính từ hay thi: -able/-ible, -ive, -al, -ous, -ful, -less, -ic.',
      'be + Adj (-ible/-able)'
    )
  ],

  'toeic-part5-adverb-placement': [
    makeQ(
      'toeic-part5-adv-place-q1',
      'The revised warranty covers repairs _____ caused by manufacturing defects.',
      ['exclusively', 'exclusive', 'exclusivity', 'exclude'],
      0,
      "A. 'exclusively' đúng: trạng từ bổ nghĩa cho phân từ tính từ/bị động 'caused' ('độc quyền / chỉ do...'). B là tính từ. C là danh từ. D là động từ.",
      [
        "'exclusively' đúng: trạng từ (-ly) bổ nghĩa cho phân từ 'caused'.",
        "'exclusive' là tính từ, không bổ nghĩa cho phân từ động từ 'caused'.",
        "'exclusivity' là danh từ.",
        "'exclude' là động từ."
      ],
      'Trước V3/ed (rút gọn hoặc bị động) hoặc Adj thường cần Trạng từ (-ly): Adv + V3/Adj.',
      'Adv + V3/ed / Adj'
    ),
    makeQ(
      'toeic-part5-adv-place-q2',
      'All incoming client complaints must be addressed _____ by the support supervisor.',
      ['promptly', 'prompt', 'promptness', 'prompter'],
      0,
      "A. 'promptly' đúng: đứng sau cụm động từ hoàn chỉnh ('must be addressed') cần Trạng từ bổ nghĩa cho cách thức thực hiện hành động. B là tính từ/động từ. C là danh từ. D là so sánh hơn của tính từ.",
      [
        "'promptly' đúng: trạng từ bổ nghĩa cho động từ 'be addressed'.",
        "'prompt' là tính từ/động từ, không bổ nghĩa cho động từ 'addressed'.",
        "'promptness' là danh từ.",
        "'prompter' là tính từ so sánh hơn/danh từ, không phù hợp ở đây."
      ],
      'Sau cụm bị động (be + V3 + ___) hoặc sau V + O → thường là Trạng từ (-ly) chỉ cách thức.',
      'be + V3 + Adv'
    ),
    makeQ(
      'toeic-part5-adv-place-q3',
      'The newly hired coordinator has _____ reorganized the filing archive.',
      ['completely', 'complete', 'completion', 'completing'],
      0,
      "A. 'completely' đúng: đứng giữa trợ động từ 'has' và phân từ chính 'reorganized' luôn là Trạng từ (-ly). B là tính từ/động từ. C là danh từ. D là V-ing.",
      [
        "'completely' đúng: vị trí giữa trợ động từ 'has' và V3 'reorganized' thuộc về Trạng từ.",
        "'complete' là tính từ/động từ, không đứng xen giữa 'has' và 'reorganized'.",
        "'completion' là danh từ.",
        "'completing' là V-ing."
      ],
      'Quy tắc vàng vị trí Trạng từ: Aux (has/is/will/can) + Adv + V chính.',
      'Aux + Adv + V'
    ),
    makeQ(
      'toeic-part5-adv-place-q4',
      'The new conference headset delivers _____ clear sound even in crowded rooms.',
      ['remarkably', 'remarkable', 'remark', 'remarkability'],
      0,
      "A. 'remarkably' đúng: đứng trước tính từ 'clear' (trong cụm '___ clear sound') cần Trạng từ bổ nghĩa cho mức độ của tính từ 'clear'. B là tính từ. C là động/danh từ. D là danh từ.",
      [
        "'remarkably' đúng: trạng từ bổ nghĩa mức độ cho tính từ 'clear' (Adv + Adj + N).",
        "'remarkable' là tính từ; không tự nhiên bằng trạng từ bổ nghĩa cho tính từ 'clear'.",
        "'remark' là động từ/danh từ.",
        "'remarkability' là danh từ."
      ],
      'Cấu trúc Adv + Adj + Noun: trạng từ đứng trước để nhấn mạnh mức độ cho tính từ.',
      'Adv + Adj + Noun'
    ),
    makeQ(
      'toeic-part5-adv-place-q5',
      '_____, the power outage lasted only five minutes and caused no data loss.',
      ['Fortunately', 'Fortunate', 'Fortune', 'Fortunateness'],
      0,
      "A. 'Fortunately' đúng: đứng đầu câu trước dấu phẩy để bổ nghĩa cho cả câu ('May mắn thay...') bắt buộc phải là Trạng từ. B là tính từ. C/D là danh từ.",
      [
        "'Fortunately' đúng: trạng từ đứng đầu câu trước dấu phẩy bổ nghĩa cho cả mệnh đề.",
        "'Fortunate' là tính từ, không đứng lẻ đầu câu trước dấu phẩy làm trạng ngữ câu.",
        "'Fortune' là danh từ.",
        "'Fortunateness' là danh từ hiếm dùng, sai chức năng."
      ],
      'Chỗ trống ở đầu câu ngay trước dấu phẩy (_____, S + V) → chọn Trạng từ (-ly).',
      'Adv, S + V'
    )
  ],

  'toeic-part5-participle-adjectives': [
    makeQ(
      'toeic-part5-participle-q1',
      'Several employees were _____ with the unclear parking instructions in the memo.',
      ['frustrated', 'frustrating', 'frustrate', 'frustration'],
      0,
      "A. 'frustrated' đúng: chủ ngữ là NGƯỜI ('Several employees') cảm thấy bực bội/khó chịu trước hướng dẫn → dùng tính từ V-ed ('frustrated'). B. 'frustrating' mang nghĩa 'gây khó chịu' (dùng cho vật/tình huống). C/D là động từ/danh từ.",
      [
        "'frustrated' đúng: mô tả cảm xúc của người ('employees') → dùng V-ed.",
        "'frustrating' diễn tả bản chất gây bực bội của sự vật/việc, không hợp với 'employees were ... with'.",
        "'frustrate' là động từ nguyên mẫu.",
        "'frustration' là danh từ."
      ],
      'Cảm xúc của NGƯỜI (bị tác động) → V-ed; Tính chất của VẬT/SỰ VIỆC (gây ra) → V-ing.',
      'Person + be + V-ed (cảm nhận)'
    ),
    makeQ(
      'toeic-part5-participle-q2',
      'The quarterly profit report contained very _____ figures for our shareholders.',
      ['encouraging', 'encouraged', 'encourage', 'encouragement'],
      0,
      "A. 'encouraging' đúng: bổ nghĩa cho danh từ chỉ vật 'figures' (những con số mang lại sự khích lệ) → dùng tính từ V-ing. B. 'encouraged' chỉ cảm nhận của người. C/D là động từ/danh từ.",
      [
        "'encouraging' đúng: mô tả bản chất đáng khích lệ của 'figures' → dùng V-ing.",
        "'encouraged' dùng cho người cảm thấy được động viên, không dùng cho 'figures'.",
        "'encourage' là động từ.",
        "'encouragement' là danh từ."
      ],
      'V-ing đứng trước danh từ chỉ vật/sự việc (an interesting book, encouraging figures).',
      'V-ing + Noun (vật/tính chất)'
    ),
    makeQ(
      'toeic-part5-participle-q3',
      'Wait until the _____ ink dries completely before stacking the printed brochures.',
      ['remaining', 'remained', 'remain', 'remains'],
      0,
      "A. 'remaining' đúng: 'remaining' là tính từ phân từ chủ động mang nghĩa 'còn lại' (the remaining ink = lượng mực còn lại/chưa khô). B. 'remained' là V2/V3 của nội động từ 'remain' nên KHÔNG dùng làm tính từ bị động trước danh từ. C/D là động từ.",
      [
        "'remaining' đúng: nghĩa là 'còn lại' đứng trước danh từ 'ink' (như 'remaining balance/time').",
        "'remained' sai vì 'remain' là nội động từ, không dùng V-ed làm tính từ bổ nghĩa trước danh từ.",
        "'remain' là động từ nguyên mẫu.",
        "'remains' là động từ số ít/danh từ số nhiều, không phù hợp trước 'ink'."
      ],
      'Một số từ TOEIC hay gặp luôn dùng V-ing trước danh từ: remaining, existing, growing, leading.',
      'remaining / existing + Noun'
    ),
    makeQ(
      'toeic-part5-participle-q4',
      'We received a _____ response from the municipal permitting office after two weeks.',
      ['detailed', 'detailing', 'detail', 'detailer'],
      0,
      "A. 'detailed' đúng: tính từ V-ed mang nghĩa bị động/trạng thái hoàn chỉnh ('chi tiết, được trình bày kỹ' — a detailed response). B. 'detailing' không dùng làm tính từ chỉ tính chất 'chi tiết'. C/D là danh từ/động từ.",
      [
        "'detailed' đúng: tính từ cố định mang nghĩa 'chi tiết, cặn kẽ' (a detailed report/response).",
        "'detailing' không dùng để mô tả phản hồi chi tiết.",
        "'detail' là danh/động từ.",
        "'detailer' là danh từ chỉ người làm chi tiết."
      ],
      'Tính từ V-ed chuẩn trong TOEIC: detailed (chi tiết), experienced (có kinh nghiệm), qualified (đủ năng lực).',
      'a detailed / qualified + Noun'
    ),
    makeQ(
      'toeic-part5-participle-q5',
      'The audience seemed _____ by the keynote speaker’s live software demonstration.',
      ['impressed', 'impressing', 'impress', 'impressive'],
      0,
      "A. 'impressed' đúng: sau 'seemed ___ by ...' nói về cảm nhận của người nghe ('The audience') bị ấn tượng bởi màn trình diễn → dùng V-ed + 'by'. B. 'impressing' sai dạng bị động. C là động từ. D. 'impressive' không đi kèm 'by' sau chủ ngữ chỉ người cảm nhận.",
      [
        "'impressed' đúng: 'audience' (người nghe) cảm thấy ấn tượng bởi ('by') màn trình diễn → dùng V-ed.",
        "'impressing' không dùng với cấu trúc cảm nhận '... by'.",
        "'impress' là động từ nguyên mẫu.",
        "'impressive' mô tả vật/người gây ấn tượng (an impressive demo), không đi với 'by the demonstration' cho cảm xúc khán giả."
      ],
      'Cấu trúc bị động/cảm xúc + giới từ (impressed by, satisfied with, interested in, pleased with) → luôn dùng V-ed.',
      'be/seem + V-ed + by/with/in'
    )
  ],

  'toeic-part5-preposition-vs-conjunction': [
    makeQ(
      'toeic-part5-prep-conj-q1',
      '_____ the tight renovation deadline, the contractor finished the lobby ahead of schedule.',
      ['Despite', 'Although', 'Even though', 'However'],
      0,
      "A. 'Despite' đúng: sau chỗ trống là CỤM DANH TỪ ('the tight renovation deadline', không có động từ chia thì) → dùng Giới từ 'Despite'. B/C ('Although / Even though') phải đi với mệnh đề S + V. D. 'However' đứng trước dấu phẩy chuyển ý hai câu độc lập.",
      [
        "'Despite' đúng: là giới từ + Cụm danh từ ('the tight renovation deadline').",
        "'Although' là liên từ, bắt buộc phải có mệnh đề S + V theo sau.",
        "'Even though' là liên từ, cần mệnh đề S + V.",
        "'However' là trạng từ liên kết, không nối cụm danh từ vào mệnh đề chính."
      ],
      'Bước 1: Kiểm tra sau chỗ trống có S + V không. Chỉ có Cụm Danh Từ / V-ing → chọn Giới từ (Despite / In spite of / Because of / During).',
      'Despite / In spite of + Noun phrase / V-ing'
    ),
    makeQ(
      'toeic-part5-prep-conj-q2',
      '_____ the initial prototype had minor bugs, the client approved full-scale production.',
      ['Although', 'Despite', 'In spite of', 'Because of'],
      0,
      "A. 'Although' đúng: theo sau là MỆNH ĐỀ ĐẦY ĐỦ ('the initial prototype had minor bugs' có S và V 'had') mang nghĩa nhượng bộ → dùng Liên từ 'Although'. B/C/D đều là giới từ, không đi với mệnh đề S + V.",
      [
        "'Although' đúng: liên từ nhượng bộ + mệnh đề S + V ('the initial prototype had...').",
        "'Despite' là giới từ, không đứng trước mệnh đề S + V.",
        "'In spite of' là cụm giới từ, chỉ đi với N/V-ing.",
        "'Because of' là cụm giới từ, vừa sai ngữ pháp (cần N) vừa sai nghĩa nguyên nhân."
      ],
      'Có đầy đủ S + V sau chỗ trống → chọn Liên từ (Although / Even though / Because / While).',
      'Although / Even though + S + V'
    ),
    makeQ(
      'toeic-part5-prep-conj-q3',
      'Please avoid using personal phones _____ the annual shareholders’ meeting.',
      ['during', 'while', 'when', 'although'],
      0,
      "A. 'during' đúng: trước CỤM DANH TỪ chỉ sự kiện/thời gian ('the annual shareholders’ meeting') → dùng Giới từ 'during'. B/C/D là liên từ, cần mệnh đề S + V (hoặc V-ing trong rút gọn với while/when).",
      [
        "'during' đúng: giới từ + cụm danh từ ('the annual shareholders’ meeting').",
        "'while' là liên từ, không đi trực tiếp với cụm danh từ 'the annual shareholders’ meeting'.",
        "'when' là liên từ, cần mệnh đề S + V.",
        "'although' là liên từ chỉ nhượng bộ, sai cả cấu trúc lẫn nghĩa."
      ],
      "Phân biệt kinh điển: 'during + Noun/Sự kiện' ≠ 'while + S + V (hoặc V-ing)'.",
      'during + Noun phrase ≠ while + S + V'
    ),
    makeQ(
      'toeic-part5-prep-conj-q4',
      'The outdoor reception was moved indoors _____ the sudden afternoon thunderstorm.',
      ['because of', 'because', 'since', 'although'],
      0,
      "A. 'because of' đúng: giải thích nguyên nhân trước CỤM DANH TỪ ('the sudden afternoon thunderstorm') → dùng cụm giới từ 'because of' (hoặc due to). B/C ('because/since') cần mệnh đề S + V. D sai nghĩa và loại từ.",
      [
        "'because of' đúng: cụm giới từ chỉ nguyên nhân + cụm danh từ ('the sudden afternoon thunderstorm').",
        "'because' là liên từ, phải theo sau bởi mệnh đề S + V.",
        "'since' là liên từ, phải có mệnh đề S + V.",
        "'although' sai cả loại từ lẫn quan hệ nguyên nhân-kết quả."
      ],
      'Because / Since + S + V  vs  Because of / Due to + Noun phrase.',
      'because of / due to + Noun phrase'
    ),
    makeQ(
      'toeic-part5-prep-conj-q5',
      '_____ waiting for the flight connection, Mr. Gomez reviewed the presentation slides.',
      ['While', 'During', 'Despite of', 'Because of'],
      0,
      "A. 'While' đúng: dạng rút gọn mệnh đề trạng ngữ cùng chủ ngữ: 'While (he was) waiting...' → 'While + V-ing'. B. 'During' KHÔNG đi với V-ing (chỉ đi với danh từ). C. 'Despite of' thừa 'of'. D sai nghĩa.",
      [
        "'While' đúng: liên từ thời gian có thể rút gọn đi với V-ing ('While waiting...').",
        "'During' sai vì giới từ 'during' chỉ đi với cụm danh từ, không đi với V-ing 'waiting'.",
        "'Despite of' sai ngữ pháp (phải là 'Despite' hoặc 'In spite of').",
        "'Because of' sai nghĩa nguyên nhân trong ngữ cảnh này."
      ],
      'While + V-ing (rút gọn khi 2 vế cùng chủ ngữ); tuyệt đối KHÔNG chọn "During + V-ing".',
      'While + V-ing (≠ During + V-ing)'
    )
  ],

  'toeic-part5-inversion-conditionals': [
    makeQ(
      'toeic-part5-inv-cond-q1',
      '_____ you require further assistance with your expense report, please contact Accounting.',
      ['Should', 'Were', 'Had', 'Unless'],
      0,
      "A. 'Should' đúng: đảo ngữ câu điều kiện loại 1 trang trọng ('If you require...' → 'Should you require...') với động từ nguyên mẫu 'require' và vế chính dạng mệnh lệnh. B. 'Were' dùng cho điều kiện loại 2 và cần 'to require'. C. 'Had' dùng cho điều kiện loại 3 và cần V3 'required'. D. 'Unless' mang nghĩa 'trừ phi', làm sai logic của câu đề nghị liên hệ khi cần hỗ trợ.",
      [
        "'Should' đúng: đảo ngữ câu điều kiện loại 1 trang trọng (Should + S + V0, please + V0).",
        "'Were' dùng cho điều kiện loại 2 và phải đi với 'to V' (Were you to require).",
        "'Had' dùng cho điều kiện loại 3 và phải đi với V3 (Had you required).",
        "'Unless' mang nghĩa 'trừ phi', trái logic câu yêu cầu hỗ trợ."
      ],
      'Đảo ngữ Loại 1: Should + S + V0 (rất hay gặp trong email lịch sự TOEIC).',
      'Should + S + V0, (S + will + V0 / Imperative)'
    ),
    makeQ(
      'toeic-part5-inv-cond-q2',
      '_____ the shipment arrived on time, the assembly line would not have halted yesterday.',
      ['Had', 'Should', 'Were', 'Did'],
      0,
      "A. 'Had' đúng: vế chính dùng 'would not have halted' (Điều kiện loại 3 trái quá khứ) → đảo ngữ loại 3 là 'Had + S + V3' ('Had the shipment arrived'). B dùng cho loại 1. C dùng cho loại 2. D không dùng đảo ngữ điều kiện.",
      [
        "'Had' đúng: đảo ngữ Điều kiện loại 3 (Had + S + V3, S + would have V3).",
        "'Should' là đảo ngữ loại 1, không khớp 'would not have halted'.",
        "'Were' là đảo ngữ loại 2, cần 'to arrive' và vế chính 'would + V0'.",
        "'Did' không dùng để đảo ngữ câu điều kiện."
      ],
      'Nhìn vế chính có "would have + V3" → đảo ngữ Loại 3 bắt đầu bằng "Had + S + V3".',
      'Had + S + V3, S + would have + V3'
    ),
    makeQ(
      'toeic-part5-inv-cond-q3',
      '_____ we to relocate the central warehouse, shipping times to coastal stores would drop.',
      ['Were', 'Had', 'Should', 'Are'],
      0,
      "A. 'Were' đúng: thấy 'to relocate' sau chủ ngữ 'we' và vế chính 'would drop' (Loại 2) → đảo ngữ điều kiện loại 2: 'Were + S + to V'. B. 'Had' đi với V3. C. 'Should' đi với V0 (không có 'to'). D không đảo ngữ điều kiện.",
      [
        "'Were' đúng: đảo ngữ Điều kiện loại 2 dùng cấu trúc 'Were + S + to V'.",
        "'Had' sai vì phải đi với V3 ('relocated'), không đi với 'to relocate'.",
        "'Should' đi với V0 ('relocate'), không có 'to'.",
        "'Are' không dùng đảo ngữ giả định loại 2."
      ],
      'Thấy "___ + S + to V, S + would + V0" → chọn ngay "Were" (đảo ngữ Điều kiện loại 2).',
      'Were + S + to V, S + would + V0'
    ),
    makeQ(
      'toeic-part5-inv-cond-q4',
      'Had the applicant _____ all references earlier, HR would have issued the offer last week.',
      ['submitted', 'submit', 'submitting', 'to submit'],
      0,
      "A. 'submitted' đúng: sau cấu trúc đảo ngữ loại 3 'Had + S + ___' bắt buộc phải là phân từ V3/ed ('submitted'). B/C/D sai dạng động từ.",
      [
        "'submitted' đúng: hoàn chỉnh đảo ngữ Điều kiện loại 3 (Had + S + V3/ed).",
        "'submit' là V0, dùng cho đảo ngữ loại 1 với 'Should'.",
        "'submitting' là V-ing.",
        "'to submit' là to-infinitive, dùng với 'Were + S + to V'."
      ],
      'Đảo ngữ với Had ở đầu câu điều kiện → động từ chính phía sau S luôn là V3/ed.',
      'Had + S + V3/ed'
    ),
    makeQ(
      'toeic-part5-inv-cond-q5',
      '_____ it not for the overnight backup system, the office would lose unsaved files.',
      ['Were', 'Had', 'Should', 'Was'],
      0,
      "A. 'Were' đúng: cụm cố định đảo ngữ điều kiện loại 2 không có 'if': 'Were it not for + Noun' (= If it were not for = Nếu không có...). Lưu ý luôn dùng 'Were', không dùng 'Was', và vế chính là 'would lose' (hiện tại giả định).",
      [
        "'Were' đúng: mẫu đảo ngữ loại 2 cố định 'Were it not for + N, S + would + V0'.",
        "'Had' dùng cho loại 3 ('Had it not been for...').",
        "'Should' không dùng trong mẫu 'it not for'.",
        "'Was' sai quy tắc giả định (đảo ngữ điều kiện loại 2 chỉ dùng 'Were' cho mọi ngôi)."
      ],
      'Hai cụm cố định hay gặp trong TOEIC Part 5: "Were it not for..." (Loại 2) và "Had it not been for..." (Loại 3).',
      'Were it not for + N, S + would + V0'
    )
  ],

  'toeic-part5-relative-pronouns': [
    makeQ(
      'toeic-part5-rel-pronouns-q1',
      'The architect _____ designed our sustainable headquarters won a national design prize.',
      ['who', 'which', 'whose', 'whom'],
      0,
      "A. 'who' đúng: thay thế cho danh từ chỉ người ('The architect') và làm CHỦ NGỮ cho động từ 'designed'. B. 'which' chỉ vật. C. 'whose' cần danh từ sở hữu ngay sau. D. 'whom' chỉ làm tân ngữ, không đứng trước động từ 'designed'.",
      [
        "'who' đúng: thay cho người ('architect') và làm chủ ngữ cho động từ 'designed'.",
        "'which' chỉ thay thế cho vật/sự việc.",
        "'whose' chỉ sở hữu và phải đứng trước một danh từ (whose design).",
        "'whom' chỉ làm tân ngữ (theo sau bởi S + V), không làm chủ ngữ trước V."
      ],
      'Danh từ chỉ NGƯỜI + ___ + Động từ → chọn "who" (hoặc "that" nếu không có dấu phẩy).',
      'Person + who + V'
    ),
    makeQ(
      'toeic-part5-rel-pronouns-q2',
      'We selected a catering vendor _____ menu includes vegan and gluten-free choices.',
      ['whose', 'who', 'which', 'where'],
      0,
      "A. 'whose' đúng: chỉ quan hệ SỞ HỮU ('thực đơn CỦA nhà cung cấp' — whose menu = the vendor's menu). Phía trước là danh từ 'vendor', phía sau là danh từ không mạo từ 'menu'. B/C/D sai vì 'menu' đã có đủ chủ-vị không thể ghép tiếp sau who/which/where thiếu sở hữu.",
      [
        "'whose' đúng: biểu thị sở hữu giữa 'vendor' và danh từ 'menu' (whose + Noun).",
        "'who' không đi trực tiếp trước danh từ 'menu' để chỉ sở hữu.",
        "'which' thay cho vật làm S/O, không biểu thị sở hữu trước 'menu'.",
        "'where' thay cho nơi chốn (+ S + V), không ghép sở hữu với 'menu'."
      ],
      'Thấy cấu trúc: Danh từ 1 + ___ + Danh từ 2 + Động từ → kiểm tra nghĩa sở hữu → chọn "whose".',
      'N1 + whose + N2 + V'
    ),
    makeQ(
      'toeic-part5-rel-pronouns-q3',
      'The new logistics hub, _____ opened in March, handles over 5,000 parcels daily.',
      ['which', 'that', 'where', 'who'],
      0,
      "A. 'which' đúng: mệnh đề quan hệ KHÔNG XÁC ĐỊNH (có dấu phẩy ', ___ opened'), thay cho danh từ chỉ vật 'hub' và làm chủ ngữ cho 'opened'. B. 'that' TUYỆT ĐỐI KHÔNG dùng sau dấu phẩy. C. 'where' phải theo sau bởi mệnh đề S + V đủ thành phần, không đứng làm chủ ngữ trực tiếp cho 'opened'. D. 'who' chỉ người.",
      [
        "'which' đúng: đứng sau dấu phẩy thay cho 'logistics hub' và làm chủ ngữ cho 'opened'.",
        "'that' sai vì KHÔNG BAO GIỜ dùng 'that' sau dấu phẩy trong mệnh đề quan hệ không xác định.",
        "'where' là trạng từ quan hệ (= in which), cần S + V đủ sau nó, không làm chủ ngữ của 'opened'.",
        "'who' chỉ dùng cho người."
      ],
      'Hai bẫy lớn nhất TOEIC: (1) Sau dấu phẩy KHÔNG chọn "that"; (2) "where" KHÔNG làm chủ ngữ của động từ.',
      'N (vật), + which + V (≠ that)'
    ),
    makeQ(
      'toeic-part5-rel-pronouns-q4',
      'The conference center _____ the annual summit will be held is near Central Station.',
      ['where', 'which', 'what', 'whose'],
      0,
      "A. 'where' đúng: thay thế cho nơi chốn ('at the conference center' = nơi mà...), theo sau là mệnh đề bị động ĐỦ thành phần S + V ('the annual summit will be held'). B. 'which' sẽ thiếu giới từ 'at/in' (phải là 'in which' hoặc 'which ... held at'). C. 'what' không làm đại từ quan hệ đứng sau danh từ. D sai nghĩa sở hữu.",
      [
        "'where' đúng: trạng từ quan hệ chỉ địa điểm (= at which) + mệnh đề đủ 'the annual summit will be held'.",
        "'which' thiếu giới từ chỉ nơi chốn ('in which' / 'at which').",
        "'what' không đứng ngay sau danh từ 'conference center' làm mệnh đề quan hệ.",
        "'whose' chỉ sở hữu, sai ngữ pháp trước 'the annual summit'."
      ],
      'N (nơi chốn) + where + S + V (mệnh đề đã đủ S và V/bị động không thiếu O).',
      'Place + where + S + V (đủ thành phần)'
    ),
    makeQ(
      'toeic-part5-rel-pronouns-q5',
      'The consultant with _____ we worked on the merger now leads our legal division.',
      ['whom', 'who', 'that', 'whose'],
      0,
      "A. 'whom' đúng: đứng ngay SAU GIỚI TỪ ('with ___') và chỉ người ('The consultant') bắt buộc dùng 'whom' (KHÔNG dùng 'who' hay 'that' ngay sau giới từ). D. 'whose' cần danh từ đi sau.",
      [
        "'whom' đúng: quy tắc bắt buộc sau giới từ (with/for/to/by) chỉ người là 'whom'.",
        "'who' không đứng ngay sau giới từ trong văn phong chuẩn TOEIC.",
        "'that' không đứng ngay sau giới từ.",
        "'whose' cần một danh từ thuộc sở hữu ngay sau (with whose help)."
      ],
      'Sau giới từ + ___ chỉ người → luôn chọn "whom"; chỉ vật → luôn chọn "which".',
      'Giới từ + whom (người) / which (vật)'
    )
  ],

  'toeic-part5-correlative-conjunctions': [
    makeQ(
      'toeic-part5-corr-conj-q1',
      'Employees may submit travel receipts either online _____ at the finance counter.',
      ['or', 'nor', 'and', 'but'],
      0,
      "A. 'or' đúng: cặp liên từ tương quan cố định 'either A or B' (hoặc A hoặc B). B. 'nor' đi với 'neither'. C. 'and' đi với 'both'. D. 'but' đi với 'not only ... but also'.",
      [
        "'or' đúng: hoàn chỉnh cặp 'either ... or ...' (hoặc ... hoặc ...).",
        "'nor' chỉ đi với 'neither ... nor ...'.",
        "'and' chỉ đi với 'both ... and ...'.",
        "'but' thuộc cặp 'not only ... but also ...' hoặc 'not ... but ...'."
      ],
      'Thuộc lòng 4 cặp song hành: both...and / either...or / neither...nor / not only...but also.',
      'either A or B'
    ),
    makeQ(
      'toeic-part5-corr-conj-q2',
      '_____ the Tokyo branch and the Seoul office exceeded their Q3 revenue targets.',
      ['Both', 'Either', 'Neither', 'Not only'],
      0,
      "A. 'Both' đúng: phía sau có liên từ 'and' nối hai chi nhánh → cặp 'Both A and B' (cả A và B). B. 'Either' đi với 'or'. C. 'Neither' đi với 'nor'. D. 'Not only' đi với 'but also'.",
      [
        "'Both' đúng: ghép với 'and' tạo thành 'Both A and B' (và đi với động từ/nghĩa cả hai).",
        "'Either' phải đi với 'or', không đi với 'and'.",
        "'Neither' phải đi với 'nor'.",
        "'Not only' phải đi với 'but also'."
      ],
      'Thấy chữ "and" ở vế sau nối 2 đối tượng đầu câu → chọn ngay "Both".',
      'Both A and B'
    ),
    makeQ(
      'toeic-part5-corr-conj-q3',
      'The upgraded inventory portal is not only faster _____ easier for new clerks to learn.',
      ['but also', 'and also', 'or else', 'as well'],
      0,
      "A. 'but also' đúng: hoàn thiện cấu trúc cố định 'not only A but also B' (không những... mà còn...). B/C/D không đúng cặp tương quan.",
      [
        "'but also' đúng: hoàn thiện cặp tương quan 'not only ... but also ...'.",
        "'and also' sai cấu trúc liên từ tương quan với 'not only'.",
        "'or else' mang nghĩa 'nếu không thì', sai cấu trúc.",
        "'as well' đứng cuối câu, không thay thế 'but also' giữa câu."
      ],
      'Thấy "not only" → tìm ngay "but also" (hoặc "but ... as well").',
      'not only A but also B'
    ),
    makeQ(
      'toeic-part5-corr-conj-q4',
      'Neither the printer driver nor the network cables _____ causing the connection error.',
      ['were', 'was', 'is', 'has been'],
      0,
      "A. 'were' đúng: trong cặp 'Neither A nor B', động từ chia theo danh từ đứng gần nó nhất là 'the network cables' (SỐ NHIỀU) → dùng 'were'. B/C/D đều là số ít.",
      [
        "'were' đúng: chia theo danh từ gần nhất sau 'nor' là 'the network cables' (số nhiều).",
        "'was' chia sai theo 'driver' (số ít).",
        "'is' chia số ít.",
        "'has been' chia số ít."
      ],
      'Với neither...nor / either...or, chia động từ theo danh từ đứng NGAY TRƯỚC động từ.',
      'Neither A nor B(pl) + V(pl)'
    ),
    makeQ(
      'toeic-part5-corr-conj-q5',
      'Please inform us by Friday _____ you prefer to attend the morning or the afternoon session.',
      ['whether', 'either', 'neither', 'both'],
      0,
      "A. 'whether' đúng: đứng sau động từ 'inform us' để giới thiệu mệnh đề danh từ chọn lựa 'whether ... or ...' (liệu là ... hay ...). B. 'either' không nối 2 phương án gián tiếp sau 'inform us ... prefer'. C/D sai nghĩa lựa chọn 'or'.",
      [
        "'whether' đúng: mẫu mệnh đề lựa chọn 'whether ... or ...' sau 'inform us'.",
        "'either' không dùng làm liên từ mở đầu mệnh đề danh từ sau 'inform us' khi 'prefer' đứng trước 'to attend'.",
        "'neither' đi với 'nor', không đi với 'or'.",
        "'both' đi với 'and', không đi với 'or'."
      ],
      'Trong câu hỏi gián tiếp / xác nhận lựa chọn có "or" → dùng "whether ... or ...".',
      'whether ... or ...'
    )
  ]
};

// Fix #1: Remove duplicated stem in toeic-prep-time-by-until-within[1] (identical to toeic-prepositions-of-time-by-until-within[1])
// Fix #2: Improve toeic-modal-verbs-advice-necessity[2] + ALL 41 short <35-char explanations in 84 non-cloned lessons.
export const QUESTION_OVERRIDES_BY_LESSON = {
  'toeic-prep-time-by-until-within': {
    1: makeQ(
      'grammar:toeic-prep-time-by-until-within:q2',
      'Guests may use the fitness center _____ midnight each evening.',
      ['until', 'by', 'within', 'since'],
      0,
      "A. 'until' đúng: hành động 'may use' diễn ra liên tục cho đến mốc midnight rồi dừng. B. 'by' chỉ hạn chót hoàn thành 1 việc trước mốc đó, không dùng cho hành động kéo dài. C. 'within' đi với khoảng thời gian ('within two hours'), không đi với mốc giờ 'midnight'. D. 'since' đi với thì hoàn thành.",
      [
        "'until' đúng: hành động sử dụng kéo dài liên tục cho đến mốc 'midnight'.",
        "'by' chỉ hạn chót hoàn thành (trước hoặc đúng mốc), không diễn tả sự liên tục.",
        "'within' chỉ đi với khoảng thời gian (within 2 hours), không đi với mốc giờ.",
        "'since' dùng với thì hoàn thành để chỉ mốc bắt đầu."
      ],
      'Hành động duy trì liên tục đến mốc thời gian → \'until\'; hành động chốt hạn → \'by\'.',
      'until + mốc thời gian (kéo dài liên tục)'
    )
  },

  'toeic-correlative-conjunctions': {
    0: {
      explanation: "'is' đúng: cấu trúc tương quan 'Neither ... nor ...' nối hai chủ ngữ số ít ('the hotel' và 'the airline'). Trong văn phong chuẩn và bài thi TOEIC, động từ hòa hợp với chủ ngữ đứng gần động từ nhất là 'the airline' (số ít), kết hợp 'offering' nên cần 'is'.",
      answerExplanation: "'is' đúng: cấu trúc tương quan 'Neither ... nor ...' nối hai chủ ngữ số ít ('the hotel' và 'the airline'). Trong văn phong chuẩn và bài thi TOEIC, động từ hòa hợp với chủ ngữ đứng gần động từ nhất là 'the airline' (số ít), kết hợp 'offering' nên cần 'is'.",
      choiceExplanations: [
        "'are' là động từ số nhiều ở hiện tại, chưa phù hợp với quy tắc hòa hợp theo chủ ngữ gần nhất 'the airline' (số ít) trong văn phong chuẩn (dù văn nói không trang trọng đôi khi chấp nhận số nhiều).",
        "'is' đúng: động từ to be hiện tại số ít khớp chủ ngữ gần nhất 'the airline' trong cấu trúc chuẩn 'Neither ... nor ...' và tạo thì tiếp diễn 'is offering'.",
        "'were' là động từ số nhiều ở quá khứ, vừa sai số ít so với 'the airline' vừa lệch ngữ cảnh hiện tại của thông báo hoàn tiền.",
        "'have' là trợ động từ số nhiều thì hoàn thành, phải đi với quá khứ phân từ 'offered' chứ không đi với V-ing 'offering', và cũng sai số so với 'the airline'."
      ],
      tip: "Với 'Neither + S1 + nor + S2' hoặc 'Either + S1 + or + S2' trong văn phong chuẩn, chia động từ theo S2 (chủ ngữ gần động từ nhất). Văn nói thân mật đôi khi dùng số nhiều khi ghép hai đối tượng.",
      grammarRule: "Neither S1 nor S2 + V (theo S2 trong văn phong chuẩn)"
    },
    1: {
      explanation: "'both' đúng: phía sau chỗ trống có liên từ 'and' nối hai cụm danh từ song song ('safety rules' và 'emergency procedures'). Chỉ có cặp liên từ tương quan 'both ... and ...' kết hợp đúng với 'and'.",
      answerExplanation: "'both' đúng: phía sau chỗ trống có liên từ 'and' nối hai cụm danh từ song song ('safety rules' và 'emergency procedures'). Chỉ có cặp liên từ tương quan 'both ... and ...' kết hợp đúng với 'and'.",
      choiceExplanations: [
        "'either' luôn đi theo cặp 'either ... or ...' (hoặc cái này hoặc cái kia), không ghép với 'and'.",
        "'neither' luôn đi theo cặp 'neither ... nor ...' (không cái này cũng không cái kia), không ghép với 'and'.",
        "'both' đúng: hoàn chỉnh cặp liên từ cố định 'both ... and ...' mang nghĩa 'cả hai': cả quy định an toàn lẫn quy trình khẩn cấp.",
        "'not only' phải đi kèm 'but also' (hoặc biến thể 'but ... as well'), không ghép đơn lẻ với 'and'."
      ],
      tip: "Nhìn từ nối đi sau để chốt cặp cố định: both ... and / either ... or / neither ... nor / not only ... but also.",
      grammarRule: "both + X + and + Y"
    },
    2: {
      explanation: "C. 'or' đúng: hoàn chỉnh cặp liên từ cố định 'either ... or ...' (hoặc hồ sơ giấy hoặc trực tuyến). A. 'and' đi với 'both'. B. 'nor' đi với 'neither'. D. 'but' dùng trong 'not only...but also'.",
      choiceExplanations: [
        "'and' chỉ đi với 'both ... and ...'.",
        "'nor' chỉ đi với 'neither ... nor ...'.",
        "'or' đúng: cặp tương quan cố định 'either A or B'.",
        "'but' không đi với 'either'."
      ],
      tip: 'Cặp cố định: either...or / neither...nor / both...and.',
      grammarRule: 'either A or B'
    },
    3: {
      explanation: "B. 'but also' đúng: hoàn thiện cặp tương quan 'not only ... but also ...' nối hai cụm giới từ song song ('to full-time staff' và 'to interns'). A/C/D sai cấu trúc cặp tương quan.",
      choiceExplanations: [
        "'and also' sai cấu trúc tương quan với 'not only'.",
        "'but also' đúng: hoàn chỉnh cấu trúc 'not only A but also B'.",
        "'or else' mang nghĩa 'nếu không thì', sai nghĩa.",
        "'as well' không đứng ở vị trí trước 'to interns' thay 'but also'."
      ],
      tip: 'Nhìn thấy "not only" → tìm ngay "but also" nối thành phần song song.',
      grammarRule: 'not only A but also B'
    }
  },

  'toeic-noun-clauses-that-whether': {
    0: {
      explanation: "'that' đúng: sau động từ tường thuật 'states' là một mệnh đề đầy đủ cả chủ ngữ, động từ và trạng ngữ ('the office will close early on Friday'). Do mệnh đề không thiếu thành phần danh từ nào, cần liên từ 'that' để mở đầu mệnh đề danh ngữ làm tân ngữ.",
      answerExplanation: "'that' đúng: sau động từ tường thuật 'states' là một mệnh đề đầy đủ cả chủ ngữ, động từ và trạng ngữ ('the office will close early on Friday'). Do mệnh đề không thiếu thành phần danh từ nào, cần liên từ 'that' để mở đầu mệnh đề danh ngữ làm tân ngữ.",
      choiceExplanations: [
        "'what' dùng cho mệnh đề danh ngữ còn thiếu chủ ngữ hoặc tân ngữ (tương đương 'the thing that'), không dùng khi mệnh đề phía sau đã đầy đủ như 'the office will close early on Friday'.",
        "'that' đúng: liên từ danh ngữ dẫn mệnh đề hoàn chỉnh nêu nội dung mà bản ghi nhớ khẳng định ('states that...').",
        "'which' thường là đại từ quan hệ bổ nghĩa cho danh từ đứng trước hoặc dùng trong câu hỏi lựa chọn, không thay thế cho 'that' sau 'states' khi không có danh từ tiền tố.",
        "'who' dùng cho mệnh đề liên quan đến người hoặc làm chủ ngữ/tân ngữ chỉ người, không thể dẫn mệnh đề trần thuật hoàn chỉnh sau 'states'."
      ],
      tip: "Sau động từ tường thuật (state, confirm, announce, note) + mệnh đề đã đủ chủ ngữ và vị ngữ → chọn 'that'.",
      grammarRule: "state/confirm/announce + that + Clause"
    },
    1: {
      explanation: "'whether' đúng: sau 'Please let me know' câu diễn đạt câu hỏi gián tiếp dạng có/không ('liệu báo cáo có đáp ứng kỳ vọng của bạn hay không'). Với mệnh đề danh ngữ yes/no như vậy, tiếng Anh dùng 'whether' (hoặc 'if').",
      answerExplanation: "'whether' đúng: sau 'Please let me know' câu diễn đạt câu hỏi gián tiếp dạng có/không ('liệu báo cáo có đáp ứng kỳ vọng của bạn hay không'). Với mệnh đề danh ngữ yes/no như vậy, tiếng Anh dùng 'whether' (hoặc 'if').",
      choiceExplanations: [
        "'what' hỏi về vật/nội dung chưa xác định và đòi hỏi mệnh đề sau thiếu chủ ngữ hoặc tân ngữ; ở đây 'the report meets your expectations' đã hoàn chỉnh.",
        "'whether' đúng: dẫn mệnh đề danh ngữ dạng có/không (= liệu có ... hay không), phù hợp tự nhiên với câu nhờ xác nhận 'let me know'.",
        "'which' dùng khi hỏi lựa chọn cụ thể hoặc thay cho danh từ đứng trước, không diễn đạt nghĩa nghi vấn 'có hay không'.",
        "'that of' là cụm đại từ chỉ sự thay thế cho một danh từ lặp lại (như 'the price of X and that of Y'), không đứng trước một mệnh đề hoàn chỉnh."
      ],
      tip: "Câu trần thuật gián tiếp đủ thành phần: nếu nghĩa là 'rằng' → 'that'; nếu nghĩa là 'liệu có ... hay không' → 'whether' (hoặc 'if').",
      grammarRule: "let me know / ask + whether + Clause"
    },
    4: {
      explanation: "B. 'how' đúng: cụm 'how to + V0' (= cách làm gì) làm tân ngữ cho động từ 'explains'. A. 'what' (làm gì) không hợp ngữ cảnh hướng dẫn cách cài đặt máy in đã nêu đủ tân ngữ 'the wireless printer'. C/D ('that/which') không ghép trực tiếp thành 'that/which to set up'.",
      choiceExplanations: [
        "'what' sai vì động từ 'set up' đã có tân ngữ 'the wireless printer' (không thiếu 'cái gì').",
        "'how' đúng: 'how to set up' = cách thức cài đặt.",
        "'that' không đứng trước 'to V' trong cụm từ để hỏi rút gọn.",
        "'which' không phù hợp nghĩa chỉ cách thức ở đây."
      ],
      tip: 'Wh-word + to V0 (how to use, what to bring, where to go) khi mệnh đề sau có đủ tân ngữ dùng "how".',
      grammarRule: 'explain + how to V0'
    }
  },

  'toeic-compound-prepositions-phrases': {
    0: {
      explanation: "'On behalf of' đúng: cụm giới từ này nghĩa là 'thay mặt cho / đại diện cho' ai đó, rất khớp với ngữ cảnh phát biểu cảm ơn nhà tài trợ thay mặt giám đốc ('On behalf of the director, I would like to thank our sponsors.'). Các cụm còn lại đều hợp ngữ pháp trước cụm danh từ nhưng sai logic giao tiếp.",
      answerExplanation: "'On behalf of' đúng: cụm giới từ này nghĩa là 'thay mặt cho / đại diện cho' ai đó, rất khớp với ngữ cảnh phát biểu cảm ơn nhà tài trợ thay mặt giám đốc ('On behalf of the director, I would like to thank our sponsors.'). Các cụm còn lại đều hợp ngữ pháp trước cụm danh từ nhưng sai logic giao tiếp.",
      choiceExplanations: [
        "'On behalf of' đúng: nghĩa là 'thay mặt cho / đại diện cho' giám đốc để cảm ơn các nhà tài trợ.",
        "'Regardless of' nghĩa là 'bất kể / không màng đến', dùng được trước danh từ trong ngữ cảnh khác nhưng sai nghĩa khi cảm ơn thay mặt lãnh đạo.",
        "'Prior to' nghĩa là 'trước khi' (chỉ mốc thời gian hoặc sự kiện), không hợp nghĩa khi đặt trước danh từ chỉ người 'the director'.",
        "'Instead of' nghĩa là 'thay vì', hàm ý loại bỏ đối tượng kia chứ không phải đại diện phát biểu cho họ."
      ],
      tip: "Khi phát biểu, ký nhận hoặc cảm ơn đại diện cho cá nhân/tổ chức khác, ưu tiên 'On behalf of + người/tổ chức'.",
      grammarRule: 'On behalf of + Noun (thay mặt cho)'
    },
    1: {
      explanation: "'in accordance with' đúng: cụm giới từ trang trọng mang nghĩa 'tuân theo / phù hợp với' quy định an toàn ('All inspections are conducted in accordance with safety regulations'). Ba cụm còn lại đều đúng cấu trúc trước danh từ nhưng sai nghĩa trong ngữ cảnh kiểm tra theo quy chuẩn.",
      answerExplanation: "'in accordance with' đúng: cụm giới từ trang trọng mang nghĩa 'tuân theo / phù hợp với' quy định an toàn ('All inspections are conducted in accordance with safety regulations'). Ba cụm còn lại đều đúng cấu trúc trước danh từ nhưng sai nghĩa trong ngữ cảnh kiểm tra theo quy chuẩn.",
      choiceExplanations: [
        "'in addition to' nghĩa là 'ngoài ra / bên cạnh đó', không diễn đạt việc thực hiện kiểm tra theo quy định.",
        "'in accordance with' đúng: nghĩa là 'tuân theo / theo đúng' các quy định an toàn (safety regulations).",
        "'on behalf of' nghĩa là 'thay mặt cho / đại diện cho' (thường đi với người hoặc tổ chức), không hợp với 'safety regulations'.",
        "'regardless of' nghĩa là 'bất kể / không màng tới', trái ngược với yêu cầu phải tuân thủ quy chuẩn an toàn."
      ],
      tip: "Đi với 'policy / regulations / law / guidelines' diễn tả sự tuân thủ → chọn 'in accordance with' hoặc 'in compliance with'.",
      grammarRule: 'in accordance with + regulations/policy'
    },
    2: {
      explanation: "'regardless of' đúng: cụm giới từ nghĩa là 'bất kể / không phụ thuộc vào' chuyên ngành của ứng viên ('open to applicants regardless of their major'). Ba cụm còn lại đều đúng về mặt từ loại trước danh từ nhưng sai logic tuyển chọn không phân biệt ngành học.",
      answerExplanation: "'regardless of' đúng: cụm giới từ nghĩa là 'bất kể / không phụ thuộc vào' chuyên ngành của ứng viên ('open to applicants regardless of their major'). Ba cụm còn lại đều đúng về mặt từ loại trước danh từ nhưng sai logic tuyển chọn không phân biệt ngành học.",
      choiceExplanations: [
        "'prior to' nghĩa là 'trước (thời điểm/sự kiện)', không hợp nghĩa với 'their major' (chuyên ngành học).",
        "'regardless of' đúng: nghĩa là 'bất kể', diễn tả học bổng mở cho mọi ứng viên không phân biệt chuyên ngành.",
        "'in accordance with' nghĩa là 'tuân theo', không tự nhiên khi nói về tiêu chí mở rộng mọi ngành học.",
        "'on behalf of' nghĩa là 'thay mặt cho', sai nghĩa vì ứng viên không nộp đơn thay mặt cho chuyên ngành."
      ],
      tip: "Gặp ngữ cảnh 'open to everyone / applies equally ___ age, background, major' → chọn 'regardless of'.",
      grammarRule: 'regardless of + Noun Phrase'
    },
    3: {
      explanation: "A. 'prior to' đúng: nghĩa là 'trước (= before)', hợp nghĩa xác nhận tham dự trước trưa thứ Sáu. B. 'on behalf of' = thay mặt cho. C. 'in addition to' = ngoài ra. D. 'in spite of' = mặc dù.",
      choiceExplanations: [
        "'prior to' đúng: nghĩa là 'trước' một mốc thời gian (prior to Friday noon).",
        "'on behalf of' = thay mặt cho (sai nghĩa trước mốc giờ).",
        "'in addition to' = thêm vào, ngoài ra (sai nghĩa thời gian).",
        "'in spite of' = mặc dù (chỉ nhượng bộ)."
      ],
      tip: 'Prior to + mốc thời gian / sự kiện = before (trước khi).',
      grammarRule: 'prior to + Noun/time (= before)'
    },
    4: {
      explanation: "'In addition to' đúng: cụm giới từ mang nghĩa 'ngoài ... ra (còn có ...)' bổ sung thêm hoa hồng bên cạnh lương cơ bản ('In addition to a base salary, sales reps earn commission'). Ba cụm còn lại sai quan hệ ý nghĩa giữa hai khoản thu nhập.",
      answerExplanation: "'In addition to' đúng: cụm giới từ mang nghĩa 'ngoài ... ra (còn có ...)' bổ sung thêm hoa hồng bên cạnh lương cơ bản ('In addition to a base salary, sales reps earn commission'). Ba cụm còn lại sai quan hệ ý nghĩa giữa hai khoản thu nhập.",
      choiceExplanations: [
        "'Prior to' nghĩa là 'trước khi', không hợp nghĩa liệt kê thêm khoản thu nhập song song.",
        "'In addition to' đúng: diễn đạt ý cộng thêm ('ngoài lương cơ bản ra, nhân viên kinh doanh còn hưởng hoa hồng').",
        "'Regardless of' nghĩa là 'bất kể', sai logic vì hoa hồng được cộng thêm chứ không phủ nhận lương cơ bản.",
        "'In case of' nghĩa là 'trong trường hợp xảy ra' (thường đi với tình huống bất ngờ như hỏa hoạn, sự cố)."
      ],
      tip: "Thấy hai vế bổ sung lợi ích/điều kiện cho nhau → chọn 'In addition to + N/V-ing'.",
      grammarRule: 'In addition to + Noun Phrase, S + V'
    }
  },

  'toeic-comparison-modifiers': {
    3: {
      explanation: "C. 'far' đúng: dùng để nhấn mạnh mức độ trước tính từ/trạng từ so sánh hơn ('far faster' = nhanh hơn nhiều, tương đương much/a lot). A/B/D ('so, very, too') chỉ bổ nghĩa cho tính từ gốc, KHÔNG đứng trước dạng so sánh hơn '-er / more'.",
      choiceExplanations: [
        "'so' chỉ đi với tính từ nguyên thể (so fast), không đứng trước so sánh hơn 'faster'.",
        "'very' chỉ đi với tính từ nguyên thể (very fast), sai trước 'faster'.",
        "'far' đúng: từ nhấn mạnh so sánh hơn (much / far / even / a lot + faster).",
        "'too' chỉ đi với tính từ nguyên thể (too fast)."
      ],
      tip: 'Nhấn mạnh so sánh hơn: chọn much / far / even / a lot / slightly; LOẠI ngay very / so / too.',
      grammarRule: 'much / far / even + Comparative'
    }
  },

  'toeic-demonstrative-pronouns-comparison': {
    3: {
      explanation: "'those' đúng: trong ngữ cảnh báo cáo tài chính ('Sales in the fourth quarter'), danh từ 'sales' mang nghĩa 'doanh số bán hàng' nên chia ở số nhiều và được thay bằng 'those' trước cụm 'of the first quarter'. Lưu ý không nên nhầm rằng từ này luôn luôn số nhiều ở mọi nghĩa: khi chỉ một đợt giảm giá hoặc giao dịch đơn lẻ, ta dùng danh từ số ít 'a sale'.",
      answerExplanation: "'those' đúng: trong ngữ cảnh báo cáo tài chính ('Sales in the fourth quarter'), danh từ 'sales' mang nghĩa 'doanh số bán hàng' nên chia ở số nhiều và được thay bằng 'those' trước cụm 'of the first quarter'. Lưu ý không nên nhầm rằng từ này luôn luôn số nhiều ở mọi nghĩa: khi chỉ một đợt giảm giá hoặc giao dịch đơn lẻ, ta dùng danh từ số ít 'a sale'.",
      choiceExplanations: [
        "'that' chỉ thay thế cho danh từ số ít hoặc không đếm được, không khớp với danh từ số nhiều 'sales' (doanh số).",
        "'those' đúng: đại từ chỉ định số nhiều thay thế cho 'sales' để tránh lặp lại cụm 'the sales of the first quarter'.",
        "'it' là đại từ nhân xưng số ít và không đứng trong cấu trúc so sánh 'it of + N'.",
        "'one' thay cho danh từ đếm được số ít mang tính chung chung, không thay cho danh từ số nhiều 'sales' trước 'of'."
      ],
      tip: "Trong so sánh đối chiếu có 'of': 'that of' thay N số ít/không đếm được; 'those of' thay N số nhiều. Phân biệt 'sales' (doanh số, số nhiều) với 'a sale' (một đợt giảm giá/giao dịch, số ít).",
      grammarRule: 'those of (plural noun replacement)'
    },
    4: {
      explanation: "B. 'that' đúng: dùng đại từ chỉ định 'that' để thay thế cho danh từ SỐ ÍT/KHÔNG ĐẾM ĐƯỢC đã nhắc trước ('the speed') trong phép so sánh tránh lặp từ. A/D ('it/them') không đứng trước 'of + N' trong cấu trúc so sánh này. C. 'those' dùng cho danh từ số nhiều.",
      choiceExplanations: [
        "'it' không dùng cấu trúc 'it of DSL' để thay danh từ trong so sánh.",
        "'that' đúng: thay thế cho danh từ số ít 'speed' trước cụm 'of DSL'.",
        "'those' dùng thay cho danh từ SỐ NHIỀU, không thay cho 'speed'.",
        "'them' sai ngữ pháp sau 'than ... of'."
      ],
      tip: 'So sánh đối chiếu 2 đối tượng có "of": N số ít → "that of"; N số nhiều → "those of".',
      grammarRule: 'that of (sg) / those of (pl)'
    }
  },

  'toeic-compound-adjectives-hyphen': {
    0: {
      explanation: "'five-year' đúng: cụm từ nằm giữa mạo từ 'a' và danh từ chính 'expansion plan' đóng vai trò tính từ ghép có dấu gạch nối để mô tả độ dài kế hoạch. Theo quy tắc cấu tạo từ tiếng Anh, danh từ chỉ đơn vị trong tính từ ghép có gạch nối luôn giữ dạng số ít ('five-year', không thêm '-s').",
      answerExplanation: "'five-year' đúng: cụm từ nằm giữa mạo từ 'a' và danh từ chính 'expansion plan' đóng vai trò tính từ ghép có dấu gạch nối để mô tả độ dài kế hoạch. Theo quy tắc cấu tạo từ tiếng Anh, danh từ chỉ đơn vị trong tính từ ghép có gạch nối luôn giữ dạng số ít ('five-year', không thêm '-s').",
      choiceExplanations: [
        "'five-years' sai vì thêm '-s' vào danh từ đơn vị 'year' bên trong tính từ ghép có dấu gạch nối.",
        "'five-year' đúng: tính từ ghép chuẩn gồm số đếm + gạch nối + danh từ số ít, bổ nghĩa cho 'expansion plan'.",
        "'five years' thiếu dấu gạch nối và ở dạng cụm danh từ số nhiều, không đứng trước 'expansion plan' để tạo cụm bổ nghĩa chuẩn sau 'a'.",
        "'fifth-years' sai kép: dùng số thứ tự 'fifth' không đúng nghĩa độ dài 5 năm và lại thêm '-s' vào 'years'."
      ],
      tip: "Trước danh từ chính, tính từ ghép có gạch nối chỉ số lượng/thời gian luôn giữ đơn vị ở dạng SỐ ÍT (a five-year plan, a ten-minute break).",
      grammarRule: "a/an + Number-SingularNoun + MainNoun"
    },
    1: {
      explanation: "'two-hour' đúng: nằm giữa mạo từ 'a' và danh từ chính 'layover' (chặng quá cảnh), cần tính từ ghép có gạch nối để chỉ thời lượng hai tiếng. Danh từ đơn vị 'hour' trong tính từ ghép bắt buộc giữ dạng số ít.",
      answerExplanation: "'two-hour' đúng: nằm giữa mạo từ 'a' và danh từ chính 'layover' (chặng quá cảnh), cần tính từ ghép có gạch nối để chỉ thời lượng hai tiếng. Danh từ đơn vị 'hour' trong tính từ ghép bắt buộc giữ dạng số ít.",
      choiceExplanations: [
        "'two-hour' đúng: tính từ ghép chuẩn (số đếm + gạch nối + danh từ số ít) bổ nghĩa cho danh từ 'layover'.",
        "'two-hours' sai vì thêm '-s' vào danh từ đơn vị 'hour' bên trong tính từ ghép có gạch nối.",
        "'two hours' là cụm danh từ thông thường (vd. 'lasts two hours'), không dùng làm tính từ ghép đứng giữa 'a' và 'layover'.",
        "'second-hours' sai cả số thứ tự ('second' = thứ hai, không phải 2 tiếng) lẫn dạng số nhiều '-s'."
      ],
      tip: "Phân biệt hai vị trí: đứng sau động từ dùng số nhiều ('lasts two hours'); đứng trước danh từ có gạch nối dùng số ít ('a two-hour layover').",
      grammarRule: "a/an + Number-SingularNoun + MainNoun"
    },
    3: {
      explanation: "B. '40-page' đúng: tính từ ghép có dấu gạch nối đứng trước danh từ ('safety manual') phải giữ danh từ đơn vị ở dạng SỐ ÍT không thêm '-s' và không thêm '-ed'. A/C/D sai quy tắc tính từ ghép.",
      choiceExplanations: [
        "'40-pages' sai vì danh từ trong tính từ ghép có gạch nối không thêm '-s'.",
        "'40-page' đúng: tính từ ghép số đếm + danh từ số ít (a 40-page manual).",
        "'40 pages' là cụm danh từ thông thường, không làm bổ ngữ trước 'safety manual' đúng chuẩn.",
        "'40-paged' sai cấu tạo từ."
      ],
      tip: 'Số + dấu gạch nối + Danh từ SỐ ÍT + Danh từ chính (a five-minute walk, a 40-page manual).',
      grammarRule: 'Number-SingularNoun + MainNoun'
    },
    4: {
      explanation: "B. 'three-year' đúng: sau mạo từ 'a' và trước danh từ 'warranty', tính từ ghép có gạch nối 'three-year' giữ nguyên 'year' ở dạng số ít. A/C/D sai dạng số nhiều hoặc số thứ tự.",
      choiceExplanations: [
        "'three-years' sai vì thêm '-s' trong tính từ ghép có gạch nối.",
        "'three-year' đúng: tính từ ghép số đếm dùng danh từ số ít ('a three-year warranty').",
        "'three years' không phải tính từ ghép đứng sau mạo từ 'a'.",
        "'third-years' sai cả số thứ tự lẫn thêm '-s'."
      ],
      tip: 'Thấy "a + ___ + danh từ chính" chỉ thời hạn/kích thước → chọn dạng Số-Danh từ SỐ ÍT.',
      grammarRule: 'a + Number-SingularNoun + Noun'
    }
  },

  'toeic-verb-collocations-business': {
    0: {
      explanation: "'meet' đúng: trong tiếng Anh thương mại, cụm động từ kết hợp cố định (collocation) đi với 'deadline' là 'meet a deadline' (= hoàn thành kịp hạn chót). Ba động từ còn lại không tạo nghĩa phù hợp với 'the launch deadline'.",
      answerExplanation: "'meet' đúng: trong tiếng Anh thương mại, cụm động từ kết hợp cố định (collocation) đi với 'deadline' là 'meet a deadline' (= hoàn thành kịp hạn chót). Ba động từ còn lại không tạo nghĩa phù hợp với 'the launch deadline'.",
      choiceExplanations: [
        "'meet' đúng: collocation kinh điển 'meet a deadline' nghĩa là hoàn tất công việc đúng hạn ra mắt.",
        "'visit' nghĩa là 'đến thăm/ghé thăm' (địa điểm, trang web, khách hàng), không kết hợp với 'deadline'.",
        "'collect' nghĩa là 'thu thập/gom lại' (dữ liệu, tiền phí), không mang nghĩa hoàn thành kịp thời hạn.",
        "'earn' nghĩa là 'kiếm được/đạt được' (thu nhập, lợi nhuận, sự tin tưởng), không dùng với 'deadline'."
      ],
      tip: "Học theo cụm đi với 'deadline': meet a deadline (kịp hạn), miss a deadline (trễ hạn), extend a deadline (gia hạn).",
      grammarRule: "Collocation: meet + deadline/requirement/target"
    },
    1: {
      explanation: "'place' đúng: cụm từ cố định trong giao dịch mua bán là 'place an order' (= đặt hàng). Khi nói đặt hàng trực tuyến hoặc qua điện thoại, tiếng Anh chuẩn luôn dùng động từ 'place'.",
      answerExplanation: "'place' đúng: cụm từ cố định trong giao dịch mua bán là 'place an order' (= đặt hàng). Khi nói đặt hàng trực tuyến hoặc qua điện thoại, tiếng Anh chuẩn luôn dùng động từ 'place'.",
      choiceExplanations: [
        "'place' đúng: collocation chuẩn 'place an order' (= đặt mua hàng hóa hoặc dịch vụ).",
        "'put' không kết hợp trực tiếp thành 'put an order' (nếu dùng trong văn nói phải có tiểu từ 'in': 'put an order in').",
        "'set' thường đi với mục tiêu/giá/lịch trình ('set a goal/price/date'), không dùng với 'an order' theo nghĩa đặt mua.",
        "'keep' mang nghĩa 'giữ/duy trì' ('keep records/inventory'), không có nghĩa khởi tạo đơn hàng mới."
      ],
      tip: "Nhóm cụm hay gặp với 'order': place an order (đặt hàng), cancel an order (hủy đơn), process/fulfill an order (xử lý đơn).",
      grammarRule: "Collocation: place + an order"
    },
    2: {
      explanation: "'conduct' đúng: câu cần một ngoại động từ đi trực tiếp với tân ngữ 'a full review' (= tiến hành một đợt rà soát toàn diện). 'conduct' là động từ chuẩn chuyên đi với 'review', 'survey', 'audit', 'inspection'.",
      answerExplanation: "'conduct' đúng: câu cần một ngoại động từ đi trực tiếp với tân ngữ 'a full review' (= tiến hành một đợt rà soát toàn diện). 'conduct' là động từ chuẩn chuyên đi với 'review', 'survey', 'audit', 'inspection'.",
      choiceExplanations: [
        "'conduct' đúng: ngoại động từ trang trọng tạo cụm chuẩn 'conduct a full review' (= thực hiện đợt đánh giá/kiểm tra toàn diện).",
        "'listen' là nội động từ (phải kèm giới từ 'to'), không nhận trực tiếp tân ngữ 'a full review' và sai nghĩa.",
        "'stay' là nội động từ chỉ việc lưu trú/ở lại, không thể dùng với tân ngữ 'a full review'.",
        "'arrive' là nội động từ chỉ việc đến nơi, vừa sai cấu trúc ngoại động từ vừa không hợp nghĩa kiểm toán."
      ],
      tip: "Gặp danh từ 'review, survey, audit, research, interview' → ưu tiên động từ trang trọng 'conduct' (hoặc 'carry out').",
      grammarRule: "Collocation: conduct + review/survey/audit"
    },
    3: {
      explanation: "A. 'waive' đúng: collocation kinh điển 'waive a fee/charge' = miễn phí/bỏ qua khoản phí. B. 'wave' = vẫy tay/sóng. C. 'wear' = mặc/hao mòn. D. 'wait' = chờ đợi.",
      choiceExplanations: [
        "'waive' đúng: cụm cố định 'waive the fee' = miễn phí/miễn lệ phí.",
        "'wave' (vẫy tay/làn sóng) là từ dễ nhầm mặt chữ với 'waive'.",
        "'wear' (mặc, mang) sai nghĩa với 'fee'.",
        "'wait' (chờ đợi) là nội động từ, sai nghĩa."
      ],
      tip: 'Nhớ cụm TOEIC: waive a fee (miễn phí), meet a deadline (kịp hạn), issue a refund (hoàn tiền).',
      grammarRule: 'Collocation: waive + fee/penalty'
    }
  },

  'toeic-causative-have-get-make-let': {
    1: {
      explanation: "A. 'to book' đúng: cấu trúc cầu khiến với 'get' khi tân ngữ là NGƯỜI ('her assistant') luôn đi với 'to V' ('get someone to do something'). B. 'book' (V0) dùng với 'have/make/let'. C/D sai mẫu.",
      choiceExplanations: [
        "'to book' đúng: 'get + O (người) + to V'.",
        "'book' (V0) dùng cho 'have + người + V0', không dùng cho 'get + người'.",
        "'booked' (V3) dùng khi tân ngữ là VẬT.",
        "'booking' không đúng mẫu chuẩn 'get someone to do'."
      ],
      tip: 'get + người + to V  ≠  have + người + V0.',
      grammarRule: 'get + O (person) + to V'
    },
    2: {
      explanation: "A. 'clear' đúng: cấu trúc cầu khiến chủ động 'have + O (người: the crew) + V0'. B. 'to clear' dùng với 'get'. C. 'cleared' dùng khi tân ngữ là VẬT. D. 'clearing' sai mẫu.",
      choiceExplanations: [
        "'clear' đúng: 'have + O (người) + V0'.",
        "'to clear' sai vì 'have' đi với V0, không đi với 'to V'.",
        "'cleared' dùng khi tân ngữ là vật (have the dock cleared).",
        "'clearing' sai cấu trúc cầu khiến."
      ],
      tip: 'have + O (người thực hiện) + V0.',
      grammarRule: 'have + O (person) + V0'
    },
    4: {
      explanation: "'work' đúng: cấu trúc cho phép 'let + O (staff) + V0' nên sau 'staff' phải dùng động từ nguyên mẫu không 'to' (cho phép nhân viên làm việc từ xa vào thứ Sáu).",
      answerExplanation: "'work' đúng: cấu trúc cho phép 'let + O (staff) + V0' nên sau 'staff' phải dùng động từ nguyên mẫu không 'to' (cho phép nhân viên làm việc từ xa vào thứ Sáu).",
      choiceExplanations: [
        "'work' đúng: sau cấu trúc 'let + tân ngữ' luôn dùng động từ nguyên mẫu không 'to' (V0).",
        "'to work' thừa 'to'; cấu trúc 'let + O + V0' không dùng động từ nguyên mẫu có 'to' (khác với 'allow + O + to V').",
        "'worked' là dạng quá khứ/quá khứ phân từ (V2/V3), không đứng làm bổ ngữ hành động sau 'let + O'.",
        "'working' là dạng phân từ V-ing, không phù hợp với mẫu bắt buộc 'let + O + V0'."
      ],
      tip: 'let / make + O + V0 (không có "to"); allow / permit + O + to V.',
      grammarRule: 'let + O + V0'
    }
  },

  'toeic-pronouns-reflexive-indefinite': {
    4: {
      explanation: "A. 'herself' đúng: cấu trúc 'by + đại từ phản thân' ('by herself' = tự mình làm, không cần ai giúp) khớp với chủ ngữ số ít chỉ nữ hoặc đại diện nhân sự 'The intern' (trong 4 lựa chọn chỉ có bộ đại từ 'her/she/herself/hers'). B/C/D không dùng sau 'by' để chỉ 'tự mình làm'.",
      choiceExplanations: [
        "'herself' đúng: cụm cố định 'by herself' = tự mình làm một mình.",
        "'her' là tân ngữ/sở hữu, không diễn tả nghĩa 'tự mình làm' sau 'by'.",
        "'she' là đại từ chủ ngữ, không đứng sau giới từ 'by'.",
        "'hers' là đại từ sở hữu, sai nghĩa."
      ],
      tip: 'by + myself/himself/herself/themselves = tự mình làm (alone / without help).',
      grammarRule: 'by + Reflexive Pronoun'
    }
  },

  'toeic-correlative-conjunctions-agreement': {
    2: {
      explanation: "'and' đúng: cặp liên từ tương quan cố định 'Both X and Y' (= cả X lẫn Y) nối hai danh từ 'the lobby' và 'the cafeteria' nên động từ chính 'were repainted' chia số nhiều.",
      answerExplanation: "'and' đúng: cặp liên từ tương quan cố định 'Both X and Y' (= cả X lẫn Y) nối hai danh từ 'the lobby' và 'the cafeteria' nên động từ chính 'were repainted' chia số nhiều.",
      choiceExplanations: [
        "'and' đúng: hoàn chỉnh cặp tương quan 'Both ... and ...' (cả sảnh lẫn căng-tin đều được sơn lại).",
        "'or' đi thành cặp với 'either' (either ... or = hoặc ... hoặc), không kết hợp với 'both'.",
        "'nor' đi thành cặp với 'neither' (neither ... nor = không ... cũng không), không dùng với 'both'.",
        "'but' chỉ sự tương phản hoặc đi với 'not only ... but also', không hoàn chỉnh cặp 'both ... and'."
      ],
      tip: 'Both ... and ... luôn đi với động từ số nhiều; kiểm tra từ đầu cặp trước khi chọn liên từ nối.',
      grammarRule: 'Both X and Y + plural verb'
    }
  },

  'toeic-conditional-inversions-types-123': {
    3: {
      explanation: "A. 'registered' đúng: đây là đảo ngữ câu điều kiện loại 3 (vế chính có 'would have secured') → cấu trúc 'Had + S + V3/ed'. B/C/D không phải dạng V3/ed.",
      choiceExplanations: [
        "'registered' đúng: hoàn thiện đảo ngữ Loại 3 'Had + S + V3/ed'.",
        "'register' là V0, sai sau 'Had we ...'.",
        "'registering' là V-ing.",
        "'to register' là to-infinitive."
      ],
      tip: 'Had + S + V3/ed, S + would have + V3/ed.',
      grammarRule: 'Had + S + V3/ed'
    }
  },

  'toeic-advanced-prepositions-space-time': {
    3: {
      explanation: "A. 'alongside' đúng: giới từ chỉ vị trí nghĩa là 'ngay bên cạnh / dọc theo' sân khấu chính. B. 'throughout' = xuyên suốt. C. 'beyond' = vượt quá/xa hơn. D. 'until' chỉ thời gian ('cho đến khi').",
      choiceExplanations: [
        "'alongside' đúng: nghĩa là 'ngay bên cạnh' (located alongside the main stage).",
        "'throughout' = xuyên suốt (không hợp nghĩa đặt 1 gian hàng bên cạnh sân khấu).",
        "'beyond' = ở phía ngoài/vượt quá.",
        "'until' chỉ thời gian, không chỉ vị trí địa lý."
      ],
      tip: 'Phân biệt giới từ nơi chốn: alongside (ngay cạnh), throughout (khắp/xuyên suốt), beyond (xa hơn/ngoài).',
      grammarRule: 'alongside + địa điểm (bên cạnh)'
    }
  },

  'toeic-concession-no-matter-however': {
    4: {
      explanation: "A. 'Whenever' đúng: nghĩa là 'Bất cứ khi nào' bạn đi công tác, hãy giữ hóa đơn chi tiết. B. 'Whatever' = bất cứ cái gì. C. 'Whoever' = bất cứ ai. D. 'However' = tuy nhiên / bất kể thế nào (+ Adj/Adv).",
      choiceExplanations: [
        "'Whenever' đúng: 'bất cứ khi nào bạn đi công tác' khớp ngữ cảnh 'you travel for work'.",
        "'Whatever' = bất cứ thứ gì (vô nghĩa trước 'you travel' đã đủ nội dung).",
        "'Whoever' = bất cứ ai (sai vị trí trước chủ ngữ 'you').",
        "'However' dùng trước Adj/Adv (However busy you are), không đứng trước 'you travel' theo nghĩa thời gian."
      ],
      tip: 'Whenever = bất cứ khi nào; Wherever = bất cứ nơi nào; Whatever = bất cứ điều gì.',
      grammarRule: 'Whenever + S + V (bất cứ khi nào)'
    }
  },

  'toeic-essential-phrasal-verbs-business': {
    1: {
      explanation: "A. 'call' đúng: cụm động từ 'call off' = hủy bỏ (hủy 3 chuyến bay do tuyết rơi). B. 'carry off' = thực hiện trót lọt. C. 'turn off' = tắt (máy móc). D. 'take off' = cất cánh / cởi ra.",
      choiceExplanations: [
        "'call' đúng: 'call off' = hủy bỏ (= cancel).",
        "'carry' → 'carry off' nghĩa là hoàn thành thành công, không hợp nghĩa hủy chuyến do tuyết.",
        "'turn' → 'turn off' là tắt thiết bị điện.",
        "'take' → 'take off' là cất cánh (nội động từ), không đi với 'three flights' theo nghĩa hủy bỏ."
      ],
      tip: 'call off = cancel (hủy); put off = postpone (hoãn); turn down = reject (từ chối).',
      grammarRule: 'Phrasal verb: call off (= cancel)'
    },
    2: {
      explanation: "A. 'turned' đúng: cụm động từ 'turn down' = từ chối (ban giám đốc từ chối đề xuất tăng ngân sách). B. 'looked down' = nhìn xuống/coi thường. C. 'carried down' không hợp nghĩa. D. 'called down' không mang nghĩa bác bỏ đề xuất.",
      choiceExplanations: [
        "'turned' đúng: 'turn down a request/offer' = từ chối (= reject/decline).",
        "'looked' → 'look down (on)' = coi thường, không dùng với 'our request'.",
        "'carried' không tạo cụm nghĩa từ chối với 'down'.",
        "'called' → 'call down' không mang nghĩa bác bỏ yêu cầu ngân sách."
      ],
      tip: 'turn down + request/offer/application = từ chối.',
      grammarRule: 'Phrasal verb: turn down (= reject)'
    },
    4: {
      explanation: "A. 'put' đúng: cụm động từ 'put off' = trì hoãn (= postpone/delay). B. 'look off' không phải cụm thông dụng. C. 'carry off' = làm trót lọt. D. 'turn off' = tắt.",
      choiceExplanations: [
        "'put' đúng: 'put off' = trì hoãn việc cập nhật phần mềm thêm nữa.",
        "'look' không ghép thành 'look off' với nghĩa trì hoãn.",
        "'carry' → 'carry off' = thực hiện thành công.",
        "'turn' → 'turn off' = tắt thiết bị."
      ],
      tip: 'put off (+ V-ing/N) = trì hoãn.',
      grammarRule: 'Phrasal verb: put off (= postpone)'
    }
  },

  'toeic-adverbs-position-and-degree': {
    4: {
      explanation: "A. 'merely' đúng: trạng từ nghĩa là 'chỉ đơn thuần là', đứng giữa 'was' và cụm danh từ 'a reminder' để nhấn mạnh mức độ hạn chế. B. 'mere' là tính từ, phải đứng trước danh từ bên trong cụm (a mere reminder), không đứng trước mạo từ 'a'. C. 'mereness' sai từ loại. D. 'more' sai nghĩa.",
      choiceExplanations: [
        "'merely' đúng: trạng từ nhấn mạnh đứng trước 'a reminder' ('chỉ là một lời nhắc nhở').",
        "'mere' là tính từ, không đứng trước mạo từ 'a' (chỉ nói 'a mere reminder').",
        "'mereness' là danh từ, sai cấu trúc.",
        "'more' sai nghĩa so sánh ở đây."
      ],
      tip: 'Trạng từ hạn định (merely, simply, only, just) có thể đứng ngay trước mạo từ "a/an/the".',
      grammarRule: 'Adv (merely/only) + a/an + Noun'
    }
  },

  'toeic-equal-comparison-and-multiples': {
    1: {
      explanation: "A. 'as' đúng: cấu trúc so sánh ngang bằng 'the same (+ N) + as ...' (tương đương với...). B. 'than' dùng cho so sánh hơn. C/D ('with/to') không dùng trong mẫu chuẩn TOEIC của 'the same ...'.",
      choiceExplanations: [
        "'as' đúng: cụm cố định 'the same ... as ...'.",
        "'than' chỉ đi với so sánh hơn (more / -er).",
        "'with' không dùng thay 'as' trong 'the same ... as'.",
        "'to' đi với 'similar to', KHÔNG đi với 'the same'."
      ],
      tip: 'Phân biệt nhanh: "the same ... as" ≠ "similar ... to" ≠ "different ... from".',
      grammarRule: 'the same ... as'
    },
    3: {
      explanation: "A. 'soon' đúng: cấu trúc so sánh bằng 'as + Adv/Adj (nguyên thể) + as ...' ('as soon as you can' = càng sớm càng tốt). B/C là dạng so sánh hơn/nhất. D. 'fastly' không tồn tại trong tiếng Anh.",
      choiceExplanations: [
        "'soon' đúng: giữa cặp 'as ... as' dùng trạng từ nguyên thể 'soon'.",
        "'sooner' là so sánh hơn, không dùng trong 'as ... as'.",
        "'soonest' là so sánh nhất.",
        "'fastly' không phải từ hợp lệ trong tiếng Anh."
      ],
      tip: 'Giữa "as ___ as" luôn dùng tính từ/trạng từ dạng GỐC (không -er, không -est).',
      grammarRule: 'as + Adj/Adv (nguyên thể) + as'
    }
  },

  'toeic-mixed-conditionals-real-unreal': {
    2: {
      explanation: "A. 'could start' đúng: đây là câu điều kiện hỗn hợp (Mixed Conditional): mệnh đề 'if' giả định quá khứ ('had shipped'), nhưng mệnh đề chính có mốc hiện tại 'today' → kết quả hiện tại dùng 'would/could + V0'. B dùng cho kết quả quá khứ. C/D sai thì điều kiện không có thật.",
      choiceExplanations: [
        "'could start' đúng: kết quả ở hiện tại ('today') của điều kiện trái quá khứ → 'could + V0'.",
        "'could have started' dùng cho kết quả đã xảy ra trong quá khứ (không hợp 'today').",
        "'will start' chỉ dùng cho điều kiện có thật loại 1.",
        "'started' sai cấu trúc mệnh đề chính điều kiện."
      ],
      tip: 'If + had + V3 (quá khứ), S + would/could + V0 + today/now (kết quả hiện tại).',
      grammarRule: 'Mixed: If + had V3, S + could/would + V0 + today'
    },
    4: {
      explanation: "A. 'would face' đúng: mệnh đề điều kiện đảo ngữ quá khứ/lâu dài trước đó ('Were we more careful earlier') kết hợp mốc hiện tại 'now' ở vế chính → dùng 'would + V0' ('would face'). B dùng cho quá khứ. C/D sai dạng.",
      choiceExplanations: [
        "'would face' đúng: vế chính có trạng từ hiện tại 'now' → dùng 'would + V0'.",
        "'would have faced' dùng cho kết quả quá khứ, không khớp 'now'.",
        "'will face' dùng cho loại 1 có thật.",
        "'faced' thiếu trợ động từ 'would'."
      ],
      tip: 'Thấy chữ "now / today" ở vế chính câu điều kiện giả định → chọn "would/could + V0".',
      grammarRule: 'Mixed: ..., S + would + V0 + now'
    }
  },

  'toeic-uncountable-business-nouns': {
    1: {
      explanation: "A. 'information' đúng: là danh từ KHÔNG ĐẾM ĐƯỢC trong tiếng Anh, đứng sau 'A large amount of' và động từ số ít 'was collected'. Không bao giờ thêm '-s' hay dùng 'an/many' với 'information'.",
      choiceExplanations: [
        "'information' đúng: danh từ không đếm được, không thêm '-s'.",
        "'informations' sai vì danh từ không đếm được không có dạng số nhiều.",
        "'an information' sai vì không dùng mạo từ 'an' trước danh từ không đếm được.",
        "'many information' sai vì 'many' chỉ dùng cho danh từ đếm được số nhiều."
      ],
      tip: '5 danh từ KHÔNG ĐẾM ĐƯỢC kinh điển trong TOEIC: information, equipment, furniture, luggage, advice.',
      grammarRule: 'a large amount of + Uncountable Noun'
    },
    2: {
      explanation: "A. 'furniture' đúng: là danh từ KHÔNG ĐẾM ĐƯỢC nên luôn giữ nguyên (không '-s') và đi với động từ số ít 'needs'. B/C/D sai vì thêm '-s' hoặc dùng 'a/many'.",
      choiceExplanations: [
        "'furniture' đúng: danh từ không đếm được đi với động từ số ít 'needs'.",
        "'furnitures' sai vì 'furniture' không thêm '-s'.",
        "'a furniture' sai vì không dùng 'a' trước danh từ không đếm được.",
        "'many furnitures' sai vì 'many' chỉ đi với danh từ đếm được."
      ],
      tip: 'Muốn đếm đồ nội thất dùng "a piece of furniture", bản thân "furniture" luôn số ít.',
      grammarRule: 'Uncountable: furniture + V(số ít)'
    },
    3: {
      explanation: "A. 'luggage' đúng: hành lý là danh từ KHÔNG ĐẾM ĐƯỢC, đứng sau 'their' ở dạng không '-s'. B/C/D đều sai ngữ pháp.",
      choiceExplanations: [
        "'luggage' đúng: danh từ không đếm được, không thêm '-s'.",
        "'luggages' sai vì không đếm được.",
        "'a luggage' sai vì không dùng 'a' trước 'luggage'.",
        "'many luggages' sai vì không dùng 'many' với 'luggage'."
      ],
      tip: 'luggage / baggage luôn là danh từ không đếm được (không dùng -s).',
      grammarRule: 'Uncountable: luggage / baggage'
    }
  },

  'toeic-quantifiers-few-little-most-almost': {
    4: {
      explanation: "A. 'Almost' đúng: trạng từ 'Almost' đứng trước 'every / all / no' ('Almost every hotel suite' = Hầu như mọi phòng). B/C/D ('Most, Many, Few') là lượng từ đi thẳng với danh từ số nhiều hoặc 'of the + N', KHÔNG đứng trực tiếp trước 'every'.",
      choiceExplanations: [
        "'Almost' đúng: cấu trúc cố định 'Almost every + N(số ít)' hoặc 'Almost all + N'.",
        "'Most' sai vì không nói 'Most every' (phải là 'Most suites' hoặc 'Almost every suite').",
        "'Many' đi trực tiếp với danh từ số nhiều, không đi trước 'every'.",
        "'Few' đi với danh từ số nhiều, không đi trước 'every'."
      ],
      tip: 'Gặp chữ "every" ngay sau chỗ trống đầu câu → chọn ngay "Almost".',
      grammarRule: 'Almost + every + N(số ít)'
    }
  },

  'toeic-perfect-participle-having-v3': {
    0: {
      explanation: "'passed' đúng: sau trợ động từ 'Having' cần quá khứ phân từ (V3/ed) để tạo mệnh đề phân từ hoàn thành chủ động ('Having passed all safety checks' = Sau khi đã vượt qua mọi kiểm tra an toàn). Lưu ý về câu gốc: trong tiếng Anh hàng không chuẩn, mệnh đề chính thường viết đầy đủ ở bị động là 'the plane was cleared for takeoff' (máy bay được phép cất cánh); câu hiện tại lược gọn 'was'.",
      answerExplanation: "'passed' đúng: sau trợ động từ 'Having' cần quá khứ phân từ (V3/ed) để tạo mệnh đề phân từ hoàn thành chủ động ('Having passed all safety checks' = Sau khi đã vượt qua mọi kiểm tra an toàn). Lưu ý về câu gốc: trong tiếng Anh hàng không chuẩn, mệnh đề chính thường viết đầy đủ ở bị động là 'the plane was cleared for takeoff' (máy bay được phép cất cánh); câu hiện tại lược gọn 'was'.",
      choiceExplanations: [
        "'passed' đúng: quá khứ phân từ (V3/ed) hoàn chỉnh mẫu 'Having + V3/ed' chỉ hành động vượt qua kiểm tra đã hoàn tất trước khi cất cánh.",
        "'pass' là động từ nguyên mẫu (V0), không thể đứng ngay sau 'Having' trong mệnh đề phân từ hoàn thành.",
        "'passing' là hiện tại phân từ (V-ing); không dùng 'Having + V-ing' để diễn tả hành động đã hoàn tất trước.",
        "'to pass' là động từ nguyên mẫu có 'to', sai cấu trúc sau trợ động từ 'Having'."
      ],
      tip: "Trong mệnh đề phân từ hoàn thành chủ động, sau 'Having' luôn dùng quá khứ phân từ (V3/ed): 'Having + V3/ed, S + V'.",
      grammarRule: 'Having + V3/ed (active perfect participle)'
    },
    2: {
      explanation: "'signed' đúng: cấu trúc phân từ hoàn thành chủ động 'Having + V3/ed' nhấn mạnh hành động đã làm xong trước mệnh đề chính ('Having signed the contract' = Sau khi đã ký hợp đồng, hai bên bắt tay nhau).",
      answerExplanation: "'signed' đúng: cấu trúc phân từ hoàn thành chủ động 'Having + V3/ed' nhấn mạnh hành động đã làm xong trước mệnh đề chính ('Having signed the contract' = Sau khi đã ký hợp đồng, hai bên bắt tay nhau).",
      choiceExplanations: [
        "'signed' đúng: sau 'Having' phải dùng quá khứ phân từ (V3/ed) để diễn tả hành động đã hoàn tất trước.",
        "'sign' là động từ nguyên mẫu (V0), không thể đứng ngay sau 'Having' trong mệnh đề phân từ hoàn thành.",
        "'signing' là hiện tại phân từ (V-ing); không dùng 'Having + V-ing' để rút gọn hành động đã xong.",
        "'to sign' là động từ nguyên mẫu có 'to', không đi sau trợ động từ 'Having' trong cấu trúc phân từ."
      ],
      tip: 'Having + V3/ed, S + V2/ed (Sau khi đã làm xong việc 1 thì làm việc 2).',
      grammarRule: 'Having + V3/ed'
    },
    3: {
      explanation: "'informed' đúng: cấu trúc phân từ hoàn thành ở thể BỊ ĐỘNG 'Having been + V3/ed' nhấn mạnh hành động đã được thực hiện trước mệnh đề chính ('Having been informed of the price hike' = Sau khi đã được thông báo về việc tăng giá). Chủ ngữ 'buyers' là người tiếp nhận thông tin nên cần quá khứ phân từ bị động, không dùng dạng chủ động.",
      answerExplanation: "'informed' đúng: cấu trúc phân từ hoàn thành ở thể BỊ ĐỘNG 'Having been + V3/ed' nhấn mạnh hành động đã được thực hiện trước mệnh đề chính ('Having been informed of the price hike' = Sau khi đã được thông báo về việc tăng giá). Chủ ngữ 'buyers' là người tiếp nhận thông tin nên cần quá khứ phân từ bị động, không dùng dạng chủ động.",
      choiceExplanations: [
        "'informed' đúng: quá khứ phân từ (V3/ed) hoàn chỉnh mẫu bị động 'Having been + V3/ed', diễn tả người mua đã được thông báo trước khi đặt hàng sớm.",
        "'inform' là động từ nguyên mẫu không 'to' (V0), không thể đứng sau 'Having been'.",
        "'informing' là hiện tại phân từ (V-ing); nếu dùng 'Having been informing' sẽ thành phân từ hoàn thành tiếp diễn chủ động và phải có tân ngữ người ngay sau, không hợp với 'of the price hike'.",
        "'to inform' là động từ nguyên mẫu có 'to' (to-infinitive), không dùng sau cụm 'Having been' trong mệnh đề phân từ."
      ],
      tip: "Phân biệt nhanh: 'Having + V3/ed' (chủ động: đã làm gì) với 'Having been + V3/ed' (bị động: đã được/bị làm gì).",
      grammarRule: 'Having been + V3/ed (phân từ hoàn thành bị động)'
    },
    4: {
      explanation: "'updated' đúng: sau 'Having' cần quá khứ phân từ (V3/ed) để tạo phân từ hoàn thành chủ động ('Having updated the software' = Sau khi đã cập nhật phần mềm, bộ phận IT khởi động lại mọi thiết bị).",
      answerExplanation: "'updated' đúng: sau 'Having' cần quá khứ phân từ (V3/ed) để tạo phân từ hoàn thành chủ động ('Having updated the software' = Sau khi đã cập nhật phần mềm, bộ phận IT khởi động lại mọi thiết bị).",
      choiceExplanations: [
        "'updated' đúng: quá khứ phân từ (V3/ed) hoàn chỉnh cấu trúc 'Having + V3/ed' chỉ hành động xảy ra trước.",
        "'update' là động từ nguyên mẫu (V0), không đi trực tiếp sau 'Having' trong cấu trúc hoàn thành.",
        "'updating' là hiện tại phân từ (V-ing); không kết hợp dạng 'Having + V-ing' để chỉ hành động đã hoàn tất.",
        "'to update' là động từ nguyên mẫu có 'to', không đúng ngữ pháp sau 'Having' trong mệnh đề phân từ."
      ],
      tip: 'Thấy "Having ___ + O, S + V(quá khứ)" → chọn V3/ed.',
      grammarRule: 'Having + V3/ed'
    }
  },

  'toeic-modal-verbs-advice-necessity': {
    0: {
      explanation: "A. \"don't have to\" đúng: mang nghĩa 'không cần thiết phải làm' (vì mã QR trên điện thoại đã dùng được nên không cần in thẻ lên tàu). B/C sai nghĩa ('cấm/không thể'). D. 'ought not' cần 'to' trước 'print'.",
      choiceExplanations: [
        "\"don't have to\" đúng: không bắt buộc/không cần thiết phải in.",
        "'must not' nghĩa là 'bị cấm tuyệt đối', sai logic câu cho phép dùng QR hoặc bản in.",
        "'cannot' nghĩa là 'không thể', sai ý.",
        "'ought not' thiếu 'to' trước động từ 'print'."
      ],
      tip: 'don’t have to / needn’t = không cần thiết; must not = bị cấm.',
      grammarRule: "don't have to + V0 (không cần thiết)"
    },
    1: {
      explanation: "A. 'must not' đúng: diễn tả điều BỊ CẤM tuyệt đối (khách không được vào khu vô trùng nếu thiếu đồ bảo hộ). B/C ('don't have to / needn't') mang nghĩa 'không cần', sai nghiêm trọng ngữ cảnh an toàn. D. 'might not' = có lẽ không.",
      choiceExplanations: [
        "'must not' đúng: cấm đoán tuyệt đối vì lý do an toàn.",
        "\"don't have to\" mang nghĩa 'không cần', sai hoàn toàn với quy định khu vô trùng.",
        "\"needn't\" mang nghĩa 'không cần thiết'.",
        "'might not' chỉ dự đoán không chắc chắn."
      ],
      tip: 'Nội quy an toàn / bảo mật + "without ..." → dùng "must not".',
      grammarRule: 'must not + V0 (cấm đoán)'
    },
    2: {
      explanation: "'to' đúng: động từ bán khuyết thiếu 'ought' bắt buộc đi kèm 'to' trước động từ nguyên mẫu ('ought to verify' = nên xác minh). Các giới từ và động từ 'for', 'at', 'be' không thể nối 'ought' với động từ nguyên mẫu 'verify'.",
      answerExplanation: "'to' đúng: động từ bán khuyết thiếu 'ought' bắt buộc đi kèm 'to' trước động từ nguyên mẫu ('ought to verify' = nên xác minh). Các giới từ và động từ 'for', 'at', 'be' không thể nối 'ought' với động từ nguyên mẫu 'verify'.",
      choiceExplanations: [
        "'to' đúng: tạo cấu trúc cố định 'ought to + V0' mang nghĩa khuyên nên làm gì (tương đương 'should + V0').",
        "'for' là giới từ chỉ mục đích (thường đi với danh từ hoặc V-ing), không đứng giữa 'ought' và V0 'verify'.",
        "'at' là giới từ chỉ địa điểm/thời gian, không kết hợp với động từ khuyết thiếu 'ought'.",
        "'be' là động từ nguyên mẫu, không thể đứng ngay trước một V0 khác ('verify') sau 'ought'."
      ],
      tip: "'ought to' luôn đi liền với 'to', còn 'should / must / can' đi trực tiếp với V0.",
      grammarRule: 'ought + to + V0'
    },
    3: {
      explanation: "A. 'return' đúng: 'needn't' là động từ khuyết thiếu, đi TRỰC TIẾP với V0 không 'to'. B. 'to return' dùng với 'don't need to', KHÔNG dùng với 'needn't'. C/D sai dạng.",
      choiceExplanations: [
        "'return' đúng: sau modal 'needn't' dùng V0 không 'to'.",
        "'to return' sai vì 'needn't' không đi kèm 'to' (khác với 'don't need to').",
        "'returning' sai dạng V-ing.",
        "'returned' sai dạng V2/V3."
      ],
      tip: "Phân biệt: needn't + V0 (không 'to') vs don't need + to V.",
      grammarRule: "needn't + V0"
    }
  },

  'toeic-indirect-questions-embedded': {
    1: {
      explanation: "A. 'Kevin stored' đúng: trong câu hỏi gián tiếp ('Do you know where...'), mệnh đề phụ sau từ để hỏi 'where' phải dùng TRẬT TỰ CÂU TRẦN THUẬT S + V ('where Kevin stored'), KHÔNG đảo trợ động từ 'did/has/stored' lên trước S. B/C/D đều đảo ngữ sai.",
      choiceExplanations: [
        "'Kevin stored' đúng: giữ trật tự trần thuật S + V sau 'Do you know where ...'.",
        "'did Kevin store' sai vì đảo trợ động từ 'did' trong câu hỏi gián tiếp.",
        "'stored Kevin' sai vì đảo động từ lên trước chủ ngữ.",
        "'has Kevin stored' sai vì đảo trợ động từ 'has'."
      ],
      tip: 'Câu hỏi lồng (Do you know / Could you tell me + Wh-word) → phía sau LUÔN dùng S + V bình thường, KHÔNG đảo ngữ.',
      grammarRule: 'Do you know + Wh-word + S + V'
    },
    2: {
      explanation: "A. 'the report is' đúng: sau 'Please let me know when ___' là mệnh đề danh từ gián tiếp, bắt buộc dùng trật tự S + V ('when the report is ready'). B/C/D đều đảo 'is/will be/was' lên trước 'the report'.",
      choiceExplanations: [
        "'the report is' đúng: trật tự S + V sau 'when' trong câu gián tiếp.",
        "'is the report' sai vì đảo 'is' lên trước chủ ngữ.",
        "'will be the report' sai vì đảo 'will be' và trong mệnh đề 'when' nói tương lai cũng không đảo.",
        "'was the report' sai vì đảo 'was' lên trước chủ ngữ."
      ],
      tip: 'Let me know + when/where/why + S + V (không đảo động từ lên trước S).',
      grammarRule: 'let me know + Wh-word + S + V'
    },
    3: {
      explanation: "A. 'the flight was' đúng: sau 'I wasn't sure why ___', mệnh đề gián tiếp giữ nguyên trật tự S + V ('why the flight was canceled'). B/C/D đều đảo trợ động từ lên trước chủ ngữ.",
      choiceExplanations: [
        "'the flight was' đúng: giữ trật tự S + V sau 'I wasn't sure why'.",
        "'was the flight' sai vì đảo 'was' lên trước 'the flight'.",
        "'did the flight' sai vì đảo 'did' (và sai cấu trúc với V3 'canceled').",
        "'has the flight' sai vì đảo 'has'."
      ],
      tip: 'S + be sure / wonder / ask + Wh-word + S + V (tránh chọn đáp án đảo ngữ).',
      grammarRule: 'Wh-word + S + V (embedded question)'
    }
  },

  'toeic-noun-modifiers-vs-adjectives': {
    2: {
      explanation: "'baggage' đúng: danh từ không đếm được này đứng trước 'counter' làm danh từ bổ nghĩa để tạo cụm danh từ cố định 'baggage counter' (= quầy gửi hành lý). Danh từ bổ nghĩa không thêm '-s' và 'baggage' không có hình thức số nhiều.",
      answerExplanation: "'baggage' đúng: danh từ không đếm được này đứng trước 'counter' làm danh từ bổ nghĩa để tạo cụm danh từ cố định 'baggage counter' (= quầy gửi hành lý). Danh từ bổ nghĩa không thêm '-s' và 'baggage' không có hình thức số nhiều.",
      choiceExplanations: [
        "'baggage' đúng: ghép thành cụm danh từ chuẩn 'baggage counter' (quầy hành lý), giữ dạng không đếm được/số ít.",
        "'baggages' sai vì 'baggage' là danh từ không đếm được và danh từ làm bổ nghĩa cũng không thêm '-s'.",
        "'bagging' là danh từ/phân từ mang nghĩa 'việc đóng bao/vải may bao bì', không khớp nghĩa quầy hành lý.",
        "'bagged' là tính từ phân từ mang nghĩa 'đã được đóng vào bao/túi' (vd. bagged groceries), không dùng để chỉ quầy ký gửi hành lý."
      ],
      tip: 'Danh từ làm bổ nghĩa đứng trước danh từ chính (baggage counter, ticket office, safety manual) luôn dùng SỐ ÍT.',
      grammarRule: 'Noun (số ít) + Main Noun'
    }
  },

  'toeic-comparatives-and-modifiers': {
    2: {
      explanation: "B. 'more' đúng: có từ nối so sánh 'than' và tính từ dài 'convenient' → dùng cấu trúc so sánh hơn 'more convenient than'. A là so sánh nhất. C/D ('very/much') không tạo cấu trúc so sánh hơn với 'than' một mình.",
      choiceExplanations: [
        "'most' dùng cho so sánh nhất (the most convenient), không đi với 'than'.",
        "'more' đúng: tạo so sánh hơn cho tính từ dài ('more convenient than').",
        "'very' chỉ bổ nghĩa cho tính từ gốc, không đi với 'than'.",
        "'much' không đứng một mình thay 'more' trước tính từ dài 'convenient'."
      ],
      tip: 'Thấy chữ "than" + tính từ dài → chọn ngay "more".',
      grammarRule: 'more + Adj (dài) + than'
    }
  },

  'toeic-conditionals-type1-and-unless': {
    3: {
      explanation: "B. 'provided' đúng: cụm liên từ điều kiện 'provided that' (= miễn là, với điều kiện là) khớp với 'that their manager approves'. A. 'unless' (= trừ phi) không đi liền trước 'that' và ngược nghĩa điều kiện thuận. C. 'despite' là giới từ (không + that + S + V). D. 'although' không đi liền 'that' và sai nghĩa điều kiện.",
      choiceExplanations: [
        "'unless' không đi với 'that' và mang nghĩa phủ định ('nếu không'), ngược ý cho phép làm từ xa khi quản lý duyệt.",
        "'provided' đúng: cụm cố định 'provided that' = miễn là (= if / on condition that).",
        "'despite' là giới từ, không đi với 'that + S + V'.",
        "'although' sai nghĩa điều kiện và không dùng 'although that'."
      ],
      tip: 'Gặp "___ that + S + V" mang nghĩa "miễn là" → chọn "provided (that)" hoặc "assuming (that)".',
      grammarRule: 'provided (that) + S + V (= if)'
    }
  },

  'batch025-parallel-structure-toeic': {
    2: {
      explanation: "C. 'or' đúng: cặp liên từ tương quan cố định 'either A or B' (= hoặc A hoặc B). A ('nor') đi với 'neither'. B ('but') đi với 'not only... but also'. D ('yet') không ghép với 'either'.",
      choiceExplanations: [
        "'nor' đi thành cặp với 'neither' (neither ... nor), không đi với 'either'.",
        "'but' không đi thành cặp với 'either'.",
        "'or' đúng: cấu trúc liên từ tương quan chuẩn 'either ... or'.",
        "'yet' không ghép thành cặp liên từ với 'either'."
      ],
      tip: 'Nhớ cặp cố định: either...or / neither...nor / both...and / not only...but also.',
      grammarRule: 'either A or B'
    }
  },

  'gerund-infinitive': {
    1: {
      explanation: "C. 'to consider' đúng: động từ 'agree' luôn đi với động từ nguyên mẫu có 'to' ('agree to V' = đồng ý làm gì). A ('considering') là V-ing, B ('consider') thiếu 'to', D ('considered') là quá khứ phân từ.",
      choiceExplanations: [
        "'considering' (V-ing) sai vì sau 'agree' dùng 'to V', không dùng V-ing.",
        "'consider' (V0) sai vì thiếu 'to' sau 'agree'.",
        "'to consider' đúng: cấu trúc 'agree + to V'.",
        "'considered' (V2/V3) không hợp sau động từ chính 'agreed'."
      ],
      tip: 'Động từ chỉ quyết định/cam kết (agree, decide, plan, refuse, promise) + to V.',
      grammarRule: 'agree + to V'
    }
  },

  'verb-patterns-toeic': {
    1: {
      explanation: "D. 'sending' đúng: động từ 'avoid' (= tránh làm gì) bắt buộc đi với danh động từ V-ing ('avoid V-ing'). A/B/C ('send / to send / sent') đều sai cấu trúc theo sau 'avoid'.",
      choiceExplanations: [
        "'send' (V0) sai cấu trúc theo sau 'avoid'.",
        "'to send' (to V) sai vì 'avoid' đi với V-ing, không đi với 'to V'.",
        "'sent' (V2/V3) sai dạng sau 'avoid'.",
        "'sending' đúng: cấu trúc bắt buộc 'avoid + V-ing'."
      ],
      tip: 'Nhóm động từ + V-ing hay gặp: avoid, enjoy, finish, consider, postpone, suggest.',
      grammarRule: 'avoid + V-ing'
    },
    2: {
      explanation: "'to complete' đúng: động từ 'ask' khi mang nghĩa yêu cầu/nhờ ai làm gì tuân theo mẫu 'ask + tân ngữ chỉ người + to-infinitive' ('asked all staff to complete the updated form'). Ba dạng động từ còn lại đều sai cấu trúc theo sau 'ask + tân ngữ'.",
      answerExplanation: "'to complete' đúng: động từ 'ask' khi mang nghĩa yêu cầu/nhờ ai làm gì tuân theo mẫu 'ask + tân ngữ chỉ người + to-infinitive' ('asked all staff to complete the updated form'). Ba dạng động từ còn lại đều sai cấu trúc theo sau 'ask + tân ngữ'.",
      choiceExplanations: [
        "'to complete' đúng: hoàn chỉnh cấu trúc bắt buộc 'ask + O (all staff) + to V' để diễn tả yêu cầu nhân viên điền xong biểu mẫu.",
        "'complete' (V0 không 'to') sai sau 'ask + tân ngữ'; chỉ một số động từ sai khiến như 'make/let/have' mới đi với V0.",
        "'completing' (V-ing) không dùng trực tiếp sau 'ask + tân ngữ' trong tiếng Anh chuẩn (dạng này hợp với 'keep/prevent... from').",
        "'completed' (V2/V3) không phù hợp sau 'ask + O' trong cấu trúc này. Tuy nhiên, V3/ed còn được dùng trong thể bị động, thì hoàn thành và mệnh đề quan hệ rút gọn, ngoài chức năng tính từ (ví dụ: 'the completed form')."
      ],
      tip: "Nhóm động từ nhờ/yêu cầu thông dụng trong TOEIC (ask, tell, advise, remind, invite, require) + tân ngữ chỉ người + to V.",
      grammarRule: 'ask + Object + to-infinitive'
    }
  },

  'gerund-infinitive-business-verbs-toeic': {
    0: {
      explanation: "C. 'to review' đúng: 'agree' đòi hỏi tân ngữ là động từ nguyên mẫu có 'to' ('agreed to review the revised budget'). A ('review') thiếu 'to', B ('reviewing') dùng sai V-ing, D ('reviewed') sai thì/dạng.",
      choiceExplanations: [
        "'review' (V0) sai vì 'agree' phải có 'to'.",
        "'reviewing' (V-ing) không đi trực tiếp sau 'agree'.",
        "'to review' đúng: cấu trúc 'agree + to V'.",
        "'reviewed' (V2/V3) sai dạng."
      ],
      tip: 'agree / plan / intend / expect + to V.',
      grammarRule: 'agree + to V'
    },
    1: {
      explanation: "C. 'restarting' đúng: sau 'avoid' bắt buộc dùng V-ing ('avoided restarting the system' = tránh khởi động lại hệ thống). A ('restart'), B ('to restart'), D ('restarted') đều sai mẫu động từ của 'avoid'.",
      choiceExplanations: [
        "'restart' (V0) sai sau 'avoid'.",
        "'to restart' (to V) sai vì 'avoid' chỉ đi với V-ing.",
        "'restarting' đúng: 'avoid + V-ing'.",
        "'restarted' (V2/V3) sai dạng."
      ],
      tip: 'avoid + V-ing (không bao giờ dùng avoid + to V).',
      grammarRule: 'avoid + V-ing'
    }
  },

  'batch025-subjunctive-recommendation-toeic': {
    2: {
      explanation: "A. 'confirm' đúng: cấu trúc giả định thức sau 'suggest that + S + (should) + V0' nên động từ 'confirm' giữ dạng nguyên mẫu không chia thì dù ngữ cảnh quá khứ ('suggested'). B/C/D đều chia dạng sai.",
      choiceExplanations: [
        "'confirm' đúng: nguyên mẫu không 'to' (V0) trong mệnh đề giả định 'suggest that S + V0'.",
        "'confirms' sai vì thêm '-s' (và chủ ngữ là 'we').",
        "'confirmed' sai vì chia quá khứ thay vì V0 trong giả định thức.",
        "'confirming' sai vì thiếu trợ động từ và không phải V0."
      ],
      tip: 'recommend / suggest / request / insist + that + S + V0 (nguyên mẫu).',
      grammarRule: 'suggest + that + S + V0'
    }
  },

  'prepositions-time': {
    0: {
      explanation: "C. 'at' đúng: với mốc giờ cụ thể trên đồng hồ ('8:30 a.m.'), tiếng Anh luôn dùng giới từ 'at'. 'in' dùng cho tháng/năm/mùa, 'on' dùng cho ngày/thứ, 'by' mang nghĩa 'trước hạn chót' chứ không phải giờ bắt đầu.",
      choiceExplanations: [
        "'in' dùng cho khoảng thời gian dài (tháng, năm, buổi), không dùng cho giờ cụ thể.",
        "'on' dùng cho thứ hoặc ngày cụ thể.",
        "'at' đúng: dùng trước mốc giờ cụ thể ('at 8:30 a.m.').",
        "'by' nghĩa là 'muộn nhất là trước...', không diễn tả thời điểm bắt đầu cuộc họp."
      ],
      tip: 'Quy tắc giới từ thời gian: at (giờ) · on (ngày/thứ) · in (tháng/năm/mùa).',
      grammarRule: 'at + giờ cụ thể'
    },
    1: {
      explanation: "C. 'in' đúng: trước tên tháng đứng riêng lẻ không kèm ngày ('September'), ta dùng giới từ 'in'. 'at' dùng cho giờ, 'on' dùng khi có ngày cụ thể (vd: on September 15), 'to' không chỉ thời điểm diễn ra.",
      choiceExplanations: [
        "'at' dùng cho giờ cụ thể hoặc 'at noon/night', không dùng trước tên tháng.",
        "'on' chỉ dùng khi có ngày cụ thể kèm theo (vd: on September 5).",
        "'in' đúng: dùng trước tên tháng đứng riêng ('in September').",
        "'to' chỉ đích đến hoặc khoảng 'from...to...', không dùng ở đây."
      ],
      tip: 'in + tháng (in September), nhưng on + tháng + ngày (on September 10).',
      grammarRule: 'in + tháng/năm'
    }
  },

  'comparatives': {
    0: {
      explanation: "B. 'shorter' đúng: có từ nối so sánh hơn 'than' phía sau chỗ trống → tính từ ngắn 'short' phải thêm đuôi '-er' thành 'shorter'. A ('short') là dạng gốc, C ('shortest') là so sánh nhất, D ('the short') sai ngữ pháp.",
      choiceExplanations: [
        "'short' là tính từ nguyên mẫu, thiếu đuôi '-er' khi đi với 'than'.",
        "'shorter' đúng: dạng so sánh hơn của tính từ ngắn 'short' trước 'than'.",
        "'shortest' là so sánh nhất, thường đi với 'the', không đi với 'than'.",
        "'the short' sai cấu trúc so sánh."
      ],
      tip: 'Thấy "than" + tính từ 1 âm tiết → chọn ngay dạng Adj-er.',
      grammarRule: 'Adj-er + than'
    }
  },

  'batch025-noun-clause-connectors-toeic': {
    1: {
      explanation: "A. 'how' đúng: nghĩa câu là 'Tài liệu hướng dẫn mô tả CÁCH nhân viên có thể đặt lại mật khẩu', và mệnh đề sau đã đủ S + V + O ('employees can reset their passwords') nên dùng trạng từ nghi vấn 'how'. 'what/which' làm tân ngữ thừa khi câu đã đủ O, 'that' không mang nghĩa phương thức.",
      choiceExplanations: [
        "'how' đúng: diễn tả cách thức/phương pháp, theo sau là mệnh đề đủ thành phần S + V + O.",
        "'what' sai vì mệnh đề sau đã có tân ngữ 'their passwords' rồi.",
        "'that' chỉ nối mệnh đề trần thuật ('rằng'), không diễn tả hướng dẫn cách làm.",
        "'which' không hợp nghĩa và thiếu danh từ làm tiền ngữ."
      ],
      tip: 'Đằng sau chỗ trống đã đủ S + V + O và nói về cách thực hiện → chọn "how".',
      grammarRule: 'describe + how + S + V + O'
    }
  },

  'batch026-reported-speech-toeic': {
    1: {
      explanation: "B. 'told' đúng: phía sau chỗ trống có tân ngữ chỉ người 'us' trước mệnh đề 'that ...'. Động từ 'tell sb that...' bắt buộc có tân ngữ trực tiếp, trong khi 'say/speak/talk' không đi trực tiếp với tân ngữ người như vậy (phải có 'to us').",
      choiceExplanations: [
        "'said' sai vì 'say' không đứng trực tiếp trước tân ngữ người 'us' (phải là 'said to us').",
        "'told' đúng: cấu trúc 'tell + someone + (that) + clause'.",
        "'spoke' không dùng trực tiếp với cấu trúc 'spoke us that...'.",
        "'talked' là nội động từ, không nhận trực tiếp 'us that...'."
      ],
      tip: 'Phân biệt nhanh: told + O (person) + that... vs said + (to O) + that...',
      grammarRule: 'tell + O (người) + that + S + V'
    }
  },

  'batch025-concessive-contrast-connectors-toeic': {
    1: {
      explanation: "C. 'Despite' đúng: phía sau chỗ trống là CỤM DANH TỪ 'the unexpected delay' (không có động từ chia thì), nên bắt buộc dùng giới từ nhượng bộ 'Despite' (= Mặc dù). 'Although/Whereas' là liên từ phải đi với mệnh đề S + V; 'Nevertheless' là trạng từ liên kết không nối trực tiếp danh từ.",
      choiceExplanations: [
        "'Although' là liên từ, phải đi với mệnh đề đầy đủ S + V, không đi với cụm danh từ.",
        "'Whereas' là liên từ chỉ sự đối lập + S + V, sai cấu trúc trước cụm danh từ.",
        "'Despite' đúng: giới từ chỉ sự nhượng bộ đi trực tiếp với cụm danh từ ('the unexpected delay').",
        "'Nevertheless' là trạng từ liên kết, không làm giới từ đứng trước danh từ."
      ],
      tip: 'Sau chỗ trống là cụm danh từ / V-ing → chọn Despite / In spite of; là S + V → chọn Although / Even though.',
      grammarRule: 'Despite + Noun Phrase'
    }
  },

  // --- GRAM-002 Phase 2 Pilot (17 additional representative items) ---

  'toeic-wish-would-rather-it-is-time': {
    1: {
      explanation: "'called' đúng: cấu trúc 'would rather + chủ ngữ thứ 2 + V2/ed' (thức giả định) dùng để bày tỏ mong muốn ai đó làm gì ở hiện tại hoặc tương lai ('I would rather you called the client before noon'). Vì có chủ ngữ mới 'you' nên phải lùi động từ về quá khứ giả định, không dùng nguyên mẫu hay phân từ.",
      answerExplanation: "'called' đúng: cấu trúc 'would rather + chủ ngữ thứ 2 + V2/ed' (thức giả định) dùng để bày tỏ mong muốn ai đó làm gì ở hiện tại hoặc tương lai ('I would rather you called the client before noon'). Vì có chủ ngữ mới 'you' nên phải lùi động từ về quá khứ giả định, không dùng nguyên mẫu hay phân từ.",
      choiceExplanations: [
        "'called' đúng: dạng quá khứ đơn giả định (V2/ed) trong mẫu 'would rather + S2 + V2/ed', diễn tả mong muốn ở hiện tại/tương lai.",
        "'call' (V0) chỉ đúng khi không có chủ ngữ thứ 2 ('I would rather call the client'); ở đây có 'you' nên phải lùi thì.",
        "'calling' (V-ing) không đứng làm động từ chia sau chủ ngữ 'you' trong mệnh đề giả định.",
        "'to call' (to-infinitive) không thể đóng vai trò động từ chính sau chủ ngữ 'you' (dù 'prefer someone to call' thì dùng 'to V')."
      ],
      tip: "Nhìn ngay sau 'would rather': cùng chủ ngữ → V0; có chủ ngữ thứ 2 → V2/ed (nói về hiện tại/tương lai) hoặc had + V3 (nói về quá khứ).",
      grammarRule: 'would rather + S2 + V2/ed'
    }
  },

  'parts-of-speech': {
    0: {
      explanation: "'accurately' đúng: câu đã đủ cấu trúc bị động 'The report was completed', nên chỗ trống cuối mệnh đề cần một TRẠNG TỪ để bổ nghĩa cho động từ 'completed' (hoàn thành một cách chính xác). Các lựa chọn còn lại là danh từ hoặc tính từ nên không đảm nhiệm được chức năng bổ nghĩa cho động từ thường.",
      answerExplanation: "'accurately' đúng: câu đã đủ cấu trúc bị động 'The report was completed', nên chỗ trống cuối mệnh đề cần một TRẠNG TỪ để bổ nghĩa cho động từ 'completed' (hoàn thành một cách chính xác). Các lựa chọn còn lại là danh từ hoặc tính từ nên không đảm nhiệm được chức năng bổ nghĩa cho động từ thường.",
      choiceExplanations: [
        "'accuracy' là danh từ (sự chính xác), chỉ làm chủ ngữ hoặc tân ngữ (vd. 'check the accuracy'), không bổ nghĩa trực tiếp cho 'was completed'.",
        "'accurate' là tính từ (chính xác), dùng để bổ nghĩa cho danh từ hoặc đứng sau linking verb (vd. 'an accurate report'), không bổ nghĩa cho động từ bị động 'was completed'.",
        "'accurately' đúng: trạng từ đuôi '-ly' bổ nghĩa trực tiếp cho động từ hành động 'completed' để diễn tả cách thức thực hiện.",
        "'accurateness' là danh từ ít dùng (sự chuẩn xác), tương tự 'accuracy' nên không thể đứng sau động từ hoàn chỉnh để chỉ cách thức."
      ],
      tip: "Sau cấu trúc bị động đầy đủ (S + be + V3/ed) không còn thiếu danh từ/tính từ → ưu tiên chọn trạng từ (-ly) bổ nghĩa cho động từ.",
      grammarRule: 'S + be + V3/ed + Adverb'
    },
    1: {
      explanation: "'reliable' đúng: chỗ trống nằm giữa mạo từ 'a' và danh từ 'solution', nên cần một TÍNH TỪ để bổ nghĩa cho 'solution' (= một giải pháp đáng tin cậy).",
      answerExplanation: "'reliable' đúng: chỗ trống nằm giữa mạo từ 'a' và danh từ 'solution', nên cần một TÍNH TỪ để bổ nghĩa cho 'solution' (= một giải pháp đáng tin cậy).",
      choiceExplanations: [
        "'rely' là động từ (dựa vào, tin cậy), không đứng giữa mạo từ 'a' và danh từ 'solution' để bổ nghĩa cho danh từ.",
        "'reliably' là trạng từ đuôi '-ly' (một cách đáng tin cậy), dùng để bổ nghĩa cho động từ hoặc tính từ chứ không bổ nghĩa trực tiếp cho danh từ 'solution'.",
        "'reliable' đúng: tính từ đuôi '-able' đứng trước danh từ 'solution' để mô tả tính chất đáng tin cậy.",
        "'reliability' là danh từ (độ tin cậy), không phù hợp trong cụm 'a ___ solution' vì sẽ lặp hai danh từ không tạo cụm ghép tự nhiên."
      ],
      tip: "Mẫu 'a / an / the + ___ + Noun' thường cần điền tính từ (hoặc danh từ ghép phổ biến).",
      grammarRule: 'a/an + Adjective + Noun'
    }
  },

  'nouns-countability': {
    0: {
      explanation: "'paper' đúng: trong ngữ cảnh máy in hết giấy in, 'paper' là danh từ không đếm được và đứng sau từ chỉ lượng 'much' (dùng cho danh từ không đếm được trong câu phủ định/nghi vấn). Những dạng số nhiều, có mạo từ 'a' hoặc đi kèm 'many' đều sai quy tắc lượng từ với 'paper' = chất liệu giấy.",
      answerExplanation: "'paper' đúng: trong ngữ cảnh máy in hết giấy in, 'paper' là danh từ không đếm được và đứng sau từ chỉ lượng 'much' (dùng cho danh từ không đếm được trong câu phủ định/nghi vấn). Những dạng số nhiều, có mạo từ 'a' hoặc đi kèm 'many' đều sai quy tắc lượng từ với 'paper' = chất liệu giấy.",
      choiceExplanations: [
        "'papers' (số nhiều) mang nghĩa tài liệu/giấy tờ hoặc bài báo/tờ báo; nó có thể đúng với 'many papers' trong ngữ cảnh hồ sơ, nhưng không đi sau 'much' và không chỉ giấy in.",
        "'paper' đúng: danh từ không đếm được chỉ chất liệu giấy in, khớp cả từ chỉ lượng 'much' lẫn động từ số ít 'is'.",
        "'a paper' là danh từ đếm được số ít (một tờ báo/một bài nghiên cứu), không thể đứng sau 'much'.",
        "'many paper' sai kép: lặp lượng từ sau 'much' và 'many' bắt buộc phải đi với danh từ đếm được số nhiều."
      ],
      tip: "Gặp 'There is (not) much ___' → chọn danh từ không đếm được dạng nguyên thể không '-s' (vd. paper, information, equipment).",
      grammarRule: 'much + Uncountable Noun'
    }
  },

  'participial-adjectives-toeic': {
    0: {
      explanation: "'interesting' đúng: chỗ trống đứng sau 'was so' để miêu tả bản chất của 'The presentation' (bài thuyết trình gây hứng thú đến mức nhiều nhân viên xin bản sao). Phân từ V-ing diễn tả tính chất GÂY RA cảm xúc ở người nghe/xem, phù hợp với chủ ngữ là sự vật.",
      answerExplanation: "'interesting' đúng: chỗ trống đứng sau 'was so' để miêu tả bản chất của 'The presentation' (bài thuyết trình gây hứng thú đến mức nhiều nhân viên xin bản sao). Phân từ V-ing diễn tả tính chất GÂY RA cảm xúc ở người nghe/xem, phù hợp với chủ ngữ là sự vật.",
      choiceExplanations: [
        "'interested' (V-ed) diễn tả cảm xúc của người hoặc sinh vật bị tác động ('be interested in...'), không dùng để nói một bài thuyết trình tự cảm thấy hứng thú.",
        "'interest' là danh từ/động từ, không đứng trực tiếp sau 'was so' để tạo cấu trúc 'so + tính từ + that'.",
        "'interestingly' là trạng từ, không làm bổ ngữ tính chất sau động từ nối 'was' ('so + adv + that' chỉ bổ nghĩa cho động từ thường).",
        "'interesting' đúng: tính từ phân từ đuôi '-ing' mô tả đặc điểm gây thích thú của sự vật 'The presentation'."
      ],
      tip: "Phân biệt tính từ phân từ: V-ing = gây ra cảm xúc (thường cho vật/sự việc); V-ed = cảm nhận cảm xúc (thường cho người).",
      grammarRule: 'be + so + Adjective (V-ing) + that'
    }
  },

  'subject-verb-agreement': {
    0: {
      explanation: "'is' đúng: chủ ngữ chính của câu là danh từ số ít 'The list' (danh sách), còn cụm giới từ 'of new employees' chỉ bổ nghĩa cho danh từ chính và không quyết định số của động từ. Vì vậy cần động từ to be chia số ít ở hiện tại là 'is'.",
      answerExplanation: "'is' đúng: chủ ngữ chính của câu là danh từ số ít 'The list' (danh sách), còn cụm giới từ 'of new employees' chỉ bổ nghĩa cho danh từ chính và không quyết định số của động từ. Vì vậy cần động từ to be chia số ít ở hiện tại là 'is'.",
      choiceExplanations: [
        "'are' là động từ số nhiều ở hiện tại, sai hòa hợp vì chủ ngữ thực sự là 'The list' (số ít) chứ không phải 'employees'.",
        "'is' đúng: động từ to be số ít ở hiện tại khớp hoàn toàn với danh từ trung tâm 'The list'.",
        "'were' là động từ số nhiều ở quá khứ, sai về số đối với chủ ngữ số ít 'The list'.",
        "'be' là dạng nguyên mẫu không chia thì, không thể làm động từ chính khi không có trợ động từ khuyết thiếu (như will/must/can)."
      ],
      tip: "Với cụm N1 + of + N2, động từ thường hòa hợp với danh từ chính N1 (The list is...). Riêng các cụm chỉ lượng như some/most/a lot/percent of + N2, động từ thường phụ thuộc vào danh từ N2 (some employees are; some information is).",
      grammarRule: 'Singular Head Noun + of + Plural N + Singular Verb'
    }
  },

  'passive-voice': {
    0: {
      explanation: "'were reviewed' đúng: mệnh đề có tác nhân 'by the HR team' cho thấy chủ ngữ vật 'All applications' (số nhiều) chịu tác động nên phải dùng thể bị động, kết hợp dấu hiệu thời gian quá khứ 'last week' → quá khứ đơn bị động 'were reviewed'.",
      answerExplanation: "'were reviewed' đúng: mệnh đề có tác nhân 'by the HR team' cho thấy chủ ngữ vật 'All applications' (số nhiều) chịu tác động nên phải dùng thể bị động, kết hợp dấu hiệu thời gian quá khứ 'last week' → quá khứ đơn bị động 'were reviewed'.",
      choiceExplanations: [
        "'reviewed' (V2 chủ động) sai vì 'All applications' không tự xem xét được; dạng này chỉ đúng nếu chủ ngữ là người thực hiện hành động (vd. 'The HR team reviewed...').",
        "'were reviewed' đúng: bị động thì quá khứ đơn (were + V3/ed), hợp chủ ngữ số nhiều 'All applications', cụm 'by the HR team' và mốc 'last week'.",
        "'are reviewing' là hiện tại tiếp diễn chủ động, vừa sai thì quá khứ ('last week') vừa sai thể chủ động/bị động.",
        "'have review' sai ngữ pháp kép: sau 'have' phải dùng quá khứ phân từ 'reviewed' (chủ động) hoặc 'have been reviewed' (bị động), và vẫn không hợp mốc quá khứ xác định 'last week'."
      ],
      tip: "Phối hợp 2 bước: (1) Vật + 'by + tác nhân' → chọn bị động (be + V3/ed); (2) Thấy 'last week' → chia quá khứ (was/were).",
      grammarRule: 'was/were + V3/ed (+ by Agent)'
    }
  },

  'prepositions-place': {
    0: {
      explanation: "'at' đúng: khi chỉ vị trí cụ thể như một điểm hẹn, quầy giao dịch hoặc bàn lễ tân ('the reception desk'), tiếng Anh dùng giới từ 'at'. Các giới từ 'in', 'on' và 'into' diễn tả không gian kín, bề mặt hoặc chuyển động vào bên trong nên không chuẩn cho ý đứng chờ tại quầy.",
      answerExplanation: "'at' đúng: khi chỉ vị trí cụ thể như một điểm hẹn, quầy giao dịch hoặc bàn lễ tân ('the reception desk'), tiếng Anh dùng giới từ 'at'. Các giới từ 'in', 'on' và 'into' diễn tả không gian kín, bề mặt hoặc chuyển động vào bên trong nên không chuẩn cho ý đứng chờ tại quầy.",
      choiceExplanations: [
        "'at' đúng: dùng cho một điểm/vị trí cụ thể trong tòa nhà như quầy lễ tân ('at the reception desk').",
        "'in' dùng cho không gian bao quanh bên trong (vd. 'in the lobby', 'in the office'), không dùng với danh từ chỉ bàn/quầy đơn lẻ.",
        "'on' dùng cho bề mặt tiếp xúc (vd. 'on the desk' nghĩa là đặt ngay trên mặt bàn), không diễn tả việc Ms. Lee đang đứng chờ bên quầy.",
        "'into' là giới từ chỉ chuyển động đi vào trong (vd. 'walk into the room'), không hợp với động từ chỉ trạng thái tĩnh 'is waiting'."
      ],
      tip: "Ghi nhớ vị trí: at + điểm cụ thể (desk/door/entrance), on + bề mặt/tầng lầu (floor/table), in + không gian kín (room/building/city).",
      grammarRule: 'at + specific point/location'
    }
  },

  'dependent-prepositions-business-toeic': {
    0: {
      explanation: "'with' đúng: trong tiếng Anh thương mại, động từ 'comply' (tuân thủ) luôn đi kèm giới từ cố định 'with' trước danh từ chỉ quy định, luật lệ hoặc tiêu chuẩn ('comply with the site’s safety regulations'). Đây là cụm giới từ bắt buộc, không thể thay bằng 'to', 'at' hay 'by'.",
      answerExplanation: "'with' đúng: trong tiếng Anh thương mại, động từ 'comply' (tuân thủ) luôn đi kèm giới từ cố định 'with' trước danh từ chỉ quy định, luật lệ hoặc tiêu chuẩn ('comply with the site’s safety regulations'). Đây là cụm giới từ bắt buộc, không thể thay bằng 'to', 'at' hay 'by'.",
      choiceExplanations: [
        "'with' đúng: cụm động từ cố định 'comply with + quy định/yêu cầu' (= tuân thủ theo).",
        "'to' là giới từ của các từ đồng nghĩa khác như 'adhere to' hoặc 'conform to', không đi sau 'comply'.",
        "'at' thường chỉ điểm/hướng (vd. 'look at', 'arrive at'), không kết hợp với 'comply'.",
        "'by' thường đứng sau dạng bị động để nêu tác nhân hoặc trước V-ing chỉ phương tiện ('by + V-ing'), không dùng thay cho 'with' sau 'comply'."
      ],
      tip: "Nhóm cụm 'tuân thủ quy định' rất hay ra TOEIC: comply WITH = abide BY = adhere TO = conform TO.",
      grammarRule: 'comply with + Noun'
    }
  },

  'prepositions-time-deadlines-toeic': {
    0: {
      explanation: "'by' đúng: câu nói về hạn chót phải nộp yêu cầu hoàn chi trước hoặc muộn nhất là cuối tháng ('must be submitted by the end of the month'). Trong TOEIC, 'by' đánh dấu thời điểm hoàn tất tối đa (deadline), khác với 'until' chỉ hành động kéo dài liên tục đến mốc đó.",
      answerExplanation: "'by' đúng: câu nói về hạn chót phải nộp yêu cầu hoàn chi trước hoặc muộn nhất là cuối tháng ('must be submitted by the end of the month'). Trong TOEIC, 'by' đánh dấu thời điểm hoàn tất tối đa (deadline), khác với 'until' chỉ hành động kéo dài liên tục đến mốc đó.",
      choiceExplanations: [
        "'until' nghĩa là 'cho đến tận khi' (diễn tả hành động duy trì liên tục, vd. 'stay open until 6 p.m.'), không dùng để đặt hạn chót nộp xong hồ sơ.",
        "'by' đúng: giới từ chỉ hạn chót (muộn nhất là vào cuối tháng), đi rất chuẩn với 'must be submitted'.",
        "'during' nghĩa là 'trong suốt (một khoảng thời gian/sự kiện)' (vd. 'during the month'), không hợp với danh từ chỉ điểm kết thúc 'the end of the month'.",
        "'within' đi với khoảng thời gian xác định độ dài (vd. 'within 30 days', 'within two weeks'), không đứng trước mốc điểm 'the end of the month'."
      ],
      tip: "Hạn chót (submit, finish, confirm) + mốc thời gian → 'by'; kéo dài liên tục (remain, wait, last) + mốc thời gian → 'until'; + khoảng độ dài (3 days) → 'within'.",
      grammarRule: 'by + deadline point'
    }
  },

  'conditionals': {
    0: {
      explanation: "'submits' đúng: mệnh đề chính dùng tương lai đơn 'will process', cho biết đây là câu điều kiện loại 1 (giả định có thật ở hiện tại/tương lai). Trong mệnh đề điều kiện bắt đầu bằng 'If', tiếng Anh bắt buộc dùng thì hiện tại đơn; chủ ngữ 'the client' số ít nên chia 'submits'.",
      answerExplanation: "'submits' đúng: mệnh đề chính dùng tương lai đơn 'will process', cho biết đây là câu điều kiện loại 1 (giả định có thật ở hiện tại/tương lai). Trong mệnh đề điều kiện bắt đầu bằng 'If', tiếng Anh bắt buộc dùng thì hiện tại đơn; chủ ngữ 'the client' số ít nên chia 'submits'.",
      choiceExplanations: [
        "'will submit' sai trong mệnh đề điều kiện chuẩn vì không lặp lại 'will' sau 'If' ở điều kiện loại 1 (trừ trường hợp đặc biệt nhấn mạnh sự sẵn lòng).",
        "'submits' đúng: hiện tại đơn ngôi thứ 3 số ít khớp chủ ngữ 'the client' trong cấu trúc 'If + S + V(hiện tại đơn), S + will + V0'.",
        "'submitted' là quá khứ đơn, dùng cho điều kiện loại 2 đi với mệnh đề chính 'would + V0' chứ không đi với 'will process'.",
        "'submitting' (V-ing) không thể đứng làm động từ chia thì duy nhất sau chủ ngữ 'the client'."
      ],
      tip: "Câu điều kiện loại 1: thấy 'will + V0' ở mệnh đề kết quả → chia hiện tại đơn (V0 / V-s/es) trong mệnh đề 'If'.",
      grammarRule: 'If + S + V(present simple), S + will + V0'
    }
  },

  'reduced-relative-participial-clauses-toeic': {
    0: {
      explanation: "'stored' đúng: câu đã có động từ chính chia thì là 'are accessible', nên cụm '_____ on the shared drive' là mệnh đề quan hệ rút gọn bổ nghĩa cho 'The files'. Vì tệp tin 'được lưu trữ' (bị động của 'which are stored'), ta rút gọn bằng quá khứ phân từ V3/ed.",
      answerExplanation: "'stored' đúng: câu đã có động từ chính chia thì là 'are accessible', nên cụm '_____ on the shared drive' là mệnh đề quan hệ rút gọn bổ nghĩa cho 'The files'. Vì tệp tin 'được lưu trữ' (bị động của 'which are stored'), ta rút gọn bằng quá khứ phân từ V3/ed.",
      choiceExplanations: [
        "'storing' (V-ing) là phân từ rút gọn chủ động (tức 'which store...'), sai vì tệp tin không tự thực hiện hành động lưu trữ.",
        "'stored' đúng: quá khứ phân từ (V3/ed) rút gọn từ mệnh đề bị động 'which are stored on the shared drive'.",
        "'store' (V0) là động từ nguyên mẫu, không thể chen vào giữa chủ ngữ và động từ chính 'are' để tạo mệnh đề rút gọn.",
        "'to store' (to-infinitive) diễn tả mục đích hoặc việc cần làm ('files to store' = tệp để lưu), không mô tả trạng thái đã nằm sẵn trên ổ đĩa dùng chung."
      ],
      tip: "Khi câu đã đủ động từ chính: rút gọn mệnh đề quan hệ chủ động dùng V-ing; rút gọn bị động (được/bị + thường có giới từ như on/in/by theo sau) dùng V3/ed.",
      grammarRule: 'Noun + V3/ed (rút gọn bị động = which be + V3/ed)'
    }
  },

  'parallel-structure-toeic': {
    0: {
      explanation: "'coordinating' đúng: liên từ đẳng lập 'and' nối hai nhiệm vụ cùng chức năng sau giới từ 'for' ('responsible for [scheduling interviews] and [_____ travel arrangements]'). Do vế trước dùng danh động từ 'scheduling' (V-ing), vế sau bắt buộc phải song song ở dạng V-ing là 'coordinating'.",
      answerExplanation: "'coordinating' đúng: liên từ đẳng lập 'and' nối hai nhiệm vụ cùng chức năng sau giới từ 'for' ('responsible for [scheduling interviews] and [_____ travel arrangements]'). Do vế trước dùng danh động từ 'scheduling' (V-ing), vế sau bắt buộc phải song song ở dạng V-ing là 'coordinating'.",
      choiceExplanations: [
        "'coordinating' đúng: danh động từ (V-ing) tạo cặp song song chuẩn xác với 'scheduling' sau cụm 'responsible for'.",
        "'coordinate' (V0) phá vỡ cấu trúc song song với 'scheduling' và không hợp ngữ pháp sau giới từ 'for'.",
        "'coordination' là danh từ thuần; nếu dùng phải thêm giới từ 'of' trước cụm 'travel arrangements' (vd. 'coordination of travel arrangements'), không nhận trực tiếp tân ngữ như V-ing.",
        "'coordinated' (V2/V3) vừa lệch dạng với 'scheduling' vừa không diễn tả nhiệm vụ chủ động sau 'responsible for'."
      ],
      tip: "Gặp 'and / or / but' nối 2 vế, soi dạng từ của vế đứng trước (V-ing, to V, Adj hay N) rồi chọn cùng dạng cho chỗ trống.",
      grammarRule: 'for + V-ing + and + V-ing (cấu trúc song song)'
    }
  },

  'batch025-inversion-negative-adverbials-toeic': {
    0: {
      explanation: "'does' đúng: câu mở đầu bằng trạng từ phủ định 'Rarely' (hiếm khi) nên phải ĐẢO NGỮ trợ động từ lên trước chủ ngữ ('Rarely + trợ động từ + S + V'). Động từ chính phía sau là 'offer' (nguyên mẫu V0) và chủ ngữ 'the company' là số ít ở hiện tại đơn → cần trợ động từ 'does'.",
      answerExplanation: "'does' đúng: câu mở đầu bằng trạng từ phủ định 'Rarely' (hiếm khi) nên phải ĐẢO NGỮ trợ động từ lên trước chủ ngữ ('Rarely + trợ động từ + S + V'). Động từ chính phía sau là 'offer' (nguyên mẫu V0) và chủ ngữ 'the company' là số ít ở hiện tại đơn → cần trợ động từ 'does'.",
      choiceExplanations: [
        "'does' đúng: trợ động từ hiện tại đơn cho chủ ngữ ngôi thứ 3 số ít 'the company', đi với động từ nguyên mẫu 'offer'.",
        "'do' là trợ động từ hiện tại đơn cho chủ ngữ số nhiều (hoặc I/you/we/they), không hòa hợp với 'the company' số ít.",
        "'is' là động từ to be, không đứng trước động từ nguyên mẫu 'offer' (sau 'is' phải là V-ing/V3/adj/N).",
        "'has' là trợ động từ thì hoàn thành, phải đi với quá khứ phân từ 'offered' chứ không đi với V0 'offer'."
      ],
      tip: "Với từ/cụm phủ định đứng đầu câu (Rarely, Never, Seldom, Hardly...), dùng đảo ngữ bằng cách đưa trợ động từ lên trước chủ ngữ. Với Only, chỉ đảo ngữ khi Only bổ nghĩa cho trạng ngữ, cụm trạng ngữ hoặc mệnh đề (Only after..., Only when...); không đảo trong trường hợp 'Only five employees attended...'. Chọn trợ động từ phù hợp: dùng do/does/did khi cần, hoặc đưa be/modal/have có sẵn lên trước chủ ngữ.",
      grammarRule: 'Rarely + do/does/did + S + V0'
    }
  },

  'perfect-tense-sequence-toeic': {
    0: {
      explanation: "'had finalized' đúng: mệnh đề 'By the time the auditors arrived' đặt một mốc thời gian trong QUÁ KHỨ (quá khứ đơn 'arrived'). Hành động hoàn tất sổ sách năm xảy ra và kết thúc TRƯỚC mốc quá khứ đó, vì vậy bắt buộc chia thì quá khứ hoàn thành 'had + V3/ed'.",
      answerExplanation: "'had finalized' đúng: mệnh đề 'By the time the auditors arrived' đặt một mốc thời gian trong QUÁ KHỨ (quá khứ đơn 'arrived'). Hành động hoàn tất sổ sách năm xảy ra và kết thúc TRƯỚC mốc quá khứ đó, vì vậy bắt buộc chia thì quá khứ hoàn thành 'had + V3/ed'.",
      choiceExplanations: [
        "'had finalized' đúng: thì quá khứ hoàn thành (had + V3/ed) diễn tả việc đã hoàn tất trước thời điểm 'the auditors arrived' trong quá khứ.",
        "'has finalized' là hiện tại hoàn thành, chỉ gắn với hiện tại (nếu đi với 'by the time' thì mệnh đề 'by the time' không chia quá khứ đơn 'arrived').",
        "'will finalize' là tương lai đơn, không dùng khi mốc sự kiện đã ở quá khứ ('arrived').",
        "'finalizes' là hiện tại đơn, sai trình tự thời gian so với động từ quá khứ 'arrived'."
      ],
      tip: "Cặp thì vàng với 'By the time': + V2/ed (quá khứ) → mệnh đề chính had + V3/ed; + V(hiện tại) → mệnh đề chính will have + V3/ed.",
      grammarRule: 'By the time + S + V2/ed, S + had + V3/ed'
    }
  },

  'toeic-future-perfect-continuous': {
    0: {
      explanation: "'will have opened' đúng: cụm 'By the end of this quarter' (= tính đến/trước khi kết thúc quý này) đánh dấu một thời hạn ở TƯƠNG LAI. Để nhấn mạnh một hành động sẽ hoàn tất trước mốc tương lai đó, tiếng Anh dùng thì tương lai hoàn thành 'will have + V3/ed'.",
      answerExplanation: "'will have opened' đúng: cụm 'By the end of this quarter' (= tính đến/trước khi kết thúc quý này) đánh dấu một thời hạn ở TƯƠNG LAI. Để nhấn mạnh một hành động sẽ hoàn tất trước mốc tương lai đó, tiếng Anh dùng thì tương lai hoàn thành 'will have + V3/ed'.",
      choiceExplanations: [
        "'opens' là hiện tại đơn (chỉ lịch trình cố định hoặc thói quen), không thể diễn tả sự hoàn tất tích lũy 'ba cửa hàng mới' trước hạn cuối quý.",
        "'opened' là quá khứ đơn, mâu thuẫn với mốc thời gian chưa đến 'this quarter'.",
        "'will have opened' đúng: thì tương lai hoàn thành (will have + V3/ed), thể hiện việc mở xong 3 cửa hàng trước cuối quý này.",
        "'is opening' là hiện tại tiếp diễn (dự định sắp xảy ra), không diễn đạt sắc thái 'đã hoàn thành xong' gắn với giới từ 'By'."
      ],
      tip: "Thấy 'By + mốc thời gian tương lai' (end of this quarter/next month/Friday) → ưu tiên chọn 'will have + V3/ed'.",
      grammarRule: 'By + future time, S + will have + V3/ed'
    },
    1: {
      explanation: "'will be meeting' đúng: cụm thời gian 'At this time next week' chỉ một thời điểm XÁC ĐỊNH ở tương lai. Để diễn tả hành động ĐANG diễn ra tại thời điểm đó ở tương lai, tiếng Anh dùng thì tương lai tiếp diễn 'will be + V-ing'.",
      answerExplanation: "'will be meeting' đúng: cụm thời gian 'At this time next week' chỉ một thời điểm XÁC ĐỊNH ở tương lai. Để diễn tả hành động ĐANG diễn ra tại thời điểm đó ở tương lai, tiếng Anh dùng thì tương lai tiếp diễn 'will be + V-ing'.",
      choiceExplanations: [
        "'will be meeting' đúng: thì tương lai tiếp diễn (will be + V-ing), diễn tả các đại biểu sẽ đang họp tại Tokyo đúng giờ này tuần tới.",
        "'have met' là thì hiện tại hoàn thành, gắn với hiện tại hoặc trải nghiệm tính đến nay, mâu thuẫn với mốc tương lai 'next week'.",
        "'had met' là thì quá khứ hoàn thành, dùng cho việc xảy ra trước một mốc quá khứ chứ không dùng cho tuần tới.",
        "'meet' là thì hiện tại đơn, chỉ thói quen hoặc lịch trình chung chung; không nhấn mạnh hành động đang diễn ra tại 'At this time next week'."
      ],
      tip: "Gặp 'At this time + mốc tương lai' (next week / tomorrow / at 3 p.m. Friday) → dùng thì tương lai tiếp diễn 'will be + V-ing'.",
      grammarRule: "At this time + future time, S + will be + V-ing"
    },
    2: {
      explanation: "'will have prepared' đúng: mệnh đề trạng ngữ chỉ thời gian 'By the time the client calls' dùng thì hiện tại đơn ('calls') để hướng tới mốc TƯƠNG LAI. Vế chính diễn tả công việc sẽ hoàn tất TRƯỚC mốc đó nên dùng thì tương lai hoàn thành 'will have + V3/ed'.",
      answerExplanation: "'will have prepared' đúng: mệnh đề trạng ngữ chỉ thời gian 'By the time the client calls' dùng thì hiện tại đơn ('calls') để hướng tới mốc TƯƠNG LAI. Vế chính diễn tả công việc sẽ hoàn tất TRƯỚC mốc đó nên dùng thì tương lai hoàn thành 'will have + V3/ed'.",
      choiceExplanations: [
        "'prepare' là hiện tại đơn, không diễn tả sắc thái hoàn thành xong trước khi khách hàng gọi trong tương lai.",
        "'will have prepared' đúng: thì tương lai hoàn thành (will have + V3/ed), nhấn mạnh bản báo giá sửa đổi sẽ sẵn sàng trước lúc khách gọi.",
        "'prepared' là quá khứ đơn, mâu thuẫn về thì với mệnh đề hiện tại 'the client calls' mang nghĩa tương lai.",
        "'preparing' (V-ing) thiếu trợ động từ nên không thể làm động từ chính chia thì sau chủ ngữ 'we'."
      ],
      tip: "Phân biệt hai mẫu 'By the time': + V(hiện tại đơn) → vế chính 'will have + V3/ed'; + V2/ed (quá khứ đơn) → vế chính 'had + V3/ed'.",
      grammarRule: "By the time + S + V(present simple), S + will have + V3/ed"
    }
  },

  'conjunctions': {
    0: {
      explanation: "'because' đúng: phía sau chỗ trống là một mệnh đề đầy đủ 'the director was ill' (có S + V) giải thích NGUYÊN NHÂN tại sao cuộc họp bị hoãn. Ta cần liên từ chỉ lý do để nối hai mệnh đề này trong cùng một câu.",
      answerExplanation: "'because' đúng: phía sau chỗ trống là một mệnh đề đầy đủ 'the director was ill' (có S + V) giải thích NGUYÊN NHÂN tại sao cuộc họp bị hoãn. Ta cần liên từ chỉ lý do để nối hai mệnh đề này trong cùng một câu.",
      choiceExplanations: [
        "'because' đúng: liên từ chỉ nguyên nhân (bởi vì), đứng trước mệnh đề đầy đủ 'the director was ill' và khớp logic hoãn họp do giám đốc ốm.",
        "'although' là liên từ chỉ tương phản. Trong câu này, việc giám đốc bị ốm là nguyên nhân trực tiếp khiến cuộc họp bị hoãn, không phải quan hệ tương phản.",
        "'therefore' là trạng từ liên kết chỉ kết quả (do đó), vừa ngược chiều nhân–quả vừa cần dấu chấm câu/chấm phẩy và dấu phẩy ('; therefore,').",
        "'despite' là giới từ nhượng bộ (mặc dù), không được đứng trước mệnh đề có động từ chia thì 'was ill' (chỉ đi với cụm danh từ hoặc V-ing)."
      ],
      tip: "Soi 2 bước: (1) sau chỗ trống là S + V hay cụm N? (2) hai vế quan hệ nguyên nhân–kết quả hay tương phản?",
      grammarRule: 'Clause + because + S + V (nguyên nhân)'
    }
  },

  'transition-connectors-part6-toeic': {
    0: {
      explanation: "'therefore' đúng: vị trí giữa dấu chấm phẩy (;) và dấu phẩy (,) yêu cầu một TRẠNG TỪ LIÊN KẾT (conjunctive adverb) để nối hai mệnh đề độc lập. Xét ngữ nghĩa, việc đặt đơn hàng lớn hơn là KẾT QUẢ của việc nhà cung cấp giảm giá mạnh nên chọn 'therefore' (= do đó/vì vậy).",
      answerExplanation: "'therefore' đúng: vị trí giữa dấu chấm phẩy (;) và dấu phẩy (,) yêu cầu một TRẠNG TỪ LIÊN KẾT (conjunctive adverb) để nối hai mệnh đề độc lập. Xét ngữ nghĩa, việc đặt đơn hàng lớn hơn là KẾT QUẢ của việc nhà cung cấp giảm giá mạnh nên chọn 'therefore' (= do đó/vì vậy).",
      choiceExplanations: [
        "'although' là liên từ phụ thuộc chỉ sự tương phản, không đứng cô lập giữa dấu chấm phẩy và dấu phẩy kiểu '; although,' và cũng sai nghĩa nhân–quả.",
        "'despite' là giới từ nhượng bộ, chỉ đứng trước cụm danh từ hoặc V-ing (không tách trước mệnh đề sau dấu phẩy) và sai quan hệ ý nghĩa.",
        "'therefore' đúng: trạng từ liên kết chỉ kết quả đặt giữa ';' và ',', diễn tả việc tăng số lượng đặt hàng nhờ được giảm giá.",
        "'because' là liên từ phụ thuộc chỉ nguyên nhân (đứng trước vế lý do), không phải trạng từ nối đứng sau dấu chấm phẩy để mở vế kết quả."
      ],
      tip: "Mẫu dấu câu đặc trưng TOEIC Part 5/6: 'S + V; _____, S + V' → chọn trạng từ liên kết (therefore, however, moreover, consequently).",
      grammarRule: 'S + V; therefore, S + V'
    }
  },
  'toeic-quantity-expressions': {
    0: {
      explanation: "'has' đúng: chủ ngữ bắt đầu bằng 'The number of + danh từ số nhiều' (mang nghĩa 'con số lượng khách tham quan'). Vì danh từ trung tâm là 'The number' (số ít) nên động từ chia số ít; kết hợp với phân từ 'increased' và 'this year' cần thì hiện tại hoàn thành 'has increased'.",
      answerExplanation: "'has' đúng: chủ ngữ bắt đầu bằng 'The number of + danh từ số nhiều' (mang nghĩa 'con số lượng khách tham quan'). Vì danh từ trung tâm là 'The number' (số ít) nên động từ chia số ít; kết hợp với phân từ 'increased' và 'this year' cần thì hiện tại hoàn thành 'has increased'.",
      choiceExplanations: [
        "'have' là trợ động từ số nhiều, thường nhầm do đứng cạnh 'visitors'; cấu trúc 'The number of' luôn cần động từ số ít.",
        "'has' đúng: trợ động từ số ít tạo thì hiện tại hoàn thành 'has increased', khớp hoàn toàn với danh từ trung tâm 'The number'.",
        "'are' là động từ to be số nhiều; nếu dùng 'are increased' sẽ vừa sai số ít vừa tạo thể bị động không tự nhiên cho nội động từ 'increase' ở đây.",
        "'were' là động từ to be quá khứ số nhiều, vừa sai số ít so với 'The number' vừa không khớp với trạng ngữ 'this year' trong ngữ cảnh kết quả hiện tại."
      ],
      tip: "Phân biệt kinh điển: 'The number of + N(số nhiều) + V(số ít)' (nói về con số); 'A number of + N(số nhiều) + V(số nhiều)' (nghĩa là 'một số/nhiều').",
      grammarRule: "The number of + Plural N + Singular V"
    },
    1: {
      explanation: "'have' đúng: cụm 'A number of + danh từ số nhiều' (= nhiều / một số) đóng vai trò lượng từ bổ nghĩa cho danh từ chính 'new safety rules' (số nhiều). Vì vậy động từ chia số nhiều; kết hợp 'been introduced' cần trợ động từ 'have' (hiện tại hoàn thành bị động).",
      answerExplanation: "'have' đúng: cụm 'A number of + danh từ số nhiều' (= nhiều / một số) đóng vai trò lượng từ bổ nghĩa cho danh từ chính 'new safety rules' (số nhiều). Vì vậy động từ chia số nhiều; kết hợp 'been introduced' cần trợ động từ 'have' (hiện tại hoàn thành bị động).",
      choiceExplanations: [
        "'has' là trợ động từ số ít, chỉ dùng với 'The number of' chứ không dùng với 'A number of'.",
        "'have' đúng: trợ động từ số nhiều khớp với 'A number of new safety rules', tạo thì hiện tại hoàn thành bị động 'have been introduced'.",
        "'is' là động từ to be số ít, vừa sai hòa hợp số nhiều vừa sai ngữ pháp trước quá khứ phân từ 'been'.",
        "'was' là động từ to be quá khứ số ít, không đứng trước 'been' để tạo cấu trúc bị động chuẩn và sai số nhiều."
      ],
      tip: "Gặp 'A number of + N(số nhiều)' → nghĩ ngay tới 'Several + N(số nhiều)' để nhớ luôn chia động từ số nhiều.",
      grammarRule: "A number of + Plural N + Plural V"
    },
    3: {
      explanation: "'Much' đúng: trong cụm 'much of the budget', 'budget' đang được xem như một tổng thể/khối ngân sách số ít (đi với động từ số ít 'was allocated'). Lưu ý 'budget' vẫn có thể là danh từ đếm được trong các ngữ cảnh khác (vd. 'two annual budgets'), nhưng ở đây chỉ một phần lớn của tổng ngân sách nên phải chọn 'Much'.",
      answerExplanation: "'Much' đúng: trong cụm 'much of the budget', 'budget' đang được xem như một tổng thể/khối ngân sách số ít (đi với động từ số ít 'was allocated'). Lưu ý 'budget' vẫn có thể là danh từ đếm được trong các ngữ cảnh khác (vd. 'two annual budgets'), nhưng ở đây chỉ một phần lớn của tổng ngân sách nên phải chọn 'Much'.",
      choiceExplanations: [
        "'Many' chỉ đi với danh từ đếm được số nhiều (vd. 'many budgets', 'many items'), không hợp với danh từ số ít 'the budget' và động từ 'was'.",
        "'Several' luôn dùng cho số lượng đếm được số nhiều (vd. 'several departments'), mâu thuẫn với 'the budget' và 'was allocated'.",
        "'Much' đúng: lượng từ chỉ mức độ/phần lượng đi với danh từ được xem như một tổng thể/khối số ít ('much of the budget was allocated').",
        "'Few' mang nghĩa 'rất ít' và bắt buộc đi với danh từ đếm được số nhiều (vd. 'few employees'), không khớp với 'the budget' và 'was'."
      ],
      tip: "Nhiều danh từ có thể dùng cả hai cách tùy ngữ cảnh (như 'budget', 'experience', 'work'). Khi đi với 'of the + N(số ít) + was/is', ưu tiên 'Much' thay vì Many/Several/Few.",
      grammarRule: "Much of + the + Singular/Mass Noun + Singular V"
    }
  },
  'toeic-another-other-others': {
    0: {
      explanation: "'another' đúng: sau chỗ trống là danh từ đếm được số ít 'meeting' và phía trước không có mạo từ hay từ hạn định khác. 'another' mang nghĩa 'một ... khác nữa' và đứng trực tiếp trước danh từ đếm được số ít.",
      answerExplanation: "'another' đúng: sau chỗ trống là danh từ đếm được số ít 'meeting' và phía trước không có mạo từ hay từ hạn định khác. 'another' mang nghĩa 'một ... khác nữa' và đứng trực tiếp trước danh từ đếm được số ít.",
      choiceExplanations: [
        "'other' đứng trước danh từ số nhiều ('other meetings') hoặc danh từ không đếm được; muốn đi với danh từ số ít phải có mạo từ/từ hạn định trước đó (vd. 'the other meeting').",
        "'another' đúng: từ hạn định đi trực tiếp trước danh từ đếm được số ít 'meeting' (= một cuộc họp khác).",
        "'others' là đại từ số nhiều đứng một mình (đã bao hàm danh từ), không được đặt trước danh từ 'meeting'.",
        "'the others' cũng là đại từ số nhiều chỉ những cái/người còn lại xác định, không đứng trực tiếp trước danh từ 'meeting'."
      ],
      tip: "Công thức nhanh: another + N(số ít); other + N(số nhiều/không đếm được); others = other + N(số nhiều) đứng một mình.",
      grammarRule: "another + Singular Countable Noun"
    },
    1: {
      explanation: "'other' đúng: phía sau chỗ trống là danh từ số nhiều 'documents' và phía trước có 'all'. Từ hạn định 'other' đứng sau 'all' và trước danh từ số nhiều để chỉ 'tất cả những tài liệu khác'.",
      answerExplanation: "'other' đúng: phía sau chỗ trống là danh từ số nhiều 'documents' và phía trước có 'all'. Từ hạn định 'other' đứng sau 'all' và trước danh từ số nhiều để chỉ 'tất cả những tài liệu khác'.",
      choiceExplanations: [
        "'another' chỉ đi với danh từ đếm được số ít (vd. 'another document'), không dùng sau 'all' và trước 'documents' số nhiều.",
        "'other' đúng: tính từ/từ hạn định đứng giữa 'all' và danh từ số nhiều 'documents', mang nghĩa 'các tài liệu khác'.",
        "'others' là đại từ đứng một mình, không bao giờ đặt trực tiếp trước một danh từ khác như 'documents'.",
        "'one another' là đại từ tương hỗ mang nghĩa 'lẫn nhau' (vd. 'help one another'), sai cả từ loại lẫn vị trí trước danh từ."
      ],
      tip: "Đã có danh từ số nhiều đứng ngay sau chỗ trống (như 'documents') → loại ngay 'another' và 'others', ưu tiên 'other'.",
      grammarRule: "all + other + Plural Noun"
    },
    2: {
      explanation: "'others' đúng: chỗ trống đứng một mình làm chủ ngữ cho động từ 'paid' ở vế đối lập ('Some clients..., while _____ paid by check'). Cần đại từ số nhiều không xác định 'others' (tương đương 'other clients').",
      answerExplanation: "'others' đúng: chỗ trống đứng một mình làm chủ ngữ cho động từ 'paid' ở vế đối lập ('Some clients..., while _____ paid by check'). Cần đại từ số nhiều không xác định 'others' (tương đương 'other clients').",
      choiceExplanations: [
        "'other' là từ hạn định nên cần có danh từ đi sau (như 'other clients'), không thể đứng trơ một mình làm chủ ngữ.",
        "'another' chỉ thay cho một đối tượng số ít (thường diễn đạt một khách hàng khác nữa), không hợp đối xứng tự nhiên với 'Some clients' số nhiều.",
        "'others' đúng: đại từ số nhiều không xác định thay cho 'other clients', khớp cặp tương phản chuẩn 'Some..., while others...'.",
        "'the other' (số ít) chỉ đối tượng duy nhất còn lại trong hai cái/người; nếu nói toàn bộ số khách còn lại phải dùng 'the others'."
      ],
      tip: "Cặp tương phản thông dụng: 'Some + N(số nhiều) ..., while others ...' (một số ..., trong khi những người/cái khác ...).",
      grammarRule: "Some + Plural N, while others + V"
    }
  },
  'toeic-collective-and-uncountable-nouns': {
    0: {
      explanation: "'equipment' đúng: trong tiếng Anh, 'equipment' (thiết bị) là danh từ không đếm được, không có hình thái số nhiều '-s' và không đi với 'an' hay 'many'. Sau cụm 'Much of the old printing' bắt buộc dùng dạng nguyên thể 'equipment'.",
      answerExplanation: "'equipment' đúng: trong tiếng Anh, 'equipment' (thiết bị) là danh từ không đếm được, không có hình thái số nhiều '-s' và không đi với 'an' hay 'many'. Sau cụm 'Much of the old printing' bắt buộc dùng dạng nguyên thể 'equipment'.",
      choiceExplanations: [
        "'equipments' sai ngữ pháp vì danh từ không đếm được 'equipment' không bao giờ thêm '-s' để tạo số nhiều.",
        "'equipment' đúng: danh từ không đếm được nguyên thể, khớp hoàn toàn với từ chỉ lượng 'Much of' đứng đầu câu.",
        "'an equipment' sai vì không dùng mạo từ 'a/an' trực tiếp trước danh từ không đếm được (muốn đếm phải dùng 'a piece of equipment').",
        "'many equipment' sai kép: lặp lượng từ sau 'Much of' và 'many' chỉ dùng cho danh từ đếm được số nhiều."
      ],
      tip: "Nhóm danh từ không đếm được hay gặp trong TOEIC: equipment, furniture, information, advice, feedback, luggage, merchandise (không thêm '-s').",
      grammarRule: "much of + Uncountable Noun (no -s)"
    },
    1: {
      explanation: "'a great deal of' đúng: danh từ chính phía sau là 'feedback' (ý kiến phản hồi) — một danh từ không đếm được. Chỉ có 'a great deal of' mới đi được với danh từ không đếm được trong câu khẳng định.",
      answerExplanation: "'a great deal of' đúng: danh từ chính phía sau là 'feedback' (ý kiến phản hồi) — một danh từ không đếm được. Chỉ có 'a great deal of' mới đi được với danh từ không đếm được trong câu khẳng định.",
      choiceExplanations: [
        "'many' chỉ đi với danh từ đếm được số nhiều (vd. 'many comments'), không dùng với danh từ không đếm được 'feedback'.",
        "'a great deal of' đúng: cụm lượng từ mang nghĩa 'rất nhiều', chuyên dùng trước danh từ không đếm được như 'positive feedback'.",
        "'several' chỉ đi với danh từ đếm được số nhiều (vd. 'several suggestions'), không đi với 'feedback'.",
        "'a few' cũng chỉ đi với danh từ đếm được số nhiều (vd. 'a few notes'), sai với danh từ không đếm được 'feedback'."
      ],
      tip: "Đổi sang lượng từ tương ứng: 'feedback/information/time' (không đếm được) đi với 'much / a great deal of / a little' chứ không đi với many/several/a few.",
      grammarRule: "a great deal of + Uncountable Noun"
    },
    2: {
      explanation: "'merchandise' đúng: 'merchandise' (hàng hóa) là danh từ không đếm được nên không thêm '-s', không dùng 'a' hay 'many', và hòa hợp với động từ số ít 'is insured'.",
      answerExplanation: "'merchandise' đúng: 'merchandise' (hàng hóa) là danh từ không đếm được nên không thêm '-s', không dùng 'a' hay 'many', và hòa hợp với động từ số ít 'is insured'.",
      choiceExplanations: [
        "'merchandise' đúng: danh từ không đếm được dạng nguyên thể, khớp cả lượng từ 'All' lẫn động từ số ít 'is insured'.",
        "'merchandises' sai vì 'merchandise' không có dạng số nhiều '-s' trong tiếng Anh chuẩn.",
        "'a merchandise' sai vì không dùng mạo từ 'a' trước danh từ không đếm được (muốn chỉ một món dùng 'an item of merchandise').",
        "'many merchandise' sai vì 'many' bắt buộc đi với danh từ đếm được số nhiều."
      ],
      tip: "Thấy 'All ___ + is' ở câu về kho bãi/hàng hóa → nghĩ ngay đến danh từ không đếm được như 'merchandise' hoặc 'equipment'.",
      grammarRule: "All + Uncountable Noun + Singular V"
    }
  },
  'toeic-causative-verbs': {
    1: {
      explanation: "'repaired' đúng: câu dùng cấu trúc sai khiến bị động 'have + tân ngữ chỉ vật + V3/ed' (có cái gì được ai đó làm cho). Trong câu, 'the office copier' là vật chịu tác động sửa chữa chứ không tự sửa được, nên phải chọn quá khứ phân từ 'repaired'.",
      answerExplanation: "'repaired' đúng: câu dùng cấu trúc sai khiến bị động 'have + tân ngữ chỉ vật + V3/ed' (có cái gì được ai đó làm cho). Trong câu, 'the office copier' là vật chịu tác động sửa chữa chứ không tự sửa được, nên phải chọn quá khứ phân từ 'repaired'.",
      choiceExplanations: [
        "'repair' (V0) dùng trong mẫu sai khiến chủ động 'have + người + V0' (nhờ ai làm gì), sai khi tân ngữ là máy photocopy.",
        "'to repair' (to-infinitive) không đứng sau 'have + vật' trong thể sai khiến (mẫu 'get + người + to V' mới dùng 'to V').",
        "'repairing' (V-ing) diễn tả hành động đang diễn ra chủ động, không hợp với ý máy photocopy cần được sửa chữa.",
        "'repaired' đúng: quá khứ phân từ (V3/ed) hoàn chỉnh thể sai khiến bị động 'have + the office copier (vật) + repaired (V3/ed)'."
      ],
      tip: "Phân vai nhanh với 'have' sai khiến: 'have + vật + V3/ed' (bị động: cho cái gì được sửa/in/gửi); 'have + người + V0' (chủ động: nhờ ai làm gì).",
      grammarRule: "have + Thing (Object) + V3/ed"
    },
    2: {
      explanation: "'to confirm' đúng: cấu trúc sai khiến/thuyết phục với 'get' khi tân ngữ là người hoặc bên thực hiện ('the vendor') tuân theo mẫu 'get + người/bên + to-infinitive' (= thuyết phục/nhờ ai làm gì).",
      answerExplanation: "'to confirm' đúng: cấu trúc sai khiến/thuyết phục với 'get' khi tân ngữ là người hoặc bên thực hiện ('the vendor') tuân theo mẫu 'get + người/bên + to-infinitive' (= thuyết phục/nhờ ai làm gì).",
      choiceExplanations: [
        "'confirm' (V0 không 'to') đi với 'have/make/let + người', không dùng sau 'get + người'.",
        "'to confirm' đúng: hoàn chỉnh cấu trúc chủ động 'get + the vendor (bên thực hiện) + to confirm [to V]'.",
        "'confirmed' (V3/ed) dùng trong mẫu sai khiến bị động 'get + vật + V3/ed' (vd. 'get the schedule confirmed'), sai khi đứng sau tác nhân 'the vendor'.",
        "'confirming' (V-ing) không chuẩn trong mẫu thuyết phục ai hoàn thành một việc cụ thể sau 'got the vendor'."
      ],
      tip: "Nhớ cặp đối lập: 'have + người + V0' (không 'to'), còn 'get + người + to V' (bắt buộc có 'to').",
      grammarRule: "get + Person/Party + to-infinitive"
    }
  },
  'toeic-used-to-forms': {
    0: {
      explanation: "'working' đúng: phía trước chỗ trống có 'is used to' (cấu trúc 'be used to' = đã quen với việc gì). Ở đây 'to' là giới từ chứ không phải dấu hiệu nguyên mẫu, nên động từ theo sau bắt buộc ở dạng danh động từ V-ing.",
      answerExplanation: "'working' đúng: phía trước chỗ trống có 'is used to' (cấu trúc 'be used to' = đã quen với việc gì). Ở đây 'to' là giới từ chứ không phải dấu hiệu nguyên mẫu, nên động từ theo sau bắt buộc ở dạng danh động từ V-ing.",
      choiceExplanations: [
        "'work' (V0) chỉ đúng sau 'used to' khi KHÔNG có 'be/get' phía trước (nói về thói quen trong quá khứ: 'used to work').",
        "'worked' (V2/V3) không thể đứng sau giới từ 'to' trong cụm 'be used to'.",
        "'working' đúng: danh động từ (V-ing) theo sau giới từ 'to' trong cấu trúc 'be used to + V-ing' (= quen làm việc với khách quốc tế).",
        "'works' là động từ chia hiện tại đơn ngôi thứ ba, sai ngữ pháp sau giới từ 'to'."
      ],
      tip: "Kiểm tra ngay trước 'used to': có 'be/get' (quen với) → V-ing / N; không có 'be/get' (đã từng) → V0.",
      grammarRule: "be/get used to + V-ing/Noun"
    },
    1: {
      explanation: "'rent' đúng: trong câu không có 'be' hay 'get' đứng trước 'used to', nên đây là cấu trúc diễn tả thói quen/trạng thái trong quá khứ ('đã từng thuê'). Theo sau 'used to' trong trường hợp này là động từ nguyên mẫu không 'to' (V0).",
      answerExplanation: "'rent' đúng: trong câu không có 'be' hay 'get' đứng trước 'used to', nên đây là cấu trúc diễn tả thói quen/trạng thái trong quá khứ ('đã từng thuê'). Theo sau 'used to' trong trường hợp này là động từ nguyên mẫu không 'to' (V0).",
      choiceExplanations: [
        "'rent' đúng: động từ nguyên mẫu V0 hoàn chỉnh cấu trúc 'S + used to + V0' (= trước đây công ty từng thuê một kho nhỏ hơn).",
        "'renting' (V-ing) chỉ dùng khi có 'be/get' phía trước ('is used to renting'), không dùng trực tiếp sau 'The company used to'.",
        "'rented' (V2/V3) sai dạng động từ vì sau 'used to' luôn là nguyên mẫu V0.",
        "'rents' (V-s) là dạng chia thì hiện tại đơn, không đứng sau 'to' trong 'used to'."
      ],
      tip: "Chủ ngữ + 'used to' đứng độc lập (không có be/get) → luôn chọn động từ nguyên mẫu V0 để nói về điều đã từng xảy ra.",
      grammarRule: "S + used to + V0 (past habit/state)"
    }
  },
  'toeic-verb-preposition-collocations': {
    0: {
      explanation: "'with' đúng: trong tiếng Anh thương mại chuẩn (cả Anh–Anh và Anh–Mỹ), động từ 'comply' (tuân thủ) luôn kết hợp với giới từ cố định 'with' trước danh từ chỉ tiêu chuẩn, luật lệ hoặc quy định ('comply with our quality standards').",
      answerExplanation: "'with' đúng: trong tiếng Anh thương mại chuẩn (cả Anh–Anh và Anh–Mỹ), động từ 'comply' (tuân thủ) luôn kết hợp với giới từ cố định 'with' trước danh từ chỉ tiêu chuẩn, luật lệ hoặc quy định ('comply with our quality standards').",
      choiceExplanations: [
        "'to' là giới từ đi với các động từ đồng nghĩa như 'adhere to' hoặc 'conform to', không đi sau 'comply'.",
        "'with' đúng: cụm động từ + giới từ cố định 'comply with' (= tuân thủ các tiêu chuẩn chất lượng).",
        "'for' không kết hợp với 'comply' trong tiếng Anh chuẩn (dễ nhầm với cụm 'account for' hoặc 'apply for').",
        "'on' không đi sau 'comply' (dễ nhầm với 'rely on' hoặc 'depend on')."
      ],
      tip: "Phân biệt bộ 3 động từ 'tuân thủ': comply WITH / adhere TO / abide BY (dễ bị trộn giới từ trong đề thi).",
      grammarRule: "comply with + Noun"
    },
    1: {
      explanation: "'from' đúng: động từ 'refrain' (kiềm chế, tránh làm gì) luôn đi kèm giới từ cố định 'from' và danh động từ V-ing ('refrain from smoking'). Đây là cấu trúc rất phổ biến trong biển báo và thông báo nội quy.",
      answerExplanation: "'from' đúng: động từ 'refrain' (kiềm chế, tránh làm gì) luôn đi kèm giới từ cố định 'from' và danh động từ V-ing ('refrain from smoking'). Đây là cấu trúc rất phổ biến trong biển báo và thông báo nội quy.",
      choiceExplanations: [
        "'of' không kết hợp với 'refrain' (thường gặp trong 'consist of' hoặc 'approve of').",
        "'to' không dùng sau 'refrain' để dẫn V-ing chỉ hành động cần tránh.",
        "'from' đúng: cụm cố định 'refrain from + V-ing' (= vui lòng không hút thuốc gần lối thoát hiểm).",
        "'with' không kết hợp với 'refrain' trong cấu trúc cấm hoặc hạn chế hành động."
      ],
      tip: "Nhớ nhóm động từ mang nghĩa ngăn/tránh đều đi với 'from + V-ing': refrain from, prevent/keep/stop someone from.",
      grammarRule: "refrain from + V-ing"
    },
    2: {
      explanation: "'to' đúng: động từ 'adhere' (tuân thủ chặt chẽ, bám sát) luôn đi với giới từ cố định 'to' trước danh từ chỉ quy tắc, chính sách hoặc quy định ('adhere to the dress code').",
      answerExplanation: "'to' đúng: động từ 'adhere' (tuân thủ chặt chẽ, bám sát) luôn đi với giới từ cố định 'to' trước danh từ chỉ quy tắc, chính sách hoặc quy định ('adhere to the dress code').",
      choiceExplanations: [
        "'with' là giới từ của 'comply with', không dùng sau 'adhere'.",
        "'to' đúng: cụm cố định 'adhere to' (= tuân thủ chặt chẽ quy định trang phục).",
        "'for' không đi với 'adhere' trong nghĩa tuân thủ quy định.",
        "'by' là giới từ của 'abide by', không dùng sau 'adhere'."
      ],
      tip: "Đặt cạnh nhau để khỏi nhầm: comply WITH = adhere TO = conform TO = abide BY.",
      grammarRule: "adhere to + Noun"
    }
  },
  'toeic-intransitive-active-verbs': {
    0: {
      explanation: "'occurred' đúng: 'occur' (xảy ra) là nội động từ (không có tân ngữ trực tiếp) nên không thể chia ở thể bị động. Kết hợp với dấu hiệu thời gian quá khứ 'yesterday's storm', ta chọn dạng quá khứ đơn chủ động 'occurred'.",
      answerExplanation: "'occurred' đúng: 'occur' (xảy ra) là nội động từ (không có tân ngữ trực tiếp) nên không thể chia ở thể bị động. Kết hợp với dấu hiệu thời gian quá khứ 'yesterday's storm', ta chọn dạng quá khứ đơn chủ động 'occurred'.",
      choiceExplanations: [
        "'occurred' đúng: thì quá khứ đơn chủ động của nội động từ 'occur', khớp mốc thời gian trong cơn bão hôm qua.",
        "'was occurred' sai ngữ pháp vì nội động từ 'occur' không bao giờ chuyển sang thể bị động.",
        "'is occurred' sai kép: vừa dùng sai thể bị động với nội động từ, vừa lệch thì so với 'yesterday's storm'.",
        "'has been occurred' sai cả thể bị động với nội động từ lẫn sự không phù hợp với mốc quá khứ xác định hôm qua."
      ],
      tip: "Các nội động từ chỉ việc xảy ra (occur, happen, take place, arise) không bao giờ dùng ở thể bị động.",
      grammarRule: "Intransitive Verb (occur): active voice only"
    },
    2: {
      explanation: "'arrived' đúng: 'arrive' (đến nơi) là nội động từ nên không dùng ở dạng bị động thông thường trong ngữ cảnh câu hỏi này. Dấu hiệu 'twenty minutes ago' xác định rõ thì quá khứ đơn chủ động 'arrived'.",
      answerExplanation: "'arrived' đúng: 'arrive' (đến nơi) là nội động từ nên không dùng ở dạng bị động thông thường trong ngữ cảnh câu hỏi này. Dấu hiệu 'twenty minutes ago' xác định rõ thì quá khứ đơn chủ động 'arrived'.",
      choiceExplanations: [
        "'was arrived' sai vì 'arrive' là nội động từ, không chia bị động 'be + V3/ed' trong tiếng Anh hiện đại.",
        "'arrived' đúng: thì quá khứ đơn chủ động phù hợp với chủ ngữ 'The keynote speaker' và mốc 'twenty minutes ago'.",
        "'is arrived' sai trong tiếng Anh hiện đại vì 'arrive' không dùng cấu trúc bị động thông thường để diễn tả việc đến khách sạn.",
        "'has been arrived' sai kép: vừa sai bị động với nội động từ vừa không đi với mốc quá khứ xác định 'twenty minutes ago'."
      ],
      tip: "Động từ di chuyển/xuất hiện phổ biến như 'arrive, appear, disappear, depart' trong câu thông thường luôn chia chủ động.",
      grammarRule: "Intransitive Verb (arrive): active voice only"
    },
    3: {
      explanation: "'consists' đúng: cụm 'consist of' (bao gồm, cấu thành từ) là nội động từ/cụm động từ chủ động, không chia bị động. Khi diễn tả thành phần cấu tạo của một tập thể thống nhất như 'The committee', động từ thường dùng số ít 'consists' (lưu ý thêm: một số danh từ tập hợp như 'committee' có thể chia số nhiều trong một vài ngữ cảnh Anh–Anh khi nhấn mạnh từng thành viên riêng lẻ).",
      answerExplanation: "'consists' đúng: cụm 'consist of' (bao gồm, cấu thành từ) là nội động từ/cụm động từ chủ động, không chia bị động. Khi diễn tả thành phần cấu tạo của một tập thể thống nhất như 'The committee', động từ thường dùng số ít 'consists' (lưu ý thêm: một số danh từ tập hợp như 'committee' có thể chia số nhiều trong một vài ngữ cảnh Anh–Anh khi nhấn mạnh từng thành viên riêng lẻ).",
      choiceExplanations: [
        "'is consisted' sai vì 'consist of' không bao giờ dùng ở thể bị động (khác với 'be composed of' hoặc 'be made up of').",
        "'consists' đúng: thể chủ động số ít, diễn tả hội đồng được cấu thành từ năm trưởng phòng.",
        "'was consisted' sai ngữ pháp vì 'consist of' không có dạng bị động.",
        "'consist' là dạng số nhiều, không ưu tiên khi nói về thành phần cấu tạo tổng thể của 'The committee' trong văn phong chuẩn TOEIC và Anh–Mỹ (dù Anh–Anh đôi khi dùng số nhiều với danh từ tập hợp trong ngữ cảnh nhấn mạnh cá nhân)."
      ],
      tip: "So sánh cấu trúc đồng nghĩa: 'consist of' (luôn chủ động), đối lập với 'be composed of / be made up of' (dùng bị động).",
      grammarRule: "consist of (active, usually singular for collective body composition)"
    },
    4: {
      explanation: "'appeared' đúng: 'appear' (xuất hiện) là nội động từ nên không có tân ngữ trực tiếp và không chia ở thể bị động. Do đó mọi phương án có 'be + appeared' đều sai ngữ pháp bất kể chủ ngữ số nhiều 'Several minor errors'.",
      answerExplanation: "'appeared' đúng: 'appear' (xuất hiện) là nội động từ nên không có tân ngữ trực tiếp và không chia ở thể bị động. Do đó mọi phương án có 'be + appeared' đều sai ngữ pháp bất kể chủ ngữ số nhiều 'Several minor errors'.",
      choiceExplanations: [
        "'were appeared' sai ngữ pháp vì nội động từ 'appear' không thể chuyển sang thể bị động.",
        "'appeared' đúng: thì quá khứ đơn chủ động phù hợp với ý các lỗi nhỏ đã xuất hiện trong ấn phẩm in.",
        "'are appeared' sai kép: vừa dùng thể bị động với nội động từ 'appear' vừa lệch thì so với ngữ cảnh đã in ấn.",
        "'have been appeared' sai ngữ pháp vì nội động từ 'appear' không dùng dạng bị động hoàn thành."
      ],
      tip: "Nhóm nội động từ chỉ việc xảy ra/xuất hiện (occur, happen, take place, appear, disappear) luôn chia ở thể chủ động.",
      grammarRule: "Intransitive Verb (appear): active voice only"
    }
  },
  'toeic-gerund-vs-infinitive-pairs': {
    0: {
      explanation: "'to return' đúng: câu là lời nhắc nhở lịch sự ('Please remember...') về một việc CẦN LÀM ngay sau đó (trả lại thẻ an ninh ở quầy lễ tân). Khi diễn tả việc nhớ phải làm điều gì chưa xảy ra, dùng 'remember + to-infinitive'.",
      answerExplanation: "'to return' đúng: câu là lời nhắc nhở lịch sự ('Please remember...') về một việc CẦN LÀM ngay sau đó (trả lại thẻ an ninh ở quầy lễ tân). Khi diễn tả việc nhớ phải làm điều gì chưa xảy ra, dùng 'remember + to-infinitive'.",
      choiceExplanations: [
        "'return' (V0 không 'to') sai cấu trúc vì động từ 'remember' cần 'to V' hoặc 'V-ing' theo sau chứ không đi với V0.",
        "'to return' đúng: 'remember to V' diễn tả việc nhớ thực hiện một nhiệm vụ sắp tới/cần làm.",
        "'returning' (V-ing) dùng khi hồi tưởng lại một việc ĐÃ làm trong quá khứ (vd. 'I remember returning it yesterday'), không hợp với câu mệnh lệnh nhắc nhở 'Please remember...'.",
        "'returned' (V2/V3) không thể đứng trực tiếp sau 'remember' như dạng bổ ngữ động từ."
      ],
      tip: "Phân biệt nhanh: 'remember + to V' = nhớ phải làm (chưa làm); 'remember + V-ing' = nhớ đã làm (đã xảy ra rồi).",
      grammarRule: "remember + to V (future obligation/reminder)"
    },
    1: {
      explanation: "'to inform' đúng: trong câu có thì hiện tại 'We regret' mở đầu một thông báo từ chối chính thức ('that your application was not selected'). Mẫu 'regret to inform' là công thức lịch sự cố định dùng khi người viết lấy làm tiếc phải báo tin không vui ngay tại thời điểm này; ngược lại, 'regret informing' dùng để hối tiếc về một lần đã thông báo trước đó (cần bối cảnh quá khứ/đính chính rõ ràng).",
      answerExplanation: "'to inform' đúng: trong câu có thì hiện tại 'We regret' mở đầu một thông báo từ chối chính thức ('that your application was not selected'). Mẫu 'regret to inform' là công thức lịch sự cố định dùng khi người viết lấy làm tiếc phải báo tin không vui ngay tại thời điểm này; ngược lại, 'regret informing' dùng để hối tiếc về một lần đã thông báo trước đó (cần bối cảnh quá khứ/đính chính rõ ràng).",
      choiceExplanations: [
        "'inform' (V0 không 'to') sai ngữ pháp vì sau 'regret' không dùng động từ nguyên mẫu trần.",
        "'informing' (V-ing) mang nghĩa hối tiếc về hành động thông báo ĐÃ thực hiện trước đó (vd. 'We regret informing you last week in error'); ngữ cảnh thư từ chối hiện tại không có dấu hiệu quá khứ hay đính chính nào như vậy.",
        "'to inform' đúng: công thức lịch sự 'regret to inform/announce/tell' dùng khi bắt đầu thông báo một tin không vui ở hiện tại.",
        "'informed' (V2/V3) sai dạng động từ, không dùng trực tiếp sau 'regret'."
      ],
      tip: "Tách bạch rõ ngữ cảnh: 'regret + to inform/tell/announce' = lấy làm tiếc khi thông báo tin xấu lúc này; 'regret + V-ing' = hối tiếc vì việc đã làm trước đó.",
      grammarRule: "regret + to inform (delivering bad news now)"
    },
    4: {
      explanation: "'using' đúng: cấu trúc 'stop + V-ing' mang nghĩa ngừng hẳn một hành động đang làm hoặc một thói quen ('stopped using plastic bags' = đã ngừng sử dụng túi nhựa từ năm ngoái). Ngược lại, 'stop + to V' mang nghĩa dừng việc khác lại để làm việc mới (chưa hợp ngữ cảnh).",
      answerExplanation: "'using' đúng: cấu trúc 'stop + V-ing' mang nghĩa ngừng hẳn một hành động đang làm hoặc một thói quen ('stopped using plastic bags' = đã ngừng sử dụng túi nhựa từ năm ngoái). Ngược lại, 'stop + to V' mang nghĩa dừng việc khác lại để làm việc mới (chưa hợp ngữ cảnh).",
      choiceExplanations: [
        "'use' (V0 không 'to') sai cấu trúc vì động từ 'stop' không đi trực tiếp với động từ nguyên mẫu trần.",
        "'using' đúng: 'stop + V-ing' diễn tả nhà máy đã chấm dứt việc dùng túi nhựa từ năm ngoái.",
        "'to use' (to V) mang nghĩa 'dừng lại để bắt đầu dùng túi nhựa', ngược logic bảo vệ môi trường/cắt giảm túi nhựa.",
        "'used' (V2/V3) không thể đứng trực tiếp sau 'stopped' làm bổ ngữ động từ."
      ],
      tip: "Phân biệt nhanh: 'stop + V-ing' = bỏ hẳn thói quen/ngừng việc đang làm; 'stop + to V' = tạm dừng việc đang làm để làm việc khác.",
      grammarRule: "stop + V-ing (quit doing something)"
    }
  },
  'toeic-passive-reporting-verbs': {
    1: {
      explanation: "'to reach' đúng: câu sử dụng cấu trúc bị động với động từ tường thuật/dự báo 'S + be + projected + to V' (= được dự kiến/dự báo sẽ đạt mức nào đó). Sau 'is projected' bắt buộc dùng động từ nguyên mẫu có 'to'.",
      answerExplanation: "'to reach' đúng: câu sử dụng cấu trúc bị động với động từ tường thuật/dự báo 'S + be + projected + to V' (= được dự kiến/dự báo sẽ đạt mức nào đó). Sau 'is projected' bắt buộc dùng động từ nguyên mẫu có 'to'.",
      choiceExplanations: [
        "'reach' (V0 không 'to') sai ngữ pháp sau dạng bị động 'is projected'.",
        "'to reach' đúng: hoàn chỉnh cấu trúc chuẩn 'be projected + to V' (= doanh thu thường niên được dự báo sẽ đạt 12 triệu USD năm nay).",
        "'reaching' (V-ing) không dùng sau 'be projected' trong cấu trúc dự báo.",
        "'reached' (V3/ed) không thể đi trực tiếp ngay sau một phân từ bị động 'projected' mà không có cấu trúc phù hợp."
      ],
      tip: "Cấu trúc bị động dự báo hay ra đề TOEIC: S + be + expected / projected / scheduled / anticipated + to V.",
      grammarRule: "S + be + projected + to V"
    },
    3: {
      explanation: "'estimated' đúng: câu dùng cấu trúc bị động với chủ ngữ giả 'It is + V3/ed + that + mệnh đề' (= Người ta ước tính rằng...). Sau 'It is' đứng trước mệnh đề 'that over 1,000 attendees will join online', cần quá khứ phân từ 'estimated'.",
      answerExplanation: "'estimated' đúng: câu dùng cấu trúc bị động với chủ ngữ giả 'It is + V3/ed + that + mệnh đề' (= Người ta ước tính rằng...). Sau 'It is' đứng trước mệnh đề 'that over 1,000 attendees will join online', cần quá khứ phân từ 'estimated'.",
      choiceExplanations: [
        "'estimate' (V0) sai dạng vì sau động từ to be 'is' không dùng nguyên mẫu trần.",
        "'estimating' (V-ing) tạo thể chủ động tiếp diễn; chủ ngữ giả 'It' không tự thực hiện hành động ước tính.",
        "'estimated' đúng: quá khứ phân từ (V3/ed) hoàn chỉnh mẫu bị động tường thuật 'It is estimated that...'.",
        "'estimates' (V-s) là động từ chia thì hiện tại đơn, không đứng sau 'is'."
      ],
      tip: "Gặp mẫu đầu câu 'It is ___ that + S + V' để nêu nhận định/dự báo chung → chọn quá khứ phân từ V3/ed (estimated, expected, reported, believed).",
      grammarRule: "It is + V3/ed (estimated/reported/expected) + that + Clause"
    }
  },
  'toeic-time-prepositions-by-until': {
    0: {
      explanation: "'by' đúng: động từ 'must be completed' nhấn mạnh việc hoàn tất trước hoặc chậm nhất vào ngày 15/10 (hạn chót/deadline). Tiếng Anh dùng 'by' để đánh dấu hạn cuối hoàn thành một hành động.",
      answerExplanation: "'by' đúng: động từ 'must be completed' nhấn mạnh việc hoàn tất trước hoặc chậm nhất vào ngày 15/10 (hạn chót/deadline). Tiếng Anh dùng 'by' để đánh dấu hạn cuối hoàn thành một hành động.",
      choiceExplanations: [
        "'until' diễn tả trạng thái/hành động kéo dài liên tục đến một mốc thời gian (vd. 'stay open until October 15'), không dùng để đặt hạn hoàn tất việc đăng ký.",
        "'by' đúng: giới từ chỉ hạn chót (= chậm nhất là vào ngày 15/10), khớp chuẩn với 'must be completed'.",
        "'while' là liên từ cần theo sau bởi mệnh đề (S + V) hoặc V-ing, không đi với mốc ngày 'October 15'.",
        "'during' đi với một danh từ chỉ khoảng thời gian/sự kiện (vd. 'during October'), không dùng trước mốc ngày cụ thể."
      ],
      tip: "Hành động hoàn tất tại hạn chót (complete, submit, finish) → BY; trạng thái kéo dài liên tục (stay, wait, remain) → UNTIL.",
      grammarRule: "by + deadline date/time"
    },
    1: {
      explanation: "'until' đúng: cụm động từ 'will stay closed' diễn tả một trạng thái (đóng cửa) được DUY TRÌ liên tục cho tới mốc thời gian thứ Hai tuần sau. Do đó cần giới từ 'until' (= cho đến tận khi).",
      answerExplanation: "'until' đúng: cụm động từ 'will stay closed' diễn tả một trạng thái (đóng cửa) được DUY TRÌ liên tục cho tới mốc thời gian thứ Hai tuần sau. Do đó cần giới từ 'until' (= cho đến tận khi).",
      choiceExplanations: [
        "'by' dùng cho hạn chót hoàn tất một hành động (vd. 'reopen by Monday'), không nhấn mạnh việc duy trì trạng thái đóng cửa liên tục.",
        "'until' đúng: chỉ sự tiếp diễn không gián đoạn của trạng thái 'stay closed' tới hết thời điểm thứ Hai tới.",
        "'for' phải đi với khoảng độ dài thời gian (vd. 'for three days'), không đứng trước mốc thời điểm 'next Monday'.",
        "'within' cũng đi với khoảng độ dài thời gian (vd. 'within a week'), không dùng trước mốc thời điểm 'next Monday'."
      ],
      tip: "Nhìn động từ trước mốc thời gian: 'stay/remain/last/wait' → UNTIL; 'for/within' chỉ đi với khoảng độ dài (3 days, 2 hours).",
      grammarRule: "stay/remain + state + until + point in time"
    }
  },
  'toeic-so-such-too-enough': {
    0: {
      explanation: "'so' đúng: ngay sau chỗ trống chỉ có tính từ 'informative' (không kèm danh từ) và phía sau có mệnh đề kết quả mở đầu bằng 'that'. Công thức đúng là 'so + tính từ/trạng từ + that + mệnh đề'.",
      answerExplanation: "'so' đúng: ngay sau chỗ trống chỉ có tính từ 'informative' (không kèm danh từ) và phía sau có mệnh đề kết quả mở đầu bằng 'that'. Công thức đúng là 'so + tính từ/trạng từ + that + mệnh đề'.",
      choiceExplanations: [
        "'such' cần một cụm danh từ theo sau (vd. 'such an informative presentation that...'), không đứng trực tiếp trước tính từ đơn lẻ 'informative'.",
        "'so' đúng: hoàn chỉnh cấu trúc chỉ kết quả 'so + informative (adj) + that everyone took notes'.",
        "'too' đi với 'to V' ('too ... to V' mang nghĩa quá ... đến nỗi không thể), không ghép với mệnh đề 'that'.",
        "'very' chỉ nhấn mạnh mức độ thông thường, không kết hợp với mệnh đề hệ quả 'that everyone took notes'."
      ],
      tip: "So sánh nhanh với 'that': so + adj/adv + that; such + (a/an) + adj + N + that.",
      grammarRule: "so + Adjective/Adverb + that + Clause"
    },
    1: {
      explanation: "'such' đúng: ngay sau chỗ trống là một cụm danh từ đầy đủ có mạo từ 'a complex issue' và phía sau là mệnh đề kết quả 'that we hired a consultant'. Công thức chuẩn là 'such + a/an + tính từ + danh từ số ít + that'.",
      answerExplanation: "'such' đúng: ngay sau chỗ trống là một cụm danh từ đầy đủ có mạo từ 'a complex issue' và phía sau là mệnh đề kết quả 'that we hired a consultant'. Công thức chuẩn là 'such + a/an + tính từ + danh từ số ít + that'.",
      choiceExplanations: [
        "'so' đứng trực tiếp trước tính từ hoặc trạng từ đơn lẻ (vd. 'so complex that...'), không đứng trước cụm 'a complex issue' theo trật tự thông thường.",
        "'such' đúng: hoàn chỉnh mẫu 'such + a complex issue (cụm danh từ) + that we hired a consultant'.",
        "'too' đi với 'to V' để chỉ mức độ quá mức gây trở ngại, không đi với mệnh đề hệ quả 'that'.",
        "'enough' luôn đứng SAU tính từ (vd. 'complex enough') hoặc trước danh từ không có mạo từ theo kiểu này, không đứng trước 'a complex issue'."
      ],
      tip: "Nhìn ngay sau chỗ trống: thấy 'a/an + adj + N' (cụm danh từ) + 'that' → chọn ngay 'such'.",
      grammarRule: "such + a/an + Adjective + Noun + that + Clause"
    }
  },
  'toeic-adjective-preposition-collocations': {
    0: {
      explanation: "'to' đúng: tính từ 'subject' trong cấu trúc 'be subject to + danh từ' mang nghĩa 'tùy thuộc vào / chịu ảnh hưởng bởi / có thể thay đổi theo'. Đây là cụm cố định rất quen thuộc trong lịch trình và điều khoản hợp đồng.",
      answerExplanation: "'to' đúng: tính từ 'subject' trong cấu trúc 'be subject to + danh từ' mang nghĩa 'tùy thuộc vào / chịu ảnh hưởng bởi / có thể thay đổi theo'. Đây là cụm cố định rất quen thuộc trong lịch trình và điều khoản hợp đồng.",
      choiceExplanations: [
        "'for' không kết hợp với 'subject' (thường gặp trong 'responsible for' hoặc 'eligible for').",
        "'with' không dùng sau 'be subject' (thường gặp trong 'familiar with' hoặc 'consistent with').",
        "'to' đúng: cụm cố định 'be subject to weather conditions' (= lịch trình đi lại tùy thuộc vào thời tiết).",
        "'of' không kết hợp với 'subject' (thường gặp trong 'capable of' hoặc 'aware of')."
      ],
      tip: "Nhớ cụm điều khoản hay gặp trong TOEIC: 'be subject to change / approval / weather conditions'.",
      grammarRule: "be subject to + Noun"
    },
    1: {
      explanation: "'with' đúng: để diễn tả việc ai đó quen thuộc, nắm vững kiến thức hoặc kỹ năng về một công cụ/chủ đề ('accounting software'), tiếng Anh dùng cụm cố định 'be familiar with + thứ gì'.",
      answerExplanation: "'with' đúng: để diễn tả việc ai đó quen thuộc, nắm vững kiến thức hoặc kỹ năng về một công cụ/chủ đề ('accounting software'), tiếng Anh dùng cụm cố định 'be familiar with + thứ gì'.",
      choiceExplanations: [
        "'to' dùng trong cấu trúc đảo ngược chủ ngữ 'something is familiar to someone' (= cái gì đó quen thuộc đối với ai), không khớp khi chủ ngữ là người 'Applicants'.",
        "'with' đúng: 'be familiar with + phần mềm/kỹ năng' (= ứng viên nên thành thạo phần mềm kế toán).",
        "'for' không kết hợp với 'familiar' trong nghĩa thành thạo kỹ năng.",
        "'at' thường đi với 'good at' hoặc 'skilled at', không đi với 'familiar'."
      ],
      tip: "Phân biệt chủ ngữ với 'familiar': NGƯỜI + be familiar WITH + vật/kỹ năng; VẬT + be familiar TO + người.",
      grammarRule: "Person + be familiar with + Noun"
    }
  },
  'toeic-make-keep-find-object-adj': {
    0: {
      explanation: "'efficient' đúng: cấu trúc 'make + tân ngữ (report writing) + (much more) + tính từ' diễn tả việc làm cho quy trình trở nên hiệu quả hơn nhiều. Cụm trạng từ so sánh 'much more' bổ nghĩa cho tính từ dài ở bậc so sánh hơn nên cần tính từ 'efficient'.",
      answerExplanation: "'efficient' đúng: cấu trúc 'make + tân ngữ (report writing) + (much more) + tính từ' diễn tả việc làm cho quy trình trở nên hiệu quả hơn nhiều. Cụm trạng từ so sánh 'much more' bổ nghĩa cho tính từ dài ở bậc so sánh hơn nên cần tính từ 'efficient'.",
      choiceExplanations: [
        "'efficiency' là danh từ (hiệu suất), không đi sau 'much more' để đóng vai trò bổ ngữ tính chất sau 'make + O'.",
        "'efficient' đúng: tính từ tạo cụm so sánh hơn 'much more efficient' (= hiệu quả hơn nhiều) trong cấu trúc 'make + O + Adj'.",
        "'efficiently' là trạng từ bổ nghĩa cho động từ thường, không dùng làm bổ ngữ tính chất cho cụm danh động từ 'report writing' sau 'make'.",
        "'efficiencies' là danh từ số nhiều, sai từ loại và không thể đi sau 'much more' trong cấu trúc 'make + O + Adj'."
      ],
      tip: "Cấu trúc 'make + O + (much more) + Adj': 'much more' báo hiệu cần tính từ dài dạng gốc (không phải danh từ hay trạng từ).",
      grammarRule: "make + Object + much more + Adjective"
    },
    1: {
      explanation: "'clean' đúng: câu sử dụng cấu trúc 'keep + tân ngữ (their workstations) + tính từ' để mô tả trạng thái cần duy trì của sự vật. Do đó chỗ trống cần tính từ 'clean' (sạch sẽ), không dùng trạng từ hay danh từ.",
      answerExplanation: "'clean' đúng: câu sử dụng cấu trúc 'keep + tân ngữ (their workstations) + tính từ' để mô tả trạng thái cần duy trì của sự vật. Do đó chỗ trống cần tính từ 'clean' (sạch sẽ), không dùng trạng từ hay danh từ.",
      choiceExplanations: [
        "'clean' đúng: tính từ bổ nghĩa cho tân ngữ 'their workstations' trong cấu trúc 'keep + O + Adj'.",
        "'cleanly' là trạng từ (mang nghĩa một cách gọn gàng/dứt khoát, vd. 'cut cleanly'), không phải tính từ nên không dùng để mô tả trạng thái của bàn làm việc sau 'keep + O'.",
        "'cleanliness' là danh từ (sự sạch sẽ), sai chức năng bổ ngữ tính chất sau 'keep their workstations'.",
        "'cleaner of' sai ngữ pháp vì 'cleaner' là dạng so sánh hơn/danh từ người dọn dẹp và 'of' ở cuối câu không có tân ngữ."
      ],
      tip: "Với các động từ 'keep / make / find / leave + O + ___' chỉ trạng thái của tân ngữ → chọn tính từ (clean, quiet, open), tránh nhầm trạng từ đuôi '-ly'.",
      grammarRule: "keep + Object + Adjective"
    },
    2: {
      explanation: "'helpful' đúng: cấu trúc 'find + tân ngữ (the onboarding checklist) + (trạng từ mức độ) + tính từ' diễn tả đánh giá/cảm nhận về một vật. Trạng từ 'extremely' chỉ bổ nghĩa mức độ, nên từ loại chính cần điền là tính từ 'helpful'.",
      answerExplanation: "'helpful' đúng: cấu trúc 'find + tân ngữ (the onboarding checklist) + (trạng từ mức độ) + tính từ' diễn tả đánh giá/cảm nhận về một vật. Trạng từ 'extremely' chỉ bổ nghĩa mức độ, nên từ loại chính cần điền là tính từ 'helpful'.",
      choiceExplanations: [
        "'help' là động từ hoặc danh từ, không đóng vai trò tính từ mô tả danh sách hướng dẫn sau 'found + O + extremely'.",
        "'helpful' đúng: tính từ hoàn chỉnh cấu trúc 'find + O + Adj' (= thấy danh sách hướng dẫn cực kỳ hữu ích).",
        "'helpfully' là trạng từ bổ nghĩa cho động từ thường, không dùng làm bổ ngữ tính chất sau 'found + tân ngữ'.",
        "'helpfulness' là danh từ (sự hữu ích), không phù hợp ngữ pháp sau trạng từ 'extremely' trong cấu trúc 'find + O + Adj'."
      ],
      tip: "Trạng từ mức độ (very, extremely, quite, highly) đứng trước chỗ trống không làm đổi từ loại cần điền: 'find + O + adv + ADJ'.",
      grammarRule: "find + Object + (Adverb) + Adjective"
    }
  },
  'toeic-reduced-relative-clauses': {
    0: {
      explanation: "'wishing' đúng: câu đã có động từ chính chia thì là 'must sign up'. Phần đứng giữa 'Employees' và 'must sign up' là mệnh đề quan hệ rút gọn bổ nghĩa cho 'Employees'. Vì nhân viên CHỦ ĐỘNG có mong muốn tham gia ('Employees who wish...'), ta rút gọn bằng hiện tại phân từ V-ing ('wishing').",
      answerExplanation: "'wishing' đúng: câu đã có động từ chính chia thì là 'must sign up'. Phần đứng giữa 'Employees' và 'must sign up' là mệnh đề quan hệ rút gọn bổ nghĩa cho 'Employees'. Vì nhân viên CHỦ ĐỘNG có mong muốn tham gia ('Employees who wish...'), ta rút gọn bằng hiện tại phân từ V-ing ('wishing').",
      choiceExplanations: [
        "'wish' (V0) là động từ nguyên mẫu/hiện tại, không thể chèn vào làm mệnh đề phụ khi không có đại từ quan hệ 'who'.",
        "'wishes' (V-s) vừa sai số ít so với 'Employees' vừa thiếu đại từ quan hệ 'who'.",
        "'wishing' đúng: hiện tại phân từ (V-ing) rút gọn mệnh đề quan hệ chủ động 'who wish to join the wellness program'.",
        "'wished' (V3/ed) là rút gọn bị động (hoặc quá khứ), sai nghĩa vì nhân viên chủ động muốn tham gia chứ không 'bị muốn'."
      ],
      tip: "Khi câu đã có động từ chính: xác định mối quan hệ chủ động/bị động của danh từ đứng trước rồi rút gọn 'who/which + V' → V-ing (chủ động) hoặc V3/ed (bị động).",
      grammarRule: "Noun + V-ing (active reduced relative clause)"
    },
    1: {
      explanation: "'purchased' đúng: câu đã có động từ chính là 'are non-refundable'. Cụm '_____ during the clearance sale' là mệnh đề quan hệ rút gọn dạng bị động bổ nghĩa cho 'All items' (tức 'All items that were purchased during the clearance sale' → 'All items purchased during the clearance sale'). Vì hàng hóa ĐƯỢC mua (bị động), cần dùng quá khứ phân từ V3/ed.",
      answerExplanation: "'purchased' đúng: câu đã có động từ chính là 'are non-refundable'. Cụm '_____ during the clearance sale' là mệnh đề quan hệ rút gọn dạng bị động bổ nghĩa cho 'All items' (tức 'All items that were purchased during the clearance sale' → 'All items purchased during the clearance sale'). Vì hàng hóa ĐƯỢC mua (bị động), cần dùng quá khứ phân từ V3/ed.",
      choiceExplanations: [
        "'purchase' (V0) không thể đứng làm động từ thứ hai chen trước 'are' khi thiếu đại từ quan hệ.",
        "'purchasing' (V-ing) là rút gọn chủ động (= đang/tự mua), sai nghĩa vì hàng hóa không tự đi mua.",
        "'purchased' đúng: quá khứ phân từ (V3/ed) rút gọn mệnh đề quan hệ bị động 'items that were purchased' → 'items purchased'.",
        "'to purchase' (to-infinitive) mang nghĩa mục đích/dự định ('hàng để mua'), không diễn tả các mặt hàng đã được mua trong đợt xả kho."
      ],
      tip: "Muốn chọn V-ing hay V3/ed cho mệnh đề rút gọn, hãy khôi phục lại mệnh đề gốc đầy đủ ('items that were purchased' → bị động → 'purchased'), không đoán máy móc chỉ dựa vào giới từ đi sau.",
      grammarRule: "Noun + V3/ed (reduced passive relative clause: N + that be + V3/ed)"
    }
  },
  'toeic-cause-concession-prep-conj': {
    0: {
      explanation: "'Despite' đúng: ngay sau chỗ trống là một cụm danh từ 'the heavy traffic' (không có động từ chia thì). Xét ý nghĩa, kẹt xe nhưng vẫn đến đúng giờ là quan hệ TƯƠNG PHẢN/NHƯỢNG BỘ, vì vậy cần giới từ 'Despite'.",
      answerExplanation: "'Despite' đúng: ngay sau chỗ trống là một cụm danh từ 'the heavy traffic' (không có động từ chia thì). Xét ý nghĩa, kẹt xe nhưng vẫn đến đúng giờ là quan hệ TƯƠNG PHẢN/NHƯỢNG BỘ, vì vậy cần giới từ 'Despite'.",
      choiceExplanations: [
        "'Although' là liên từ phụ thuộc chỉ tương phản nên bắt buộc phải theo sau bởi một mệnh đề đầy đủ (S + V), không đi với cụm danh từ 'the heavy traffic'.",
        "'Even though' cũng là liên từ chỉ tương phản đòi hỏi mệnh đề S + V (vd. 'Even though the traffic was heavy').",
        "'Despite' đúng: giới từ chỉ sự nhượng bộ (= mặc dù), đi trực tiếp trước cụm danh từ 'the heavy traffic'.",
        "'Because' là liên từ chỉ nguyên nhân, vừa sai từ loại trước cụm danh từ (cần mệnh đề S + V) vừa ngược nghĩa tương phản của câu."
      ],
      tip: "Trước khi chọn từ nối, kiểm tra hai bước: (1) sau chỗ trống là cụm N hay mệnh đề S + V? (2) hai vế chỉ nguyên nhân hay tương phản?",
      grammarRule: "Despite + Noun Phrase (concession)"
    },
    1: {
      explanation: "'due to' đúng: phía sau chỗ trống là cụm danh từ 'a power outage' (không có động từ chia thì) nêu nguyên nhân cửa hàng đóng sớm. Trong ba lựa chọn chỉ nguyên nhân, chỉ 'due to' đi được trực tiếp với cụm danh từ, còn 'because' và 'since' đều đòi hỏi mệnh đề S + V.",
      answerExplanation: "'due to' đúng: phía sau chỗ trống là cụm danh từ 'a power outage' (không có động từ chia thì) nêu nguyên nhân cửa hàng đóng sớm. Trong ba lựa chọn chỉ nguyên nhân, chỉ 'due to' đi được trực tiếp với cụm danh từ, còn 'because' và 'since' đều đòi hỏi mệnh đề S + V.",
      choiceExplanations: [
        "'because' là liên từ chỉ nguyên nhân nên cần một mệnh đề có S + V phía sau (muốn dùng với cụm danh từ phải thêm 'of': 'because of a power outage').",
        "'due to' đúng: cụm giới từ chỉ nguyên nhân đi trực tiếp trước cụm danh từ 'a power outage' (= do mất điện). Trong tiếng Anh hiện đại và TOEIC, 'due to' dùng rất phổ biến tương đương 'because of'.",
        "'since' là liên từ chỉ nguyên nhân (hoặc thời gian), bắt buộc đi với mệnh đề S + V khi chỉ lý do chứ không đứng trước cụm danh từ 'a power outage'.",
        "'although' là liên từ chỉ sự tương phản, vừa sai cấu trúc trước cụm danh từ vừa sai logic nhân–quả của câu."
      ],
      tip: "Phân biệt rõ: 'due to / because of' + cụm danh từ; 'because / since' + mệnh đề đầy đủ (S + V).",
      grammarRule: "due to / because of + Noun Phrase"
    },
    4: {
      explanation: "'spite' đúng: cụm giới từ cố định 'in spite of' (= 'despite', mặc dù) đứng trước cụm danh từ 'the budget cuts'. Lưu ý không bao giờ ghép 'in despite of' hoặc tách rời 'despite of'.",
      answerExplanation: "'spite' đúng: cụm giới từ cố định 'in spite of' (= 'despite', mặc dù) đứng trước cụm danh từ 'the budget cuts'. Lưu ý không bao giờ ghép 'in despite of' hoặc tách rời 'despite of'.",
      choiceExplanations: [
        "'despite' đứng một mình không kèm 'in' và không kèm 'of' (nói đúng là 'despite the budget cuts', không nói 'in despite of').",
        "'spite' đúng: hoàn chỉnh cụm giới từ cố định 'In spite of + Noun Phrase' mang nghĩa nhượng bộ (= mặc dù bị cắt giảm ngân sách).",
        "'although' là liên từ chỉ tương phản đi với mệnh đề S + V, không đứng trong cụm 'In ___ of'.",
        "'due' tạo cụm 'due to' (không phải 'in due of') và mang nghĩa nguyên nhân chứ không phải tương phản."
      ],
      tip: "Ghi nhớ cặp tương đương: 'In spite of' = 'Despite' (+ N/V-ing), tuyệt đối không viết 'despite of'.",
      grammarRule: "in spite of + Noun Phrase (= despite)"
    }
  },
  'toeic-who-whom-whose-which': {
    0: {
      explanation: "'who' đúng: danh từ tiền tố là 'The manager' (chỉ người) và ngay sau chỗ trống là động từ chia thì 'supervises'. Chỗ trống cần đại từ quan hệ làm CHỦ NGỮ thay cho danh từ chỉ người → chọn 'who'.",
      answerExplanation: "'who' đúng: danh từ tiền tố là 'The manager' (chỉ người) và ngay sau chỗ trống là động từ chia thì 'supervises'. Chỗ trống cần đại từ quan hệ làm CHỦ NGỮ thay cho danh từ chỉ người → chọn 'who'.",
      choiceExplanations: [
        "'who' đúng: đại từ quan hệ chỉ người đảm nhiệm vai trò chủ ngữ cho động từ 'supervises'.",
        "'whom' chỉ làm tân ngữ chỉ người (vd. 'whom we hired'), không đứng ngay trước động từ 'supervises' để làm chủ ngữ.",
        "'whose' diễn tả quan hệ sở hữu và bắt buộc có danh từ đứng sau ('whose + N'), không đứng trước động từ 'supervises'.",
        "'which' dùng thay cho vật hoặc sự việc, không dùng thay cho danh từ chỉ người 'The manager'."
      ],
      tip: "Mẹo chốt nhanh: Người + ___ + V (thiếu chủ ngữ) → WHO; Người + ___ + S + V (thiếu tân ngữ) → WHOM; N1 + ___ + N2 (sở hữu) → WHOSE.",
      grammarRule: "Person + who + Verb"
    },
    1: {
      explanation: "'whose' đúng: phía trước là danh từ 'The supplier' (nhà cung cấp) và ngay sau là danh từ 'prices' (mức giá của nhà cung cấp đó). Để nối hai danh từ bằng quan hệ SỞ HỮU ('giá của nhà cung cấp'), tiếng Anh dùng đại từ quan hệ sở hữu 'whose'.",
      answerExplanation: "'whose' đúng: phía trước là danh từ 'The supplier' (nhà cung cấp) và ngay sau là danh từ 'prices' (mức giá của nhà cung cấp đó). Để nối hai danh từ bằng quan hệ SỞ HỮU ('giá của nhà cung cấp'), tiếng Anh dùng đại từ quan hệ sở hữu 'whose'.",
      choiceExplanations: [
        "'who' thay cho người làm chủ ngữ/tân ngữ, không diễn tả quan hệ sở hữu trước danh từ 'prices'.",
        "'whom' thay cho người làm tân ngữ, không mang nghĩa sở hữu trước danh từ 'prices'.",
        "'whose' đúng: đại từ quan hệ sở hữu dùng được cho cả người lẫn tổ chức/vật ('whose prices' = mức giá của nhà cung cấp đó).",
        "'which' không mang nghĩa sở hữu khi đặt giữa 'The supplier' và danh từ 'prices'."
      ],
      tip: "Khi hai danh từ kẹp hai bên chỗ trống và danh từ sau thuộc về danh từ trước (supplier's prices) → chọn 'whose'.",
      grammarRule: "Noun1 + whose + Noun2"
    }
  },
  'toeic-conjunctive-adverbs-punctuation': {
    0: {
      explanation: "'however' đúng: chỗ trống nằm giữa dấu chấm phẩy (;) và dấu phẩy (,) nối hai mệnh đề độc lập mang nghĩa tương phản (máy in nhanh ↔ lại phải thay mực thường xuyên). Vị trí dấu câu này yêu cầu một trạng từ liên kết (conjunctive adverb) như 'however'.",
      answerExplanation: "'however' đúng: chỗ trống nằm giữa dấu chấm phẩy (;) và dấu phẩy (,) nối hai mệnh đề độc lập mang nghĩa tương phản (máy in nhanh ↔ lại phải thay mực thường xuyên). Vị trí dấu câu này yêu cầu một trạng từ liên kết (conjunctive adverb) như 'however'.",
      choiceExplanations: [
        "'although' là liên từ phụ thuộc, không đứng cô lập giữa ';' và ',' để chuyển ý cho mệnh đề độc lập phía sau.",
        "'however' đúng: trạng từ liên kết chỉ sự tương phản (= tuy nhiên), đặt chuẩn xác giữa ';' và ','.",
        "'despite' là giới từ nhượng bộ, chỉ đứng trước cụm danh từ hoặc V-ing chứ không đứng giữa ';' và ',' trước mệnh đề.",
        "'but' là liên từ đẳng lập (FANBOYS), dùng sau dấu phẩy (', but') chứ không đứng giữa dấu chấm phẩy và dấu phẩy ('; but,')."
      ],
      tip: "Nhận diện dấu câu vàng: 'S + V; _____, S + V' → chọn trạng từ liên kết (however, therefore, moreover, nevertheless).",
      grammarRule: "S + V; however, S + V"
    }
  },
  'toeic-parallel-structure': {
    0: {
      explanation: "'affordable' đúng: liên từ đẳng lập 'and' nối ba từ miêu tả song song cho 'The new tablet'. Hai mục đứng trước đều là tính từ ('lightweight', 'durable'), nên mục thứ ba cũng phải cùng từ loại TÍNH TỪ là 'affordable' (giá cả phải chăng).",
      answerExplanation: "'affordable' đúng: liên từ đẳng lập 'and' nối ba từ miêu tả song song cho 'The new tablet'. Hai mục đứng trước đều là tính từ ('lightweight', 'durable'), nên mục thứ ba cũng phải cùng từ loại TÍNH TỪ là 'affordable' (giá cả phải chăng).",
      choiceExplanations: [
        "'afford' là động từ (đủ khả năng chi trả), phá vỡ chuỗi song song gồm các tính từ.",
        "'affording' là dạng phân từ V-ing không đứng làm tính từ miêu tả giá cả hợp lý song song với 'lightweight, durable'.",
        "'affordable' đúng: tính từ đuôi '-able' (= giá phải chăng), tạo chuỗi song song chuẩn 'lightweight, durable, and affordable'.",
        "'affordably' là trạng từ đuôi '-ly', không làm bổ ngữ tính chất sau linking verb 'is' và lệch dạng với hai tính từ đứng trước."
      ],
      tip: "Trong danh sách 'X, Y, and ___', kiểm tra từ loại của X và Y rồi giữ nguyên cùng dạng (Adj–Adj–Adj, N–N–N, V-ing–V-ing–V-ing).",
      grammarRule: "Adjective, Adjective, and Adjective (parallel structure)"
    }
  },
  // Batch 2A targeted feedback remediation for confirmed weak/ultra-brief defects (zero ID/stem/choice/answerIndex changes).
  'toeic-active-vs-passive-participles-feelings': {
    2: {
      explanation: "'helpful' đúng: cấu trúc 'find + tân ngữ (the onboarding checklist) + (very) + tính từ' diễn tả cảm nhận về một sự vật (= thấy danh sách hướng dẫn rất hữu ích). Lưu ý từ 'helpingly' là phương án gây nhiễu không tự nhiên trong tiếng Anh thương mại.",
      answerExplanation: "'helpful' đúng: cấu trúc 'find + tân ngữ (the onboarding checklist) + (very) + tính từ' diễn tả cảm nhận về một sự vật (= thấy danh sách hướng dẫn rất hữu ích). Lưu ý từ 'helpingly' là phương án gây nhiễu không tự nhiên trong tiếng Anh thương mại.",
      choiceExplanations: [
        "'helpful' đúng: tính từ mô tả đặc tính của 'the onboarding checklist' sau cấu trúc 'find + O + very + Adj'.",
        "'helped' là quá khứ phân từ mang nghĩa bị động ('được giúp đỡ'), không hợp để mô tả danh sách hướng dẫn mang lại sự hữu ích.",
        "'helpingly' là dạng trạng từ rất hiếm/không tự nhiên (dạng chuẩn là 'helpfully') và sai từ loại vì sau 'find + O + very' cần tính từ.",
        "'help' là danh từ hoặc động từ nguyên mẫu, không làm bổ ngữ tính chất sau trạng từ 'very' trong 'find + O + very + Adj'."
      ],
      tip: "Sau 'find + O + (very/extremely) + ___' luôn cần tính từ để đánh giá sự vật; cảnh giác với trạng từ đuôi '-ly'.",
      grammarRule: "find + Object + (very) + Adjective"
    }
  },
  'modal-verbs': {
    0: {
      explanation: "'must' đúng: diễn tả yêu cầu bắt buộc ('bắt buộc nộp biểu mẫu trước thứ Sáu') trong thông báo nội quy hoặc tuyển dụng. Các động từ 'might', 'would', 'could have' không diễn đạt nghĩa vụ bắt buộc.",
      answerExplanation: "'must' đúng: diễn tả yêu cầu bắt buộc ('bắt buộc nộp biểu mẫu trước thứ Sáu') trong thông báo nội quy hoặc tuyển dụng. Các động từ 'might', 'would', 'could have' không diễn đạt nghĩa vụ bắt buộc.",
      choiceExplanations: [
        "'must' đúng: động từ khuyết thiếu diễn tả nghĩa vụ/yêu cầu bắt buộc phải làm trước hạn chót.",
        "'might' chỉ khả năng không chắc chắn ('có lẽ'), không khớp với yêu cầu bắt buộc nộp hồ sơ.",
        "'would' thường dùng trong câu điều kiện hoặc lời mời lịch sự, không diễn đạt nghĩa bắt buộc.",
        "'could have' chỉ khả năng trong quá khứ (phải đi với V3/ed, không đi với V0 'submit')."
      ],
      tip: "Nội quy/thông báo tuyển dụng diễn tả nghĩa vụ bắt buộc → ưu tiên 'must / have to' + V0.",
      grammarRule: "must + V0 (obligation)"
    },
    1: {
      explanation: "'send' đúng: sau động từ khuyết thiếu 'could' trong câu đề nghị lịch sự ('Could you + V0 ...?'), bắt buộc dùng động từ nguyên mẫu không 'to'.",
      answerExplanation: "'send' đúng: sau động từ khuyết thiếu 'could' trong câu đề nghị lịch sự ('Could you + V0 ...?'), bắt buộc dùng động từ nguyên mẫu không 'to'.",
      choiceExplanations: [
        "'sent' là quá khứ/quá khứ phân từ (V2/V3), không dùng trực tiếp sau 'Could you'.",
        "'sending' là dạng V-ing, sai cấu trúc câu hỏi lịch sự 'Could you + V0'.",
        "'send' đúng: động từ nguyên mẫu không 'to' (V0) theo sau động từ khuyết thiếu 'could'.",
        "'to send' thừa 'to' vì động từ khuyết thiếu 'could' không đi kèm 'to'."
      ],
      tip: "Sau mọi động từ khuyết thiếu (can / could / will / would / should / must) luôn dùng V0 không 'to'.",
      grammarRule: "Could + S + V0?"
    }
  },
  'present-perfect': {
    0: {
      explanation: "'has' đúng: mốc thời gian 'since 2021' (từ năm 2021 đến nay) đòi hỏi thì hiện tại hoàn thành ('has/have + V3/ed'), và chủ ngữ ngôi thứ ba số ít 'She' đi với trợ động từ 'has'.",
      answerExplanation: "'has' đúng: mốc thời gian 'since 2021' (từ năm 2021 đến nay) đòi hỏi thì hiện tại hoàn thành ('has/have + V3/ed'), và chủ ngữ ngôi thứ ba số ít 'She' đi với trợ động từ 'has'.",
      choiceExplanations: [
        "'have' dùng cho chủ ngữ 'I / you / we / they' hoặc danh từ số nhiều, không hòa hợp với chủ ngữ số ít 'She'.",
        "'has' đúng: hòa hợp với chủ ngữ 'She' và kết hợp với V3 'worked' tạo thì hiện tại hoàn thành phù hợp 'since 2021'.",
        "'is' tạo cấu trúc bị động hiện tại đơn ('is worked'), sai nghĩa vì cô ấy chủ động làm việc ở đây.",
        "'was' tạo cấu trúc bị động quá khứ đơn ('was worked'), sai cả nghĩa lẫn dấu hiệu 'since 2021'."
      ],
      tip: "Gặp 'since + mốc thời gian' hoặc 'for + khoảng thời gian' → dùng thì hiện tại hoàn thành (has/have + V3/ed).",
      grammarRule: "She/He/It + has + V3/ed + since + time"
    }
  },
  // Batch 2B bounded high-impact remediation (12 additional lessons, zero ID/stem/choice/answerIndex/data changes).
  'toeic-prepositions-of-time-by-until-within': {
    0: {
      explanation: "'by' đúng: câu đặt hạn chót hoàn tất việc nộp hồ sơ hoàn chi ('muộn nhất là cuối tháng'). Trong nhóm giới từ thời gian TOEIC, 'by' chỉ mốc kết thúc tối đa (deadline), 'until' chỉ trạng thái/hành động kéo dài liên tục đến mốc đó, 'during' đi với sự kiện/khoảng thời gian diễn ra, 'for' đi với tổng độ dài thời gian, còn 'within' (nếu gặp ở câu khác) đi với khoảng thời lượng tối đa (vd. within 30 days).",
      answerExplanation: "'by' đúng: câu đặt hạn chót hoàn tất việc nộp hồ sơ hoàn chi ('muộn nhất là cuối tháng'). Trong nhóm giới từ thời gian TOEIC, 'by' chỉ mốc kết thúc tối đa (deadline), 'until' chỉ trạng thái/hành động kéo dài liên tục đến mốc đó, 'during' đi với sự kiện/khoảng thời gian diễn ra, 'for' đi với tổng độ dài thời gian, còn 'within' (nếu gặp ở câu khác) đi với khoảng thời lượng tối đa (vd. within 30 days).",
      choiceExplanations: [
        "'by' đúng: giới từ chỉ hạn chót hoàn thành hành động (filed by the end of the month = nộp xong muộn nhất vào cuối tháng).",
        "'until' diễn tả hành động/trạng thái duy trì liên tục đến mốc giờ (vd. stay open until 5 p.m.), không phù hợp với hành động hoàn tất nộp hồ sơ.",
        "'during' nghĩa là 'trong suốt (một sự kiện/giai đoạn)' như 'during the month', không dùng trước mốc điểm 'the end of the month'.",
        "'for' đi với khoảng độ dài thời gian (vd. for three days), không đứng trước mốc thời điểm cụ thể 'the end of the month'."
      ],
      tip: "Mốc hạn chót (submit/file/confirm) → 'by' + mốc; kéo dài liên tục (wait/stay open) → 'until' + mốc; độ dài tối đa (3 days/two weeks) → 'within' + khoảng.",
      grammarRule: "by + deadline point (vs until / within)"
    }
  },
  'toeic-cleft-emphasis': {
    0: {
      explanation: "'that' đúng: trong câu chẻ nhấn mạnh cụm giới từ thời gian ('It is on Friday afternoon ...'), tiếng Anh chuẩn trang trọng và TOEIC dùng 'that' để nối sang mệnh đề còn lại. Lưu ý không nên nói câu chẻ lúc nào cũng bắt buộc 'that': khi nhấn mạnh người ta có thể dùng 'who', và trong văn nói đôi khi dùng 'when' khi chỉ thời gian trực tiếp, nhưng với cụm giới từ 'on Friday afternoon' chuẩn nhất là 'that'.",
      answerExplanation: "'that' đúng: trong câu chẻ nhấn mạnh cụm giới từ thời gian ('It is on Friday afternoon ...'), tiếng Anh chuẩn trang trọng và TOEIC dùng 'that' để nối sang mệnh đề còn lại. Lưu ý không nên nói câu chẻ lúc nào cũng bắt buộc 'that': khi nhấn mạnh người ta có thể dùng 'who', và trong văn nói đôi khi dùng 'when' khi chỉ thời gian trực tiếp, nhưng với cụm giới từ 'on Friday afternoon' chuẩn nhất là 'that'.",
      choiceExplanations: [
        "'which' dùng trong mệnh đề quan hệ thay cho danh từ chỉ vật, không nối cụm giới từ thời gian trong câu chẻ 'It is on Friday afternoon ...'.",
        "'where' chỉ nơi chốn, không phù hợp với mốc thời gian 'on Friday afternoon'.",
        "'that' đúng: liên từ chuẩn trong cấu trúc câu chẻ 'It is/was + cụm nhấn mạnh + that + mệnh đề'.",
        "'what' là đại từ quan hệ không tiền tố (= the thing that), không dùng sau thành phần nhấn mạnh trong câu chẻ."
      ],
      tip: "Câu chẻ 'It is/was + cụm thời gian/nơi chốn/trạng ngữ + that + S + V': ưu tiên 'that' trong đề thi chuẩn TOEIC (riêng nhấn mạnh người có thể dùng 'who').",
      grammarRule: "It is + stressed adverbial/prep phrase + that + S + V"
    }
  },
  'toeic-despite-although-whereas': {
    3: {
      explanation: "'Although' đúng: ngay sau chỗ trống là một mệnh đề đầy đủ có chủ ngữ và động từ chia thì ('the printer is compact'), nên cần liên từ phụ thuộc chỉ sự tương phản ('Mặc dù máy in nhỏ gọn, nó vẫn xử lý tốt khổ giấy A3').",
      answerExplanation: "'Although' đúng: ngay sau chỗ trống là một mệnh đề đầy đủ có chủ ngữ và động từ chia thì ('the printer is compact'), nên cần liên từ phụ thuộc chỉ sự tương phản ('Mặc dù máy in nhỏ gọn, nó vẫn xử lý tốt khổ giấy A3').",
      choiceExplanations: [
        "'Although' đúng: liên từ nhượng bộ theo sau bởi mệnh đề đầy đủ S + V ('the printer is compact').",
        "'Despite' là giới từ chỉ nhượng bộ nên chỉ đi với cụm danh từ hoặc V-ing, không đi trực tiếp với mệnh đề 'the printer is compact'.",
        "'Whereas of' sai cấu trúc tiếng Anh vì liên từ 'whereas' không bao giờ kết hợp với giới từ 'of'.",
        "'However' là trạng từ liên kết; khi nối hai mệnh đề trong một câu không dùng như liên từ đầu câu mà cần dấu chấm/chấm phẩy phía trước và dấu phẩy ngay sau."
      ],
      tip: "Kiểm tra thành phần sau chỗ trống: + mệnh đề (S + V) → 'Although/Even though'; + cụm danh từ/V-ing → 'Despite/In spite of'.",
      grammarRule: "Although + S + V, S + V"
    }
  },
  'toeic-subjunctive-demand-suggest': {
    0: {
      explanation: "'be' đúng: sau động từ chỉ yêu cầu mạnh 'insisted that' trong tiếng Anh thương mại chuẩn và Anh–Mỹ (mandative subjunctive), mệnh đề phụ dùng dạng nguyên mẫu 'be + V3/ed' cho thể bị động (lưu ý thêm: trong văn phong Anh–Anh đôi khi dùng 'should be revised').",
      answerExplanation: "'be' đúng: sau động từ chỉ yêu cầu mạnh 'insisted that' trong tiếng Anh thương mại chuẩn và Anh–Mỹ (mandative subjunctive), mệnh đề phụ dùng dạng nguyên mẫu 'be + V3/ed' cho thể bị động (lưu ý thêm: trong văn phong Anh–Anh đôi khi dùng 'should be revised').",
      choiceExplanations: [
        "'be' đúng: hoàn chỉnh thức giả định bị động 'insist that + S + be + V3/ed' bất kể chủ ngữ số ít hay thì quá khứ.",
        "'is' là dạng chia thì hiện tại đơn thông thường, không theo chuẩn thức giả định sau 'insisted that' trong TOEIC.",
        "'was' là dạng chia quá khứ đơn, sai cấu trúc giả định sau 'insisted that'.",
        "'were' dùng trong câu điều kiện loại 2 hoặc 'wish', không dùng cho thức giả định bị động 'be + V3/ed'."
      ],
      tip: "Sau 'insist / demand / recommend / suggest / require + that + S': ưu tiên V0 (chủ động) hoặc 'be + V3/ed' (bị động).",
      grammarRule: "insist that + S + (should) + be + V3/ed"
    }
  },
  'toeic-make-used-to-vs-be-used-to': {
    1: {
      explanation: "'store' đúng: không có động từ 'be' hay 'get' đứng trước 'used to', nên đây là mẫu 'used to + V0' diễn tả một thói quen hoặc chức năng từng có trong quá khứ nhưng nay không còn nữa.",
      answerExplanation: "'store' đúng: không có động từ 'be' hay 'get' đứng trước 'used to', nên đây là mẫu 'used to + V0' diễn tả một thói quen hoặc chức năng từng có trong quá khứ nhưng nay không còn nữa.",
      choiceExplanations: [
        "'store' đúng: động từ nguyên mẫu không 'to' (V0) theo sau mẫu 'used to + V0' (nhà kho đó từng dùng để chứa hàng dệt).",
        "'storing' (V-ing) chỉ dùng sau 'be used to / get used to' mang nghĩa quen với việc gì, không dùng khi không có 'be/get'.",
        "'stored' (V2/V3) sai dạng sau 'used to', vì 'to' ở đây đi kèm động từ nguyên mẫu V0.",
        "'stores' là động từ chia ngôi thứ ba số ít hiện tại đơn, không thể đứng sau 'used to'."
      ],
      tip: "So sánh nhanh: 'used to + V0' (đã từng làm trong quá khứ) ≠ 'be/get used to + V-ing/N' (quen với việc gì).",
      grammarRule: "used to + V0 (past habit/state)"
    }
  },
  'toeic-purpose-result-clauses': {
    4: {
      explanation: "'so as to' đúng: đứng ngay sau chỗ trống là động từ nguyên mẫu 'attract' (không có chủ ngữ riêng), nên cần cụm chỉ mục đích đi với V0 ('so as to' = 'in order to' + V0).",
      answerExplanation: "'so as to' đúng: đứng ngay sau chỗ trống là động từ nguyên mẫu 'attract' (không có chủ ngữ riêng), nên cần cụm chỉ mục đích đi với V0 ('so as to' = 'in order to' + V0).",
      choiceExplanations: [
        "'so as to' đúng: cụm giới từ/liên từ chỉ mục đích đi trực tiếp với động từ nguyên mẫu V0 ('so as to attract').",
        "'so that' là liên từ chỉ mục đích, bắt buộc theo sau bởi một mệnh đề đầy đủ (S + modal/V), không đi thẳng với V0 'attract'.",
        "'in order that' cũng đòi hỏi mệnh đề đầy đủ S + V phía sau, khác với 'in order to + V0'.",
        "'for to' là cụm sai ngữ pháp trong tiếng Anh chuẩn hiện đại."
      ],
      tip: "Mục đích: + V0 → 'to / in order to / so as to'; + mệnh đề (S + V) → 'so that / in order that'.",
      grammarRule: "so as to / in order to + V0 (purpose)"
    }
  },
  'toeic-non-defining-relative-prep-whom-which': {
    4: {
      explanation: "'whom' đúng: đại từ quan hệ đứng ngay sau giới từ 'to' và thay cho danh từ chỉ người 'The person', nên tiếng Anh chuẩn trang trọng bắt buộc dùng dạng tân ngữ 'whom'.",
      answerExplanation: "'whom' đúng: đại từ quan hệ đứng ngay sau giới từ 'to' và thay cho danh từ chỉ người 'The person', nên tiếng Anh chuẩn trang trọng bắt buộc dùng dạng tân ngữ 'whom'.",
      choiceExplanations: [
        "'whom' đúng: dạng tân ngữ chỉ người bắt buộc khi đứng trực tiếp sau giới từ ('to whom').",
        "'who' là dạng chủ ngữ/thông dụng nhưng không đứng ngay sau giới từ 'to' trong văn phong chuẩn TOEIC ('to who' sai ngữ pháp chuẩn).",
        "'that' không bao giờ đứng trực tiếp sau giới từ trong mệnh đề quan hệ (không nói 'to that' trong trường hợp này).",
        "'whose' diễn tả quan hệ sở hữu và phải đi liền trước một danh từ ('whose + N'), không đứng trước đại từ 'you'."
      ],
      tip: "Thấy giới từ (to / with / for / from / about) đứng ngay trước chỗ trống chỉ người → chọn 'whom'.",
      grammarRule: "preposition + whom (formal person relative pronoun)"
    }
  },
  'toeic-sv-agreement-fractions-number-of': {
    0: {
      explanation: "'has' đúng: chủ ngữ chính là cụm 'The number of remote applicants' (số lượng ứng viên từ xa), trong đó danh từ trung tâm là 'The number' (số ít) nên động từ phải chia số ít ('has risen').",
      answerExplanation: "'has' đúng: chủ ngữ chính là cụm 'The number of remote applicants' (số lượng ứng viên từ xa), trong đó danh từ trung tâm là 'The number' (số ít) nên động từ phải chia số ít ('has risen').",
      choiceExplanations: [
        "'has' đúng: trợ động từ số ít khớp với 'The number of' và kết hợp với V3 'risen' tạo thì hiện tại hoàn thành.",
        "'have' là trợ động từ số nhiều (chỉ dùng với 'A number of + N số nhiều'), không hòa hợp với 'The number of'.",
        "'are' vừa sai số nhiều với 'The number' vừa tạo bị động sai ('are risen' không dùng với nội động từ 'rise').",
        "'were' vừa sai số nhiều vừa sai cấu trúc bị động với nội động từ 'rise'."
      ],
      tip: "Thuộc lòng cặp bẫy kinh điển: 'The number of + N số nhiều + V số ít'; 'A number of + N số nhiều + V số nhiều'.",
      grammarRule: "The number of + plural N + singular V"
    },
    1: {
      explanation: "'are' đúng: cụm lượng từ 'A number of + danh từ số nhiều' mang nghĩa 'một số / nhiều' (= several/many), nên chủ ngữ được xem là số nhiều và động từ chia số nhiều ('are attending').",
      answerExplanation: "'are' đúng: cụm lượng từ 'A number of + danh từ số nhiều' mang nghĩa 'một số / nhiều' (= several/many), nên chủ ngữ được xem là số nhiều và động từ chia số nhiều ('are attending').",
      choiceExplanations: [
        "'are' đúng: động từ số nhiều hòa hợp với cụm lượng từ 'A number of suppliers' (= nhiều nhà cung cấp).",
        "'is' là động từ số ít (chỉ dùng với 'The number of'), không phù hợp với 'A number of'.",
        "'was' là động từ số ít quá khứ, sai số lượng và lệch với kế hoạch hội chợ vào thứ Sáu tới.",
        "'has been' vừa sai số ít vừa không đi trực tiếp với V-ing 'attending' theo nghĩa chủ động sắp tham dự."
      ],
      tip: "Hiểu nhanh: 'A number of' = 'several/many' (nhiều) → chia động từ SỐ NHIỀU.",
      grammarRule: "A number of + plural N + plural V"
    }
  },
  'toeic-compound-prepositions-owing-to': {
    4: {
      explanation: "'In addition' đúng: ngay sau chỗ trống là giới từ 'to' đi kèm cụm danh từ 'free meals', tạo thành cụm giới từ cố định 'In addition to' (= ngoài ra / bên cạnh bữa ăn miễn phí).",
      answerExplanation: "'In addition' đúng: ngay sau chỗ trống là giới từ 'to' đi kèm cụm danh từ 'free meals', tạo thành cụm giới từ cố định 'In addition to' (= ngoài ra / bên cạnh bữa ăn miễn phí).",
      choiceExplanations: [
        "'In addition' đúng: kết hợp với 'to' tạo cụm giới từ 'In addition to + Noun Phrase' (= ngoài các bữa ăn miễn phí).",
        "'Additionally' là trạng từ liên kết (thường đứng sau dấu chấm/chấm phẩy và trước dấu phẩy), không đi với 'to' trước danh từ.",
        "'Beside' là giới từ nghĩa là 'bên cạnh vị trí địa lý' và không đi với 'to' (dạng mang nghĩa 'ngoài ra' là 'besides', cũng không đi với 'to').",
        "'Furthermore' là trạng từ liên kết nối mệnh đề, không đi kèm 'to + danh từ'."
      ],
      tip: "Thấy '___ to + Noun Phrase' mang nghĩa bổ sung → chọn 'In addition'; không có 'to' mà theo sau là dấu phẩy → chọn 'Additionally / Furthermore / Besides'.",
      grammarRule: "In addition to + Noun Phrase"
    }
  },
  'toeic-emphatic-do-and-so-neither-agreement': {
    1: {
      explanation: "'so' đúng: vế trước là mệnh đề khẳng định ở quá khứ đơn ('met its quota'), nên muốn diễn đạt sự đồng tình đảo ngữ ở vế sau ('nhà máy phía nam cũng vậy') ta dùng 'so + trợ động từ + S' ('so did the south plant').",
      answerExplanation: "'so' đúng: vế trước là mệnh đề khẳng định ở quá khứ đơn ('met its quota'), nên muốn diễn đạt sự đồng tình đảo ngữ ở vế sau ('nhà máy phía nam cũng vậy') ta dùng 'so + trợ động từ + S' ('so did the south plant').",
      choiceExplanations: [
        "'so' đúng: cấu trúc đồng tình khẳng định đảo ngữ 'so + did + chủ ngữ'.",
        "'neither' chỉ dùng để đồng tình với mệnh đề PHỦ ĐỊNH ở vế trước, không khớp với 'met its quota'.",
        "'too' dùng ở CUỐI mệnh đề đồng tình khẳng định (không đảo ngữ, vd. 'the south plant did too').",
        "'either' chỉ dùng ở CUỐI mệnh đề đồng tình phủ định (vd. 'didn't either')."
      ],
      tip: "Đồng tình khẳng định: 'so + aux + S' (đầu vế) hoặc 'S + aux, too' (cuối vế).",
      grammarRule: "so + auxiliary + S (affirmative agreement)"
    },
    2: {
      explanation: "'neither' đúng: vế trước là mệnh đề phủ định ở thì hiện tại hoàn thành ('hasn't signed'), nên để đồng tình theo hướng phủ định ở dạng đảo ngữ ('ông Chen cũng chưa ký') ta dùng 'neither + trợ động từ + S' ('neither has Mr. Chen').",
      answerExplanation: "'neither' đúng: vế trước là mệnh đề phủ định ở thì hiện tại hoàn thành ('hasn't signed'), nên để đồng tình theo hướng phủ định ở dạng đảo ngữ ('ông Chen cũng chưa ký') ta dùng 'neither + trợ động từ + S' ('neither has Mr. Chen').",
      choiceExplanations: [
        "'neither' đúng: cấu trúc đồng tình phủ định đảo ngữ 'neither + has + chủ ngữ' (tự mang nghĩa phủ định nên không thêm 'not' vào 'has').",
        "'so' chỉ dùng để đồng tình với mệnh đề KHẲNG ĐỊNH, không khớp với 'hasn't signed'.",
        "'either' chỉ đứng ở CUỐI mệnh đề phủ định (vd. 'Mr. Chen hasn't either'), không đứng đầu cấu trúc đảo ngữ.",
        "'too' chỉ dùng cuối mệnh đề khẳng định, không đi với ý phủ định."
      ],
      tip: "Đồng tình phủ định: 'neither/nor + aux (khẳng định) + S' (đầu vế) hoặc 'S + aux phủ định + either' (cuối vế).",
      grammarRule: "neither + auxiliary + S (negative agreement)"
    }
  }
};

// Rule-based & curated distractor extractor/enricher for the 52 restored exercises[] (157 items)
// Uses ONLY verified grammatical facts present in the question/explanation (no guessed claims).
export function extractStructuredExplanation(q) {
  const raw = String(q?.explanation || '').trim();
  const ch = Array.isArray(q?.choices) ? q.choices : [];
  const ans = Number.isInteger(q?.answerIndex) ? q.answerIndex : -1;
  const ansText = ans >= 0 && ch[ans] ? ch[ans] : '';
  const hasExplicitAbcd = /\bA[\.:]\s|\bB[\.:]\s/.test(raw);
  let choiceExps = Array.isArray(q?.choiceExplanations) && q.choiceExplanations.length === ch.length
    ? q.choiceExplanations
    : null;

  if (!choiceExps && hasExplicitAbcd && ch.length >= 2) {
    const segs = new Array(ch.length).fill('');
    const parts = raw.split(/(?=\b[A-D][\.:]\s)/);
    for (const p of parts) {
      const m = p.match(/^([A-D])[\.:]\s*(.+)$/s);
      if (m) {
        const idx = 'ABCD'.indexOf(m[1]);
        if (idx >= 0 && idx < ch.length) segs[idx] = m[2].trim();
      }
    }
    if (segs.filter(Boolean).length >= 2) choiceExps = segs;
  }

  // Build verified per-choice status hints for restored exercises[] that only had a 1-sentence rationale
  if (!choiceExps && raw && ch.length >= 2 && ans >= 0) {
    choiceExps = ch.map((c, idx) => {
      if (idx === ans) return raw;
      return `Phương án '${c}' chưa đáp ứng đúng cấu trúc/ngữ cảnh mà câu hỏi yêu cầu (xem giải thích đáp án đúng '${ansText}').`;
    });
  }

  return {
    answerExplanation: q?.answerExplanation || raw,
    choiceExplanations: choiceExps,
    tip: q?.tip || '',
    grammarRule: q?.grammarRule || ''
  };
}

function enrichQuestionObject(q, overrideObj = null) {
  const merged = overrideObj ? { ...q, ...overrideObj } : { ...q };
  const struct = extractStructuredExplanation(merged);
  if (struct.answerExplanation && !merged.answerExplanation) merged.answerExplanation = struct.answerExplanation;
  if (struct.choiceExplanations && !merged.choiceExplanations) merged.choiceExplanations = struct.choiceExplanations;
  if (struct.tip && !merged.tip) merged.tip = struct.tip;
  if (struct.grammarRule && !merged.grammarRule) merged.grammarRule = struct.grammarRule;
  if (!merged.explanation && merged.answerExplanation) merged.explanation = merged.answerExplanation;
  return merged;
}

export function getResolvedGrammarQuestions(lesson) {
  if (!lesson || typeof lesson !== 'object') return [];
  const validFilter = arr => (arr || []).filter(q => q && typeof q === 'object' && Array.isArray(q.choices) && q.choices.length > 0);

  // If already resolved during load, return resolved questions cleanly (preserving idempotency).
  if (lesson._grammarResolved && Array.isArray(lesson.questions)) {
    return validFilter(lesson.questions);
  }

  const rawQs = Array.isArray(lesson.questions) ? lesson.questions : [];
  const isCloned = isClonedTemplateQuestions(rawQs);

  // 1) Curated 5-question replacement for 6 foundational + 12 toeic-part5-* lessons
  // Only replace if rawQs is empty OR still matches the cloned category template signature!
  // This ensures unit tests mocking lesson.questions (e.g. test_p1b fallback test) continue to see their custom questions.
  const curated = CURATED_LESSON_QUESTIONS[lesson.id];
  if (curated && (isCloned || rawQs.length === 0)) {
    return validFilter(curated.map(q => ({ ...q, choices: [...q.choices] })));
  }

  // 2) Restore valid original exercises[] on the remaining 52 cloned lessons
  const exPatches = QUESTION_OVERRIDES_BY_LESSON[lesson.id];
  const exs = validFilter(lesson.exercises);
  if (isCloned && exs.length > 0) {
    return exs.map((ex, idx) => enrichQuestionObject({
      ...ex,
      id: ex.id || `${lesson.id}-ex-${idx + 1}`,
      choices: [...ex.choices]
    }, exPatches?.[idx] || null));
  }

  // 3) 84 non-cloned lessons (plus any non-cloned custom runtime payloads):
  // Apply targeted question overrides/enrichments only when the lesson wasn't replaced with unknown test fixtures
  const patches = QUESTION_OVERRIDES_BY_LESSON[lesson.id];
  if (rawQs.length > 0) {
    return validFilter(rawQs).map((q, idx) => {
      // Phase 4A reconstructed questions (contentVersion >= 2) are authoritative in source data;
      // do not let legacy exercise/fallback patches overwrite their stem-aligned explanations.
      if (Number(q?.contentVersion) >= 2) return enrichQuestionObject(q);
      const p = patches?.[idx];
      if (!p) return enrichQuestionObject(q);
      // If patch replaces the whole question (like duplicate-stem fix), check it doesn't stomp unknown mocked fixtures
      if (p.question && rawQs[idx]?.id && p.id && rawQs[idx].id !== p.id && !String(rawQs[idx].id).includes(lesson.id)) {
        return enrichQuestionObject(q);
      }
      if (p.question && lesson.id === 'toeic-prep-time-by-until-within' && idx === 1) {
        const curStem = normStem(qStem(q));
        if (curStem !== 'the exhibition will remain open _____ sunday evening.') {
          return enrichQuestionObject(q);
        }
      }
      return enrichQuestionObject(q, p);
    });
  }

  return exs.map((ex, idx) => enrichQuestionObject({
    ...ex,
    id: ex.id || `${lesson.id}-ex-${idx + 1}`,
    choices: [...ex.choices]
  }));
}

export function applyGrammarRuntimeOverrides(lessons) {
  if (!Array.isArray(lessons)) return [];
  return lessons.map(lesson => {
    if (!lesson || typeof lesson !== 'object') return lesson;
    const rawQs = Array.isArray(lesson.questions) ? lesson.questions : [];
    const hasReconstructedQs = rawQs.some(q => Number(q?.contentVersion) >= 2);
    const resolved = getResolvedGrammarQuestions(lesson);
    const exPatches = hasReconstructedQs ? QUESTION_OVERRIDES_BY_LESSON[lesson.id] : null;
    const resolvedExercises = Array.isArray(lesson.exercises)
      ? lesson.exercises.filter(ex => ex && typeof ex === 'object' && Array.isArray(ex.choices) && ex.choices.length > 0).map((ex, idx) => {
          const p = exPatches?.[idx] && !exPatches[idx].question ? exPatches[idx] : null;
          return enrichQuestionObject({
            ...ex,
            id: ex.id || `${lesson.id}-ex-${idx + 1}`,
            choices: [...ex.choices]
          }, p);
        })
      : lesson.exercises;
    return {
      ...lesson,
      _grammarResolved: true,
      questions: resolved,
      ...(Array.isArray(lesson.exercises) ? { exercises: resolvedExercises } : {})
    };
  });
}

export const GRAMMAR_OVERRIDES_META = {
  clonedSignaturesCount: CLONED_SIGNATURES.size,
  curatedLessonsCount: Object.keys(CURATED_LESSON_QUESTIONS).length,
  curatedPart5Count: Object.keys(CURATED_LESSON_QUESTIONS).filter(k => k.startsWith('toeic-part5-')).length,
  questionPatchLessonsCount: Object.keys(QUESTION_OVERRIDES_BY_LESSON).length
};
