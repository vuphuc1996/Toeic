import { assertValidSentenceCompletionBank } from '../sentence-completion.js?__release=2.96.6';
import { buildObjectiveResourceIndex, buildObjectiveCriterionIndex } from '../learning-outcome-progress.js?__release=2.96.6';

// Keep this release marker synchronized with data/manifest.json and sw.js.
export const APP_RELEASE_VERSION = '2.96.6';
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const DATA_CACHE = 'toeic-vocabulary-data-v2.96.6';
export const DB_NAME = 'toeic-vocabulary-phase1';
export const DB_STORE = 'workspace';
export const DB_VERSION = 1;
export const COMPACT_LAYOUT_MEDIA_QUERY =
  '(max-width:850px), screen and (orientation:landscape) and (max-height:600px) and (max-width:1199px)';

export const DEFAULT_TTS_SETTINGS = {
  accent: 'en-US',
  defaultGender: 'female',
  maleVoiceURI: '',
  femaleVoiceURI: '',
  rate: 0.92,
  pitch: 1,
  volume: 1,
  wordPauseMs: 900,
  sentencePauseMs: 850
};

export const SPEECH_START_TIMEOUT_MS = 10000;
export const SPEECH_END_TIMEOUT_MIN_MS = 20000;
export const PART1_TITLE_PAUSE_MS = 1000;
export const PART1_LEAD_IN_PAUSE_MS = 1000;
export const PART1_OPTION_LABEL_PAUSE_MS = 1500;
export const PART1_OPTION_GAP_MS = 1300;
export const PART_SEQUENCE_PAUSE_MS = 1000;
export const PART_OPTION_LABEL_PAUSE_MS = 1000;
export const PART_OPTION_GAP_MS = 1000;
export const PART1_LEAD_IN_TEXT = 'Now, listen to the four statements.';

export const REVIEW_INTERVALS = [
  10 * 60 * 1000,
  1 * 86400000,
  3 * 86400000,
  7 * 86400000,
  14 * 86400000,
  30 * 86400000
];
export const PRACTICE_DEFAULT_REMINDER = {
  enabled: false,
  intervalMinutes: 60,
  nextAt: null,
  pendingAnswered: true,
  lastTriggeredAt: null,
  pendingWordId: null
};
export const REMINDER_INTERVAL_OPTIONS = [60, 90, 120, 180];

export const FLASH_SESSION_SIZE = 10;

export const TOPIC_ICON_BY_ID = Object.freeze({
  TIME: 'time',
  OFFICE: 'office',
  BUSINESS: 'business',
  MEETING: 'meeting',
  TRAVEL: 'travel',
  TRANSPORT: 'transport',
  HR: 'hr',
  FINANCE: 'finance',
  PURCHASING: 'purchasing',
  CUSTOMER: 'customer',
  SHIPPING: 'shipping',
  TECHNOLOGY: 'technology',
  MARKETING: 'marketing',
  FACILITY: 'facility',
  QUALITY: 'quality',
  DAILY: 'daily',
  LEGAL: 'legal',
  HEALTH: 'health',
  ENVIRONMENT: 'environment',
  EDUCATION: 'education',
  FOOD: 'food',
  HOTEL: 'hotel',
  EVENT: 'event',
  COMMUNICATION: 'communication',
  CONSTRUCTION: 'construction',
  SHOPPING: 'shopping',
  BANKING: 'banking',
  CAREER: 'career',
  WEATHER: 'weather',
  HEALTHCARE: 'healthcare',
  AIRPORT: 'airport',
  REAL_ESTATE: 'real-estate'
});

