let currentStatus = window.__SITESPEC_INITIAL_STATUS__ || {};
let activeProposedSpec = null;
let availableProjects = window.__SITESPEC_INITIAL_PROJECTS__ || [];

async function withSpin(btn, fn, minMs = 450) {
  const target = btn || null;
  const started = Date.now();
  if (target) {
    target.classList.add('is-spinning');
    target.setAttribute('aria-busy', 'true');
  }
  try {
    return await fn();
  } finally {
    if (target) {
      const remain = Math.max(0, minMs - (Date.now() - started));
      const stop = () => {
        target.classList.remove('is-spinning');
        target.removeAttribute('aria-busy');
      };
      if (remain > 0) setTimeout(stop, remain);
      else stop();
    }
  }
}

window.syncStudioWorkspace = function syncStudioWorkspace(data) {
  if (!data) return;
  if (data.status) currentStatus = data.status;
  if (data.settings) studioSettings = data.settings;
  if (data.projectName) {
    const wsEl = document.getElementById('ws-name');
    if (wsEl) wsEl.textContent = data.projectName;
  }
  if (Array.isArray(data.projects)) {
    availableProjects = data.projects;
    renderProjectList();
  }
  updateUI();
};

// Project Switcher Functions
function toggleProjectMenu(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('project-switcher-menu');
  menu.classList.toggle('active');
  if (menu.classList.contains('active')) {
    renderProjectList();
  }
}

document.addEventListener('click', (e) => {
  const menu = document.getElementById('project-switcher-menu');
  if (menu && menu.classList.contains('active')) {
    menu.classList.remove('active');
  }
  const devMenu = document.getElementById('dev-tools-menu');
  if (devMenu && devMenu.classList.contains('active')) {
    devMenu.classList.remove('active');
  }
});

function toggleDevToolsMenu(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('dev-tools-menu');
  if (menu) menu.classList.toggle('active');
  const projMenu = document.getElementById('project-switcher-menu');
  if (projMenu) projMenu.classList.remove('active');
}

function closeDevToolsMenu() {
  const menu = document.getElementById('dev-tools-menu');
  if (menu) menu.classList.remove('active');
}

let newProjectFolderTouched = false;
let newProjectLocationTouched = false;
let settingsSitesDirTouched = false;
let studioSettings = null;
function slugifyFolder(raw) {
  return String(raw || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
}

async function loadStudioSettings() {
  try {
    const res = await fetch('/api/studio/settings');
    if (res.status === 200) {
      const data = await res.json();
      if (data.success) studioSettings = data;
    }
  } catch {
    // non-fatal
  }
  return studioSettings;
}

function updateNewProjectPathPreview() {
  const locInput = document.getElementById('new-project-location');
  const folderInput = document.getElementById('new-project-folder');
  const nameInput = document.getElementById('new-project-name');
  const previewEl = document.getElementById('new-project-path-preview');
  if (!previewEl) return;
  const base = (locInput && locInput.value.trim()) || (studioSettings && studioSettings.displayNewProjectBaseDir) || '~/SiteSpec Sites';
  const slug = slugifyFolder((folderInput && folderInput.value.trim()) || (nameInput && nameInput.value.trim())) || '<project-folder>';
  const sep = base.endsWith('/') || base.endsWith('\\') ? '' : '/';
  previewEl.textContent = 'Will be created at: ' + base + sep + slug;
}

function syncNewProjectFolder() {
  if (!newProjectFolderTouched) {
    const nameInput = document.getElementById('new-project-name');
    const folderInput = document.getElementById('new-project-folder');
    if (nameInput && folderInput) folderInput.value = slugifyFolder(nameInput.value);
  }
  updateNewProjectPathPreview();
}

async function openNewProjectModal(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('project-switcher-menu');
  if (menu) menu.classList.remove('active');
  closeDevToolsMenu();
  newProjectFolderTouched = false;
  newProjectLocationTouched = false;
  const nameInput = document.getElementById('new-project-name');
  const folderInput = document.getElementById('new-project-folder');
  const locInput = document.getElementById('new-project-location');
  const saveDefaultBox = document.getElementById('new-project-save-default');
  const errBox = document.getElementById('new-project-error');
  if (nameInput) nameInput.value = '';
  if (folderInput) folderInput.value = '';
  if (saveDefaultBox) saveDefaultBox.checked = false;
  if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
  if (locInput && studioSettings) {
    locInput.value = studioSettings.displayNewProjectBaseDir || studioSettings.newProjectBaseDir || '';
  }
  updateNewProjectPathPreview();
  const modal = document.getElementById('new-project-modal');
  if (modal) modal.style.display = 'flex';
  if (nameInput) setTimeout(() => nameInput.focus(), 20);

  const fresh = await loadStudioSettings();
  if (fresh && locInput && !newProjectLocationTouched) {
    locInput.value = fresh.displayNewProjectBaseDir || fresh.newProjectBaseDir || '';
    updateNewProjectPathPreview();
  }
}

function closeNewProjectModal() {
  const modal = document.getElementById('new-project-modal');
  if (modal) modal.style.display = 'none';
}

async function submitNewProject() {
  const nameInput = document.getElementById('new-project-name');
  const folderInput = document.getElementById('new-project-folder');
  const locInput = document.getElementById('new-project-location');
  const saveDefaultBox = document.getElementById('new-project-save-default');
  const errBox = document.getElementById('new-project-error');
  const btn = document.getElementById('btn-confirm-new-project');
  const name = (nameInput ? nameInput.value : '').trim();
  const folder = (folderInput ? folderInput.value : '').trim();
  const baseDir = (locInput ? locInput.value : '').trim();
  const saveAsDefault = Boolean(saveDefaultBox && saveDefaultBox.checked);

  if (!name) {
    if (errBox) { errBox.textContent = 'Give the new project a name.'; errBox.classList.add('active'); }
    return;
  }

  if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
  if (btn) btn.disabled = true;

  try {
    const res = await fetch('/api/studio/projects/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        folder: folder || undefined,
        baseDir: baseDir || undefined,
        saveAsDefault: saveAsDefault || undefined
      })
    });
    const data = await res.json();
    if (res.status === 201 && data.success) {
      currentStatus = data.status;
      if (data.settings) studioSettings = data.settings;
      const wsEl = document.getElementById('ws-name');
      if (wsEl) wsEl.textContent = data.projectName;
      availableProjects = data.projects || [];
      renderProjectList();
      updateUI();
      closeNewProjectModal();
      switchTab('project');
      if (window.SiteSpecProject && window.SiteSpecProject.resetAndRefresh) {
        window.SiteSpecProject.resetAndRefresh();
      } else if (window.SiteSpecProject) {
        window.SiteSpecProject.refresh();
      }
      showStudioToast('Created project "' + data.projectName + '" in ' + data.currentWorkspace, 'success', 'New Project');
    } else {
      if (errBox) { errBox.textContent = data.error || 'Could not create project.'; errBox.classList.add('active'); }
    }
  } catch (err) {
    if (errBox) { errBox.textContent = err.message || 'Network error while creating project.'; errBox.classList.add('active'); }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function openSitesSettingsModal(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('project-switcher-menu');
  if (menu) menu.classList.remove('active');
  closeDevToolsMenu();
  settingsSitesDirTouched = false;
  const input = document.getElementById('settings-sites-dir');
  const meta = document.getElementById('settings-sites-meta');
  const errBox = document.getElementById('sites-settings-error');
  if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
  if (studioSettings) {
    if (input) input.value = studioSettings.displaySitesDir || studioSettings.sitesDir || '';
    if (meta) meta.textContent = 'Default: ' + (studioSettings.displayDefaultSitesDir || '~/SiteSpec Sites') + ' · Saved in ' + studioSettings.configPath;
  }
  const modal = document.getElementById('sites-settings-modal');
  if (modal) modal.style.display = 'flex';
  if (input) setTimeout(() => input.focus(), 20);
  const fresh = await loadStudioSettings();
  if (fresh) {
    if (input && !settingsSitesDirTouched) input.value = fresh.displaySitesDir || fresh.sitesDir || '';
    if (meta) meta.textContent = 'Default: ' + (fresh.displayDefaultSitesDir || '~/SiteSpec Sites') + ' · Saved in ' + fresh.configPath;
  }
}

function closeSitesSettingsModal() {
  const modal = document.getElementById('sites-settings-modal');
  if (modal) modal.style.display = 'none';
}

async function browseForFolder(inputId, btn, targetKind) {
  const input = document.getElementById(inputId);
  const errBox = document.getElementById(targetKind === 'new-project' ? 'new-project-error' : 'sites-settings-error');
  if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }

  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.textContent = 'Choosing…';
  }
  try {
    const initialDir = input ? input.value.trim() : '';
    const prompt = targetKind === 'new-project' ? 'Choose parent folder for new project' : 'Choose default Sites folder';
    const res = await fetch('/api/studio/settings/pick-folder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initialDir: initialDir || undefined, prompt })
    });
    const data = await res.json();
    if (res.status === 200 && data.success) {
      if (!data.cancelled && data.path && input) {
        input.value = data.displayPath || data.path;
        if (targetKind === 'new-project') {
          newProjectLocationTouched = true;
          updateNewProjectPathPreview();
        } else {
          settingsSitesDirTouched = true;
        }
        input.focus();
      }
    } else if (errBox) {
      errBox.textContent = data.error || 'Could not open folder picker. You can type or paste a folder path directly.';
      errBox.classList.add('active');
    }
  } catch (err) {
    if (errBox) {
      errBox.textContent = err.message || 'Could not open folder picker.';
      errBox.classList.add('active');
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
      btn.innerHTML = originalHtml;
    }
  }
}

