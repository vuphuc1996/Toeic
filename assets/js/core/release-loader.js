import {
  $,
  state,
  escapeHtml,
  APP_RELEASE_VERSION,
  LEARNING_MODULE_DEFS
} from './state.js?__release=2.96.6';
import { LocalNotificationProvider } from '../notification-provider.js?__release=2.96.6';

const moduleInflightPromises = new Map();

export function releaseDataUrl(path, version = APP_RELEASE_VERSION) {
  const url = new URL(path, document.baseURI);
  url.searchParams.set('__release', version);
  // Legacy workers strip __release but preserve __shell, forcing a fresh release-specific cache key.
  url.searchParams.set('__shell', version);
  return url.toString();
}

export async function fetchReleaseResponse(path, version = APP_RELEASE_VERSION, forceFresh = false) {
  const url = new URL(releaseDataUrl(path, version));
  if (forceFresh) url.searchParams.set('__sync', `${version}-${Date.now()}`);
  return fetch(url.toString(), { cache: forceFresh ? 'no-store' : 'reload' });
}

export async function fetchFreshReleaseResponse(path, version = APP_RELEASE_VERSION) {
  const response = await fetchReleaseResponse(path, version, true);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

export async function fetchReleaseResponseWithRetry(path, version = APP_RELEASE_VERSION) {
  let initialFailure = 'không xác định';
  try {
    const response = await fetchReleaseResponse(path, version);
    if (response.ok) return response;
    initialFailure = `HTTP ${response.status}`;
  } catch (error) {
    initialFailure = error?.message || String(error);
  }
  try {
    return await fetchFreshReleaseResponse(path, version);
  } catch (error) {
    throw new Error(`Không thể đồng bộ tài nguyên ${path}: lần tải đầu (${initialFailure}), lần tải mới (${error?.message || String(error)}).`);
  }
}

export async function gitBlobSha1(response) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Trình duyệt không hỗ trợ Web Crypto để xác minh tính toàn vẹn dữ liệu.');
  }
  const bytes = new Uint8Array(await response.clone().arrayBuffer());
  const header = new TextEncoder().encode('blob ' + bytes.byteLength + '\0');
  const payload = new Uint8Array(header.length + bytes.length);
  payload.set(header, 0);
  payload.set(bytes, header.length);
  const digest = await globalThis.crypto.subtle.digest('SHA-1', payload);
  return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
}

export async function verifyReleaseResponse(path, response, version, manifest) {
  const expected = manifest?.integrity?.[path];
  if (!/^[a-f0-9]{40}$/.test(expected || '')) {
    throw new Error('Manifest thiếu fingerprint SHA-1 hợp lệ cho ' + path + '.');
  }
  const actual = await gitBlobSha1(response);
  if (actual === expected) return response;
  const fresh = await fetchFreshReleaseResponse(path, version);
  const freshHash = await gitBlobSha1(fresh);
  if (freshHash !== expected) {
    throw new Error(
      'Tệp dữ liệu ' +
        path +
        ' vẫn không đồng bộ sau khi tải mới (fingerprint ' +
        freshHash.slice(0, 12) +
        '; manifest ' +
        expected.slice(0, 12) +
        ').'
    );
  }
  return fresh;
}

export async function readReleaseJson(path, response, version = APP_RELEASE_VERSION, manifest = null) {
  let verifiedResponse = response;
  if (manifest) verifiedResponse = await verifyReleaseResponse(path, response, version, manifest);
  try {
    return await verifiedResponse.json();
  } catch (firstError) {
    let fresh;
    try {
      fresh = await fetchFreshReleaseResponse(path, version);
      if (manifest) fresh = await verifyReleaseResponse(path, fresh, version, manifest);
    } catch (syncError) {
      throw new Error(
        'Không thể đọc ' +
          path +
          '; tải mới không vượt qua xác minh dữ liệu: ' +
          (syncError?.message || String(syncError)) +
          '.'
      );
    }
    try {
      return await fresh.json();
    } catch (secondError) {
      throw new Error(
        'Dữ liệu ' +
          path +
          ' vẫn không phải JSON hợp lệ sau khi tải mới: ' +
          (secondError?.message || firstError?.message || 'lỗi JSON') +
          '.'
      );
    }
  }
}

export function setModuleStatus(key, status, error = null) {
  state.moduleStatus = state.moduleStatus || {};
  state.moduleStatus[key] = {
    status,
    error: error ? error?.message || String(error) : null,
    updatedAt: Date.now()
  };
}