export const FLASH_TOPIC_META = {
  ALL: { label: 'Học tổng hợp', emoji: '🎯', desc: 'Trộn từ nhiều chủ đề' },
  TIME: { label: 'Thời gian', emoji: '⏰' },
  OFFICE: { label: 'Văn phòng', emoji: '💼' },
  BUSINESS: { label: 'Kinh doanh', emoji: '📈' },
  MEETING: { label: 'Cuộc họp', emoji: '🤝' },
  TRAVEL: { label: 'Du lịch', emoji: '✈️' },
  TRANSPORT: { label: 'Giao thông', emoji: '🚆' },
  HR: { label: 'Nhân sự', emoji: '🧑‍💼' },
  FINANCE: { label: 'Tài chính', emoji: '💳' },
  PURCHASING: { label: 'Mua hàng', emoji: '🛒' },
  CUSTOMER: { label: 'Khách hàng', emoji: '💬' },
  SHIPPING: { label: 'Vận chuyển', emoji: '📦' },
  TECHNOLOGY: { label: 'Công nghệ', emoji: '💻' },
  MARKETING: { label: 'Tiếp thị', emoji: '📣' },
  FACILITY: { label: 'Cơ sở vật chất', emoji: '🏢' },
  QUALITY: { label: 'Chất lượng', emoji: '⭐' },
  DAILY: { label: 'Thông dụng', emoji: '🌱' },
  LEGAL: { label: 'Pháp lý', emoji: '⚖️' },
  HEALTH: { label: 'Sức khỏe & an toàn', emoji: '🦺' },
  ENVIRONMENT: { label: 'Môi trường', emoji: '🌿' },
  EDUCATION: { label: 'Giáo dục', emoji: '🎓' },
  FOOD: { label: 'Ẩm thực & nhà hàng', emoji: '🍽️' },
  HOTEL: { label: 'Khách sạn', emoji: '🏨' },
  EVENT: { label: 'Sự kiện', emoji: '🎤' },
  COMMUNICATION: { label: 'Giao tiếp', emoji: '💬' },
  CONSTRUCTION: { label: 'Xây dựng', emoji: '🏗️' },
  SHOPPING: { label: 'Mua sắm', emoji: '🛍️' },
  BANKING: { label: 'Ngân hàng', emoji: '💳' },
  CAREER: { label: 'Nghề nghiệp', emoji: '🚀' },
  WEATHER: { label: 'Thời tiết', emoji: '🌤️' },
  HEALTHCARE: { label: 'Y tế', emoji: '🩺' },
  AIRPORT: { label: 'Sân bay', emoji: '🛫' },
  REAL_ESTATE: { label: 'Bất động sản', emoji: '🏙️' }
};