async function saveSitesSettings() {
  const input = document.getElementById('settings-sites-dir');
  const errBox = document.getElementById('sites-settings-error');
  const btn = document.getElementById('btn-save-sites-dir');
  const sitesDir = (input ? input.value : '').trim();
  if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
  if (btn) btn.disabled = true;
  try {
    const res = await fetch('/api/studio/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sitesDir })
    });
    const data = await res.json();
    if (res.status === 200 && data.success) {
      studioSettings = data;
      availableProjects = data.projects || availableProjects;
      renderProjectList();
      closeSitesSettingsModal();
      showStudioToast('Default Sites folder set to ' + (data.displaySitesDir || data.sitesDir), 'success', 'Sites Folder Saved');
    } else {
      if (errBox) { errBox.textContent = data.error || 'Could not save Sites folder.'; errBox.classList.add('active'); }
    }
  } catch (err) {
    if (errBox) { errBox.textContent = err.message || 'Network error saving Sites folder.'; errBox.classList.add('active'); }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function resetSitesSettings() {
  const input = document.getElementById('settings-sites-dir');
  const errBox = document.getElementById('sites-settings-error');
  if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
  try {
    const res = await fetch('/api/studio/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reset: true })
    });
    const data = await res.json();
    if (res.status === 200 && data.success) {
      studioSettings = data;
      availableProjects = data.projects || availableProjects;
      renderProjectList();
      if (input) input.value = data.displaySitesDir || data.sitesDir || '';
      showStudioToast('Reset Sites folder to ' + (data.displaySitesDir || data.sitesDir), 'info', 'Sites Folder Reset');
    } else if (errBox) {
      errBox.textContent = data.error || 'Could not reset Sites folder.';
      errBox.classList.add('active');
    }
  } catch (err) {
    if (errBox) { errBox.textContent = err.message || 'Network error resetting Sites folder.'; errBox.classList.add('active'); }
  }
}

let manageTargetName = '';
function openManageProjectModal(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('project-switcher-menu');
  if (menu) menu.classList.remove('active');
  closeDevToolsMenu();
  const wsNameEl = document.getElementById('ws-name');
  manageTargetName = (wsNameEl ? wsNameEl.textContent : '') || (currentStatus && currentStatus.projectName) || '';
  const aEl = document.getElementById('manage-project-name-archive');
  const dEl = document.getElementById('manage-project-name-delete');
  if (aEl) aEl.textContent = manageTargetName;
  if (dEl) dEl.textContent = manageTargetName;
  const errBox = document.getElementById('manage-project-error');
  if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
  const confirmInput = document.getElementById('delete-project-confirm');
  if (confirmInput) confirmInput.value = '';
  updateDeleteProjectButton();
  const modal = document.getElementById('manage-project-modal');
  if (modal) modal.style.display = 'flex';
}

function closeManageProjectModal() {
  const modal = document.getElementById('manage-project-modal');
  if (modal) modal.style.display = 'none';
}

function updateDeleteProjectButton() {
  const input = document.getElementById('delete-project-confirm');
  const btn = document.getElementById('btn-delete-project');
  if (!btn || !input) return;
  btn.disabled = !manageTargetName || input.value.trim().toLowerCase() !== manageTargetName.trim().toLowerCase();
}

