import { $, $$, state, uiRefs } from '../core/state.js?__release=2.96.6';
import { dbSet } from '../core/storage.js?__release=2.96.6';
import { syncPageModuleStateBanner } from '../core/release-loader.js?__release=2.96.6';
import { stopSpeech } from '../core/tts.js?__release=2.96.6';
import { closeLearningFocus } from './modal.js?__release=2.96.6';
import { toast, showResumableActivityToast } from './toast.js?__release=2.96.6';

let navigationScrollResetToken = 0;

export function applyMainNavigationScrollReset() {
  const roots = [];
  const seen = new Set();
  const candidates = [
    typeof document !== 'undefined' ? document.scrollingElement : null,
    typeof document !== 'undefined' ? document.documentElement : null,
    typeof document !== 'undefined' ? document.body : null,
    $('#page-content'),
    $('#main-content')
  ];
  for (const node of candidates) {
    if (node && !seen.has(node)) {
      seen.add(node);
      roots.push(node);
    }
  }
  for (const root of roots) {
    if (typeof root.scrollTo === 'function') {
      try {
        root.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } catch {
        root.scrollTo(0, 0);
      }
    }
    root.scrollTop = 0;
    root.scrollLeft = 0;
  }
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch {
      window.scrollTo(0, 0);
    }
  }
}

export function resetMainNavigationScroll(expectedPage = state.activePage) {
  const token = ++navigationScrollResetToken;
  applyMainNavigationScrollReset();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      if (token !== navigationScrollResetToken) return;
      if (expectedPage && state.activePage !== expectedPage) return;
      applyMainNavigationScrollReset();
    });
  }
}

export function navigate(page, options = {}) {
  if (page === 'progress') page = 'dashboard';
  const pageChanged = page !== state.activePage;
  const shouldOfferResumableToast =
    pageChanged &&
    !options?.skipResumableToast &&
    ((page === 'practice' && uiRefs.handlers.hasResumablePracticeSession?.() && !state.practiceResumeNoticeDismissed) ||
      (page === 'mock' &&
        ((state.mockExam?.status === 'active' && !state.mockExam.resumeNoticeDismissed) ||
          (state.pendingMockResult && !state.pendingMockResult.resumeNoticeDismissed))));
  if (pageChanged) uiRefs.handlers.setQuickHelpOpen?.(false);
  if (uiRefs.learningFocusState.active && pageChanged) {
    const focusClosed = closeLearningFocus();
    if (!focusClosed || uiRefs.learningFocusState.active) return;
  }
  if (state.activePage === 'listening' && page !== 'listening') stopSpeech();
  if (state.activePage === 'mock' && page !== 'mock' && state.mockExam?.status === 'active') stopSpeech();
  if (state.activePage === 'practice' && page !== 'practice') uiRefs.handlers.pauseAutoAdvance?.();
  state.activePage = page;
  $$('.page').forEach(p => p.classList.toggle('active', p.id === `page-${page}`));
  $$('[data-page]').forEach(b => {
    const selected = b.dataset.page === page;
    b.classList.toggle('active', selected);
    if (selected) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  const titles = {
    dashboard: 'Tổng quan học tập',
    foundation: 'Lộ trình học',
    dictionary: 'Từ điển',
    flashcards: 'Flashcards',
    practice: 'Ôn tập ngắt quãng',
    mock: 'Thi thử',
    grammar: 'Ngữ pháp',
    reading: 'Đọc hiểu',
    listening: 'Nghe hiểu',
    data: 'Quản lý dữ liệu',
    settings: 'Cấu hình'
  };
  const pageTitleEl = $('#pageTitle');
  if (pageTitleEl) pageTitleEl.textContent = titles[page] || 'Tổng quan';
  if (page === 'dashboard') {
    uiRefs.handlers.renderDashboardFigmaOverview?.();
    uiRefs.handlers.renderToeicPartInsights?.();
    uiRefs.handlers.renderLearningObjectiveProgress?.();
    uiRefs.handlers.renderRecallQueue?.();
  }
  if (page === 'dictionary') uiRefs.handlers.renderDictionary?.();
  if (page === 'flashcards') uiRefs.handlers.renderFlashHome?.();
  if (page === 'data') uiRefs.handlers.renderDataTable?.();
  if (page === 'practice') {
    if (!state.currentQuestion) void uiRefs.handlers.nextQuestion?.();
    uiRefs.handlers.renderQuestion?.();
    uiRefs.handlers.updatePracticeStats?.();
    uiRefs.handlers.resumeAutoAdvance?.();
  }
  if (page === 'foundation') uiRefs.handlers.renderFoundationPath?.();
  if (page === 'grammar') uiRefs.handlers.renderGrammarLibrary?.();
  if (page === 'reading') uiRefs.handlers.renderReadingLibrary?.();
  if (page === 'listening') uiRefs.handlers.renderListeningLibrary?.();
  if (page === 'mock') uiRefs.handlers.openMockWorkspace?.();
  syncPageModuleStateBanner(page);
  const quickHelpRoot = $('#quickHelp');
  if (quickHelpRoot) quickHelpRoot.hidden = page === 'mock' && state.mockExam?.status === 'active';
  if (page === 'settings') uiRefs.handlers.renderReminderStatus?.();
  if (pageChanged) observeActivePageScrollReveal(page);
  if (pageChanged) {
    resetMainNavigationScroll(page);
    const skipFocus = Boolean(options?.skipFocus || document.activeElement === $('#globalSearch') || document.activeElement?.id === 'globalSearch');
    if (!skipFocus) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (state.activePage !== page) return;
          if (document.activeElement === $('#globalSearch') || document.activeElement?.id === 'globalSearch') return;
          const activePageHeading = $(`#page-${page} .page-heading h1`) || $(`#page-${page} h1`) || $('#pageTitle');
          if (activePageHeading?.isConnected) {
            if (!activePageHeading.hasAttribute?.('tabindex')) activePageHeading.setAttribute?.('tabindex', '-1');
            activePageHeading.focus?.({ preventScroll: true });
          }
        });
      });
    }
  }
  if (shouldOfferResumableToast) showResumableActivityToast();
}