export const FLASH_TOPIC_GROUPS = [
  { id: 'SALES', label: 'Bán hàng & doanh số', description: 'Sales, doanh số, khách hàng và tiếp thị', emoji: '💹', sources: ['BUSINESS', 'MARKETING', 'CUSTOMER'] },
  { id: 'SUPPLY_CHAIN', label: 'Chuỗi cung ứng', description: 'Mua hàng, kho vận, giao nhận và vận tải', emoji: '🚚', sources: ['SHIPPING', 'TRANSPORT', 'PURCHASING'] },
  { id: 'INSURANCE', label: 'Bảo hiểm', description: 'Hợp đồng, quyền lợi, rủi ro và thanh toán', emoji: '🛡️', sources: ['FINANCE', 'HEALTHCARE', 'HR', 'LEGAL'] },
  { id: 'MANUFACTURING', label: 'Sản xuất', description: 'Nhà máy, quy trình, chất lượng và thiết bị', emoji: '🏭', sources: ['QUALITY', 'FACILITY', 'BUSINESS', 'TECHNOLOGY'] },
  { id: 'COMPLAINTS', label: 'Khiếu nại khách hàng', description: 'Phản hồi, xử lý vấn đề và dịch vụ', emoji: '🧾', sources: ['CUSTOMER', 'COMMUNICATION', 'QUALITY'] },
  { id: 'PUBLIC_RELATIONS', label: 'Quan hệ công chúng', description: 'Truyền thông, sự kiện và hình ảnh thương hiệu', emoji: '📣', sources: ['MARKETING', 'COMMUNICATION', 'EVENT'] },
  { id: 'RESEARCH', label: 'Nghiên cứu & phát triển', description: 'Nghiên cứu, thử nghiệm và cải tiến', emoji: '🔬', sources: ['TECHNOLOGY', 'EDUCATION', 'QUALITY'] },
  { id: 'ENERGY', label: 'Năng lượng & tiện ích', description: 'Điện, nước, năng lượng và vận hành cơ sở', emoji: '⚡', sources: ['ENVIRONMENT', 'FACILITY', 'TECHNOLOGY'] },
  { id: 'SAFETY', label: 'An ninh & an toàn', description: 'An toàn lao động, quy định và bảo vệ', emoji: '🦺', sources: ['HEALTH', 'FACILITY', 'LEGAL'] },
  { id: 'PUBLIC_SERVICE', label: 'Dịch vụ công', description: 'Cơ quan, thủ tục, dịch vụ và thông báo', emoji: '🏛️', sources: ['LEGAL', 'COMMUNICATION', 'BUSINESS'] },
  { id: 'MEDIA', label: 'Truyền thông & giải trí', description: 'Nội dung, quảng bá, sự kiện và phương tiện', emoji: '🎬', sources: ['MARKETING', 'COMMUNICATION', 'EVENT'] },
  { id: 'PROJECT', label: 'Quản lý dự án', description: 'Kế hoạch, tiến độ, cuộc họp và nguồn lực', emoji: '🗂️', sources: ['BUSINESS', 'MEETING', 'TIME', 'FACILITY'] }
];

export const MOCK_HISTORY_KEY = 'toeic:mock-history:v1';
export const MOCK_ACTIVE_KEY = 'toeic:mock-active:v1';
export const MOCK_RESULT_KEY = 'toeic:mock-last-result:v1';
export const MOCK_PENDING_REVIEW_KEY = 'toeic:mock-pending-review:v1';
export const MOCK_USAGE_KEY = 'toeic:mock-usage:v1';

export const MOCK_PART_TIPS = {
  'Part 1': 'Luyện nhận diện người/vật, hành động chính, vị trí và trạng thái trong ảnh. Nghe động từ và cụm giới từ thay vì chỉ bắt danh từ.',
  'Part 2': 'Nhận diện từ để hỏi, ý định xác nhận/đề nghị và chọn câu đáp tự nhiên; cảnh giác câu trả lời đúng ngữ pháp nhưng sai ngữ cảnh.',
  'Part 3': 'Nghe mục đích cuộc gọi, vai trò người nói, vấn đề, thời gian và bước tiếp theo. Tập ghi nhớ thông tin xuyên suốt cả hội thoại.',
  'Part 4': 'Xác định loại thông báo, đối tượng nghe, mốc thời gian, địa điểm và hướng dẫn/hành động tiếp theo.',
  'Part 5': 'Ôn từ loại, hòa hợp chủ-vị, thì, dạng động từ, giới từ, liên từ và cấu trúc câu; đọc cả câu trước khi chọn.',
  'Part 6': 'Luyện liên kết câu/đoạn, tham chiếu đại từ, từ nối và câu chèn; đọc mạch văn trước và sau chỗ trống.',
  'Part 7': 'Đọc câu hỏi để xác định mục tiêu, định vị tên/ngày/số liệu, nhận diện paraphrase và đối chiếu chéo các tài liệu.'
};

