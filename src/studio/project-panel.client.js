/*
 * The Studio's Project screen: the seven stages of building a site, what to do next, and the research assistant.
 *
 * Everything shown comes from the Studio's project API (which is derived from the specification), and every piece
 * of text is written with textContent, never as markup. The panel keeps what a person has typed across redraws.
 * Loaded as a plain script; it needs an element with id "tab-project".
 */
(function (win, doc, fetchFn) {
  'use strict';

  var root = doc.getElementById('tab-project');
  if (!root) return;

  var SOURCE_TYPES = [
    ['interview', 'Interview'],
    ['stakeholderWorkshop', 'Workshop'],
    ['survey', 'Survey'],
    ['analytics', 'Analytics'],
    ['usabilityTest', 'Usability test'],
    ['contentAudit', 'Content audit'],
    ['competitorReview', 'Competitor review'],
    ['other', 'Other']
  ];
  var ICON = { done: '\u2713', 'in-progress': '\u25CF', todo: '\u25CB' };

  var state = {
    project: null,
    noProject: false,
    selected: null,
    userPicked: false,
    error: null,
    notice: '',
    busy: false,
    assistant: null,
    notes: [],
    proposals: [],
    discarded: 0,
    preview: null,
    previewFrameOpen: true,
    selectedSection: null,
    sectionDraft: {},
    sectionNotFound: false,
    designDraft: {},
    drafts: { value: null, valueFor: '', approvedBy: '', name: '', apiKey: '', noteTitle: '', noteType: 'interview', noteText: '' }
  };

  // ---------------------------------------------------------------- helpers

  function el(tag, props, children) {
    var node = doc.createElement(tag);
    props = props || {};
    if (props.className) node.className = props.className;
    if (props.text !== undefined) node.textContent = props.text;
    if (props.attrs) Object.keys(props.attrs).forEach(function (k) { node.setAttribute(k, props.attrs[k]); });
    if (props.value !== undefined) node.value = props.value;
    if (props.disabled) node.disabled = true;
    if (props.on) Object.keys(props.on).forEach(function (k) { node.addEventListener(k, props.on[k]); });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function api(method, url, body) {
    return fetchFn(url, { method: method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
      .then(function (res) { return res.json().then(function (json) { return { status: res.status, json: json }; }); });
  }

  function fail(res) {
    var j = res.json || {};
    state.error = { message: j.error || 'Something went wrong.', code: j.code, problems: j.problems || [] };
  }

  function setProject(p) {
    state.project = p;
    state.noProject = false;
    if (!state.userPicked || !p.stages.some(function (s) { return s.id === state.selected; })) state.selected = p.current;
  }

  function busy(promise) {
    state.busy = true;
    state.error = null;
    state.notice = '';
    render();
    return promise.then(function (v) { state.busy = false; render(); return v; }, function (e) { state.busy = false; state.error = { message: String((e && e.message) || e), problems: [] }; render(); });
  }

  /** Sends an edit; if the project is approved, asks first, then repeats with consent. */
  function edit(ops) {
    var send = function (confirmed) {
      return api('POST', '/api/studio/project/edit', { ops: ops, ifMatch: state.project && state.project.etag, confirmRevokeApproval: confirmed || undefined });
    };
    return busy(send(false).then(function (res) {
      if (res.status === 409 && res.json.code === 'APPROVAL_WOULD_BE_REVOKED') {
        if (win.confirm('This project is approved. Editing it withdraws the approval, because the sign-off covered different content. Continue?')) return send(true);
        return null;
      }
      return res;
    }).then(function (res) {
      if (!res) return null;
      if (res.status === 200) { setProject(res.json.project); state.drafts.value = null; return res; }
      if (res.status === 409 && res.json.code === 'CONFLICT') { state.error = { message: 'The specification changed somewhere else. It has been reloaded; try your change again.', problems: [] }; return load().then(function () { return null; }); }
      fail(res);
      return null;
    }));
  }

  // ---------------------------------------------------------------- click-to-edit

  /** A click on a block in the live preview arrives here (forwarded by the preview shell) with the section's id. */
  function selectSection(sectionId) {
    state.sectionDraft = {};
    state.sectionNotFound = false;
    api('GET', '/api/studio/project/section?id=' + encodeURIComponent(sectionId)).then(function (res) {
      if (res.status === 200) state.selectedSection = res.json.section;
      else { state.selectedSection = null; state.sectionNotFound = true; }
      render();
    });
  }

  function closeSection() {
    state.selectedSection = null;
    state.sectionDraft = {};
    state.sectionNotFound = false;
    render();
  }

  function fieldKey(fieldPath) {
    return fieldPath.join('.');
  }

  function saveSection() {
    var loc = state.selectedSection;
    if (!loc) return;
    var ops = loc.editableFields
      .filter(function (f) { var k = fieldKey(f.path); return k in state.sectionDraft && state.sectionDraft[k] !== f.value; })
      .map(function (f) { return { op: 'set', path: loc.editPath.concat(f.path), value: state.sectionDraft[fieldKey(f.path)] }; });
    if (ops.length === 0) { closeSection(); return; }
    edit(ops).then(function (res) {
      if (res && res.status === 200) selectSection(loc.sectionId); // refresh with the saved values
    });
  }

  function moveSection(pageId, fromIdx, toIdx, reopenId) {
    return edit([{ op: 'move', path: ['pages', { id: pageId }, 'sections'], from: fromIdx, to: toIdx }]).then(function (res) {
      if (res && res.status === 200) {
        state.notice = 'Section order updated.';
        if (reopenId) selectSection(reopenId);
        else render();
      }
    });
  }

  function removeSection(pageId, sectionId) {
    if (!win.confirm('Remove section "' + sectionId + '" from this page?')) return;
    return edit([{ op: 'remove', path: ['pages', { id: pageId }, 'sections'], id: sectionId }]).then(function (res) {
      if (res && res.status === 200) {
        if (state.selectedSection && state.selectedSection.sectionId === sectionId) state.selectedSection = null;
        state.notice = 'Section removed.';
        render();
      }
    });
  }

  function readableTextOnHex(hex) {
    var m = /^#([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return '#ffffff';
    var n = parseInt(m[1], 16);
    var chan = function (c) { var s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    var lum = 0.2126 * chan((n >> 16) & 255) + 0.7152 * chan((n >> 8) & 255) + 0.0722 * chan(n & 255);
    return lum > 0.179 ? '#000000' : '#ffffff';
  }

  function saveDesignTokens() {
    var d = state.project && state.project.design;
    if (!d) return;
    var light = ['designSystem', 'colors', 'semantic', 'light'];
    var ops = [];
    var draft = state.designDraft;
    if (draft.actionPrimary && draft.actionPrimary !== d.actionPrimary) {
      ops.push({ op: 'set', path: light.concat(['actionPrimary']), value: draft.actionPrimary });
      ops.push({ op: 'set', path: light.concat(['textOnBrand']), value: readableTextOnHex(draft.actionPrimary) });
    }
    if (draft.actionSecondary && draft.actionSecondary !== d.actionSecondary) {
      ops.push({ op: 'set', path: light.concat(['actionSecondary']), value: draft.actionSecondary });
    }
    if (draft.backgroundPrimary && draft.backgroundPrimary !== d.backgroundPrimary) {
      ops.push({ op: 'set', path: light.concat(['backgroundPrimary']), value: draft.backgroundPrimary });
    }
    if (draft.textPrimary && draft.textPrimary !== d.textPrimary) {
      ops.push({ op: 'set', path: light.concat(['textPrimary']), value: draft.textPrimary });
    }
    if (draft.headingFont && draft.headingFont !== d.headingFont) {
      ops.push({ op: 'set', path: ['designSystem', 'typography', 'fontFamilies', 'heading', 'name'], value: draft.headingFont });
    }
    if (draft.bodyFont && draft.bodyFont !== d.bodyFont) {
      ops.push({ op: 'set', path: ['designSystem', 'typography', 'fontFamilies', 'body', 'name'], value: draft.bodyFont });
    }
    if (draft.radiusLg && draft.radiusLg !== d.radiusLg) {
      ops.push({ op: 'set', path: ['designSystem', 'effects', 'radii', 'lg'], value: draft.radiusLg });
    }
    if (ops.length === 0) return;
    edit(ops).then(function (res) {
      if (res && res.status === 200) {
        state.designDraft = {};
        state.notice = 'Design tokens saved.';
        render();
      }
    });
  }

  // A click inside the embedded live preview is forwarded here by the preview shell, unchanged.
  win.addEventListener('message', function (e) {
    var m = e.data;
    if (!m || m.source !== 'sitespec:canvas') return;
    if (m.type === 'sitespec:canvas:select' && m.payload && m.payload.node && m.payload.node.id) {
      selectSection(m.payload.node.id);
    } else if (m.type === 'sitespec:canvas:deselect') {
      closeSection();
    }
  });

  // ---------------------------------------------------------------- data

  function load() {
    return api('GET', '/api/studio/project').then(function (res) {
      if (res.status === 200) setProject(res.json.project);
      else if (res.status === 404 && res.json.code === 'NO_SPEC') { state.noProject = true; state.project = null; }
      else fail(res);
      render();
      if (state.project) return loadAssistant();
    });
  }

  function loadAssistant() {
    return Promise.all([api('GET', '/api/studio/assistant/status'), api('GET', '/api/studio/assistant/notes')]).then(function (r) {
      if (r[0].status === 200) state.assistant = r[0].json;
      if (r[1].status === 200) state.notes = r[1].json.notes;
      render();
    });
  }

  // ---------------------------------------------------------------- render

  function render() {
    while (root.firstChild) root.removeChild(root.firstChild);
    root.appendChild(el('style', { text: CSS }));
    var shell = el('div', { className: 'pj-shell' });
    root.appendChild(shell);

    if (state.noProject) { shell.appendChild(renderCreate()); return; }
    if (!state.project) { shell.appendChild(el('div', { className: 'pj-empty', text: state.error ? state.error.message : 'Loading the project\u2026' })); return; }

    shell.appendChild(renderRail());
    var main = el('div', { className: 'pj-main' });
    main.appendChild(renderHeader());
    if (state.error) main.appendChild(renderError());
    if (state.notice) main.appendChild(el('div', { className: 'pj-notice', attrs: { role: 'status' }, text: state.notice }));
    var liveFrame = renderLivePreviewFrame();
    if (liveFrame) main.appendChild(liveFrame);
    var sectionEditor = renderSectionEditor();
    if (sectionEditor) main.appendChild(sectionEditor);
    else if (state.sectionNotFound) main.appendChild(el('div', { className: 'pj-hint', attrs: { 'data-section-not-found': 'true' }, text: 'That part of the page is not a section this project can edit yet.' }));
    if (state.project.next) main.appendChild(renderNext());
    main.appendChild(renderStage());
    if (state.selected === 'research') main.appendChild(renderAssistant());
    if (state.selected === 'design') main.appendChild(renderDesignTokens());
    if (state.selected === 'build') main.appendChild(renderPagesOutline());
    if (state.selected === 'publish') main.appendChild(renderPublish());
    shell.appendChild(main);
  }

  function renderCreate() {
    return el('div', { className: 'pj-create' }, [
      el('h2', { text: 'Start a new project' }),
      el('p', { text: 'A new project starts from the research-first template: audiences, goals and research come first, and the pages answer to them.' }),
      el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Project or client name', 'data-field': 'name' }, value: state.drafts.name, on: { input: function (e) { state.drafts.name = e.target.value; } } }),
      el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'create' }, text: 'Create project', disabled: state.busy, on: { click: function () {
        var name = state.drafts.name.trim();
        if (!name) { state.error = { message: 'Give the project a name.', problems: [] }; return render(); }
        busy(api('POST', '/api/studio/project/create', { name: name }).then(function (res) { if (res.status === 201) { setProject(res.json.project); return loadAssistant(); } fail(res); }));
      } } })
    ].concat(state.error ? [renderError()] : []));
  }

  function renderRail() {
    var p = state.project;
    return el('nav', { className: 'pj-rail', attrs: { 'aria-label': 'Stages' } }, p.stages.map(function (s) {
      var passed = s.checks.filter(function (c) { return c.pass; }).length;
      return el('button', {
        className: 'pj-stage pj-' + s.status + (s.id === state.selected ? ' pj-selected' : ''),
        attrs: { 'data-stage': s.id, 'aria-current': s.id === p.current ? 'step' : 'false' },
        on: { click: function () { state.selected = s.id; state.userPicked = true; render(); if (s.id === 'research') loadAssistant(); } }
      }, [
        el('span', { className: 'pj-icon', text: ICON[s.status] }),
        el('span', { className: 'pj-stage-title', text: s.title }),
        el('span', { className: 'pj-count', text: passed + '/' + s.checks.length })
      ]);
    }));
  }

  function renderHeader() {
    var p = state.project;
    var bits = [el('h2', { text: p.siteName || 'Untitled project' })];
    bits.push(el('span', { className: 'pj-pill pj-pill-' + (p.lifecycle === 'approved' ? 'ok' : 'draft'), attrs: { 'data-lifecycle': p.lifecycle }, text: p.lifecycle === 'approved' ? 'Approved by ' + p.approvedBy : 'Draft' }));
    if (p.placeholderCount > 0) bits.push(el('span', { className: 'pj-pill pj-pill-warn', attrs: { 'data-placeholders': String(p.placeholderCount) }, text: p.placeholderCount + ' placeholder' + (p.placeholderCount === 1 ? '' : 's') + ' left' }));
    var preview = state.preview;
    if (preview && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(preview.shellUrl || '')) {
      bits.push(el('a', { className: 'pj-btn', attrs: { href: preview.shellUrl, target: '_blank', rel: 'noopener', 'data-action': 'open-preview' }, text: 'Open live preview' }));
    } else {
      bits.push(el('button', { className: 'pj-btn', attrs: { 'data-action': 'start-preview' }, text: 'Start live preview', disabled: state.busy, on: { click: function () {
        busy(api('POST', '/api/studio/project/preview', { action: 'start' }).then(function (res) { if (res.status === 200) state.preview = res.json.preview; else fail(res); }));
      } } }));
    }
    return el('div', { className: 'pj-header' }, bits);
  }

  function renderError() {
    var e = state.error;
    var kids = [el('strong', { text: e.message })];
    (e.problems || []).slice(0, 8).forEach(function (pr) { kids.push(el('div', { className: 'pj-problem', text: [pr.code, pr.path, pr.message].filter(Boolean).join('  ') })); });
    return el('div', { className: 'pj-error', attrs: { role: 'alert' } }, kids);
  }

  function renderLivePreviewFrame() {
    var preview = state.preview;
    if (!preview || !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(preview.shellUrl || '')) return null;
    var toggle = el('button', { className: 'pj-btn', attrs: { 'data-action': 'toggle-preview-frame' }, text: state.previewFrameOpen ? 'Hide' : 'Show', on: { click: function () { state.previewFrameOpen = !state.previewFrameOpen; render(); } } });
    var kids = [
      el('div', { className: 'pj-live-head' }, [
        el('h3', { text: 'Live preview' }),
        el('span', { className: 'pj-muted', text: 'Click any section below to edit its text here.' }),
        toggle
      ])
    ];
    if (state.previewFrameOpen) {
      kids.push(el('iframe', { className: 'pj-live-frame', attrs: { src: preview.shellUrl, 'data-preview-frame': 'true', title: 'Live preview' } }));
    }
    return el('div', { className: 'pj-card pj-live', attrs: { 'data-section': 'live-preview' } }, kids);
  }

  function renderSectionEditor() {
    var loc = state.selectedSection;
    if (!loc) return null;
    var kids = [
      el('h3', { text: 'Editing: ' + loc.componentType + ' on ' + loc.pageTitle }),
      el('div', { className: 'pj-muted', text: loc.pagePath })
    ];
    if (loc.editableFields.length === 0) {
      kids.push(el('div', { className: 'pj-hint', text: 'This section has no plain text to edit here. Change it directly in sitespec.yaml.' }));
    }
    loc.editableFields.forEach(function (f) {
      var key = fieldKey(f.path);
      var current = key in state.sectionDraft ? state.sectionDraft[key] : f.value;
      kids.push(el('label', { className: 'pj-field-label', text: f.label }));
      kids.push(el('textarea', { className: 'pj-input', attrs: { rows: '2', 'data-section-field': key }, value: current, on: { input: function (e) { state.sectionDraft[key] = e.target.value; } } }));
    });
    kids.push(el('div', { className: 'pj-row' }, [
      el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'save-section' }, text: 'Save section', disabled: state.busy, on: { click: saveSection } }),
      el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-section-up' }, text: '\u2191 Move up', disabled: state.busy || !loc.canMoveUp, on: { click: function () { moveSection(loc.pageId, loc.sectionIndex, loc.sectionIndex - 1, loc.sectionId); } } }),
      el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-section-down' }, text: '\u2193 Move down', disabled: state.busy || !loc.canMoveDown, on: { click: function () { moveSection(loc.pageId, loc.sectionIndex, loc.sectionIndex + 1, loc.sectionId); } } }),
      el('button', { className: 'pj-btn', attrs: { 'data-action': 'close-section' }, text: 'Close', on: { click: closeSection } })
    ]));
    return el('div', { className: 'pj-card', attrs: { 'data-section-editor': loc.sectionId } }, kids);
  }

  function renderDesignTokens() {
    var d = state.project && state.project.design;
    if (!d) return null;
    var val = function (key) { return key in state.designDraft ? state.designDraft[key] : (d[key] || ''); };
    var setDraft = function (key) { return function (e) { state.designDraft[key] = e.target.value; }; };
    var field = function (label, key, placeholder) {
      return el('div', { className: 'pj-tok-field' }, [
        el('label', { className: 'pj-field-label', text: label }),
        el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: placeholder || '', 'data-design-field': key }, value: val(key), on: { input: setDraft(key) } })
      ]);
    };
    var contrastOk = d.contrastRatio >= 4.5;
    return el('div', { className: 'pj-card', attrs: { 'data-section': 'design-tokens' } }, [
      el('div', { className: 'pj-live-head' }, [
        el('h3', { text: 'Design tokens' }),
        el('span', { className: 'pj-pill ' + (contrastOk ? 'pj-pill-ok' : 'pj-pill-warn'), attrs: { 'data-contrast': String(d.contrastRatio) }, text: 'WCAG contrast ' + d.contrastRatio + ':1' })
      ]),
      el('p', { className: 'pj-muted', text: 'Update colours, fonts and corner radius through the validated spec editor. Text-on-brand stays readable automatically.' }),
      el('div', { className: 'pj-tok-grid' }, [
        field('Primary action colour', 'actionPrimary', '#1e3a8a'),
        field('Secondary action colour', 'actionSecondary', '#0284c7'),
        field('Page background', 'backgroundPrimary', '#ffffff'),
        field('Primary text colour', 'textPrimary', '#111827'),
        field('Heading font', 'headingFont', 'Plus Jakarta Sans'),
        field('Body font', 'bodyFont', 'Inter'),
        field('Card corner radius (lg)', 'radiusLg', '12px')
      ]),
      el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'save-design' }, text: 'Save design tokens', disabled: state.busy, on: { click: saveDesignTokens } })
    ]);
  }

  function renderPagesOutline() {
    var pages = (state.project && state.project.research && state.project.research.pages) || [];
    if (pages.length === 0) return null;
    var kids = [
      el('h3', { text: 'Pages & sections' }),
      el('p', { className: 'pj-muted', text: 'Edit any section\u2019s text (including list items), reorder sections, or remove sections directly from here.' })
    ];
    pages.forEach(function (page) {
      var secs = page.sections || [];
      var secNodes = secs.map(function (sec, idx) {
        return el('div', { className: 'pj-sec-row', attrs: { 'data-outline-section': sec.id } }, [
          el('div', { className: 'pj-sec-info' }, [
            el('strong', { text: sec.componentType }),
            el('span', { className: 'pj-muted', text: '  ' + (sec.headline || sec.id) })
          ]),
          el('div', { className: 'pj-row' }, [
            el('button', { className: 'pj-btn', attrs: { 'data-action': 'edit-section', 'data-section-id': sec.id }, text: 'Edit', disabled: state.busy, on: { click: function () { selectSection(sec.id); } } }),
            el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-up', 'data-section-id': sec.id }, text: '\u2191', disabled: state.busy || idx === 0, on: { click: function () { moveSection(page.id, idx, idx - 1, state.selectedSection && state.selectedSection.sectionId === sec.id ? sec.id : null); } } }),
            el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-down', 'data-section-id': sec.id }, text: '\u2193', disabled: state.busy || idx === secs.length - 1, on: { click: function () { moveSection(page.id, idx, idx + 1, state.selectedSection && state.selectedSection.sectionId === sec.id ? sec.id : null); } } }),
            el('button', { className: 'pj-btn', attrs: { 'data-action': 'remove-section', 'data-section-id': sec.id }, text: 'Remove', disabled: state.busy || secs.length <= 1, on: { click: function () { removeSection(page.id, sec.id); } } })
          ])
        ]);
      });
      kids.push(el('div', { className: 'pj-page-group', attrs: { 'data-outline-page': page.id } }, [
        el('div', { className: 'pj-page-head' }, [
          el('strong', { text: page.title || page.id }),
          el('span', { className: 'pj-muted', text: '  ' + page.path })
        ])
      ].concat(secNodes)));
    });
    return el('div', { className: 'pj-card', attrs: { 'data-section': 'pages-outline' } }, kids);
  }

  function renderNext() {
    var n = state.project.next;
    var kids = [el('div', { className: 'pj-next-label', text: 'Next step' }), el('div', { className: 'pj-next-message', text: n.message })];
    if (n.path) kids.push(el('code', { className: 'pj-path', text: n.path }));

    if (n.kind === 'edit' && n.editPath) {
      var key = JSON.stringify(n.editPath);
      if (state.drafts.value === null || state.drafts.valueFor !== key) { state.drafts.value = n.currentValue || ''; state.drafts.valueFor = key; }
      kids.push(el('textarea', { className: 'pj-input', attrs: { rows: '3', 'data-field': 'value' }, value: state.drafts.value, on: { input: function (e) { state.drafts.value = e.target.value; } } }));
      kids.push(el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'save-edit' }, text: 'Save', disabled: state.busy, on: { click: function () {
        edit([{ op: 'set', path: n.editPath, value: state.drafts.value }]);
      } } }));
    } else if (n.kind === 'approve') {
      kids.push(el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Who is signing off? Name and role', 'data-field': 'approvedBy' }, value: state.drafts.approvedBy, on: { input: function (e) { state.drafts.approvedBy = e.target.value; } } }));
      kids.push(el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'approve' }, text: 'Record sign-off', disabled: state.busy, on: { click: function () {
        busy(api('POST', '/api/studio/project/approve', { approvedBy: state.drafts.approvedBy, ifMatch: state.project.etag }).then(function (res) {
          if (res.status === 200) { setProject(res.json.project); state.notice = 'Signed off by ' + res.json.approvedBy + '.'; } else fail(res);
        }));
      } } }));
    } else if (n.kind === 'generate') {
      kids.push(el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'go-publish' }, text: 'Go to Publish', on: { click: function () { state.selected = 'publish'; state.userPicked = true; render(); } } }));
    } else {
      kids.push(el('div', { className: 'pj-hint', text: 'Make this change in sitespec.yaml (the preview and these checks update when you save).' }));
    }
    return el('div', { className: 'pj-next', attrs: { 'data-kind': n.kind } }, kids);
  }

  function renderStage() {
    var s = state.project.stages.filter(function (x) { return x.id === state.selected; })[0] || state.project.stages[0];
    return el('div', { className: 'pj-card', attrs: { 'data-detail': s.id } }, [
      el('h3', { text: s.title }),
      el('p', { className: 'pj-muted', text: s.summary }),
      el('ul', { className: 'pj-checks' }, s.checks.map(function (c) {
        return el('li', { className: c.pass ? 'pj-ok' : 'pj-open', attrs: { 'data-check': c.id, 'data-pass': String(c.pass) } }, [
          el('span', { text: (c.pass ? '\u2713 ' : '\u2717 ') + c.label }),
          c.detail ? el('span', { className: 'pj-muted', text: '  ' + c.detail }) : null
        ]);
      }))
    ]);
  }

  function renderPublish() {
    var approved = state.project.lifecycle === 'approved';
    var run = function (draft) {
      busy(api('POST', '/api/studio/project/generate', { draft: draft }).then(function (res) {
        if (res.status === 200) state.notice = (res.json.draft ? 'Draft preview built' : 'Approved site built') + ' in ' + res.json.outDir + '.';
        else fail(res);
      }));
    };
    return el('div', { className: 'pj-card', attrs: { 'data-section': 'publish' } }, [
      el('h3', { text: 'Generate the site' }),
      el('p', { className: 'pj-muted', text: approved ? 'This project is approved. Generating builds the real site.' : 'The project is not approved yet. You can still build a draft to look at; it is labelled as a draft and must not be published.' }),
      el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'generate' }, text: 'Generate approved site', disabled: state.busy || !approved, on: { click: function () { run(false); } } }),
      el('button', { className: 'pj-btn', attrs: { 'data-action': 'generate-draft' }, text: 'Build a draft preview', disabled: state.busy, on: { click: function () { run(true); } } })
    ]);
  }

  function renderAssistant() {
    var a = state.assistant;
    var kids = [el('h3', { text: 'Research assistant' })];
    kids.push(el('p', { className: 'pj-muted', text: 'Paste interview notes or a workshop transcript. The assistant proposes findings, and each one comes with a quote that really is in your notes. Nothing is added to the project until you accept it.' }));

    if (!a || !a.key.configured) {
      kids.push(el('input', { className: 'pj-input', attrs: { type: 'password', autocomplete: 'off', placeholder: 'Your Anthropic API key', 'data-field': 'apiKey' }, value: state.drafts.apiKey, on: { input: function (e) { state.drafts.apiKey = e.target.value; } } }));
      kids.push(el('button', { className: 'pj-btn', attrs: { 'data-action': 'save-key' }, text: 'Use this key', disabled: state.busy, on: { click: function () {
        var key = state.drafts.apiKey;
        state.drafts.apiKey = '';
        busy(api('POST', '/api/studio/assistant/key', { apiKey: key }).then(function (res) { if (res.status === 200) state.assistant = res.json; else fail(res); }));
      } } }));
      kids.push(el('div', { className: 'pj-hint', text: 'The key is kept in memory while the Studio runs. It is never saved to disk or shown again.' }));
    } else {
      var used = a.usage && a.usage.used ? a.usage.used + ' tokens used' + (a.usage.limit ? ' of ' + a.usage.limit : '') : 'No tokens used yet';
      kids.push(el('div', { className: 'pj-hint', attrs: { 'data-usage': 'true' }, text: 'Key set for this session. ' + used + '.' }));
    }

    var typeSelect = el('select', { className: 'pj-input', attrs: { 'data-field': 'noteType' }, on: { change: function (e) { state.drafts.noteType = e.target.value; } } }, SOURCE_TYPES.map(function (t) {
      var o = el('option', { text: t[1], attrs: { value: t[0] } });
      if (t[0] === state.drafts.noteType) o.selected = true;
      return o;
    }));
    kids.push(el('div', { className: 'pj-notes-form' }, [
      el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'What are these notes? e.g. Interviews with six buyers', 'data-field': 'noteTitle' }, value: state.drafts.noteTitle, on: { input: function (e) { state.drafts.noteTitle = e.target.value; } } }),
      typeSelect,
      el('textarea', { className: 'pj-input', attrs: { rows: '6', placeholder: 'Paste the notes or transcript here', 'data-field': 'noteText' }, value: state.drafts.noteText, on: { input: function (e) { state.drafts.noteText = e.target.value; } } }),
      el('button', { className: 'pj-btn', attrs: { 'data-action': 'add-notes' }, text: 'Add notes', disabled: state.busy, on: { click: function () {
        var d = state.drafts;
        busy(api('POST', '/api/studio/assistant/notes', { title: d.noteTitle, type: d.noteType, text: d.noteText, ifMatch: state.project.etag }).then(function (res) {
          if (res.status === 201) { setProject(res.json.project); d.noteTitle = ''; d.noteText = ''; return loadAssistant(); }
          fail(res);
        }));
      } } })
    ]));

    if (state.notes.length) {
      kids.push(el('ul', { className: 'pj-notes', attrs: { 'data-notes': 'true' } }, state.notes.map(function (n) { return el('li', { text: n.title + ' (' + n.chars + ' characters)' }); })));
      kids.push(el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'synthesize' }, text: 'Find findings in my notes', disabled: state.busy || !a || !a.key.configured, on: { click: function () {
        busy(api('POST', '/api/studio/assistant/synthesize', {}).then(function (res) {
          if (res.status === 200) { state.proposals = res.json.proposals; state.discarded = res.json.rejected.length; state.assistant = res.json; state.notice = res.json.proposals.length ? res.json.proposals.length + ' finding' + (res.json.proposals.length === 1 ? '' : 's') + ' proposed. Review each one before accepting.' : 'The assistant found nothing it could back with a quote.'; }
          else fail(res);
        }));
      } } }));
    }

    state.proposals.forEach(function (pr) {
      kids.push(el('div', { className: 'pj-proposal', attrs: { 'data-proposal': pr.id } }, [
        el('div', { className: 'pj-proposal-statement', text: pr.statement }),
        el('blockquote', { className: 'pj-quote', text: '\u201C' + pr.quote + '\u201D' }),
        el('div', { className: 'pj-muted', text: pr.confidence + ' confidence \u00B7 from ' + (pr.sourceTitle || pr.sourceId) }),
        pr.implication ? el('div', { className: 'pj-muted', text: 'Means: ' + pr.implication }) : null,
        el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'accept' }, text: 'Accept', disabled: state.busy, on: { click: function () {
          busy(api('POST', '/api/studio/assistant/accept', { proposalId: pr.id, ifMatch: state.project.etag }).then(function (res) {
            if (res.status === 201) { setProject(res.json.project); state.proposals = state.proposals.filter(function (x) { return x.id !== pr.id; }); state.notice = 'Finding added. Cite it on the page it justifies in the Structure stage.'; }
            else fail(res);
          }));
        } } }),
        el('button', { className: 'pj-btn', attrs: { 'data-action': 'dismiss' }, text: 'Dismiss', on: { click: function () {
          api('POST', '/api/studio/assistant/dismiss', { proposalId: pr.id });
          state.proposals = state.proposals.filter(function (x) { return x.id !== pr.id; });
          render();
        } } })
      ]));
    });
    if (state.discarded > 0) kids.push(el('div', { className: 'pj-hint', attrs: { 'data-discarded': String(state.discarded) }, text: state.discarded + ' suggestion' + (state.discarded === 1 ? ' was' : 's were') + ' discarded because the quote supporting ' + (state.discarded === 1 ? 'it' : 'them') + ' is not in your notes.' }));

    return el('div', { className: 'pj-card', attrs: { 'data-section': 'assistant' } }, kids);
  }

  var CSS = [
    '.pj-shell{display:flex;gap:1rem;height:100%;padding:1.25rem;overflow:auto;color:var(--text,#f8fafc);font-size:.9rem}',
    '.pj-rail{display:flex;flex-direction:column;gap:.35rem;min-width:200px}',
    '.pj-stage{display:flex;align-items:center;gap:.6rem;padding:.6rem .75rem;border:1px solid var(--border,#22304d);border-radius:8px;background:var(--surface,#131b2e);color:inherit;cursor:pointer;text-align:left;font:inherit}',
    '.pj-stage.pj-selected{border-color:var(--primary,#3b82f6)}',
    '.pj-stage.pj-done .pj-icon{color:var(--success,#10b981)}.pj-stage.pj-in-progress .pj-icon{color:var(--primary,#3b82f6)}.pj-stage.pj-todo{opacity:.7}',
    '.pj-stage-title{flex:1;font-weight:600}.pj-count{color:var(--text-muted,#94a3b8);font-size:.75rem}',
    '.pj-main{flex:1;display:flex;flex-direction:column;gap:.9rem;min-width:0}',
    '.pj-header{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}.pj-header h2{margin-right:.4rem}',
    '.pj-pill{padding:.15rem .6rem;border-radius:999px;font-size:.75rem;font-weight:700}',
    '.pj-pill-ok{background:#064e3b;color:#6ee7b7}.pj-pill-draft{background:#1e293b;color:#cbd5e1}.pj-pill-warn{background:#451a03;color:#fcd34d}',
    '.pj-card,.pj-next,.pj-create{border:1px solid var(--border,#22304d);border-radius:10px;background:var(--surface,#131b2e);padding:1rem;display:flex;flex-direction:column;gap:.6rem}',
    '.pj-next{border-color:var(--primary,#3b82f6)}.pj-next-label{font-size:.7rem;font-weight:800;text-transform:uppercase;color:var(--primary,#3b82f6)}.pj-next-message{font-weight:600}',
    '.pj-path{font-size:.75rem;color:var(--text-muted,#94a3b8)}.pj-muted,.pj-hint{color:var(--text-muted,#94a3b8);font-size:.8rem}',
    '.pj-input{width:100%;padding:.5rem .6rem;border-radius:6px;border:1px solid var(--border,#22304d);background:var(--bg,#0b0f19);color:inherit;font:inherit}',
    '.pj-btn{padding:.45rem .9rem;border-radius:6px;border:1px solid var(--border,#22304d);background:var(--surface-light,#1e293b);color:inherit;cursor:pointer;font:inherit;text-decoration:none;align-self:flex-start}',
    '.pj-btn[disabled]{opacity:.5;cursor:not-allowed}.pj-primary{background:var(--primary,#3b82f6);border-color:var(--primary,#3b82f6)}',
    '.pj-checks{list-style:none;display:flex;flex-direction:column;gap:.3rem}.pj-ok{color:var(--success,#10b981)}.pj-open{color:#fca5a5}',
    '.pj-error{border:1px solid #7f1d1d;background:#2a1111;color:#fca5a5;border-radius:8px;padding:.7rem}.pj-problem{font-family:monospace;font-size:.75rem;margin-top:.25rem}',
    '.pj-notice{border:1px solid #14532d;background:#0f2a1a;color:#86efac;border-radius:8px;padding:.6rem}',
    '.pj-proposal{border:1px solid var(--border,#22304d);border-radius:8px;padding:.75rem;display:flex;flex-direction:column;gap:.4rem}',
    '.pj-proposal-statement{font-weight:700}.pj-quote{border-left:3px solid var(--primary,#3b82f6);padding-left:.7rem;color:#cbd5e1;font-style:italic}',
    '.pj-notes-form{display:flex;flex-direction:column;gap:.5rem}.pj-empty{margin:auto;color:var(--text-muted,#94a3b8)}',
    '.pj-live-head{display:flex;align-items:center;gap:.6rem}.pj-live-head h3{margin:0;margin-right:.2rem}.pj-live-head span{flex:1}',
    '.pj-live-frame{width:100%;height:480px;border:1px solid var(--border,#22304d);border-radius:8px;background:#fff}',
    '.pj-field-label{font-size:.75rem;font-weight:700;color:var(--text-muted,#94a3b8);margin-top:.3rem}',
    '.pj-row{display:flex;gap:.5rem;flex-wrap:wrap}',
    '.pj-tok-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:.6rem}',
    '.pj-tok-field{display:flex;flex-direction:column;gap:.25rem}',
    '.pj-page-group{border-top:1px solid var(--border,#22304d);padding-top:.6rem;display:flex;flex-direction:column;gap:.45rem}',
    '.pj-page-head{font-size:.85rem}',
    '.pj-sec-row{display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.45rem .6rem;border-radius:6px;background:rgba(255,255,255,.03)}',
    '.pj-sec-info{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  ].join('\n');

  win.SiteSpecProject = { init: load, refresh: load, edit: edit, selectSection: selectSection, state: state };
  load();
})(window, document, fetch);