export async function fetchModuleJsonPayload(path, manifest) {
  const version = manifest?.version || APP_RELEASE_VERSION;
  const response = await fetchReleaseResponseWithRetry(path, version);
  if (!response.ok) throw new Error(`HTTP ${response.status} khi tải ${path}`);
  return readReleaseJson(path, response, version, manifest || null);
}

export function renderModuleHealthDashboard() {
  const host = $('#dataModuleHealth');
  if (!host) return;
  const entries = Object.entries(LEARNING_MODULE_DEFS);
  const errors = entries.filter(([key]) => state.moduleStatus?.[key]?.status === 'ERROR');
  const loading = entries.filter(([key]) => state.moduleStatus?.[key]?.status === 'LOADING');
  const ready = entries.filter(([key]) => state.moduleStatus?.[key]?.status === 'READY');
  const hasStorageIssue = Boolean(state.learnerStorageStatus?.error);
  const shouldShow = state.activePage === 'data' || errors.length > 0 || hasStorageIssue;
  host.hidden = !shouldShow;
  if (!shouldShow) return;
  const summaryClass = errors.length || hasStorageIssue ? 'has-errors' : loading.length ? 'is-loading' : 'is-ready';
  const summaryTitle = errors.length
    ? `${errors.length} học phần gặp lỗi tải (các phần khác vẫn hoạt động bình thường)`
    : hasStorageIssue
      ? 'Bộ nhớ cục bộ cần kiểm tra lại'
      : loading.length
        ? `Đang đồng bộ ${loading.length} học phần…`
        : `Tất cả ${ready.length}/${entries.length} học phần đã sẵn sàng`;
  const chips = entries
    .map(([key, def]) => {
      const info = state.moduleStatus?.[key] || { status: 'NOT_LOADED', error: null };
      const stateLabel =
        info.status === 'READY'
          ? 'Sẵn sàng'
          : info.status === 'LOADING'
            ? 'Đang tải…'
            : info.status === 'ERROR'
              ? 'Lỗi tải'
              : 'Chưa tải';
      const retryBtn =
        info.status === 'ERROR'
          ? `<button type="button" class="text-button" data-retry-module="${escapeHtml(key)}">Thử lại</button>`
          : '';
      return `<div class="data-module-chip is-${info.status.toLowerCase().replace(/[^a-z-]/g, '')}" data-module-status="${escapeHtml(info.status)}" data-module-key="${escapeHtml(key)}"><div><strong>${escapeHtml(def.label)}</strong><small>${escapeHtml(info.error || stateLabel)}</small></div>${retryBtn}</div>`;
    })
    .join('');
  const retryAllBtn = errors.length
    ? '<button type="button" class="secondary-button" data-retry-module="all">Tải lại các học phần lỗi</button>'
    : '';
  const storageAlert = hasStorageIssue
    ? `<p class="module-storage-warning">Cảnh báo dữ liệu học tập cục bộ: ${escapeHtml(state.learnerStorageStatus.error)}</p>`
    : '';
  host.className = `panel data-module-health ${summaryClass}`;
  host.innerHTML = `<div class="data-module-health-head"><div><p class="eyebrow">TÌNH TRẠNG HỌC PHẦN</p><strong>${escapeHtml(summaryTitle)}</strong></div>${retryAllBtn}</div>${storageAlert}<div class="data-module-health-list">${chips}</div>`;
}

export function syncPageModuleStateBanner(page = state.activePage) {
  const pageKeyMap = { foundation: 'foundation', grammar: 'grammar', reading: 'reading', listening: 'listening' };
  const moduleKey = pageKeyMap[page];
  if (!moduleKey) return;
  const pageEl = $(`#page-${page}`);
  if (!pageEl) return;
  let banner = pageEl.querySelector('[data-page-module-banner]');
  const info = state.moduleStatus?.[moduleKey];
  if (!info || info.status === 'READY' || info.status === 'NOT_LOADED') {
    if (banner) banner.remove();
    return;
  }
  if (!banner) {
    banner = document.createElement('div');
    banner.dataset.pageModuleBanner = moduleKey;
    const heading = pageEl.querySelector('.page-heading');
    if (heading) heading.after(banner);
    else pageEl.prepend(banner);
  }
  const label = LEARNING_MODULE_DEFS[moduleKey]?.label || moduleKey;
  if (info.status === 'LOADING') {
    banner.innerHTML = `<div class="module-state-card is-loading" role="status"><div><strong>Đang tải ${escapeHtml(label)}…</strong><span>Các phần khác của ứng dụng vẫn hoạt động bình thường.</span></div></div>`;
    return;
  }
  banner.innerHTML = `<div class="module-state-card is-error" role="alert"><div><strong>Không thể tải ${escapeHtml(label)}</strong><span>${escapeHtml(info.error || 'Kết nối hoặc dữ liệu học phần tạm thời gián đoạn.')}</span></div><button type="button" class="secondary-button" data-retry-module="${escapeHtml(moduleKey)}">Thử tải lại</button></div>`;
}