export const EXAM_PROFILES = Object.freeze([
  {
    id: 'toeic-lr',
    title: 'TOEIC Listening & Reading',
    status: 'READY',
    badge: 'Đang hoạt động',
    description: 'Đầy đủ 1.573 từ vựng, Flashcard 10 từ, Ngữ pháp, Đọc hiểu, Nghe hiểu, Lộ trình học và Thi thử 7 Part.'
  },
  {
    id: 'toeic-speaking',
    title: 'TOEIC Speaking',
    status: 'NOT_READY',
    badge: 'Chưa phát hành ngân hàng đề',
    description: 'Khung kỹ năng đã tách riêng trong kiến trúc. Hiện chưa có bộ câu hỏi nói và bài chấm phát âm độc lập.'
  },
  {
    id: 'toeic-writing',
    title: 'TOEIC Writing',
    status: 'NOT_READY',
    badge: 'Chưa phát hành ngân hàng đề',
    description: 'Chưa kích hoạt ở bản phát hành hiện tại. Không sử dụng điểm quy đổi hoặc bài tập giả lập.'
  },
  {
    id: 'ielts-general',
    title: 'IELTS Workspace',
    status: 'NOT_READY',
    badge: 'Chưa tích hợp dữ liệu',
    description: 'Sẵn sàng mở rộng qua cấu trúc học phần tách biệt khi có nguồn dữ liệu IELTS đã kiểm định.'
  }
]);

