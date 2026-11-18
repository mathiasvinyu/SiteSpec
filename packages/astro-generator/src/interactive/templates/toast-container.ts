/**
 * Generates the design-system compliant Toast & Notification container component (ToastContainer.astro)
 * Replaces native browser alert(), confirm(), prompt() dialogs globally with themed, accessible toasts/modals.
 */
export function generateToastContainerTemplate(): string {
  return `---
// SiteSpec Global Design System Toast & Dialog Container
---

<div id="sitespec-toast-root" class="sitespec-toast-container" aria-live="polite" aria-atomic="true"></div>

<div id="sitespec-dialog-root" class="sitespec-dialog-overlay" role="dialog" aria-modal="true" style="display: none;">
  <div class="sitespec-dialog-box glass-panel">
    <div class="sitespec-dialog-header">
      <div id="sitespec-dialog-icon" class="sitespec-dialog-badge"></div>
      <h3 id="sitespec-dialog-title" class="sitespec-dialog-title">Notification</h3>
    </div>
    <div id="sitespec-dialog-message" class="sitespec-dialog-message"></div>
    <div id="sitespec-dialog-input-container" class="sitespec-dialog-input-wrap" style="display: none;">
      <input type="text" id="sitespec-dialog-input" class="sitespec-dialog-input" autocomplete="off" />
    </div>
    <div class="sitespec-dialog-actions">
      <button type="button" id="sitespec-dialog-cancel" class="sitespec-btn sitespec-btn-secondary" style="display: none;">Cancel</button>
      <button type="button" id="sitespec-dialog-confirm" class="sitespec-btn sitespec-btn-primary">OK</button>
    </div>
  </div>
</div>

<style>
  .sitespec-toast-container {
    position: fixed;
    bottom: 1.5rem;
    right: 1.5rem;
    z-index: 99999;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    max-width: 420px;
    width: calc(100vw - 3rem);
    pointer-events: none;
  }

  :global(.sitespec-toast) {
    pointer-events: auto;
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 1rem 1.25rem;
    border-radius: var(--radius-lg, 12px);
    background: var(--surface-glass, rgba(255, 255, 255, 0.95));
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid var(--surface-glass-border, var(--color-border-subtle, rgba(0, 0, 0, 0.1)));
    box-shadow: var(--shadow-elevated, 0 10px 30px rgba(0, 0, 0, 0.12));
    color: var(--color-text-primary, #0f172a);
    font-family: var(--font-body, inherit);
    font-size: 0.925rem;
    line-height: 1.45;
    animation: toastSlideUp var(--motion-duration-normal, 250ms) var(--motion-ease-default, cubic-bezier(0.16, 1, 0.3, 1)) forwards;
    transition: transform var(--motion-duration-fast, 150ms) ease, opacity var(--motion-duration-fast, 150ms) ease;
  }

  [data-theme="dark"] :global(.sitespec-toast) {
    background: var(--surface-glass, rgba(17, 24, 39, 0.95));
    border-color: var(--surface-glass-border, rgba(255, 255, 255, 0.12));
    color: var(--color-text-primary, #f8fafc);
    box-shadow: 0 14px 40px rgba(0, 0, 0, 0.5);
  }

  :global(.sitespec-toast.toast-success) {
    border-left: 4px solid var(--color-status-success, #10b981);
  }
  :global(.sitespec-toast.toast-error) {
    border-left: 4px solid var(--color-status-error, #ef4444);
  }
  :global(.sitespec-toast.toast-warning) {
    border-left: 4px solid var(--color-status-warning, #f59e0b);
  }
  :global(.sitespec-toast.toast-info) {
    border-left: 4px solid var(--color-action-primary, #4f46e5);
  }

  :global(.sitespec-toast-content) {
    flex: 1;
  }
  :global(.sitespec-toast-title) {
    font-weight: 700;
    font-size: 0.875rem;
    margin-bottom: 0.2rem;
  }
  :global(.sitespec-toast-body) {
    font-size: 0.85rem;
    color: var(--color-text-secondary, #475569);
  }
  [data-theme="dark"] :global(.sitespec-toast-body) {
    color: var(--color-text-secondary, #94a3b8);
  }
  :global(.sitespec-toast-close) {
    background: transparent;
    border: none;
    color: var(--color-text-muted, #94a3b8);
    cursor: pointer;
    padding: 0.2rem;
    font-size: 1.1rem;
    line-height: 1;
    border-radius: var(--radius-sm, 4px);
    transition: color 0.15s ease;
  }
  :global(.sitespec-toast-close:hover) {
    color: var(--color-text-primary, #0f172a);
  }

  /* Modal Dialog Overlay */
  .sitespec-dialog-overlay {
    position: fixed;
    inset: 0;
    z-index: 100000;
    background: rgba(0, 0, 0, 0.65);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    animation: fadeIn var(--motion-duration-fast, 150ms) ease forwards;
  }

  .sitespec-dialog-box {
    width: 100%;
    max-width: 480px;
    background: var(--surface-glass, rgba(255, 255, 255, 0.98));
    border: 1px solid var(--surface-glass-border, var(--color-border-subtle, rgba(0, 0, 0, 0.12)));
    border-radius: var(--radius-lg, 16px);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
    padding: 1.75rem;
    color: var(--color-text-primary, #0f172a);
    font-family: var(--font-body, inherit);
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    animation: dialogPop var(--motion-duration-normal, 250ms) var(--motion-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)) forwards;
  }

  [data-theme="dark"] .sitespec-dialog-box {
    background: var(--surface-glass, rgba(15, 23, 42, 0.96));
    border-color: var(--surface-glass-border, rgba(255, 255, 255, 0.12));
    color: var(--color-text-primary, #f8fafc);
  }

  .sitespec-dialog-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .sitespec-dialog-badge {
    font-size: 1.4rem;
    line-height: 1;
  }

  .sitespec-dialog-title {
    font-family: var(--font-heading, inherit);
    font-size: 1.25rem;
    font-weight: 700;
    margin: 0;
    color: var(--color-text-primary, #0f172a);
  }
  [data-theme="dark"] .sitespec-dialog-title {
    color: var(--color-text-primary, #f8fafc);
  }

  .sitespec-dialog-message {
    font-size: 0.95rem;
    line-height: 1.5;
    color: var(--color-text-secondary, #475569);
    word-break: break-word;
  }
  [data-theme="dark"] .sitespec-dialog-message {
    color: var(--color-text-secondary, #94a3b8);
  }

  .sitespec-dialog-input-wrap {
    margin-top: -0.25rem;
  }

  .sitespec-dialog-input {
    width: 100%;
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md, 8px);
    border: 1px solid var(--color-border-strong, #cbd5e1);
    background: var(--color-bg-primary, #ffffff);
    color: var(--color-text-primary, #0f172a);
    font-family: inherit;
    font-size: 0.95rem;
    outline: none;
    transition: border-color var(--motion-duration-fast, 150ms) ease, box-shadow var(--motion-duration-fast, 150ms) ease;
  }
  [data-theme="dark"] .sitespec-dialog-input {
    background: var(--color-surface-card, #1e293b);
    border-color: var(--color-border-strong, #334155);
    color: #f8fafc;
  }
  .sitespec-dialog-input:focus {
    border-color: var(--color-action-primary, #4f46e5);
    box-shadow: 0 0 0 3px var(--border-glow, rgba(79, 70, 229, 0.2));
  }

  .sitespec-dialog-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
  }

  .sitespec-btn {
    padding: 0.6rem 1.25rem;
    border-radius: var(--radius-md, 8px);
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
    border: none;
    transition: all var(--motion-duration-fast, 150ms) ease;
  }

  .sitespec-btn-primary {
    background: var(--color-action-primary, #4f46e5);
    color: #ffffff;
  }
  .sitespec-btn-primary:hover {
    filter: brightness(1.1);
    box-shadow: 0 4px 12px var(--border-glow, rgba(79, 70, 229, 0.3));
  }

  .sitespec-btn-secondary {
    background: transparent;
    border: 1px solid var(--color-border-strong, #cbd5e1);
    color: var(--color-text-secondary, #475569);
  }
  [data-theme="dark"] .sitespec-btn-secondary {
    border-color: var(--color-border-strong, #334155);
    color: var(--color-text-secondary, #94a3b8);
  }
  .sitespec-btn-secondary:hover {
    background: var(--color-background-muted, rgba(0, 0, 0, 0.05));
    color: var(--color-text-primary, #0f172a);
  }
  [data-theme="dark"] .sitespec-btn-secondary:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #f8fafc;
  }

  @keyframes toastSlideUp {
    from {
      opacity: 0;
      transform: translateY(16px) scale(0.96);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes dialogPop {
    from {
      opacity: 0;
      transform: scale(0.92) translateY(8px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }
</style>

<script is:inline>
  (function () {
    // 1. Toast Notification API
    function showToast(options) {
      const opts = typeof options === 'string' ? { message: options, type: 'info' } : (options || {});
      const container = document.getElementById('sitespec-toast-root');
      if (!container) return;

      const toast = document.createElement('div');
      toast.className = 'sitespec-toast toast-' + (opts.type || 'info');
      
      const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
      };

      const iconBadge = icons[opts.type] || icons.info;
      const titleHtml = opts.title ? '<div class="sitespec-toast-title">' + opts.title + '</div>' : '';
      
      toast.innerHTML = 
        '<div style="font-weight: 700; font-size: 1.1rem; line-height: 1;">' + iconBadge + '</div>' +
        '<div class="sitespec-toast-content">' +
          titleHtml +
          '<div class="sitespec-toast-body">' + (opts.message || '') + '</div>' +
        '</div>' +
        '<button class="sitespec-toast-close" aria-label="Close">✕</button>';

      const closeBtn = toast.querySelector('.sitespec-toast-close');
      const dismiss = () => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(12px) scale(0.95)';
        setTimeout(() => toast.remove(), 200);
      };

      if (closeBtn) closeBtn.onclick = dismiss;
      container.appendChild(toast);

      const duration = opts.duration || 4500;
      if (duration > 0) {
        setTimeout(dismiss, duration);
      }
      return toast;
    }

    // 2. Themed Modal Dialog API
    let activeDialogResolve = null;

    function openDialog(options) {
      return new Promise((resolve) => {
        activeDialogResolve = resolve;
        const overlay = document.getElementById('sitespec-dialog-root');
        const titleEl = document.getElementById('sitespec-dialog-title');
        const iconEl = document.getElementById('sitespec-dialog-icon');
        const msgEl = document.getElementById('sitespec-dialog-message');
        const inputWrap = document.getElementById('sitespec-dialog-input-container');
        const inputEl = document.getElementById('sitespec-dialog-input');
        const cancelBtn = document.getElementById('sitespec-dialog-cancel');
        const confirmBtn = document.getElementById('sitespec-dialog-confirm');

        if (!overlay) {
          resolve(null);
          return;
        }

        titleEl.textContent = options.title || 'Notification';
        msgEl.textContent = options.message || '';
        iconEl.textContent = options.icon || (options.mode === 'confirm' ? '❓' : options.mode === 'prompt' ? '✎' : '🔔');

        if (options.mode === 'prompt') {
          inputWrap.style.display = 'block';
          inputEl.value = options.defaultValue || '';
          setTimeout(() => inputEl.focus(), 50);
        } else {
          inputWrap.style.display = 'none';
        }

        if (options.mode === 'confirm' || options.mode === 'prompt') {
          cancelBtn.style.display = 'inline-block';
          cancelBtn.textContent = options.cancelText || 'Cancel';
        } else {
          cancelBtn.style.display = 'none';
        }

        confirmBtn.textContent = options.confirmText || 'OK';

        const handleConfirm = () => {
          overlay.style.display = 'none';
          cleanup();
          if (options.mode === 'prompt') {
            resolve(inputEl.value);
          } else if (options.mode === 'confirm') {
            resolve(true);
          } else {
            resolve(true);
          }
        };

        const handleCancel = () => {
          overlay.style.display = 'none';
          cleanup();
          if (options.mode === 'confirm') {
            resolve(false);
          } else if (options.mode === 'prompt') {
            resolve(null);
          } else {
            resolve(false);
          }
        };

        function onKeyDown(e) {
          if (e.key === 'Escape') {
            handleCancel();
          } else if (e.key === 'Enter' && options.mode !== 'none') {
            handleConfirm();
          }
        }

        function cleanup() {
          confirmBtn.onclick = null;
          cancelBtn.onclick = null;
          document.removeEventListener('keydown', onKeyDown);
        }

        confirmBtn.onclick = handleConfirm;
        cancelBtn.onclick = handleCancel;
        document.addEventListener('keydown', onKeyDown);

        overlay.style.display = 'flex';
      });
    }

    // 3. Expose on window
    window.siteToast = {
      show: showToast,
      success: (msg, title) => showToast({ message: msg, title: title, type: 'success' }),
      error: (msg, title) => showToast({ message: msg, title: title, type: 'error' }),
      info: (msg, title) => showToast({ message: msg, title: title, type: 'info' }),
      warning: (msg, title) => showToast({ message: msg, title: title, type: 'warning' })
    };

    window.siteDialog = {
      alert: (message, title) => openDialog({ mode: 'alert', message: String(message), title: title || 'Notice' }),
      confirm: (message, title) => openDialog({ mode: 'confirm', message: String(message), title: title || 'Confirm' }),
      prompt: (message, defaultValue, title) => openDialog({ mode: 'prompt', message: String(message), defaultValue: defaultValue, title: title || 'Input Required' })
    };

    // 4. Global Override of Native Browser Dialogs
    // Intercept native window.alert to render our non-blocking design system toast/dialog
    window.alert = function (message) {
      window.siteToast.show({
        message: String(message),
        title: 'Notice',
        type: 'info',
        duration: 5000
      });
    };

    // Intercept native window.confirm to return a Promise or log guidance
    window.confirm = function (message) {
      window.siteDialog.confirm(String(message));
      return true; // synchronous fallback default
    };

    // Intercept native window.prompt
    window.prompt = function (message, defaultValue) {
      window.siteDialog.prompt(String(message), defaultValue);
      return defaultValue || null;
    };
  })();
</script>
`;
}