async function archiveCurrentProject() {
  const errBox = document.getElementById('manage-project-error');
  const btn = document.getElementById('btn-archive-project');
  if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
  if (btn) btn.disabled = true;
  try {
    const res = await fetch('/api/studio/projects/archive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dir: currentStatus.workspaceDir })
    });
    const data = await res.json();
    if (res.status === 200 && data.success) {
      currentStatus = data.status;
      const wsEl = document.getElementById('ws-name');
      if (wsEl) wsEl.textContent = data.projectName || 'No Project';
      availableProjects = data.projects || [];
      renderProjectList();
      updateUI();
      closeManageProjectModal();
      if (window.SiteSpecProject && window.SiteSpecProject.resetAndRefresh) window.SiteSpecProject.resetAndRefresh();
      showStudioToast('Archived "' + data.archivedName + '" to .sitespec-archive/', 'success', 'Project Archived');
    } else if (errBox) {
      errBox.textContent = data.error || 'Could not archive project.';
      errBox.classList.add('active');
    }
  } catch (err) {
    if (errBox) { errBox.textContent = err.message || 'Network error.'; errBox.classList.add('active'); }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function deleteCurrentProject() {
  const errBox = document.getElementById('manage-project-error');
  const input = document.getElementById('delete-project-confirm');
  const btn = document.getElementById('btn-delete-project');
  if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
  if (btn) btn.disabled = true;
  try {
    const res = await fetch('/api/studio/projects/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dir: currentStatus.workspaceDir, confirmName: input ? input.value : '' })
    });
    const data = await res.json();
    if (res.status === 200 && data.success) {
      currentStatus = data.status;
      const wsEl = document.getElementById('ws-name');
      if (wsEl) wsEl.textContent = data.projectName || 'No Project';
      availableProjects = data.projects || [];
      renderProjectList();
      updateUI();
      closeManageProjectModal();
      if (window.SiteSpecProject && window.SiteSpecProject.resetAndRefresh) window.SiteSpecProject.resetAndRefresh();
      showStudioToast('Deleted "' + data.deletedName + '" permanently.', 'warning', 'Project Deleted');
    } else if (errBox) {
      errBox.textContent = data.error || 'Could not delete project.';
      errBox.classList.add('active');
    }
  } catch (err) {
    if (errBox) { errBox.textContent = err.message || 'Network error.'; errBox.classList.add('active'); }
  } finally {
    updateDeleteProjectButton();
  }
}

function renderProjectList() {
  if (window.SiteSpecProject && typeof window.SiteSpecProject.setRecentProjects === 'function') {
    window.SiteSpecProject.setRecentProjects(availableProjects || []);
  }
  const container = document.getElementById('project-list');
  if (!container) return;
  if (!availableProjects || availableProjects.length === 0) {
    container.innerHTML = '<div style="color: var(--text-muted); font-size: 0.875rem; padding: 0.5rem; text-align: center;">No projects discovered</div>';
    return;
  }

  container.innerHTML = availableProjects.map(p => {
    const isActive = p.isCurrent || p.dir === currentStatus.workspaceDir;
    const archetypeBadge = p.archetype ? '<span style="font-size: 0.75rem; padding: 0.15rem 0.45rem; border-radius: 4px; background: rgba(255,255,255,0.08); color: #93c5fd;">' + p.archetype + '</span>' : '';
    return '<div class="project-item ' + (isActive ? 'active' : '') + '" onclick="switchProject(\'' + p.dir.replace(/\\/g, '\\\\') + '\')">' +
      '<div>' +
        '<div class="project-item-name">' + (p.name || 'Unnamed Project') + (isActive ? ' <svg class="icon h-3.5 w-3.5" style="color: #22c55e;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" /></svg>' : '') + '</div>' +
        '<div class="project-item-meta">' + p.dir.split('/').slice(-2).join('/') + '</div>' +
      '</div>' +
      '<div>' + archetypeBadge + '</div>' +
    '</div>';
  }).join('');
}

async function refreshProjects(event, btn) {
  if (event) event.stopPropagation();
  const targetBtn = btn || document.getElementById('btn-refresh-projects');
  return withSpin(targetBtn, async () => {
    try {
      const res = await fetch('/api/studio/projects');
      const data = await res.json();
      if (data.success && data.projects) {
        availableProjects = data.projects;
        renderProjectList();
        showStudioToast('Project list refreshed', 'info', 'Projects');
      }
    } catch (e) {
      showStudioToast('Failed to scan projects: ' + e.message, 'error', 'Error');
    }
  });
}

async function switchProject(dir) {
  const menu = document.getElementById('project-switcher-menu');
  if (menu) menu.classList.remove('active');

  if (dir === currentStatus.workspaceDir) {
    switchTab('project');
    if (window.SiteSpecProject && typeof window.SiteSpecProject.openActive === 'function') {
      window.SiteSpecProject.openActive();
    }
    return;
  }

  showStudioToast('Switching active project workspace...', 'info', 'Project Switcher');

  try {
    const res = await fetch('/api/studio/switch-project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dir })
    });
    const data = await res.json();
    if (data.success) {
      currentStatus = data.status;
      document.getElementById('ws-name').textContent = data.projectName;
      availableProjects = data.projects;
      renderProjectList();
      updateUI();
      reloadPreview();
      switchTab('project');
      if (window.SiteSpecProject && window.SiteSpecProject.resetAndRefresh) {
        window.SiteSpecProject.resetAndRefresh();
      } else if (window.SiteSpecProject) {
        window.SiteSpecProject.refresh();
      }
      showStudioToast('Active project switched to: ' + data.projectName, 'success', 'Workspace Switched');
    } else {
      showStudioToast('Failed to switch project: ' + (data.error || 'Unknown error'), 'error', 'Error');
    }
  } catch (err) {
    showStudioToast('Project switch error: ' + err.message, 'error', 'Error');
  }
}

function goToStartScreen() {
  switchTab('project');
  if (window.SiteSpecProject && typeof window.SiteSpecProject.showStart === 'function') {
    window.SiteSpecProject.showStart();
  }
}

window.setStudioStartScreenMode = function setStudioStartScreenMode(isStart) {
  if (document && document.body) {
    document.body.classList.toggle('on-start-screen', Boolean(isStart));
  }
};

function openProjectTab(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('project-switcher-menu');
  if (menu) menu.classList.remove('active');
  switchTab('project');
}

// Design System Toast Notification API for Studio
function showStudioToast(message, type = 'info', title = '') {
  const root = document.getElementById('studio-toast-root');
  if (!root) return;
  const toast = document.createElement('div');
  toast.className = 'studio-toast toast-' + type;
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

  const icons = {
    success: '<svg class="icon h-4 w-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" /></svg>',
    error: '<svg class="icon h-4 w-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></svg>',
    warning: '<svg class="icon h-4 w-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>',
    info: '<svg class="icon h-4 w-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>'
  };

  const iconWrap = document.createElement('div');
  iconWrap.className = 'studio-toast-icon';
  iconWrap.innerHTML = icons[type] || icons.info;

  const contentWrap = document.createElement('div');
  contentWrap.className = 'studio-toast-content';
  if (title) {
    const titleEl = document.createElement('div');
    titleEl.className = 'studio-toast-title';
    titleEl.textContent = String(title);
    contentWrap.appendChild(titleEl);
  }
  const bodyEl = document.createElement('div');
  bodyEl.className = 'studio-toast-body';
  bodyEl.textContent = String(message);
  contentWrap.appendChild(bodyEl);

  const closeBtn = document.createElement('button');
  closeBtn.className = 'studio-toast-close';
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close notification');
  closeBtn.innerHTML = '<svg class="icon h-4 w-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>';

  const dismiss = () => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px) scale(0.96)';
    setTimeout(() => toast.remove(), 200);
  };

  closeBtn.onclick = dismiss;
  toast.appendChild(iconWrap);
  toast.appendChild(contentWrap);
  toast.appendChild(closeBtn);
  root.appendChild(toast);
  setTimeout(dismiss, 4500);
}