export function openMobileGroupMenu(group) {
  const menu = $('#mobileGroupMenu');
  const title = $('#mobileGroupTitle');
  const options = $('#mobileGroupOptions');
  if (!menu || !title || !options) return;
  const groups = {
    learning: {
      title: 'Học tập',
      items: [
        ['foundation', 'Lộ trình học', 'Chọn cấp độ bắt đầu phù hợp'],
        ['mock', 'Thi thử TOEIC', '15 phút, 60 phút hoặc Full Test 200 câu'],
        ['flashcards', 'Flashcard từ vựng', 'Học theo lượt 10 từ và kiểm tra nhanh'],
        ['grammar', 'Ngữ pháp', 'Cấu trúc câu và điểm ngữ pháp'],
        ['reading', 'Đọc hiểu', 'Email, thông báo và bài đọc'],
        ['listening', 'Nghe', 'Hội thoại và bài nói TOEIC']
      ]
    },
    config: {
      title: 'Cấu hình',
      items: [
        ['settings', 'Cấu hình', 'Nhắc học và tùy chỉnh'],
        ['data', 'Quản lý dữ liệu', 'Từ vựng cá nhân và sao lưu']
      ]
    }
  };
  const data = groups[group];
  if (!data) return;
  title.textContent = data.title;
  options.innerHTML = data.items
    .map(
      ([page, label, desc]) =>
        `<button type="button" class="mobile-group-option" data-group-page="${page}"><strong>${label}</strong><small>${desc}</small><span>→</span></button>`
    )
    .join('');
  menu.hidden = false;
}

export function bindResponsiveHeaderLayout() {
  const host = $('.topbar-actions');
  if (!host) return;
  const tablet = window.matchMedia('(min-width:641px) and (max-width:1199px)');
  const mobile = window.matchMedia('(max-width:640px)');
  const portrait = window.matchMedia('(orientation:portrait)');
  const compactPortrait = window.matchMedia('(orientation:portrait) and (max-width:850px)');
  const compactPhoneLandscape = window.matchMedia('(orientation:landscape) and (max-height:600px) and (max-width:1199px)');
  let refreshFrame = 0;

  const syncViewportHeight = () => {
    const height = Number(window.innerHeight || document.documentElement.clientHeight || 0);
    if (Number.isFinite(height) && height > 0) {
      document.documentElement.style.setProperty('--app-viewport-height', `${Math.round(height)}px`);
    }
  };

  const apply = () => {
    syncViewportHeight();
    const isPortrait = portrait.matches;
    const isPhoneDevice = document.body.dataset.deviceType === 'phone';
    document.body.dataset.viewportOrientation = isPortrait ? 'portrait' : 'landscape';
    host.dataset.responsiveHeaderLayout = mobile.matches ? 'mobile' : tablet.matches ? 'tablet' : 'desktop';
    const railWidth = Math.round(host.getBoundingClientRect().width);
    host.dataset.deviceGreetingMode =
      compactPortrait.matches || (isPhoneDevice && compactPhoneLandscape.matches) || railWidth < 340 ? 'icon' : 'full';
  };

  const scheduleApply = () => {
    syncViewportHeight();
    if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
    refreshFrame = window.requestAnimationFrame(() => {
      refreshFrame = 0;
      apply();
    });
  };

  apply();
  [tablet, mobile, portrait, compactPortrait, compactPhoneLandscape].forEach(query => {
    if (typeof query.addEventListener === 'function') query.addEventListener('change', scheduleApply);
    else query.addListener?.(scheduleApply);
  });
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(scheduleApply);
    observer.observe(host);
  }
  const settleAfterRotation = () => {
    [0, 80, 180, 360].forEach(delay => window.setTimeout(scheduleApply, delay));
  };
  window.addEventListener('resize', scheduleApply, { passive: true });
  window.addEventListener('orientationchange', settleAfterRotation, { passive: true });
  window.visualViewport?.addEventListener('resize', settleAfterRotation, { passive: true });
  window.screen?.orientation?.addEventListener?.('change', settleAfterRotation);
  window.addEventListener('pageshow', settleAfterRotation);
}