export async function ensureLearningModule(key, { retry = false } = {}) {
  const def = LEARNING_MODULE_DEFS[key];
  if (!def) return null;
  const current = state.moduleStatus?.[key]?.status || 'NOT_LOADED';
  if (!retry && current === 'READY') return true;
  if (moduleInflightPromises.has(key)) return moduleInflightPromises.get(key);
  setModuleStatus(key, 'LOADING', null);
  renderModuleHealthDashboard();
  const promise = (async () => {
    try {
      const manifest = state.dataManifest;
      const payloads = await Promise.all(def.paths.map(path => fetchModuleJsonPayload(path, manifest)));
      def.assign(payloads);
      setModuleStatus(key, 'READY', null);
      def.refresh?.();
      return true;
    } catch (error) {
      console.warn(`Lỗi cô lập ở học phần ${key}:`, error);
      setModuleStatus(key, 'ERROR', error);
      return false;
    } finally {
      moduleInflightPromises.delete(key);
      renderModuleHealthDashboard();
      if (state.activePage) syncPageModuleStateBanner(state.activePage);
    }
  })();
  moduleInflightPromises.set(key, promise);
  return promise;
}

export async function loadAllLearningModules(manifest) {
  const keys = Object.keys(LEARNING_MODULE_DEFS);
  for (const key of keys) {
    if (!state.moduleStatus?.[key]) setModuleStatus(key, 'NOT_LOADED', null);
  }
  await Promise.allSettled(keys.map(key => ensureLearningModule(key, { retry: false })));
}

export function showServiceWorkerUpdateBanner(registration) {
  const waiting = registration?.waiting;
  const banner = $('#appUpdateBanner');
  const button = $('#appUpdateApply');
  if (!waiting || !navigator.serviceWorker.controller || !banner || !button) return;
  banner.hidden = false;
  button.disabled = false;
  button.textContent = 'Tải lại';
  button.onclick = () => {
    const pending = registration.waiting;
    if (!pending) {
      banner.hidden = true;
      return;
    }
    button.disabled = true;
    button.textContent = 'Đang cập nhật...';
    pending.postMessage({ type: 'SKIP_WAITING' });
  };
}

export function watchServiceWorkerUpdates(registration) {
  const checkWaiting = () => showServiceWorkerUpdateBanner(registration);
  checkWaiting();
  registration.addEventListener('updatefound', () => {
    const installing = registration.installing;
    if (!installing) return;
    installing.addEventListener('statechange', () => {
      if (installing.state === 'installed' && navigator.serviceWorker.controller) checkWaiting();
    });
  });
}

export async function registerSW() {
  if (!('serviceWorker' in navigator)) return null;
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloadedForRelease = false;
  const reloadAfterWorkerSwap = () => {
    if (!hadController || reloadedForRelease) return;
    reloadedForRelease = true;
    window.location.reload();
  };
  navigator.serviceWorker.addEventListener('controllerchange', reloadAfterWorkerSwap, { once: true });
  try {
    const registration = await navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' });
    state.swRegistration = registration;
    watchServiceWorkerUpdates(registration);
    await navigator.serviceWorker.ready;
    try {
      await registration.update();
    } catch (updateError) {
      console.warn('Không kiểm tra được bản Service Worker mới:', updateError);
    }
    showServiceWorkerUpdateBanner(registration);
    state.notificationProvider = new LocalNotificationProvider(() => state.swRegistration);
    return registration;
  } catch (err) {
    console.warn('Service Worker chưa đăng ký được:', err);
    navigator.serviceWorker.removeEventListener('controllerchange', reloadAfterWorkerSwap);
    state.notificationProvider = new LocalNotificationProvider(() => null);
    return null;
  }
}