// Intercept native browser alert() with design system toasts
window.alert = function (message) {
  showStudioToast(String(message), 'info', 'Studio Notification');
};

// Design-System Confirmation Dialog (replaces browser-native window.confirm)
let pendingConfirmResolver = null;
let confirmPreviousFocus = null;

function resolveStudioConfirm(result) {
  const modal = document.getElementById('studio-confirm-modal');
  if (modal) modal.style.display = 'none';
  const resolver = pendingConfirmResolver;
  pendingConfirmResolver = null;
  if (confirmPreviousFocus && typeof confirmPreviousFocus.focus === 'function') {
    try { confirmPreviousFocus.focus(); } catch { /* ignore */ }
  }
  confirmPreviousFocus = null;
  if (resolver) resolver(Boolean(result));
}

function showStudioConfirm(options) {
  const opts = typeof options === 'string' ? { message: options } : (options || {});
  const modal = document.getElementById('studio-confirm-modal');
  const titleEl = document.getElementById('studio-confirm-title');
  const msgEl = document.getElementById('studio-confirm-message');
  const iconEl = document.getElementById('studio-confirm-icon');
  const okBtn = document.getElementById('btn-studio-confirm-ok');
  const cancelBtn = document.getElementById('btn-studio-confirm-cancel');
  if (!modal || !titleEl || !msgEl || !okBtn || !cancelBtn) {
    return Promise.resolve(false);
  }

  if (pendingConfirmResolver) resolveStudioConfirm(false);
  confirmPreviousFocus = document.activeElement;

  const tone = opts.tone || 'warning';
  const icons = {
    warning: '<svg class="icon h-5 w-5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>',
    danger: '<svg class="icon h-5 w-5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></svg>',
    info: '<svg class="icon h-5 w-5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>'
  };

  titleEl.textContent = opts.title || 'Confirm action';
  msgEl.textContent = opts.message || '';
  if (iconEl) {
    iconEl.className = 'confirm-icon-badge tone-' + tone;
    iconEl.innerHTML = icons[tone] || icons.warning;
  }
  cancelBtn.textContent = opts.cancelLabel || 'Cancel';
  okBtn.textContent = opts.confirmLabel || 'Continue';
  okBtn.className = 'btn ' + (tone === 'danger' ? 'btn-danger' : 'btn-primary');

  modal.style.display = 'flex';
  setTimeout(() => okBtn.focus(), 15);

  return new Promise((resolve) => {
    pendingConfirmResolver = resolve;
  });
}

window.showStudioConfirm = showStudioConfirm;
window.resolveStudioConfirm = resolveStudioConfirm;

// Global Escape key handling for modals, drawers, and tooltip portal
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  hideStudioTooltip();
  if (pendingConfirmResolver) {
    resolveStudioConfirm(false);
    return;
  }
  const newModal = document.getElementById('new-project-modal');
  if (newModal && newModal.style.display === 'flex') { closeNewProjectModal(); return; }
  const sitesModal = document.getElementById('sites-settings-modal');
  if (sitesModal && sitesModal.style.display === 'flex') { closeSitesSettingsModal(); return; }
  const manageModal = document.getElementById('manage-project-modal');
  if (manageModal && manageModal.style.display === 'flex') { closeManageProjectModal(); return; }
  const propModal = document.getElementById('proposal-modal');
  if (propModal && propModal.style.display === 'flex') { closeModal(); return; }
  const tokDrawer = document.getElementById('tokens-drawer');
  if (tokDrawer && tokDrawer.style.display === 'flex') { toggleTokensDrawer(); return; }
  const projMenu = document.getElementById('project-switcher-menu');
  if (projMenu) projMenu.classList.remove('active');
  closeDevToolsMenu();
});

// Design-System Tooltip Portal (replaces native browser title tooltips)
let activeTooltipTarget = null;

function hideStudioTooltip() {
  const tip = document.getElementById('studio-tooltip');
  if (!tip) return;
  tip.classList.remove('visible');
  tip.setAttribute('aria-hidden', 'true');
  activeTooltipTarget = null;
}

function showStudioTooltip(target) {
  const tip = document.getElementById('studio-tooltip');
  if (!tip || !target) return;
  const text = target.getAttribute('data-tooltip');
  if (!text) return;
  activeTooltipTarget = target;
  tip.textContent = text;
  tip.setAttribute('aria-hidden', 'false');
  tip.classList.add('visible');

  const rect = target.getBoundingClientRect();
  const tipRect = tip.getBoundingClientRect();
  const margin = 8;
  let left = rect.left + (rect.width - tipRect.width) / 2;
  left = Math.max(margin, Math.min(window.innerWidth - tipRect.width - margin, left));
  let top = rect.bottom + margin;
  if (top + tipRect.height + margin > window.innerHeight) {
    top = Math.max(margin, rect.top - tipRect.height - margin);
  }
  tip.style.left = Math.round(left) + 'px';
  tip.style.top = Math.round(top) + 'px';
}

document.addEventListener('mouseover', (e) => {
  const host = e.target && e.target.closest ? e.target.closest('[data-tooltip]') : null;
  if (host) showStudioTooltip(host);
  else if (activeTooltipTarget) hideStudioTooltip();
});
document.addEventListener('mouseout', (e) => {
  if (!activeTooltipTarget) return;
  const related = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('[data-tooltip]') : null;
  if (related !== activeTooltipTarget) hideStudioTooltip();
});
document.addEventListener('focusin', (e) => {
  const host = e.target && e.target.closest ? e.target.closest('[data-tooltip]') : null;
  if (host) showStudioTooltip(host);
});
document.addEventListener('focusout', () => hideStudioTooltip());
document.addEventListener('mousedown', () => hideStudioTooltip());
window.addEventListener('scroll', () => hideStudioTooltip(), true);

function switchTab(name) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === name));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === 'tab-' + name));
  if (name === 'cms-sync') runCmsDriftCheck();
  else if (name === 'deploy') loadDeployHistory();
  else if (name === 'preview' && currentStatus.web?.state !== 'running') {
    showStudioToast('Start Preview Servers in the header to open the live site preview.', 'warning', 'Preview server stopped');
  } else if (name === 'project' && window.SiteSpecProject) window.SiteSpecProject.refresh();
}