const SCROLL_REVEAL_SELECTOR =
  '.page > .panel:not(.data-panel),.page > .toeic-progress-panel,.page .level-meter-panel,.page .metric-card,.page .topic-disc,.page .toeic-part-card';

export function animateLearningLevelMeter() {
  const panel = $('.level-meter-panel');
  const bar = $('#learningLevelProgress');
  const score = $('#learningLevelScore');
  if (!panel || !bar || panel.dataset.levelMeterVisible !== 'true') return;
  const target = Math.max(0, Math.min(100, Number(bar.dataset.target) || 0));
  const current = Math.max(0, Math.min(100, Number(bar.dataset.current) || 0));
  if (uiRefs.learningLevelAnimationFrame) cancelAnimationFrame(uiRefs.learningLevelAnimationFrame);
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
  if (reduced || Math.abs(target - current) < 1) {
    bar.style.width = `${target}%`;
    bar.dataset.current = String(target);
    if (score) score.textContent = `${target}/100`;
    return;
  }
  const startedAt = performance.now();
  const duration = 920;
  const delta = target - current;
  const step = now => {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(current + delta * eased);
    bar.style.width = `${value}%`;
    bar.dataset.current = String(value);
    if (score) score.textContent = `${value}/100`;
    if (progress < 1) uiRefs.learningLevelAnimationFrame = requestAnimationFrame(step);
    else {
      bar.style.width = `${target}%`;
      bar.dataset.current = String(target);
      if (score) score.textContent = `${target}/100`;
      uiRefs.learningLevelAnimationFrame = 0;
    }
  };
  uiRefs.learningLevelAnimationFrame = requestAnimationFrame(step);
}

export function observeScrollReveal(root) {
  if (!root || !uiRefs.scrollRevealObserver) return;
  const nodes = [];
  if (root.matches?.(SCROLL_REVEAL_SELECTOR)) nodes.push(root);
  root.querySelectorAll?.(SCROLL_REVEAL_SELECTOR).forEach(node => nodes.push(node));
  nodes.forEach(node => {
    if (node.dataset.scrollRevealBound === 'true') return;
    const ownerPage = node.closest('.page');
    if (ownerPage && !ownerPage.classList.contains('active')) return;
    if (!node.getClientRects().length || getComputedStyle(node).display === 'none') return;
    node.dataset.scrollRevealBound = 'true';
    node.classList.add('scroll-reveal-pending');
    uiRefs.scrollRevealObserver.observe(node);
  });
}

export function observeActivePageScrollReveal(page) {
  const root = $(`#page-${page}`);
  if (root) observeScrollReveal(root);
}

export function initializeScrollReveal() {
  if (uiRefs.scrollRevealInitialized) return;
  uiRefs.scrollRevealInitialized = true;
  const pageContent = $('#page-content');
  if (!pageContent) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
  if (reduced || typeof IntersectionObserver === 'undefined') {
    pageContent.querySelectorAll('.level-meter-panel').forEach(panel => {
      panel.dataset.levelMeterVisible = 'true';
    });
    animateLearningLevelMeter();
    return;
  }
  uiRefs.scrollRevealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const node = entry.target;
        node.classList.remove('scroll-reveal-pending');
        node.classList.add('scroll-revealed');
        uiRefs.scrollRevealObserver.unobserve(node);
        if (node.matches('.level-meter-panel')) {
          node.dataset.levelMeterVisible = 'true';
          animateLearningLevelMeter();
        }
      });
    },
    { root: pageContent, threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
  );
  const activePage = pageContent.querySelector('.page.active');
  if (activePage) observeScrollReveal(activePage);
  if (typeof MutationObserver !== 'undefined') {
    uiRefs.scrollRevealMutationObserver = new MutationObserver(records => {
      const changedPages = new Set();
      records.forEach(record => {
        if (!record.addedNodes?.length) return;
        const page = record.target.closest?.('.page');
        if (page?.classList.contains('active')) changedPages.add(page);
      });
      changedPages.forEach(page => observeScrollReveal(page));
    });
    uiRefs.scrollRevealMutationObserver.observe(pageContent, { childList: true, subtree: true });
  }
}

