import { $, state, uiRefs } from '../core/state.js?__release=2.96.6';

export function toast(message, type = 'success', options = {}) {
  const region = $('#toastRegion');
  if (!region) {
    console.warn('Toast region is unavailable:', message);
    return null;
  }
  const toastKey = options.key ? String(options.key) : '';
  if (toastKey && region.children?.length) {
    [...region.children].forEach(node => {
      if (node?.dataset?.toastKey === toastKey) {
        if (typeof node._toastDismiss === 'function') node._toastDismiss({ silent: true });
        else node.remove();
      }
    });
  }
  const actions = Array.isArray(options.actions)
    ? options.actions.filter(action => action && typeof action.label === 'string' && typeof action.onClick === 'function')
    : [];
  const el = document.createElement('div');
  el.className = `toast ${type === 'error' ? 'error' : type === 'warning' ? 'warning' : type === 'info' ? 'info' : ''}${actions.length ? ' has-actions' : ''}`;
  if (toastKey) el.dataset.toastKey = toastKey;
  if (options.persistent !== true && !actions.length && type !== 'error') el.dataset.toastEphemeral = 'true';
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  const content = document.createElement('div');
  content.className = 'toast-content';
  const text = document.createElement('span');
  text.className = 'toast-message';
  text.textContent = String(message || '');
  content.append(text);

  let timer = null;
  let dismissed = false;
  const dismiss = ({ silent = false } = {}) => {
    if (dismissed) return;
    dismissed = true;
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    el.remove();
    if (!silent && typeof options.onDismiss === 'function') {
      try {
        options.onDismiss();
      } catch (error) {
        console.warn('Toast dismiss callback failed:', error);
      }
    }
  };
  el._toastDismiss = dismiss;

  if (actions.length) {
    const group = document.createElement('div');
    group.className = 'toast-actions';
    actions.forEach(action => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `toast-action-button${action.variant === 'primary' ? ' is-primary' : ''}${action.variant === 'danger' ? ' is-danger' : ''}`;
      button.textContent = action.label;
      button.addEventListener('click', async () => {
        if (action.closeOnClick !== false) dismiss();
        button.disabled = true;
        try {
          await action.onClick();
        } catch (error) {
          console.error('Toast action failed:', error);
          toast(error?.message || 'Không thể hoàn tất thao tác.', 'error');
        } finally {
          if (button.isConnected) button.disabled = false;
        }
      });
      group.append(button);
    });
    content.append(group);
  }

  const close = document.createElement('button');
  close.className = 'toast-close';
  close.type = 'button';
  close.setAttribute('aria-label', 'Đóng thông báo');
  close.title = 'Đóng thông báo';
  close.textContent = '×';
  close.addEventListener('click', () => dismiss());
  el.append(content, close);
  region.append(el);

  const duration = Number.isFinite(Number(options.duration))
    ? Math.max(0, Number(options.duration))
    : (options.persistent === true ? 0 : 5000);
  if (duration > 0) timer = setTimeout(() => dismiss(), duration);
  return { element: el, dismiss };
}

export function clearBackgroundToasts({ includeEphemeral = false } = {}) {
  const region = $('#toastRegion');
  if (!region || !region.children?.length) return;
  [...region.children].forEach(node => {
    const resumable = node?.dataset?.toastKey === 'resumable-activity';
    const ephemeral = includeEphemeral && node?.dataset?.toastEphemeral === 'true';
    if (!resumable && !ephemeral) return;
    if (typeof node._toastDismiss === 'function') node._toastDismiss({ silent: !resumable });
    else node.remove();
  });
}

export function confirmToast(message, onConfirm, options = {}) {
  return toast(message, 'warning', {
    persistent: true,
    actions: [
      { label: options.confirmLabel || 'Xác nhận', variant: options.variant || 'primary', onClick: onConfirm },
      { label: options.cancelLabel || 'Hủy', variant: 'secondary', onClick: () => {} }
    ]
  });
}

export function showResumableActivityToast() {
  if (
    ($('#modalLayer') && !$('#modalLayer').hidden) ||
    uiRefs.learningFocusState.active ||
    ($('#quickHelpPanel') && !$('#quickHelpPanel').hidden) ||
    ($('#googleSearchBackdrop') && !$('#googleSearchBackdrop').hidden) ||
    ($('#installInviteBackdrop') && !$('#installInviteBackdrop').hidden)
  ) {
    return;
  }
  if (state.pendingMockResult) {
    if (state.pendingMockResult.resumeNoticeDismissed) return;
    toast(
      'Bài thi TOEIC đã có kết quả đang chờ bạn xem lại. Bạn có thể mở kết quả ngay hoặc để sau.',
      'info',
      {
        key: 'resumable-activity',
        persistent: true,
        onDismiss: () => {
          if (state.pendingMockResult) {
            state.pendingMockResult.resumeNoticeDismissed = true;
            uiRefs.handlers.saveMockStorage?.();
          }
        },
        actions: [
          {
            label: 'Xem kết quả',
            variant: 'primary',
            onClick: () => {
              uiRefs.handlers.navigate?.('mock', { skipResumableToast: true });
              uiRefs.handlers.showPendingMockResult?.();
            }
          },
          { label: 'Để sau', variant: 'secondary', onClick: () => {} }
        ]
      }
    );
    return;
  }
  if (state.mockExam?.status === 'active') {
    if (state.mockExam.resumeNoticeDismissed) return;
    toast(
      'Bạn đang có bài thi TOEIC dở dang. Tiếp tục sẽ mở đúng phần thi và câu trả lời đã lưu; hủy sẽ đánh dấu bài thi là bỏ dở.',
      'warning',
      {
        key: 'resumable-activity',
        persistent: true,
        onDismiss: () => {
          if (state.mockExam?.status === 'active') {
            state.mockExam.resumeNoticeDismissed = true;
            uiRefs.handlers.saveMockStorage?.();
          }
        },
        actions: [
          { label: 'Tiếp tục bài thi', variant: 'primary', onClick: () => uiRefs.handlers.resumeMockExam?.() },
          { label: 'Hủy bài thi', variant: 'danger', onClick: () => uiRefs.handlers.discardMockExam?.() }
        ]
      }
    );
    return;
  }
  if (uiRefs.handlers.hasResumablePracticeSession?.() && !state.practiceResumeNoticeDismissed) {
    toast(
      'Bạn có phiên học chưa hoàn tất. Tiếp tục để trở lại câu hỏi đã lưu hoặc hủy phiên hiện tại mà không xóa tiến độ học.',
      'info',
      {
        key: 'resumable-activity',
        persistent: true,
        onDismiss: () => {
          state.practiceResumeNoticeDismissed = true;
          void uiRefs.handlers.savePracticeSession?.();
        },
        actions: [
          { label: 'Tiếp tục học', variant: 'primary', onClick: () => uiRefs.handlers.resumePracticeSession?.() },
          {
            label: 'Hủy phiên học',
            variant: 'danger',
            closeOnClick: false,
            onClick: async () => {
              await uiRefs.handlers.cancelPracticeSession?.();
              const notice = $('#toastRegion')?.querySelector('[data-toast-key="resumable-activity"]');
              if (typeof notice?._toastDismiss === 'function') notice._toastDismiss({ silent: true });
            }
          }
        ]
      }
    );
  }
}