// Feature 037: Deployment & Pre-Flight Logic
async function runPreflightAudit(btn) {
  const container = document.getElementById('audit-checklist-container');
  const pill = document.getElementById('audit-summary-pill');
  const deployBtn = document.getElementById('btn-deploy-action');
  if (!container) return;

  const targetBtn = btn || document.getElementById('btn-preflight-audit');
  return withSpin(targetBtn, async () => {
    container.innerHTML = '<p style="color: #94a3b8; font-size: 0.9375rem;">Running accessibility & quality audit...</p>';
    pill.className = 'status-pill status-starting';
    pill.textContent = 'Auditing...';

    try {
      const res = await fetch('/api/studio/deploy/preflight', { method: 'POST' });
      const data = await res.json();

      if (data.success && data.report) {
        const rep = data.report;
        container.innerHTML = '';

        rep.checks.forEach(check => {
          const item = document.createElement('div');
          item.style.display = 'flex';
          item.style.justifyContent = 'space-between';
          item.style.alignItems = 'center';
          item.style.padding = '0.6rem 0.8rem';
          item.style.background = '#1e293b';
          item.style.borderRadius = '4px';
          item.style.borderLeft = check.passed ? '4px solid #10b981' : '4px solid #ef4444';

          const info = document.createElement('div');
          info.innerHTML = '<strong style="color: #fff; font-size: 0.9375rem;">' + (check.passed ? '✓ ' : '✗ ') + check.name + '</strong>' +
            '<div style="color: #cbd5e1; font-size: 0.875rem; margin-top: 0.2rem;">' + check.details + '</div>';
          item.appendChild(info);

          const badge = document.createElement('span');
          badge.className = 'status-pill ' + (check.passed ? 'status-running' : 'status-error');
          badge.textContent = check.passed ? 'PASSED' : 'BLOCKED';
          item.appendChild(badge);

          container.appendChild(item);
        });

        if (rep.canDeploy) {
          pill.className = 'status-pill status-running';
          pill.textContent = '✓ Ready to Package';
          if (deployBtn) {
            deployBtn.disabled = false;
            deployBtn.style.opacity = '1';
          }
        } else {
          pill.className = 'status-pill status-error';
          pill.textContent = '✗ ' + rep.failedChecks + ' Release Blockers';
          if (deployBtn) {
            deployBtn.disabled = true;
            deployBtn.style.opacity = '0.5';
          }
        }
      }
    } catch (err) {
      showStudioToast('Audit error: ' + err.message, 'error', 'Error');
    }
  });
}

async function triggerProductionDeploy() {
  const provider = document.getElementById('deploy-provider-select').value;
  const domain = document.getElementById('deploy-domain-input').value.trim();
  const terminal = document.getElementById('deploy-terminal-logs');
  const deployBtn = document.getElementById('btn-deploy-action');

  if (deployBtn) deployBtn.disabled = true;
  terminal.textContent = '📦 Preparing release bundle for ' + provider + '...\n';

  try {
    const res = await fetch('/api/studio/deploy/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, customDomain: domain })
    });
    const data = await res.json();

    if (data.success && data.deployment) {
      const dep = data.deployment;
      terminal.textContent = (dep.buildLogs || []).join('\n');
      showStudioToast('Bundle prepared locally (' + (dep.filesGenerated || 0) + ' files). Run the publish command to deploy.', 'success', 'Bundle Prepared');
      loadDeployHistory();
    } else {
      const logs = data.deployment && data.deployment.buildLogs ? data.deployment.buildLogs.join('\n') : (data.error || 'Unknown error');
      terminal.textContent = logs;
      showStudioToast(data.error || 'Release preparation blocked', 'error', 'Blocked');
    }
  } catch (err) {
    terminal.textContent += '\n❌ Error: ' + err.message;
    showStudioToast(err.message, 'error', 'Error');
  } finally {
    if (deployBtn) deployBtn.disabled = false;
  }
}

async function loadDeployHistory() {
  const container = document.getElementById('deploy-history-container');
  if (!container) return;

  try {
    const res = await fetch('/api/studio/deploy/history');
    const data = await res.json();
    if (data.success && Array.isArray(data.deployments) && data.deployments.length > 0) {
      container.innerHTML = '';
      data.deployments.forEach(dep => {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.style.padding = '0.6rem 0.8rem';
        row.style.background = '#1e293b';
        row.style.borderRadius = '4px';

        const left = document.createElement('div');
        const titleLine = document.createElement('div');
        const strong = document.createElement('strong');
        strong.style.color = '#fff';
        strong.style.fontSize = '0.85rem';
        strong.textContent = String(dep.provider || '').toUpperCase();
        titleLine.appendChild(strong);

        const commitSpan = document.createElement('span');
        commitSpan.style.color = '#94a3b8';
        commitSpan.style.fontSize = '0.75rem';
        commitSpan.style.marginLeft = '0.5rem';
        commitSpan.textContent = '(' + (dep.gitCommit || 'local') + (dep.filesGenerated ? ', ' + dep.filesGenerated + ' files' : '') + ')';
        titleLine.appendChild(commitSpan);
        left.appendChild(titleLine);

        const detail = document.createElement('div');
        detail.style.color = '#cbd5e1';
        detail.style.fontSize = '0.8rem';
        detail.style.marginTop = '0.2rem';
        detail.style.fontFamily = 'monospace';
        detail.textContent = dep.deployCommand || dep.outputDir || '';
        left.appendChild(detail);
        row.appendChild(left);

        const badge = document.createElement('span');
        badge.className = 'status-pill status-' + (dep.status === 'prepared' || dep.status === 'live' ? 'running' : 'error');
        badge.textContent = String(dep.status || 'unknown').toUpperCase();
        row.appendChild(badge);

        container.appendChild(row);
      });
    }
  } catch (e) {
    // ignore load error
  }
}

/** Shared helper for Studio spec-mutating endpoints: confirms before revoking an existing approval. */
async function postStudioEdit(endpoint, payload) {
  const send = async (confirmRevokeApproval) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(confirmRevokeApproval ? { ...payload, confirmRevokeApproval: true } : payload)
    });
    return { status: res.status, data: await res.json() };
  };
  const first = await send(false);
  if (first.status === 409 && first.data && first.data.code === 'APPROVAL_WOULD_BE_REVOKED') {
    const confirmed = await showStudioConfirm({
      title: 'Withdraw specification approval?',
      message: 'This specification is approved. Editing it withdraws the approval, because the sign-off covered different content. Continue?',
      confirmLabel: 'Withdraw & Continue',
      cancelLabel: 'Keep Approved',
      tone: 'warning'
    });
    if (confirmed) {
      return send(true);
    }
    return { status: 409, data: { success: false, cancelled: true } };
  }
  return first;
}

