import {
  $,
  state,
  DB_NAME,
  DB_STORE,
  MOCK_HISTORY_KEY,
  MOCK_ACTIVE_KEY,
  MOCK_RESULT_KEY,
  MOCK_PENDING_REVIEW_KEY,
  MOCK_USAGE_KEY
} from './state.js?__release=2.96.6';
import { createLearnerBackup, validateLearnerBackup } from '../learner-data-backup.js?__release=2.96.6';
import { toast, confirmToast } from '../ui/toast.js?__release=2.96.6';

export function openDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return resolve(null);
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(DB_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function dbGet(key) {
  try {
    const db = await openDB();
    if (!db) return JSON.parse(localStorage.getItem(`toeic:${key}`) || 'null');
    return await new Promise((resolve, reject) => {
      const req = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      return JSON.parse(localStorage.getItem(`toeic:${key}`) || 'null');
    } catch {
      return null;
    }
  }
}

export async function dbSet(key, value) {
  try {
    const db = await openDB();
    if (!db) {
      localStorage.setItem(`toeic:${key}`, JSON.stringify(value));
      return;
    }
    await new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem(`toeic:${key}`, JSON.stringify(value));
  }
}

export async function dbDelete(key) {
  try {
    const db = await openDB();
    if (!db) {
      localStorage.removeItem(`toeic:${key}`);
      return;
    }
    await new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.removeItem(`toeic:${key}`);
  }
}

let practiceSessionWriteQueue = Promise.resolve();

export function enqueuePracticeSessionWrite(operation) {
  const pending = practiceSessionWriteQueue.then(operation, operation);
  practiceSessionWriteQueue = pending.catch(() => {});
  return pending;
}

export function practiceSessionSnapshot() {
  return {
    practiceSessionId: state.practiceSessionId,
    resumeNoticeDismissed: state.practiceResumeNoticeDismissed,
    currentQuestion: state.currentQuestion,
    questionAnswered: state.questionAnswered,
    practiceReviewPending: state.practiceReviewPending,
    pendingSinglePractice: state.pendingSinglePractice,
    sessionSeenIds: state.sessionSeenIds,
    sentenceCompletionSeenIds: state.sentenceCompletionSeenIds,
    lastFeedback: state.lastFeedback,
    autoAdvanceCancelled: state.autoAdvanceCancelled,
    autoAdvanceWaiting: state.autoAdvanceWaiting
  };
}

export async function savePracticeSession() {
  const snapshot = practiceSessionSnapshot();
  return enqueuePracticeSessionWrite(() => (snapshot.currentQuestion ? dbSet('practiceSession', snapshot) : dbDelete('practiceSession')));
}

export function readMockStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn('Mock storage parse failed:', error);
    return fallback;
  }
}

export function saveMockStorage() {
  try {
    localStorage.setItem(MOCK_HISTORY_KEY, JSON.stringify(state.mockHistory.slice(-60)));
    localStorage.setItem(MOCK_USAGE_KEY, JSON.stringify(state.mockUsageCounts || {}));
    if (state.mockExam?.status === 'active') localStorage.setItem(MOCK_ACTIVE_KEY, JSON.stringify(state.mockExam));
    else localStorage.removeItem(MOCK_ACTIVE_KEY);
    if (state.lastMockResult) localStorage.setItem(MOCK_RESULT_KEY, JSON.stringify(state.lastMockResult));
    else localStorage.removeItem(MOCK_RESULT_KEY);
    if (state.pendingMockResult) localStorage.setItem(MOCK_PENDING_REVIEW_KEY, JSON.stringify(state.pendingMockResult));
    else localStorage.removeItem(MOCK_PENDING_REVIEW_KEY);
  } catch (error) {
    console.warn('Không thể lưu bài thi thử:', error);
    toast('Không thể lưu tiến trình thi thử trên thiết bị này.', 'error');
  }
}

export function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function collectLearnerStorageSnapshot() {
  const db = await openDB();
  if (!db) throw new Error('IndexedDB không khả dụng; không thể tạo bản sao lưu đầy đủ.');
  try {
    const indexedDBEntries = await new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const store = tx.objectStore(DB_STORE);
      const entries = [];
      const request = store.openCursor();
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          if (typeof cursor.key !== 'string') {
            return reject(new Error('Phát hiện khóa IndexedDB không phải chuỗi; dừng để tránh mất dữ liệu.'));
          }
          entries.push({ key: cursor.key, value: cursor.value });
          cursor.continue();
        } else {
          resolve(entries);
        }
      };
      request.onerror = () => reject(request.error);
      tx.onerror = () => reject(tx.error);
    });
    const localStorageEntries = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('toeic:')) localStorageEntries.push({ key, value: localStorage.getItem(key) });
    }
    localStorageEntries.sort((a, b) => a.key.localeCompare(b.key));
    return { indexedDBEntries, localStorageEntries };
  } finally {
    db.close();
  }
}