export const $ = (selector, root = document) => (root ? root.querySelector(selector) : null);
export const $$ = (selector, root = document) => (root ? [...root.querySelectorAll(selector)] : []);
export const icon = (name, cls = 'ui-icon') => `<svg class="${cls}" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;

export function normalizeText(value = '') {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').trim();
}

export function normalizedAnswer(value = '') {
  return normalizeText(String(value).replace(/\s+/g, ' ').trim()).replace(/[’']/g, "'");
}

export function escapeHtml(value = '') {
  return String(value).replace(/[&<>\"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function displayWord(value = '') {
  const text = String(value);
  return text ? text.charAt(0).toLocaleUpperCase('en-US') + text.slice(1) : text;
}

export const state = {
  words: [],
  topicWordIndex: new Map(),
  baseWords: [],
  dataManifest: null,
  vocabularyMigrationRestoredCount: 0,
  categories: [],
  sentenceCompletionItems: [],
  sentenceCompletionSeenIds: [],
  relatedTerms: new Map(),
  personalVocabulary: { schemaVersion: 3, additions: [], overrides: {}, overrideBaseSigs: {}, deletedBaseIds: [] },
  staleOverrideIds: [],
  wordSources: new Map(),
  grammarLessons: [],
  foundationLessons: [],
  foundationReadingPassages: [],
  foundationReadingExtendedPassages: [],
  foundationReadingProgress: {},
  foundationListeningClips: [],
  foundationListeningProgress: {},
  foundationOutcomeRegistry: null,
  alphabetSoundItems: [],
  alphabetSoundProgress: {},
  placementQuestions: [],
  placementObjectiveMap: null,
  objectiveResourceMap: null,
  objectiveResourceIndex: {},
  objectiveCriterionMap: null,
  objectiveCriterionIndex: {},
  objectiveProgress: {},
  placementState: null,
  foundationProgress: {},
  foundationStartLevel: 'ALL',
  readings: [],
  listening: [],
  grammarProgress: {},
  readingProgress: {},
  listeningProgress: {},
  activeListening: null,
  speechRate: 1,
  activeGrammarLesson: null,
  activeReading: null,
  activeWordId: null,
  activeFoundationLesson: null,
  activePage: 'dashboard',
  activeLetter: '',
  deferredInstall: null,
  localWorkspace: false,
  progress: {},
  reminder: { ...PRACTICE_DEFAULT_REMINDER },
  settings: { autoNextEnabled: true, autoNextDelaySeconds: 3, fontScale: 1, tts: { ...DEFAULT_TTS_SETTINGS } },
  notificationProvider: null,
  swRegistration: null,
  currentQuestion: null,
  questionStartedAt: null,
  questionAnswered: false,
  practiceReviewPending: false,
  sessionSeenIds: [],
  lastFeedback: null,
  autoAdvanceTimer: null,
  autoAdvanceTransitionTimer: null,
  autoAdvanceAt: null,
  autoAdvanceRemaining: null,
  autoAdvanceDuration: 3000,
  autoAdvanceCancelled: false,
  autoAdvanceWaiting: false,
  lastAIPrompt: '',
  lastGoogleQuery: '',
  flashProgress: {},
  flashSession: null,
  flashQuizIndex: 0,
  flashQuizAnswers: [],
  pendingPracticeBatch: null,
  pendingFoundationAssessment: null,
  pendingSinglePractice: null,
  pendingFlashQuizResult: null,
  pendingPlacementResult: false,
  pendingMockResult: null,
  practiceSessionId: null,
  practiceResumeNoticeDismissed: false,
  modalActionInProgress: false,
  foundationAssessmentDrafts: {},
  mockExam: null,
  mockHistory: [],
  mockUsageCounts: {},
  mockTickTimer: null,
  lastMockResult: null,
  moduleStatus: {},
  learnerStorageStatus: {},
  dashboardDueCount: 0,
  installGuideOpen: false,
  reminderChecking: false
};

export const uiRefs = {
  learningFocusState: { active: false, kind: '', nodes: [], returnFocusTarget: null },
  assessmentResultFocusState: null,
  modalReturnFocusTarget: null,
  modalBackgroundSnapshots: null,
  pendingPreviewAction: null,
  learningLevelAnimationFrame: 0,
  scrollRevealObserver: null,
  scrollRevealMutationObserver: null,
  scrollRevealInitialized: false,
  selectedExamProfile: 'toeic-lr',
  handlers: {}
};

export function registerUiHandlers(nextHandlers = {}) {
  Object.assign(uiRefs.handlers, nextHandlers);
}

export const LEARNING_MODULE_DEFS = Object.freeze({
  grammar: {
    label: 'Ngữ pháp TOEIC',
    paths: ['./data/grammar/lessons.json'],
    assign([data]) { state.grammarLessons = Array.isArray(data?.lessons) ? data.lessons : []; },
    refresh() {
      uiRefs.handlers.populateFilters?.();
      uiRefs.handlers.renderGrammarLibrary?.();
    }
  },
  reading: {
    label: 'Đọc hiểu TOEIC',
    paths: ['./data/readings/reading-library.json'],
    assign([data]) { state.readings = Array.isArray(data?.readings) ? data.readings : []; },
    refresh() {
      uiRefs.handlers.populateFilters?.();
      uiRefs.handlers.renderReadingLibrary?.();
      uiRefs.handlers.renderToeicPartInsights?.();
    }
  },
  listening: {
    label: 'Nghe hiểu TOEIC',
    paths: ['./data/listening/listening-library.json'],
    assign([data]) { state.listening = Array.isArray(data?.listening) ? data.listening : []; },
    refresh() {
      uiRefs.handlers.populateFilters?.();
      uiRefs.handlers.renderListeningLibrary?.();
      uiRefs.handlers.renderToeicPartInsights?.();
    }
  },
  foundation: {
    label: 'Lộ trình Foundation',
    paths: ['./data/learning-path/pre-a1-a1.json', './data/learning-path/b1-c1.json'],
    assign([preData, b1Data]) {
      state.foundationLessons = [
        ...(Array.isArray(preData?.lessons) ? preData.lessons : []),
        ...(Array.isArray(b1Data?.lessons) ? b1Data.lessons : [])
      ];
    },
    refresh() { uiRefs.handlers.renderFoundationPath?.(); }
  },
  foundationReading: {
    label: 'Đọc hiểu Foundation',
    paths: ['./data/learning-path/foundation-reading.json'],
    assign([data]) { state.foundationReadingPassages = Array.isArray(data?.passages) ? data.passages : []; },
    refresh() { uiRefs.handlers.renderFoundationPath?.(); }
  },
  foundationReadingExtended: {
    label: 'Đọc hiểu mở rộng',
    paths: ['./data/learning-path/foundation-reading-extended.json'],
    assign([data]) { state.foundationReadingExtendedPassages = Array.isArray(data?.passages) ? data.passages : []; },
    refresh() { uiRefs.handlers.renderFoundationPath?.(); }
  },
  foundationListening: {
    label: 'Nghe hiểu Foundation',
    paths: ['./data/learning-path/foundation-listening.json'],
    assign([data]) { state.foundationListeningClips = Array.isArray(data?.clips) ? data.clips : []; },
    refresh() { uiRefs.handlers.renderFoundationPath?.(); }
  },
  alphabetSounds: {
    label: 'Bảng chữ cái & Âm đầu',
    paths: ['./data/learning-path/alphabet-sounds.json'],
    assign([data]) { state.alphabetSoundItems = Array.isArray(data?.letters) ? data.letters : []; },
    refresh() { uiRefs.handlers.renderFoundationPath?.(); }
  },
  placement: {
    label: 'Đánh giá đầu vào',
    paths: ['./data/learning-path/placement-diagnostic.json'],
    assign([data]) { state.placementQuestions = Array.isArray(data?.questions) ? data.questions : []; },
    refresh() {}
  },
  objectives: {
    label: 'Ánh xạ mục tiêu học tập',
    paths: [
      './data/learning-path/placement-objective-map.json',
      './data/learning-path/objective-resource-map.json',
      './data/learning-path/objective-outcomes.json',
      './data/learning-path/objective-criterion-map.json'
    ],
    assign([placementMapData, objectiveMapData, objectiveOutcomesData, objectiveCriterionMapData]) {
      state.placementObjectiveMap = placementMapData && Array.isArray(placementMapData.questionMappings) ? placementMapData : null;
      state.objectiveResourceMap = objectiveMapData && Array.isArray(objectiveMapData.objectives) ? objectiveMapData : null;
      state.foundationOutcomeRegistry = objectiveOutcomesData && Array.isArray(objectiveOutcomesData.objectives) ? objectiveOutcomesData : null;
      state.objectiveCriterionMap = objectiveCriterionMapData && Array.isArray(objectiveCriterionMapData.mappings) ? objectiveCriterionMapData : null;
      state.objectiveResourceIndex = buildObjectiveResourceIndex(state.objectiveResourceMap || {});
      state.objectiveCriterionIndex = buildObjectiveCriterionIndex(state.objectiveCriterionMap || {});
    },
    refresh() {
      uiRefs.handlers.renderLearningObjectiveProgress?.();
      uiRefs.handlers.renderRecallQueue?.();
    }
  },
  sentenceCompletion: {
    label: 'Luyện tập TOEIC Part 5',
    paths: ['./data/practice/part5-sentence-completion.json'],
    assign([data]) {
      if (!Array.isArray(data?.questions) || !data.questions.length) {
        throw new Error('Ngân hàng TOEIC Part 5 không có câu hỏi hợp lệ.');
      }
      state.sentenceCompletionItems = assertValidSentenceCompletionBank(data.questions, state.baseWords);
    },
    refresh() { uiRefs.handlers.refreshPracticeModeAvailability?.(); }
  }
});

export function renderExamWorkspaceMatrix() {
  const host = $('#examWorkspaceList');
  if (!host) return;
  host.innerHTML = EXAM_PROFILES.map(profile => {
    const ready = profile.status === 'READY';
    return `<article class="exam-workspace-card ${ready ? 'is-ready' : 'is-not-ready'}" data-exam-profile="${escapeHtml(profile.id)}" data-exam-status="${escapeHtml(profile.status)}">
      <strong>${escapeHtml(profile.title)}</strong>
      <span class="exam-workspace-status">${escapeHtml(profile.badge)}</span>
      <small>${escapeHtml(profile.description)}</small>
    </article>`;
  }).join('');
}