// Feature 035: CMS Drift Checking & Reconciliation Logic
async function runCmsDriftCheck(btn) {
  const container = document.getElementById('cms-sync-container');
  const pill = document.getElementById('cms-drift-pill');
  if (!container) return;

  const targetBtn = btn || document.getElementById('btn-cms-drift');
  return withSpin(targetBtn, async () => {
    container.innerHTML = '<p style="color: #94a3b8;">Scanning CMS schema definitions and comparing with sitespec.yaml...</p>';
    pill.className = 'status-pill status-starting';
    pill.textContent = 'Scanning...';

    try {
      const res = await fetch('/api/studio/cms/drift', { method: 'POST' });
      const report = await res.json();

      if (!report.success) {
        pill.className = 'status-pill status-error';
        pill.textContent = 'Error';
        container.innerHTML = '<p style="color: #ef4444;">' + (report.error || 'Failed to inspect CMS schema') + '</p>';
        return;
      }

      if (report.overallStatus === 'in_sync') {
        pill.className = 'status-pill status-running';
        pill.textContent = 'In Sync (0 drift)';
      } else {
        pill.className = 'status-pill status-error';
        pill.textContent = report.totalDriftedFields + ' Drifted Fields';
      }

      renderCmsDriftReport(report);
    } catch (err) {
      pill.className = 'status-pill status-error';
      pill.textContent = 'Offline';
      container.innerHTML = '<p style="color: #ef4444;">Error connecting to CMS: ' + err.message + '</p>';
    }
  });
}

function renderCmsDriftReport(report) {
  const container = document.getElementById('cms-sync-container');
  container.innerHTML = '';

  if (!report.collections || report.collections.length === 0) {
    container.innerHTML = '<div class="glass-panel" style="padding: 1.5rem; text-align: center; color: #94a3b8;">No collections found in CMS schema.</div>';
    return;
  }

  report.collections.forEach(col => {
    const card = document.createElement('div');
    card.className = 'glass-panel';
    card.style.padding = '1.25rem';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '0.75rem';

    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';

    const title = document.createElement('h3');
    title.style.margin = '0';
    title.style.fontSize = '1.1rem';
    title.style.color = '#fff';
    title.textContent = col.collectionName + ' (' + col.collectionSlug + ')';
    header.appendChild(title);

    const statusBadge = document.createElement('span');
    statusBadge.className = 'status-pill ' + (col.inSync ? 'status-running' : 'status-error');
    statusBadge.textContent = col.inSync ? '✓ In Sync' : '⚠️ Drift Detected (' + col.driftedFields.length + ')';
    header.appendChild(statusBadge);
    card.appendChild(header);

    if (!col.inSync) {
      const list = document.createElement('div');
      list.style.display = 'flex';
      list.style.flexDirection = 'column';
      list.style.gap = '0.5rem';

      col.driftedFields.forEach(field => {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.style.padding = '0.75rem 1rem';
        row.style.background = '#1e293b';
        row.style.borderRadius = '6px';
        row.style.borderLeft = field.breaking ? '4px solid #ef4444' : '4px solid #f59e0b';

        const info = document.createElement('div');
        info.innerHTML = '<strong style="color: #fff;">' + field.fieldName + '</strong> ' +
          '<span style="color: #94a3b8; font-size: 0.875rem; margin-left: 0.5rem;">(' + field.driftType + ')</span>' +
          '<div style="color: #cbd5e1; font-size: 0.875rem; margin-top: 0.2rem;">' + (field.details || '') + '</div>';
        row.appendChild(info);

        const acceptBtn = document.createElement('button');
        acceptBtn.className = 'btn btn-secondary';
        acceptBtn.style.padding = '4px 10px';
        acceptBtn.style.fontSize = '0.8rem';
        acceptBtn.textContent = 'Accept into Spec';
        acceptBtn.onclick = () => reconcileSingleField(col.collectionSlug, field);
        row.appendChild(acceptBtn);

        list.appendChild(row);
      });

      card.appendChild(list);
    }

    container.appendChild(card);
  });
}

async function reconcileSingleField(collectionSlug, field) {
  try {
    const { data } = await postStudioEdit('/api/studio/cms/reconcile', {
      actions: [{
        collectionSlug,
        fieldName: field.fieldName,
        action: 'accept_cms',
        fieldDefinition: field.fieldDefinition
      }]
    });
    if (data.cancelled) return;
    if (data.success) {
      showStudioToast('Field ' + field.fieldName + ' reconciled into sitespec.yaml', 'success', 'Spec Reconciled');
      runCmsDriftCheck();
    } else {
      showStudioToast(data.error || 'Reconciliation failed', 'error', 'Error');
    }
  } catch (err) {
    showStudioToast(err.message, 'error', 'Error');
  }
}

function setViewport(width, btn) {
  document.querySelectorAll('.viewport-btn').forEach(b => {
    const isSelected = b === btn;
    b.classList.toggle('active', isSelected);
    b.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
  });
  const wrapper = document.getElementById('preview-wrapper');
  if (wrapper) wrapper.style.maxWidth = width + 'px';
}

let activeSelectedNodeState = null;

// Feature 034: In-Context Canvas Inspector Logic
window.addEventListener('message', async function(event) {
  const msg = event.data;
  if (!msg || msg.source !== 'sitespec:canvas') return;

  if (msg.type === 'sitespec:canvas:select') {
    const payload = msg.payload;
    openInspectorForNode(payload);
  } else if (msg.type === 'sitespec:canvas:deselect') {
    closeInspector();
  }
});

async function openInspectorForNode(payload) {
  const drawer = document.getElementById('inspector-drawer');
  const titleEl = document.getElementById('inspector-title');
  const breadcrumbsEl = document.getElementById('inspector-breadcrumbs');
  const fieldsContainer = document.getElementById('inspector-fields-container');
  const btnUp = document.getElementById('inspector-btn-up');
  const btnDown = document.getElementById('inspector-btn-down');

  if (!drawer) return;
  drawer.classList.add('active');

  breadcrumbsEl.textContent = payload.breadcrumbs ? payload.breadcrumbs.map(b => b.label).join(' > ') : (payload.node?.path?.join('.') || '');
  titleEl.textContent = '🔍 ' + (payload.node?.type || 'Section') + (payload.node?.id ? ' (' + payload.node.id + ')' : '');

  fieldsContainer.innerHTML = '<p style="color: #94a3b8; font-size: 0.9375rem;">Loading node properties...</p>';

  try {
    const res = await fetch('/api/studio/spec-node/get', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pointer: payload.node })
    });
    const data = await res.json();
    if (data.success && data.node) {
      activeSelectedNodeState = data.node;
      renderInspectorFields(data.node);

      btnUp.disabled = !data.node.canMoveUp;
      btnDown.disabled = !data.node.canMoveDown;
      btnUp.style.opacity = data.node.canMoveUp ? '1' : '0.4';
      btnDown.style.opacity = data.node.canMoveDown ? '1' : '0.4';
    } else {
      fieldsContainer.innerHTML = '<p style="color: #ef4444; font-size: 0.9375rem;">Error: ' + (data.error || 'Failed to load node') + '</p>';
    }
  } catch (err) {
    fieldsContainer.innerHTML = '<p style="color: #ef4444; font-size: 0.9375rem;">Error: ' + err.message + '</p>';
  }
}