export function applyLearnerFontScale(value = state.settings.fontScale) {
  const allowed = [1, 1.125, 1.25];
  const scale = allowed.includes(Number(value)) ? Number(value) : 1;
  state.settings.fontScale = scale;
  const name = scale === 1.125 ? 'large' : scale === 1.25 ? 'xlarge' : '';
  if (name) document.documentElement.dataset.fontScale = name;
  else delete document.documentElement.dataset.fontScale;
  return scale;
}

export async function setLearnerFontScale(value) {
  const scale = applyLearnerFontScale(value);
  try {
    await dbSet('appSettings', state.settings);
    uiRefs.handlers.syncSettingsUI?.();
    toast(scale === 1 ? 'Đã đặt cỡ chữ vừa.' : scale === 1.125 ? 'Đã đặt cỡ chữ lớn.' : 'Đã đặt cỡ chữ rất lớn.');
  } catch (error) {
    console.warn('Không lưu được cỡ chữ:', error);
    toast('Không lưu được cỡ chữ trên thiết bị. Hãy thử lại.', 'error');
  }
}

export function detectDeviceProfile() {
  const ua = String(navigator.userAgent || '');
  const uaData = navigator.userAgentData || {};
  const platform = String(uaData.platform || navigator.platform || '');
  const touchPoints = Number(navigator.maxTouchPoints || 0);
  const isIPad = /iPad/i.test(ua) || (/MacIntel/i.test(platform) && touchPoints > 1);
  const isAndroid = /Android/i.test(ua) || /Android/i.test(platform);
  const isTablet = isIPad || /Tablet|PlayBook|Silk/i.test(ua) || (isAndroid && !/Mobile/i.test(ua));
  const isMobile = !isTablet && (uaData.mobile === true || /iPhone|iPod|Windows Phone|Android.*Mobile|Mobile/i.test(ua));
  let device = 'Laptop / PC';
  let symbol = 'icon-device-laptop';
  if (isTablet) {
    device = 'Máy tính bảng';
    symbol = 'icon-device-tablet';
  } else if (isMobile) {
    device = 'Điện thoại';
    symbol = 'icon-device-mobile';
  }
  let os = 'Thiết bị cá nhân';
  if (isIPad) os = 'iPadOS';
  else if (isAndroid) os = 'Android';
  else if (/iPhone|iPod/i.test(ua)) os = 'iOS';
  else if (/Windows/i.test(platform) || /Windows NT/i.test(ua)) os = 'Windows';
  else if (/Mac/i.test(platform) || /Mac OS/i.test(ua)) os = 'macOS';
  else if (/CrOS|Chrome OS/i.test(ua + ' ' + platform)) os = 'ChromeOS';
  else if (/Linux/i.test(platform) || /Linux/i.test(ua)) os = 'Linux';
  return { device, os, symbol };
}

export function renderDeviceGreeting() {
  const greeting = $('#deviceGreeting');
  if (!greeting) return;
  const profile = detectDeviceProfile();
  document.body.dataset.deviceType =
    profile.device === 'Điện thoại' ? 'phone' : profile.device === 'Máy tính bảng' ? 'tablet' : 'desktop';
  const name = $('#deviceGreetingName');
  const platform = $('#deviceGreetingPlatform');
  const use = $('#deviceGreetingIcon use');
  if (name) name.textContent = profile.device;
  if (platform) platform.textContent = profile.os;
  if (use) use.setAttribute('href', `#${profile.symbol}`);
  greeting.setAttribute('aria-label', `Xin chào! Bạn đang sử dụng ${profile.device}, hệ điều hành ${profile.os}.`);
  greeting.title = `Xin chào! Thiết bị hiện tại: ${profile.device} · ${profile.os}`;
}

export function updateDate() {
  const now = new Date();
  const label = $('#todayLabel');
  if (label) {
    label.textContent = new Intl.DateTimeFormat('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).format(now);
  }
}