export async function buildFullLearnerBackup() {
  const storagePersistence = { supported: !!navigator.storage?.persist, requested: false, granted: null };
  if (navigator.storage?.persist) {
    storagePersistence.requested = true;
    try {
      storagePersistence.granted = await navigator.storage.persist();
    } catch (error) {
      storagePersistence.error = String(error?.message || error);
    }
  }
  const snapshot = await collectLearnerStorageSnapshot();
  return createLearnerBackup({ ...snapshot, storagePersistence });
}

export async function exportLearnerBackup() {
  const button = $('#exportLearnerBackupButton');
  if (button) button.disabled = true;
  try {
    const backup = await buildFullLearnerBackup();
    const json = JSON.stringify(backup, null, 2);
    downloadFile(`toeic-learner-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`, json, 'application/json;charset=utf-8');
    const status = $('#learnerBackupStatus');
    if (status) {
      status.textContent = `Đã tạo bản sao lưu: ${backup.storage.indexedDB.entries.length} khóa IndexedDB và ${backup.storage.localStorage.entries.length} khóa localStorage. SHA-256 đã được đính kèm.`;
    }
    toast('Đã tạo bản sao lưu toàn bộ dữ liệu học tập.');
  } catch (error) {
    toast(`Sao lưu thất bại: ${error.message}`, 'error');
  } finally {
    if (button) button.disabled = false;
  }
}

export async function restoreLearnerBackupFile(file) {
  const parsed = JSON.parse(await file.text());
  const validated = await validateLearnerBackup(parsed);
  const summary = `Bản sao lưu ngày ${parsed.exportedAt || 'không rõ'} gồm ${validated.indexedDBEntries.length} khóa IndexedDB và ${validated.localStorageEntries.length} khóa localStorage.\n\nKhôi phục sẽ ghi đè các khóa trùng tên, giữ nguyên khóa hiện có không có trong tệp. Ứng dụng sẽ tải lại sau khi hoàn tất. Tiếp tục?`;
  confirmToast(
    summary,
    async () => {
      const current = await buildFullLearnerBackup();
      downloadFile(`toeic-learner-backup-before-restore-${new Date().toISOString().replace(/[:.]/g, '-')}.json`, JSON.stringify(current, null, 2), 'application/json;charset=utf-8');
      const db = await openDB();
      if (!db) throw new Error('IndexedDB không khả dụng; không thể khôi phục an toàn.');
      const oldLocal = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith('toeic:')) oldLocal.push([key, localStorage.getItem(key)]);
      }
      try {
        await new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, 'readwrite');
          const store = tx.objectStore(DB_STORE);
          for (const entry of validated.indexedDBEntries) store.put(entry.value, entry.key);
          tx.oncomplete = resolve;
          tx.onerror = () => reject(tx.error || new Error('Giao dịch IndexedDB thất bại.'));
          tx.onabort = () => reject(tx.error || new Error('Giao dịch IndexedDB bị hủy.'));
        });
        for (const entry of validated.localStorageEntries) localStorage.setItem(entry.key, entry.value);
      } catch (error) {
        for (const entry of oldLocal) {
          try {
            localStorage.setItem(entry[0], entry[1]);
          } catch {}
        }
        for (const entry of validated.localStorageEntries) {
          if (!oldLocal.some(x => x[0] === entry.key)) {
            try {
              localStorage.removeItem(entry.key);
            } catch {}
          }
        }
        try {
          await new Promise((resolve, reject) => {
            const tx = db.transaction(DB_STORE, 'readwrite');
            const store = tx.objectStore(DB_STORE);
            store.clear();
            for (const entry of current.storage.indexedDB.entries) store.put(entry.value, entry.key);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error);
          });
        } catch (rollbackError) {
          console.error('Learner backup rollback failed:', rollbackError);
        }
        throw new Error(`Khôi phục chưa hoàn tất. Bản sao lưu hiện trạng đã được tải xuống. Chi tiết: ${error.message}`);
      } finally {
        db.close();
      }
      toast('Khôi phục dữ liệu hoàn tất. Đang tải lại ứng dụng…');
      setTimeout(() => location.reload(), 900);
    },
    { confirmLabel: 'Sao lưu hiện trạng và khôi phục', variant: 'danger', cancelLabel: 'Hủy khôi phục' }
  );
}