function renderInspectorFields(nodeState) {
  const container = document.getElementById('inspector-fields-container');
  container.innerHTML = '';

  if (!nodeState.fields || nodeState.fields.length === 0) {
    container.innerHTML = '<p style="color: #94a3b8; font-size: 0.9375rem;">No editable content properties found for this component.</p>';
    return;
  }

  nodeState.fields.forEach(field => {
    const group = document.createElement('div');
    group.className = 'inspector-field-group';

    const label = document.createElement('label');
    label.textContent = field.label;
    group.appendChild(label);

    let input;
    if (field.type === 'select') {
      input = document.createElement('select');
      (field.options || []).forEach(opt => {
        const option = document.createElement('option');
        option.value = opt.value;
        option.textContent = opt.label;
        if (opt.value === field.value) option.selected = true;
        input.appendChild(option);
      });
      input.onchange = () => saveFieldChange(field.key, input.value, field.isVariant);
    } else if (field.type === 'textarea') {
      input = document.createElement('textarea');
      input.rows = 3;
      input.value = field.value || '';
      input.onblur = () => saveFieldChange(field.key, input.value);
    } else {
      input = document.createElement('input');
      input.type = field.type === 'number' ? 'number' : 'text';
      input.value = field.value !== undefined ? field.value : '';
      input.onblur = () => saveFieldChange(field.key, input.value);
      input.onkeydown = (e) => {
        if (e.key === 'Enter') {
          input.blur();
        }
      };
    }

    group.appendChild(input);
    container.appendChild(group);
  });
}

async function saveFieldChange(fieldKey, value, isVariant = false) {
  if (!activeSelectedNodeState) return;

  const fullPath = [...activeSelectedNodeState.pointer.path];
  const keyParts = fieldKey.split('.');
  keyParts.forEach(k => fullPath.push(isNaN(Number(k)) ? k : Number(k)));

  try {
    const { data } = await postStudioEdit('/api/studio/spec-node/update', { path: fullPath, value });
    if (data.cancelled) return;
    if (data.success) {
      showStudioToast('Saved ' + fieldKey + ' to sitespec.yaml', 'success', 'Spec Updated');
      // Dispatch live reload message to iframe
      const iframe = document.getElementById('preview-iframe');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          source: 'sitespec:studio',
          type: 'sitespec:studio:reload',
          payload: { soft: true },
          timestamp: Date.now()
        }, '*');
      }
    } else {
      showStudioToast(data.error || 'Failed to update specification', 'error', 'Error');
    }
  } catch (err) {
    showStudioToast(err.message, 'error', 'Error');
  }
}

async function moveCurrentNode(direction) {
  if (!activeSelectedNodeState) return;

  const pointer = activeSelectedNodeState.pointer;
  const currentIndex = pointer.path[pointer.path.length - 1];
  if (typeof currentIndex !== 'number') return;

  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  const pageSlug = pointer.pageSlug || 'home';

  try {
    const { data } = await postStudioEdit('/api/studio/spec-node/reorder', { pageSlug, fromIndex: currentIndex, toIndex: targetIndex });
    if (data.cancelled) return;
    if (data.success) {
      showStudioToast('Section reordered in sitespec.yaml', 'success', 'Reordered');
      // Update local pointer
      pointer.path[pointer.path.length - 1] = targetIndex;
      openInspectorForNode({ node: pointer });
      // Reload canvas
      const iframe = document.getElementById('preview-iframe');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          source: 'sitespec:studio',
          type: 'sitespec:studio:reload',
          payload: { soft: true },
          timestamp: Date.now()
        }, '*');
      }
    } else {
      showStudioToast(data.error || 'Failed to reorder sections', 'error', 'Error');
    }
  } catch (err) {
    showStudioToast(err.message, 'error', 'Error');
  }
}

function closeInspector() {
  const drawer = document.getElementById('inspector-drawer');
  if (drawer) drawer.classList.remove('active');
  activeSelectedNodeState = null;
}

function reloadPreview(btn) {
  const iframe = document.getElementById('preview-iframe');
  const targetBtn = btn || document.getElementById('btn-refresh-preview');
  return withSpin(targetBtn, () => new Promise(resolve => {
    if (iframe && currentStatus.web && currentStatus.web.state === 'running') {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        iframe.removeEventListener('load', done);
        resolve();
      };
      iframe.addEventListener('load', done, { once: true });
      setTimeout(done, 1800);
      iframe.src = 'http://localhost:' + currentStatus.web.port + '/';
    } else {
      showStudioToast('Start Preview Servers in the header before refreshing the live preview.', 'warning', 'Preview server stopped');
      resolve();
    }
  }), 550);
}

function toggleLogs() {
  document.getElementById('logs-drawer').classList.toggle('active');
}

async function fetchStatus() {
  try {
    const res = await fetch('/api/orchestrator/status');
    currentStatus = await res.json();
    updateUI();
  } catch (e) {
    console.error(e);
  }
}

function updateUI() {
  const pillWeb = document.getElementById('pill-web');
  const pillCms = document.getElementById('pill-cms');
  const btnToggle = document.getElementById('btn-toggle-servers');
  const offline = document.getElementById('preview-offline');
  const iframe = document.getElementById('preview-iframe');

  pillWeb.className = 'status-pill status-' + currentStatus.web.state;
  pillCms.className = 'status-pill status-' + currentStatus.cms.state;
  document.getElementById('web-state').textContent = currentStatus.web.state;
  document.getElementById('cms-state').textContent = currentStatus.cms.state;
  document.getElementById('web-port').textContent = ':' + currentStatus.web.port;
  document.getElementById('cms-port').textContent = ':' + currentStatus.cms.port;
  document.getElementById('btn-cms-admin').href = currentStatus.cms.url;
  document.getElementById('btn-web-open').href = 'http://localhost:' + currentStatus.web.port + '/';

  const allServices = [
    { name: 'Web', status: currentStatus.web },
    { name: 'CMS', status: currentStatus.cms }
  ];
  const availableServices = allServices.filter(({ status }) => status.available !== false);
  const services = availableServices.length > 0 ? availableServices : allServices;
  const isBusy = services.some(({ status }) => status.state === 'starting' || status.state === 'stopping');
  const runningServices = services.filter(({ status }) => status.state === 'running').map(({ name }) => name);
  const servicesToStart = services.filter(({ status }) => status.state !== 'running').map(({ name }) => name);

  if (isBusy) {
    const isStopping = currentStatus.web.state === 'stopping' || currentStatus.cms.state === 'stopping';
    if (isStopping) {
      btnToggle.textContent = '⏳ Stopping Servers...';
    } else {
      const startingLogs = [
        ...(currentStatus.web.state === 'starting' ? (currentStatus.web.recentLogs || []) : []),
        ...(currentStatus.cms.state === 'starting' ? (currentStatus.cms.recentLogs || []) : [])
      ].slice(-6).join('\n');
      if (/scaffolding/i.test(startingLogs)) {
        btnToggle.textContent = '⏳ Scaffolding CMS...';
      } else if (/installing dependencies|downloading|progress: resolved/i.test(startingLogs)) {
        btnToggle.textContent = '⏳ Installing packages...';
      } else {
        btnToggle.textContent = '⏳ Starting Servers...';
      }
    }
    btnToggle.className = 'btn btn-secondary';
    btnToggle.disabled = true;
  } else if (servicesToStart.length === 0) {
    btnToggle.textContent = '⏹ Stop Servers · ' + runningServices.join(' + ') + ' running';
    btnToggle.className = 'btn btn-danger';
    btnToggle.disabled = false;
  } else if (runningServices.length > 0) {
    btnToggle.textContent = '▶ Start ' + servicesToStart.join(' + ') + ' · ' + runningServices.join(' + ') + ' running';
    btnToggle.className = 'btn btn-primary';
    btnToggle.disabled = false;
  } else {
    btnToggle.textContent = '▶ Start Servers';
    btnToggle.className = 'btn btn-primary';
    btnToggle.disabled = false;
  }

  if (currentStatus.web.state === 'running') {
    offline.style.display = 'none';
    iframe.style.display = 'block';
    if (iframe.src === 'about:blank' || iframe.src === '') {
      iframe.src = 'http://localhost:' + currentStatus.web.port + '/';
    }
  } else {
    offline.style.display = 'flex';
    iframe.style.display = 'none';
  }

  // Update logs
  const allLogs = [...(currentStatus.web.recentLogs || []), ...(currentStatus.cms.recentLogs || [])];
  if (allLogs.length > 0) {
    document.getElementById('logs-content').innerHTML = allLogs.map(l => '<div>' + l + '</div>').join('');
  }
}

async function toggleServers() {
  const allServices = [
    { target: 'web', status: currentStatus.web },
    { target: 'cms', status: currentStatus.cms }
  ];
  const availableServices = allServices.filter(({ status }) => status.available !== false);
  const services = availableServices.length > 0 ? availableServices : allServices;
  if (services.some(({ status }) => status.state === 'starting' || status.state === 'stopping')) return;
  const servicesToStart = services.filter(({ status }) => status.state !== 'running');
  const isRunning = servicesToStart.length === 0;
  const target = isRunning
    ? 'all'
    : servicesToStart.length === 1
      ? servicesToStart[0].target
      : 'all';
  const endpoint = isRunning ? '/api/orchestrator/stop' : '/api/orchestrator/start';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target })
    });
    const data = await res.json();
    if (!res.ok || data.error) throw new Error(data.error || 'Server operation failed.');
    currentStatus = data.status;
    updateUI();
    const service = target === 'all' ? 'development servers' : target.toUpperCase() + ' server';
    showStudioToast((isRunning ? 'Stopping ' : 'Starting ') + service + '...', 'info', 'Process Orchestrator');
    setTimeout(fetchStatus, 300);
  } catch (e) {
    showStudioToast('Server operation failed: ' + e.message, 'error', 'Error');
  }
}

async function submitRefine() {
  const input = document.getElementById('refine-input');
  const prompt = input.value.trim();
  if (!prompt) return;

  input.disabled = true;
  try {
    const res = await fetch('/api/refine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    const data = await res.json();
    if (data.success) {
      activeProposedSpec = data.proposedSpec;
      document.getElementById('prop-title').textContent = data.title;
      document.getElementById('prop-rationale').textContent = data.rationale || 'Proposed changes based on your input.';
      document.getElementById('prop-entities').textContent = 'Routes affected: ' + (data.impactedRoutes.join(', ') || 'Home (/)');
      document.getElementById('proposal-modal').style.display = 'flex';
    } else {
      showStudioToast('Refinement error: ' + (data.error || 'Failed to generate proposal'), 'error', 'AI Assistant');
    }
  } catch (e) {
    showStudioToast('Refinement request failed: ' + e.message, 'error', 'Error');
  } finally {
    input.disabled = false;
  }
}

function closeModal() {
  document.getElementById('proposal-modal').style.display = 'none';
  activeProposedSpec = null;
}

async function toggleTokensDrawer() {
  const drawer = document.getElementById('tokens-drawer');
  const isVisible = drawer.style.display === 'flex';
  drawer.style.display = isVisible ? 'none' : 'flex';
  if (!isVisible) {
    try {
      const res = await fetch('/api/studio/tokens');
      const data = await res.json();
      if (data.success && data.tokens) {
        document.getElementById('tok-color-primary').value = data.tokens.actionPrimary || '#4f46e5';
        document.getElementById('tok-color-primary-val').value = data.tokens.actionPrimary || '#4f46e5';
        document.getElementById('tok-color-secondary').value = data.tokens.actionSecondary || '#0284c7';
        document.getElementById('tok-color-secondary-val').value = data.tokens.actionSecondary || '#0284c7';
        document.getElementById('tok-radius').value = data.tokens.radiusLg || '12px';
      }
    } catch (e) {
      console.error('Failed to load tokens', e);
    }
  }
}

function syncColorInput(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

async function saveTokens() {
  const primary = document.getElementById('tok-color-primary').value;
  const secondary = document.getElementById('tok-color-secondary').value;
  const radius = document.getElementById('tok-radius').value;

  try {
    const { data } = await postStudioEdit('/api/studio/tokens', {
      tokens: {
        actionPrimary: primary,
        actionSecondary: secondary,
        radiusLg: radius
      }
    });
    if (data.cancelled) return;
    if (data.success) {
      showStudioToast('Design tokens applied and saved to sitespec.yaml', 'success', 'Design System');
      reloadPreview();
    } else {
      showStudioToast('Failed to save tokens: ' + (data.error || 'Unknown error'), 'error', 'Error');
    }
  } catch (e) {
    showStudioToast('Failed to save tokens: ' + e.message, 'error', 'Error');
  }
}

async function applyProposal() {
  if (!activeProposedSpec) return;
  try {
    const res = await fetch('/api/refine/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proposedSpec: activeProposedSpec })
    });
    const data = await res.json();
    if (data.success) {
      showStudioToast('Specification updated! The dev server will automatically reload.', 'success', 'Spec Applied');
      closeModal();
      document.getElementById('refine-input').value = '';
      reloadPreview();
    } else {
      showStudioToast('Failed to apply spec: ' + data.error, 'error', 'Error');
    }
  } catch (e) {
    showStudioToast('Failed to apply: ' + e.message, 'error', 'Error');
  }
}

// Polling status every 2 seconds
setInterval(fetchStatus, 2000);
updateUI();
loadStudioSettings();
