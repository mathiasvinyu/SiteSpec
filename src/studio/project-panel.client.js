/*
 * The Studio's Project screen: the seven stages of building a site, rich per-stage editors,
 * interactive sitemap & section builder, click-to-edit, and the research assistant.
 *
 * Everything shown comes from the Studio's project API (which is derived from the specification), and every piece
 * of text is written with textContent, never as markup. The panel keeps what a person has typed across redraws.
 * Loaded as a plain script; it needs an element with id "tab-project".
 */
(function (win, doc, fetchFn) {
  'use strict';

  var root = doc.getElementById('tab-project');
  if (!root) return;
  function qs(sel) { return typeof root['querySelector'] === 'function' ? root['querySelector'](sel) : null; }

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
  var CONFIDENCE_LEVELS = [
    ['high', 'High'],
    ['medium', 'Medium'],
    ['low', 'Low']
  ];
  var DENSITY_OPTIONS = [
    ['spacious', 'Spacious'],
    ['balanced', 'Balanced'],
    ['compact', 'Compact']
  ];
  var SURFACE_OPTIONS = [
    ['flat', 'Flat'],
    ['subtle-elevation', 'Subtle elevation'],
    ['bordered', 'Bordered'],
    ['glass', 'Glass']
  ];
  var CORNER_OPTIONS = [
    ['sharp', 'Sharp'],
    ['rounded', 'Rounded'],
    ['pill', 'Pill']
  ];
  var FIELD_TYPE_OPTIONS = [
    ['shortText', 'Short text'],
    ['longText', 'Long text'],
    ['richText', 'Rich text'],
    ['slug', 'Slug'],
    ['url', 'URL'],
    ['email', 'Email'],
    ['phone', 'Phone'],
    ['integer', 'Whole number'],
    ['decimal', 'Decimal'],
    ['boolean', 'Yes / No'],
    ['date', 'Date'],
    ['media', 'Media']
  ];
  var ASSET_KIND_OPTIONS = [
    ['image', 'Image'],
    ['vector', 'Vector (SVG)'],
    ['video', 'Video'],
    ['document', 'Document']
  ];
  var COLLECTION_KIND_OPTIONS = [
    ['collection', 'Collection (multiple entries)'],
    ['singleton', 'Singleton (one entry)']
  ];
  var ICON = { done: '\u2713', 'in-progress': '\u25CF', todo: '\u25CB' };
  var STAGE_GUIDE = {
    brief: 'Start by naming who visits this site, what they need, and the outcomes that make the site worthwhile.',
    research: 'Capture real evidence from interviews, workshops, or competitor scans\u2014manually or with the quote-verified assistant.',
    structure: 'Shape your sitemap from scratch: add pages, link audiences, goals and findings, and choose each page\u2019s sections.',
    design: 'Set the brand\u2019s visual personality, spacing, colours, and fonts. Accessibility contrast is checked automatically.',
    build: 'Write real copy for every section, populate your structured content collections, and verify your brand & media assets.',
    review: 'Check full traceability, validation, and placeholder status below, then record named sign-off when ready.',
    publish: 'Generate the approved production site, or build a clearly labelled draft preview at any point.'
  };
  var STEP_GUIDANCE = {
    'audience-exists': 'Add a specific group of people who will visit the site, such as first-time buyers or returning customers.',
    'audience-text': 'Name the people who will visit this site and write at least one concrete task or need for each group.',
    'goal-exists': 'Choose the single most important outcome the site should help visitors complete.',
    'goal-text': 'Describe each site goal as a clear visitor outcome, not a feature or an internal task.',
    'business-text': 'Explain what the business does, why visitors should choose it, and the promise made by its tagline.',
    'source-exists': 'Record at least one real source of evidence, such as an interview, workshop, analytics report, or content audit.',
    'finding-exists': 'Write one finding that captures what the evidence revealed about visitor needs or behaviour.',
    'research-text': 'Replace draft research text with accurate source details and findings supported by that evidence.',
    'findings-cite-sources': 'Link each finding to the research source where its evidence appears.',
    'pages-exist': 'Add the pages visitors need to understand the offer and complete the primary site goal.',
    'pages-name-audience': 'For every page, select the audience it is intended to serve.',
    'audiences-served': 'Make sure each audience has at least one page that addresses its needs.',
    'goals-supported': 'Connect every site goal to a page that helps visitors complete it.',
    'findings-cited': 'Reference the research finding that justifies each page in the site structure.',
    'page-rationale': 'Describe each page’s purpose and how the research supports including it.',
    personality: 'Describe the brand personality in a few words that can guide visual and writing choices.',
    palette: 'Choose the brand’s primary, secondary, and supporting colours.',
    typography: 'Choose readable typefaces for headings and body copy.',
    'design-text': 'Replace draft design-system values with the approved brand personality, colours, and typography.',
    'pages-have-sections': 'Add at least one suitable content section to every page.',
    'page-content': 'Write complete, specific copy for each page title, search description, and section.',
    'content-model': 'Replace placeholder collection names, field labels, and example records with the content the site needs.',
    assets: 'Add the real logo, photographs, illustrations, or other media the site will use.',
    'business-details': 'Replace remaining business details with accurate contact, service, and operating information.',
    validates: 'Resolve every specification error shown in the Review checks before requesting sign-off.',
    'no-warnings': 'Review and resolve each warning so the approved specification is consistent.',
    'no-placeholders': 'Replace every remaining TODO with confirmed project content.',
    approved: 'Enter the client approver’s name and role, then record their sign-off.',
    hash: 'Review the latest edits and request approval again so the approval matches the current content.',
    ready: 'Generate the approved site after sign-off and validation are complete.'
  };

  var isStudioBrowserShell = Boolean(win && Array.isArray(win.__SITESPEC_INITIAL_PROJECTS__));
  var wantsProjectDirect = Boolean(win && win.location && typeof win.location.search === 'string' && /[?&]view=project(&|$)/.test(win.location.search));
  var wasInProject = false;
  var savedStructurePageId = null;
  try {
    wasInProject = win.sessionStorage.getItem('sitespec_studio_in_project') === '1';
    savedStructurePageId = win.sessionStorage.getItem('sitespec_studio_page') || null;
  } catch (_) {}

  var state = {
    project: null,
    noProject: false,
    showStartScreen: isStudioBrowserShell && !wantsProjectDirect && !wasInProject,
    expandedStructurePageId: savedStructurePageId,
    designPreviewMode: 'desktop',
    recentProjects: isStudioBrowserShell ? win.__SITESPEC_INITIAL_PROJECTS__.slice() : [],
    selected: null,
    userPicked: false,
    stageChecksOpen: {},
    reopenedStages: {},
    openAddForms: {},
    openAssistants: {},
    error: null,
    notice: '',
    busy: false,
    assistant: null,
    notes: [],
    proposals: [],
    discarded: 0,
    structureIaProposal: null,
    structureProposals: [],
    structureDiscarded: 0,
    buildProposal: null,
    buildProposalDraft: {},
    buildProposalSelected: {},
    buildDiscarded: 0,
    preview: null,
    previewFrameOpen: true,
    serverReminder: false,
    generatedApproved: null,
    selectedSection: null,
    sectionDraft: {},
    ctaDraft: {},
    sectionNotFound: false,
    designDraft: {},
    briefDraft: {},
    audienceDrafts: {},
    goalDrafts: {},
    sourceDrafts: {},
    findingDrafts: {},
    pageDrafts: {},
    addSectionChoice: {},
    newFieldDrafts: {},
    entryDrafts: {},
    newEntryDrafts: {},
    assetDrafts: {},
    pageSeoDrafts: {},
    clientContentDrafts: {},
    clientContentNotesDrafts: {},
    synthesisNotice: null,
    iaRationaleDraft: null,
    drafts: {
      value: null,
      valueFor: '',
      approvedBy: '',
      name: '',
      apiKey: '',
      noteTitle: '',
      noteType: 'interview',
      noteText: '',
      newAudienceName: '',
      newAudienceNeeds: '',
      newGoalName: '',
      newGoalPriority: 'secondary',
      newGoalTargetPage: '',
      newSourceTitle: '',
      newSourceType: 'interview',
      newSourceDate: '',
      newSourceParticipants: '',
      newSourceNotes: '',
      newFindingStatement: '',
      newFindingConfidence: 'medium',
      newFindingImplication: '',
      newFindingSourceIds: [],
      newFindingAudienceIds: [],
      newPageTitle: '',
      newPagePath: '',
      newPagePurpose: '',
      newPageRationale: '',
      newPageInNav: true,
      newCollectionName: '',
      newCollectionKind: 'collection',
      newAssetKind: 'image',
      newAssetPath: '',
      newAssetAlt: '',
      newAssetWidth: '',
      newAssetHeight: '',
      structureGuidance: '',
      buildGuidance: ''
    }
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
    if (props.on) Object.keys(props.on).forEach(function (k) { if (props.on[k]) node.addEventListener(k, props.on[k]); });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function makeSelect(options, currentValue, attrs, onChange) {
    return el('select', { className: 'pj-input', attrs: attrs || {}, value: currentValue, on: { change: onChange } }, options.map(function (pair) {
      var o = el('option', { text: pair[1], attrs: { value: pair[0] } });
      if (pair[0] === currentValue) o.selected = true;
      return o;
    }));
  }

  function slugify(input, fallback) {
    var clean = String(input || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    if (!clean || !/^[a-z]/.test(clean)) return (fallback || 'item') + '-' + (clean || '1');
    return clean;
  }

  function uniqueId(prefix, label, existing) {
    var taken = {};
    (existing || []).forEach(function (item) { taken[typeof item === 'string' ? item : item.id] = true; });
    var base = slugify(prefix + '-' + label, prefix);
    if (!taken[base]) return base;
    for (var i = 2; i < 1000; i++) {
      var cand = base + '-' + i;
      if (!taken[cand]) return cand;
    }
    return base + '-' + Date.now();
  }

  function splitList(raw) {
    return String(raw || '').split(/[\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function toggleInArray(list, id) {
    var arr = (list || []).slice();
    var idx = arr.indexOf(id);
    if (idx === -1) arr.push(id);
    else arr.splice(idx, 1);
    return arr;
  }

  function isTodoText(val) {
    return /(^|\W)TODO\b/.test(String(val || ''));
  }

  function todoHint(val) {
    return String(val || '').replace(/^TODO:?\s*/i, '').trim();
  }

  function friendlyTitle(raw, fallback, maxLen) {
    var clean = String(raw || '').trim();
    if (!clean || isTodoText(clean)) return fallback;
    if (maxLen && clean.length > maxLen) return clean.slice(0, maxLen - 1).trimEnd() + '\u2026';
    return clean;
  }

  function clearTodoOnFocus(setVal) {
    return function (e) {
      var target = e.target;
      if (target && isTodoText(target.value)) {
        var hint = todoHint(target.value);
        if (hint && target.setAttribute) target.setAttribute('placeholder', hint);
        target.value = '';
        setVal('');
      }
    };
  }

  function onEnterKey(fn) {
    return function (e) {
      if (e && e.key === 'Enter') {
        if (e.preventDefault) e.preventDefault();
        fn();
      }
    };
  }

  function humanizeJsonPath(rawPath) {
    if (!rawPath) return '';
    var pages = (state.project && state.project.research && state.project.research.pages) || [];
    var pageMatch = /^\$\.pages\[(\d+)\]/.exec(String(rawPath));
    var matchedPage = pageMatch ? pages[Number(pageMatch[1])] : null;
    var secMatch = /\.sections\[(\d+)\]/.exec(String(rawPath));
    var matchedSec = matchedPage && secMatch && matchedPage.sections ? matchedPage.sections[Number(secMatch[1])] : null;
    var fieldLabels = {
      overline: 'Eyebrow / Overline',
      headline: 'Headline',
      subheadline: 'Subheadline',
      ctaLabel: 'Primary Button Label',
      ctaHref: 'Primary Button Link',
      iaRationale: 'Sitemap & IA Rationale'
    };
    return String(rawPath)
      .replace(/^\$\.?/, '')
      .split('.')
      .filter(function (part) { return part && part !== 'props'; })
      .map(function (part) {
        if (/^pages\[\d+\]$/.test(part) && matchedPage) {
          return (matchedPage.title || matchedPage.id || 'Page') + ' page';
        }
        if (/^sections\[\d+\]$/.test(part) && matchedSec) {
          return String(matchedSec.componentType || matchedSec.id || 'Section').replace(/[-_]/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }) + ' section';
        }
        if (fieldLabels[part]) return fieldLabels[part];
        return part
          .replace(/\[(\d+)\]/g, function (_, n) { return ' #' + (Number(n) + 1); })
          .replace(/([a-z])([A-Z])/g, '$1 $2')
          .replace(/^./, function (c) { return c.toUpperCase(); });
      })
      .join(' \u2192 ');
  }

  function suggestBriefCopyForPath(rawPath) {
    var r = (state.project && state.project.research) || {};
    var site = r.site || {};
    var biz = r.business || {};
    var pages = r.pages || [];
    var pageMatch = /^\$\.pages\[(\d+)\]/.exec(String(rawPath || ''));
    var page = pageMatch ? pages[Number(pageMatch[1])] : null;
    var brand = (!isTodoText(biz.brandName) && biz.brandName) || (!isTodoText(site.name) && site.name) || 'Our Team';
    var tagline = (!isTodoText(site.tagline) && site.tagline) || (!isTodoText(biz.summary) && biz.summary) || 'Built around your goals.';
    var summary = (!isTodoText(biz.summary) && biz.summary) || tagline;
    var pageTitle = (page && !isTodoText(page.title) && page.title) || brand;
    var pagePurpose = (page && !isTodoText(page.purpose) && page.purpose) || summary;
    var p = String(rawPath || '');
    if (/\.overline$/i.test(p)) return brand + ' \u00B7 ' + pageTitle;
    if (/\.headline$/i.test(p)) return page && page.path === '/' ? tagline : pageTitle + ' \u2014 ' + brand;
    if (/\.subheadline$/i.test(p) || /\.description$/i.test(p)) return pagePurpose;
    if (/\.ctaLabel$/i.test(p) || /\.label$/i.test(p)) return 'Get started';
    return pagePurpose;
  }

  function hexOrFallback(val, fallback) {
    return /^#[0-9a-f]{6}$/i.test(String(val || '').trim()) ? String(val).trim() : (fallback || '#3b82f6');
  }

  function hexContrast(fg, bg) {
    var lum = function (hex) {
      var m = /^#([0-9a-f]{6})$/i.exec(String(hex || '').trim());
      if (!m) return null;
      var n = parseInt(m[1], 16);
      var ch = function (c) { var s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
      return 0.2126 * ch((n >> 16) & 255) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255);
    };
    var l1 = lum(fg);
    var l2 = lum(bg);
    if (l1 === null || l2 === null) return null;
    var hi = Math.max(l1, l2);
    var lo = Math.min(l1, l2);
    return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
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
    if (state.project && (state.project.etag !== p.etag || state.project.siteName !== p.siteName)) state.generatedApproved = null;
    state.project = p;
    state.noProject = false;
    if (!state.userPicked || !p.stages.some(function (s) { return s.id === state.selected; })) state.selected = p.current;
  }

  function remindAboutServers(action) {
    return busy(api('GET', '/api/orchestrator/status').then(function (res) {
      if (res.status === 200) {
        state.serverReminder = !res.json.web || res.json.web.state !== 'running';
      } else {
        fail(res);
      }
      render();
      return action();
    }, function (err) {
      state.error = { message: String((err && err.message) || err), problems: [] };
      return action();
    }));
  }

  function busy(promise) {
    state.busy = true;
    state.error = null;
    state.notice = '';
    render();
    return promise.then(function (v) { state.busy = false; render(); return v; }, function (e) { state.busy = false; state.error = { message: String((e && e.message) || e), problems: [] }; render(); });
  }

  function askConfirm(opts) {
    if (typeof win.showStudioConfirm === 'function') {
      return win.showStudioConfirm(opts);
    }
    return Promise.resolve(Boolean(win.confirm(opts.message)));
  }

  /** Sends any spec-mutating Studio action; handles approval-revocation confirmation and ETag conflicts identically to edit(). */
  function postAction(url, payload, successNotice) {
    var send = function (confirmed) {
      var body = Object.assign({}, payload, { ifMatch: state.project && state.project.etag, confirmRevokeApproval: confirmed || undefined });
      return api('POST', url, body);
    };
    return busy(send(false).then(function (res) {
      if (res.status === 409 && res.json.code === 'APPROVAL_WOULD_BE_REVOKED') {
        return askConfirm({
          title: 'Withdraw project approval?',
          message: 'This project is approved. Editing it withdraws the approval, because the sign-off covered different content. Continue?',
          confirmLabel: 'Withdraw & Continue',
          cancelLabel: 'Keep Approved',
          tone: 'warning'
        }).then(function (ok) {
          return ok ? send(true) : null;
        });
      }
      return res;
    }).then(function (res) {
      if (!res) return null;
      if (res.status === 200 || res.status === 201) {
        if (res.json.project) setProject(res.json.project);
        state.drafts.value = null;
        if (successNotice) state.notice = successNotice;
        return res;
      }
      if (res.status === 409 && res.json.code === 'CONFLICT') {
        state.error = { message: 'The specification changed somewhere else. It has been reloaded; try your change again.', problems: [] };
        return load().then(function () { return null; });
      }
      fail(res);
      return null;
    }));
  }

  /** Sends an edit; if the project is approved, asks first, then repeats with consent. */
  function edit(ops) {
    return postAction('/api/studio/project/edit', { ops: ops });
  }

  // ---------------------------------------------------------------- click-to-edit & section list items

  function selectSection(sectionId) {
    if (state.selected === 'structure') {
      state.returnToStage = 'structure';
      state.selected = 'build';
      state.userPicked = true;
      try { win.sessionStorage.setItem('sitespec_studio_stage', 'build'); } catch (_) {}
      loadAssistant();
    }
    state.sectionDraft = {};
    state.ctaDraft = {};
    state.sectionNotFound = false;
    state.buildProposal = null;
    state.buildProposalDraft = {};
    state.buildProposalSelected = {};
    state.buildDiscarded = 0;
    api('GET', '/api/studio/project/section?id=' + encodeURIComponent(sectionId)).then(function (res) {
      if (res.status === 200) state.selectedSection = res.json.section;
      else { state.selectedSection = null; state.sectionNotFound = true; }
      render();
      var ed = typeof root.querySelector === 'function' ? qs('[data-section="section-editor"]') : null;
      if (ed && typeof ed.scrollIntoView === 'function') ed.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function closeSection() {
    state.selectedSection = null;
    state.sectionDraft = {};
    state.ctaDraft = {};
    state.sectionNotFound = false;
    state.buildProposal = null;
    state.buildProposalDraft = {};
    state.buildProposalSelected = {};
    state.buildDiscarded = 0;
    render();
  }

  function fieldKey(fieldPath) {
    return fieldPath.join('.');
  }

  function valueAtPath(rootObj, relPath) {
    var cur = rootObj;
    for (var i = 0; i < relPath.length; i++) {
      if (cur == null) return undefined;
      cur = cur[relPath[i]];
    }
    return cur;
  }

  function saveSection() {
    var loc = state.selectedSection;
    if (!loc) return;
    var ops = loc.editableFields
      .filter(function (f) { var k = fieldKey(f.path); return k in state.sectionDraft && state.sectionDraft[k] !== f.value; })
      .map(function (f) { return { op: 'set', path: loc.editPath.concat(f.path), value: state.sectionDraft[fieldKey(f.path)] }; });
    (loc.ctaFields || []).forEach(function (c) {
      var k = fieldKey(c.path);
      if (k in state.ctaDraft && state.ctaDraft[k] !== c.targetPageId) {
        ops.push({ op: 'set', path: loc.editPath.concat(c.path), value: state.ctaDraft[k] });
      }
    });
    if (ops.length === 0) { closeSection(); return; }
    edit(ops).then(function (res) {
      if (res && res.status === 200) selectSection(loc.sectionId);
    });
  }

  function addListItem(listSpec) {
    var loc = state.selectedSection;
    if (!loc) return;
    var current = valueAtPath({ props: loc.props }, listSpec.path);
    if (!Array.isArray(current)) return;
    var nextArr = current.concat([JSON.parse(JSON.stringify(listSpec.itemTemplate))]);
    edit([{ op: 'set', path: loc.editPath.concat(listSpec.path), value: nextArr }]).then(function (res) {
      if (res && res.status === 200) {
        state.notice = 'Added item to ' + listSpec.label.toLowerCase() + '.';
        selectSection(loc.sectionId);
      }
    });
  }

  function removeListItem(listSpec, index) {
    var loc = state.selectedSection;
    if (!loc) return;
    var current = valueAtPath({ props: loc.props }, listSpec.path);
    if (!Array.isArray(current) || current.length <= listSpec.minItems) return;
    var nextArr = current.slice();
    nextArr.splice(index, 1);
    edit([{ op: 'set', path: loc.editPath.concat(listSpec.path), value: nextArr }]).then(function (res) {
      if (res && res.status === 200) {
        state.notice = 'Removed item from ' + listSpec.label.toLowerCase() + '.';
        selectSection(loc.sectionId);
      }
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
    return askConfirm({
      title: 'Remove section?',
      message: 'Remove section "' + sectionId + '" from this page?',
      confirmLabel: 'Remove section',
      tone: 'danger'
    }).then(function (ok) {
      if (!ok) return;
      return edit([{ op: 'remove', path: ['pages', { id: pageId }, 'sections'], id: sectionId }]).then(function (res) {
        if (res && res.status === 200) {
          if (state.selectedSection && state.selectedSection.sectionId === sectionId) state.selectedSection = null;
          state.notice = 'Section removed.';
          render();
        }
      });
    });
  }

  function addSection(pageId, componentType) {
    var catalog = (state.project && state.project.sectionCatalog) || [];
    var chosen = componentType || state.addSectionChoice[pageId] || (catalog[0] && catalog[0].type);
    if (!chosen) return;
    state.expandedStructurePageId = pageId;
    try { win.sessionStorage.setItem('sitespec_studio_page', pageId); } catch (_) {}
    var mainEl = qs('.pj-main');
    var prevScroll = mainEl ? mainEl.scrollTop : 0;
    return postAction('/api/studio/project/sections/add', { pageId: pageId, componentType: chosen }).then(function (res) {
      if (res && res.status === 201) {
        notifyResearch('Added ' + chosen + ' section.');
        render();
        var nextMain = qs('.pj-main');
        if (nextMain) nextMain.scrollTop = prevScroll;
        var addedId = res.json && res.json.sectionId;
        var row = addedId ? qs('[data-structure-section="' + addedId + '"]') : qs('[data-structure-page="' + pageId + '"] .pj-sec-row:last-of-type');
        if (row && typeof row.scrollIntoView === 'function') row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // ---------------------------------------------------------------- brief actions

  function saveBriefProfile() {
    var b = state.project && state.project.brief;
    if (!b) return;
    var d = state.briefDraft;
    var ops = [];
    if ('siteName' in d && d.siteName.trim() && d.siteName !== b.siteName) {
      ops.push({ op: 'set', path: ['site', 'name'], value: d.siteName.trim() });
      ops.push({ op: 'set', path: ['business', 'brandName'], value: d.siteName.trim() });
      if (!('legalName' in d)) ops.push({ op: 'set', path: ['business', 'legalName'], value: d.siteName.trim() });
    }
    if ('legalName' in d && d.legalName.trim() && d.legalName !== b.legalName) ops.push({ op: 'set', path: ['business', 'legalName'], value: d.legalName.trim() });
    if ('tagline' in d && d.tagline !== b.tagline) ops.push({ op: 'set', path: ['site', 'tagline'], value: d.tagline });
    if ('primaryDomain' in d && d.primaryDomain !== b.primaryDomain) ops.push({ op: 'set', path: ['site', 'primaryDomain'], value: d.primaryDomain.trim() });
    if ('industry' in d && d.industry !== b.industry) ops.push({ op: 'set', path: ['business', 'industry'], value: d.industry.trim() });
    if ('summary' in d && d.summary !== b.summary) ops.push({ op: 'set', path: ['business', 'summary'], value: d.summary });
    if ('valueProposition' in d && d.valueProposition !== b.valueProposition) ops.push({ op: 'set', path: ['business', 'valueProposition'], value: d.valueProposition });
    if ('primaryEmail' in d && d.primaryEmail !== b.primaryEmail) ops.push({ op: 'set', path: ['business', 'contacts', 'primaryEmail'], value: d.primaryEmail.trim() });
    if ('authorName' in d && d.authorName.trim() && d.authorName !== b.authorName) ops.push({ op: 'set', path: ['metadata', 'authors', 0, 'name'], value: d.authorName.trim() });
    if ('projectDescription' in d && d.projectDescription.trim() && d.projectDescription !== b.projectDescription) ops.push({ op: 'set', path: ['metadata', 'description'], value: d.projectDescription.trim() });
    if ('defaultSeoDescription' in d && d.defaultSeoDescription.trim() && d.defaultSeoDescription !== b.defaultSeoDescription) ops.push({ op: 'set', path: ['site', 'seo', 'defaultDescription'], value: d.defaultSeoDescription.trim() });
    if ('brandVoiceTone' in d) {
      var tones = splitList(d.brandVoiceTone);
      if (tones.length > 0) ops.push({ op: 'set', path: ['business', 'brandVoice', 'tone'], value: tones });
    }
    if ('brandVoiceGuidelines' in d) {
      var guides = splitList(d.brandVoiceGuidelines);
      if (guides.length > 0) ops.push({ op: 'set', path: ['business', 'brandVoice', 'styleGuidelines'], value: guides });
    }
    if (ops.length === 0) return;
    edit(ops).then(function (res) {
      if (res && res.status === 200) {
        state.briefDraft = {};
        notifyResearch('Brief profile saved.');
        render();
      }
    });
  }

  function addAudience() {
    var name = state.drafts.newAudienceName.trim();
    var needs = splitList(state.drafts.newAudienceNeeds);
    if (!name) { state.error = { message: 'Enter a name for the audience.', problems: [] }; return render(); }
    if (needs.length === 0) needs = ['Clear information relevant to ' + name];
    var existing = (state.project && state.project.research && state.project.research.audiences) || [];
    var id = uniqueId('aud', name, existing);
    edit([{ op: 'upsert', path: ['site', 'audiences'], value: { id: id, name: name, needs: needs } }]).then(function (res) {
      if (res && res.status === 200) {
        state.drafts.newAudienceName = '';
        state.drafts.newAudienceNeeds = '';
        state.openAddForms.audience = false;
        state.notice = 'Audience "' + name + '" added.';
        render();
      }
    });
  }

  function saveAudience(aud) {
    var draft = state.audienceDrafts[aud.id] || {};
    var name = ('name' in draft ? draft.name : aud.name).trim();
    var needs = splitList('needs' in draft ? draft.needs : (aud.needs || []).join(', '));
    if (!name || needs.length === 0) { state.error = { message: 'Audience needs a name and at least one need.', problems: [] }; return render(); }
    edit([{ op: 'upsert', path: ['site', 'audiences'], value: { id: aud.id, name: name, needs: needs } }]).then(function (res) {
      if (res && res.status === 200) {
        delete state.audienceDrafts[aud.id];
        notifyResearch('Audience saved.');
        render();
      }
    });
  }

  function removeAudience(aud) {
    return askConfirm({
      title: 'Delete audience?',
      message: 'Delete audience "' + aud.name + '" from this project?',
      confirmLabel: 'Delete audience',
      tone: 'danger'
    }).then(function (ok) {
      if (!ok) return;
      return edit([{ op: 'remove', path: ['site', 'audiences'], id: aud.id }]).then(function (res) {
        if (res && res.status === 200) {
          state.notice = 'Audience deleted.';
          render();
        }
      });
    });
  }

  function addGoal() {
    var name = state.drafts.newGoalName.trim();
    if (!name) { state.error = { message: 'Enter a name for the goal.', problems: [] }; return render(); }
    var pages = (state.project && state.project.research && state.project.research.pages) || [];
    var targetPageId = state.drafts.newGoalTargetPage || (pages[0] && pages[0].id) || 'page-home';
    var existing = (state.project && state.project.research && state.project.research.goals) || [];
    var id = uniqueId('goal', name, existing);
    edit([{ op: 'upsert', path: ['site', 'goals'], value: { id: id, name: name, priority: state.drafts.newGoalPriority || 'secondary', targetPageId: targetPageId } }]).then(function (res) {
      if (res && res.status === 200) {
        state.drafts.newGoalName = '';
        state.openAddForms.goal = false;
        state.notice = 'Goal "' + name + '" added.';
        render();
      }
    });
  }

  function saveGoal(goal) {
    var draft = state.goalDrafts[goal.id] || {};
    var name = ('name' in draft ? draft.name : goal.name).trim();
    var priority = 'priority' in draft ? draft.priority : goal.priority;
    var targetPageId = 'targetPageId' in draft ? draft.targetPageId : goal.targetPageId;
    if (!name || !targetPageId) { state.error = { message: 'Goal needs a name and target page.', problems: [] }; return render(); }
    edit([{ op: 'upsert', path: ['site', 'goals'], value: { id: goal.id, name: name, priority: priority, targetPageId: targetPageId } }]).then(function (res) {
      if (res && res.status === 200) {
        delete state.goalDrafts[goal.id];
        notifyResearch('Goal saved.');
        render();
      }
    });
  }

  function removeGoal(goal) {
    return askConfirm({
      title: 'Delete goal?',
      message: 'Delete goal "' + goal.name + '" from this project?',
      confirmLabel: 'Delete goal',
      tone: 'danger'
    }).then(function (ok) {
      if (!ok) return;
      return edit([{ op: 'remove', path: ['site', 'goals'], id: goal.id }]).then(function (res) {
        if (res && res.status === 200) {
          state.notice = 'Goal deleted.';
          render();
        }
      });
    });
  }

  // ---------------------------------------------------------------- research actions

  function notifyResearch(msg, tone) {
    state.notice = msg;
    if (typeof win.showStudioToast === 'function') {
      win.showStudioToast(msg, tone || 'success', 'Research');
    }
  }

  function arraysEqual(a, b) {
    var left = (a || []).slice().sort();
    var right = (b || []).slice().sort();
    if (left.length !== right.length) return false;
    for (var i = 0; i < left.length; i++) {
      if (left[i] !== right[i]) return false;
    }
    return true;
  }

  function isSourceDirty(src, d) {
    if (!d) return false;
    if ('title' in d && d.title !== src.title) return true;
    if ('type' in d && d.type !== src.type) return true;
    if ('date' in d && d.date !== (src.date || '')) return true;
    if ('participants' in d && d.participants !== (src.participants || '')) return true;
    if ('notes' in d && d.notes !== (src.notes || '')) return true;
    return false;
  }

  function isFindingDirty(f, d) {
    if (!d) return false;
    if ('statement' in d && d.statement !== f.statement) return true;
    if ('confidence' in d && d.confidence !== f.confidence) return true;
    if ('implication' in d && d.implication !== (f.implication || '')) return true;
    if ('sourceIds' in d && !arraysEqual(d.sourceIds, f.sourceIds || [])) return true;
    if ('audienceIds' in d && !arraysEqual(d.audienceIds, f.audienceIds || [])) return true;
    return false;
  }

  function syncCardSaveUI(cardSelector, dirty) {
    var card = qs(cardSelector);
    if (!card) return;
    var badge = card.querySelector('[data-save-badge]');
    if (badge) {
      badge.textContent = dirty ? 'Unsaved changes' : '\u2713 Saved';
      badge.className = 'pj-badge ' + (dirty ? 'pj-badge-warn' : 'pj-badge-ok');
    }
    var saveBtn = card.querySelector('[data-action="save-finding"], [data-action="save-source"], [data-action="save-audience"], [data-action="save-goal"], [data-action="save-page-meta"]');
    if (saveBtn) {
      saveBtn.textContent = dirty ? 'Save changes' : 'Saved \u2713';
      saveBtn.className = 'pj-btn' + (dirty ? ' pj-primary' : '');
    }
    var revertBtn = card.querySelector('[data-action="revert-finding"], [data-action="revert-source"], [data-action="revert-audience"], [data-action="revert-goal"]');
    if (revertBtn) {
      if (revertBtn.style) revertBtn.style.display = dirty ? '' : 'none';
    }
  }

  function addSource() {
    var title = state.drafts.newSourceTitle.trim();
    if (!title) { state.error = { message: 'Give the research source a title.', problems: [] }; return render(); }
    var existing = (state.project && state.project.research && state.project.research.sources) || [];
    var id = uniqueId('src', title, existing);
    var src = { id: id, type: state.drafts.newSourceType || 'interview', title: title };
    var date = state.drafts.newSourceDate.trim();
    var participants = String(state.drafts.newSourceParticipants || '').trim();
    var notes = state.drafts.newSourceNotes.trim();
    if (date) src.date = date;
    if (participants) src.participants = participants;
    if (notes) src.notes = notes;
    edit([{ op: 'upsert', path: ['research', 'sources'], value: src }]).then(function (res) {
      if (res && res.status === 200) {
        state.drafts.newSourceTitle = '';
        state.drafts.newSourceDate = '';
        state.drafts.newSourceParticipants = '';
        state.drafts.newSourceNotes = '';
        state.openAddForms.source = false;
        notifyResearch('Research source added.');
        render();
      }
    });
  }

  function saveSource(src) {
    var draft = state.sourceDrafts[src.id] || {};
    var title = ('title' in draft ? draft.title : src.title).trim();
    var type = 'type' in draft ? draft.type : src.type;
    var date = ('date' in draft ? draft.date : (src.date || '')).trim();
    var participants = ('participants' in draft ? draft.participants : (src.participants || '')).trim();
    var notes = ('notes' in draft ? draft.notes : (src.notes || '')).trim();
    if (!title) { state.error = { message: 'Source title cannot be empty.', problems: [] }; return render(); }
    var val = { id: src.id, type: type, title: title };
    if (date) val.date = date;
    if (participants) val.participants = participants;
    if (notes) val.notes = notes;
    edit([{ op: 'upsert', path: ['research', 'sources'], value: val }]).then(function (res) {
      if (res && res.status === 200) {
        delete state.sourceDrafts[src.id];
        notifyResearch('Research source saved.');
        render();
      }
    });
  }

  function removeSource(src) {
    return askConfirm({
      title: 'Delete research source?',
      message: 'Delete research source "' + src.title + '" from this project?',
      confirmLabel: 'Delete source',
      tone: 'danger'
    }).then(function (ok) {
      if (!ok) return;
      return edit([{ op: 'remove', path: ['research', 'sources'], id: src.id }]).then(function (res) {
        if (res && res.status === 200) {
          delete state.sourceDrafts[src.id];
          notifyResearch('Research source deleted.');
          render();
        }
      });
    });
  }

  function addFinding() {
    var statement = state.drafts.newFindingStatement.trim();
    if (!statement) { state.error = { message: 'Write the research finding statement.', problems: [] }; return render(); }
    var r = state.project && state.project.research;
    var sources = (r && r.sources) || [];
    var sourceIds = state.drafts.newFindingSourceIds.length ? state.drafts.newFindingSourceIds.slice() : (sources[0] ? [sources[0].id] : []);
    if (sourceIds.length === 0) { state.error = { message: 'Add a research source before recording a finding.', problems: [] }; return render(); }
    var id = uniqueId('finding', statement, (r && r.findings) || []);
    var val = {
      id: id,
      statement: statement,
      sourceIds: sourceIds,
      confidence: state.drafts.newFindingConfidence || 'medium'
    };
    if (state.drafts.newFindingAudienceIds.length > 0) val.audienceIds = state.drafts.newFindingAudienceIds.slice();
    var implication = state.drafts.newFindingImplication.trim();
    if (implication) val.implication = implication;
    edit([{ op: 'upsert', path: ['research', 'findings'], value: val }]).then(function (res) {
      if (res && res.status === 200) {
        state.drafts.newFindingStatement = '';
        state.drafts.newFindingImplication = '';
        state.drafts.newFindingSourceIds = [];
        state.drafts.newFindingAudienceIds = [];
        state.openAddForms.finding = false;
        notifyResearch('Research finding added.');
        render();
      }
    });
  }

  function saveFinding(f) {
    var draft = state.findingDrafts[f.id] || {};
    var statement = ('statement' in draft ? draft.statement : f.statement).trim();
    var confidence = 'confidence' in draft ? draft.confidence : f.confidence;
    var implication = ('implication' in draft ? draft.implication : (f.implication || '')).trim();
    var sourceIds = 'sourceIds' in draft ? draft.sourceIds : (f.sourceIds || []);
    var audienceIds = 'audienceIds' in draft ? draft.audienceIds : (f.audienceIds || []);
    if (!statement || sourceIds.length === 0) { state.error = { message: 'A finding requires a statement and at least one source.', problems: [] }; return render(); }
    var val = { id: f.id, statement: statement, sourceIds: sourceIds, confidence: confidence };
    if (audienceIds.length > 0) val.audienceIds = audienceIds;
    if (implication) val.implication = implication;
    edit([{ op: 'upsert', path: ['research', 'findings'], value: val }]).then(function (res) {
      if (res && res.status === 200) {
        delete state.findingDrafts[f.id];
        notifyResearch('Research finding saved.');
        render();
      }
    });
  }

  function removeFinding(f) {
    return askConfirm({
      title: 'Delete research finding?',
      message: 'Delete research finding "' + friendlyTitle(f.statement, f.id, 60) + '" from this project?',
      confirmLabel: 'Delete finding',
      tone: 'danger'
    }).then(function (ok) {
      if (!ok) return;
      return edit([{ op: 'remove', path: ['research', 'findings'], id: f.id }]).then(function (res) {
        if (res && res.status === 200) {
          delete state.findingDrafts[f.id];
          notifyResearch('Research finding deleted.');
          render();
        }
      });
    });
  }

  // ---------------------------------------------------------------- structure actions

  var PAGE_PRESETS = [
    { id: 'landing', label: 'Landing Page', types: ['hero', 'feature-grid', 'social-proof', 'cta'] },
    { id: 'about', label: 'About / Story', types: ['page-header', 'split-content', 'stats', 'cta'] },
    { id: 'services', label: 'Services / Offer', types: ['page-header', 'feature-grid', 'pricing', 'faq', 'cta'] },
    { id: 'contact', label: 'Contact', types: ['page-header', 'contact-form', 'faq'] }
  ];

  function applyPagePreset(page, preset) {
    var catalog = (state.project && state.project.sectionCatalog) || [];
    var available = {};
    catalog.forEach(function (c) { available[c.type] = true; });
    var existingTypes = {};
    (page.sections || []).forEach(function (s) { existingTypes[s.componentType] = true; });
    var toAdd = preset.types.filter(function (t) { return available[t] && !existingTypes[t]; });
    if (toAdd.length === 0) {
      notifyResearch('All sections in "' + preset.label + '" are already on this page.', 'info');
      return;
    }
    var chain = Promise.resolve();
    toAdd.forEach(function (type) {
      chain = chain.then(function () {
        return postAction('/api/studio/project/sections/add', { pageId: page.id, componentType: type });
      });
    });
    chain.then(function () {
      notifyResearch('Applied "' + preset.label + '" preset (' + toAdd.length + ' section' + (toAdd.length === 1 ? '' : 's') + ' added).');
      render();
    });
  }

  function addNewPage() {
    var title = state.drafts.newPageTitle.trim();
    if (!title) { state.error = { message: 'Give the new page a title.', problems: [] }; return render(); }
    postAction('/api/studio/project/pages/add', {
      title: title,
      path: state.drafts.newPagePath.trim() || undefined,
      purpose: state.drafts.newPagePurpose.trim() || undefined,
      rationale: state.drafts.newPageRationale.trim() || undefined,
      inPrimaryNav: state.drafts.newPageInNav
    }).then(function (res) {
      if (res && res.status === 201) {
        state.drafts.newPageTitle = '';
        state.drafts.newPagePath = '';
        state.drafts.newPagePathTouched = false;
        state.drafts.newPagePurpose = '';
        state.drafts.newPageRationale = '';
        state.drafts.newPageInNav = true;
        notifyResearch('Added page "' + title + '" at ' + res.json.path + '.');
        render();
      }
    });
  }

  function savePageMeta(page) {
    var draft = state.pageDrafts[page.id] || {};
    var ops = [];
    if ('title' in draft && draft.title.trim() && draft.title.trim() !== page.title) {
      ops.push({ op: 'set', path: ['pages', { id: page.id }, 'title'], value: draft.title.trim() });
    }
    if ('purpose' in draft && draft.purpose !== (page.purpose || '')) {
      ops.push({ op: 'set', path: ['pages', { id: page.id }, 'purpose'], value: draft.purpose });
    }
    if ('rationale' in draft && draft.rationale !== (page.rationale || '')) {
      ops.push({ op: 'set', path: ['pages', { id: page.id }, 'rationale'], value: draft.rationale });
    }
    if (ops.length === 0) return;
    edit(ops).then(function (res) {
      if (res && res.status === 200) {
        delete state.pageDrafts[page.id];
        notifyResearch('Page details saved.');
        render();
      }
    });
  }

  function movePage(fromIdx, toIdx) {
    postAction('/api/studio/project/pages/reorder', { from: fromIdx, to: toIdx }).then(function (res) {
      if (res && res.status === 200) {
        notifyResearch('Page order synced across navigation and sitemap.');
        render();
      }
    });
  }

  function togglePageNav(page) {
    postAction('/api/studio/project/pages/nav', { pageId: page.id, include: !page.inPrimaryNav }).then(function (res) {
      if (res && res.status === 200) {
        state.notice = res.json.inPrimaryNav ? 'Added "' + page.title + '" to header navigation.' : 'Removed "' + page.title + '" from header navigation.';
        render();
      }
    });
  }

  function removePageById(page) {
    return askConfirm({
      title: 'Remove page?',
      message: 'Remove page "' + page.title + '" (' + page.path + ') and its navigation links?',
      confirmLabel: 'Remove page',
      tone: 'danger'
    }).then(function (ok) {
      if (!ok) return;
      return postAction('/api/studio/project/pages/remove', { pageId: page.id }).then(function (res) {
        if (res && res.status === 200) {
          if (state.selectedSection && state.selectedSection.pageId === page.id) state.selectedSection = null;
          state.notice = 'Page "' + page.title + '" removed.';
          render();
        }
      });
    });
  }

  function togglePageLink(page, fieldName, targetId) {
    var nextList = toggleInArray(page[fieldName] || [], targetId);
    var op = nextList.length > 0
      ? { op: 'set', path: ['pages', { id: page.id }, fieldName], value: nextList }
      : { op: 'delete', path: ['pages', { id: page.id }, fieldName] };
    edit([op]).then(function (res) {
      if (res && res.status === 200) {
        state.notice = 'Updated traceability links on "' + page.title + '".';
        render();
      }
    });
  }

  // ---------------------------------------------------------------- design actions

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
    if ('personality' in draft) {
      var traits = splitList(draft.personality);
      if (traits.length > 0 && traits.join(', ') !== (d.personality || []).join(', ')) {
        ops.push({ op: 'set', path: ['designSystem', 'brand', 'personality'], value: traits });
      }
    }
    if (draft.visualDensity && draft.visualDensity !== d.visualDensity) {
      ops.push({ op: 'set', path: ['designSystem', 'brand', 'visualDensity'], value: draft.visualDensity });
    }
    if (draft.surfaceStyle && draft.surfaceStyle !== d.surfaceStyle) {
      ops.push({ op: 'set', path: ['designSystem', 'brand', 'surfaceStyle'], value: draft.surfaceStyle });
    }
    if (draft.cornerStyle && draft.cornerStyle !== d.cornerStyle) {
      ops.push({ op: 'set', path: ['designSystem', 'brand', 'cornerStyle'], value: draft.cornerStyle });
    }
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

  function clearLocalDrafts() {
    state.showStartScreen = false;
    state.selected = null;
    state.userPicked = false;
    state.stageChecksOpen = {};
    state.openAddForms = {};
    state.openAssistants = {};
    state.error = null;
    state.notice = '';
    state.selectedSection = null;
    state.sectionDraft = {};
    state.ctaDraft = {};
    state.sectionNotFound = false;
    state.designDraft = {};
    state.briefDraft = {};
    state.audienceDrafts = {};
    state.goalDrafts = {};
    state.sourceDrafts = {};
    state.findingDrafts = {};
    state.pageDrafts = {};
    state.addSectionChoice = {};
    state.newFieldDrafts = {};
    state.entryDrafts = {};
    state.newEntryDrafts = {};
    state.assetDrafts = {};
    state.pageSeoDrafts = {};
    state.iaRationaleDraft = null;
    state.proposals = [];
    state.discarded = 0;
    state.structureIaProposal = null;
    state.structureProposals = [];
    state.structureDiscarded = 0;
    state.buildProposal = null;
    state.buildProposalDraft = {};
    state.buildProposalSelected = {};
    state.buildDiscarded = 0;
    state.drafts.value = null;
    state.drafts.valueFor = '';
  }

  /** Clears stale drafts, open section editors, and preview handles when switching or creating a project workspace. */
  function resetAndRefresh() {
    clearLocalDrafts();
    state.preview = null;
    return load();
  }

  /** Resets the current project's sitespec.yaml back to a fresh 7-stage starter draft starting at Stage 1 (Brief). */
  function resetProjectWorkflow() {
    if (!state.project) return Promise.resolve();
    var siteName = state.project.siteName || 'this project';
    return askConfirm({
      title: 'Reset all 7 stages?',
      message: 'This resets "' + siteName + '" back to a clean starter draft at Stage 1 (Brief), clearing your current Brief, Research, Structure, Design, Build, and approval sign-off in sitespec.yaml. This cannot be undone.',
      confirmLabel: 'Reset to Stage 1',
      cancelLabel: 'Keep Current Work',
      tone: 'danger'
    }).then(function (ok) {
      if (!ok) return;
      return busy(api('POST', '/api/studio/project/reset', {
        ifMatch: state.project && state.project.etag,
        confirmReset: true,
        confirmRevokeApproval: true
      }).then(function (res) {
        if (res.status === 200 && res.json && res.json.project) {
          clearLocalDrafts();
          setProject(res.json.project);
          state.selected = 'brief';
          state.userPicked = false;
          state.expandedStructurePageId = null;
          state.selectedSection = null;
          state.notes = [];
          try {
            win.sessionStorage.removeItem('sitespec_studio_stage');
            win.sessionStorage.removeItem('sitespec_studio_page');
          } catch (_) {}
          state.notice = 'Reset "' + (res.json.projectName || siteName) + '" to a complete blank slate at Stage 1 (Brief).';
          if (typeof win.showStudioToast === 'function') {
            win.showStudioToast('Reset "' + (res.json.projectName || siteName) + '" to a blank slate.', 'info', 'Project Reset');
          }
          if (typeof win.reloadPreview === 'function') win.reloadPreview();
          return loadAssistant();
        }
        if (res.status === 409 && res.json && res.json.code === 'CONFLICT') {
          state.error = { message: 'The specification changed somewhere else. It has been reloaded; try resetting again.', problems: [] };
          return load();
        }
        fail(res);
      }));
    });
  }

  var assistantSeq = 0;

  function loadAssistant() {
    var seq = ++assistantSeq;
    return Promise.all([api('GET', '/api/studio/assistant/status'), api('GET', '/api/studio/assistant/notes')]).then(function (r) {
      if (seq !== assistantSeq) return;
      var prevA = JSON.stringify(state.assistant);
      var prevN = JSON.stringify(state.notes);
      if (r[0].status === 200) state.assistant = r[0].json;
      if (r[1].status === 200) state.notes = r[1].json.notes;
      if (JSON.stringify(state.assistant) !== prevA || JSON.stringify(state.notes) !== prevN) render();
    });
  }

  // ---------------------------------------------------------------- render

  function render() {
    while (root.firstChild) root.removeChild(root.firstChild);
    root.appendChild(el('style', { text: CSS }));
    var shell = el('div', { className: 'pj-shell' });
    root.appendChild(shell);

    if (root.classList) root.classList.toggle('pj-show-attention', Boolean(state.error || state.attemptedPublish));
    var showingStart = Boolean(state.noProject || state.showStartScreen);
    if (typeof win.setStudioStartScreenMode === 'function') {
      win.setStudioStartScreenMode(showingStart);
    }
    if (showingStart) { shell.appendChild(renderCreate()); return; }
    if (!state.project) { shell.appendChild(el('div', { className: 'pj-empty', text: state.error ? state.error.message : 'Loading the project\u2026' })); return; }

    shell.appendChild(renderRail());
    var main = el('div', { className: 'pj-main' });
    main.appendChild(renderHeader());
    if (state.error) main.appendChild(renderError());
    if (state.notice) main.appendChild(el('div', { className: 'pj-notice', attrs: { role: 'status' }, text: state.notice }));
    if (state.serverReminder) main.appendChild(el('div', {
      className: 'pj-server-reminder',
      attrs: { role: 'alert', 'data-server-reminder': 'true' },
      text: 'Preview servers are stopped. Select “Start Preview Servers” in the Studio header before opening the site in Live Hub.'
    }));
    var liveFrame = renderLivePreviewFrame();
    if (liveFrame) main.appendChild(liveFrame);
    var sectionEditor = renderSectionEditor();
    if (sectionEditor) main.appendChild(sectionEditor);
    else if (state.sectionNotFound) main.appendChild(el('div', { className: 'pj-hint', attrs: { 'data-section-not-found': 'true' }, text: 'That part of the page is not a section this project can edit yet.' }));
    var nextCard = renderNext();
    if (nextCard) main.appendChild(nextCard);
    main.appendChild(renderStage());
    if (state.selected === 'brief') renderBriefEditors().forEach(function (card) { main.appendChild(card); });
    if (state.selected === 'research') {
      renderResearchManual().forEach(function (card) { main.appendChild(card); });
      main.appendChild(renderAssistant());
    }
    if (state.selected === 'structure') renderStructureBuilder().forEach(function (card) { main.appendChild(card); });
    if (state.selected === 'design') main.appendChild(renderDesignTokens());
    if (state.selected === 'build') {
      main.appendChild(renderClientContentIntake());
      main.appendChild(renderPagesOutline());
      main.appendChild(renderContentModelEditor());
      main.appendChild(renderAssetsEditor());
    }
    if (state.selected === 'review') main.appendChild(renderReviewSummary());
    if (state.selected === 'publish') main.appendChild(renderPublish());
    var footerNav = renderStageFooter();
    if (footerNav) main.appendChild(footerNav);
    shell.appendChild(main);
    applyTodoPlaceholders(shell);
  }

  // A brand-new project's spec ships with honest "TODO: ..." seed text in
  // fields nobody has filled in yet (so progress counts never lie), but
  // showing that literal string as if it were real, saved input reads as
  // broken rather than intentional. Convert any such field, right after
  // render, into an empty input carrying the TODO text as its placeholder
  // (grey, not black-on-white) plus a dashed "needs input" outline — the
  // same information, but legible as a prompt instead of garbage data.
  function applyTodoPlaceholders(container) {
    // Defensive: unit tests exercise this module against a minimal fake
    // DOM that does not implement querySelectorAll. Skip the cosmetic
    // pass there rather than throwing; real browsers always have it.
    if (!container || typeof container.querySelectorAll !== 'function') return;
    var fields = container.querySelectorAll('input[type="text"], textarea');
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (isTodoText(f.value)) {
        var hint = todoHint(f.value);
        if (hint && f.setAttribute) f.setAttribute('placeholder', hint);
        f.value = '';
        if (f.classList) f.classList.add('pj-input-prompt');
      }
    }
  }

  function openActive() {
    if (state.project && !state.noProject) {
      state.showStartScreen = false;
      try { win.sessionStorage.setItem('sitespec_studio_in_project', '1'); } catch (_) {}
      state.error = null;
      render();
    } else {
      resetAndRefresh();
    }
  }

  function showStart() {
    state.showStartScreen = true;
    try { win.sessionStorage.removeItem('sitespec_studio_in_project'); } catch (_) {}
    state.error = null;
    state.notice = '';
    render();
    refreshRecentProjects();
  }

  function setRecentProjects(list) {
    state.recentProjects = Array.isArray(list) ? list.slice() : [];
    if (state.showStartScreen || state.noProject) render();
  }

  function refreshRecentProjects() {
    if (!isStudioBrowserShell) return Promise.resolve();
    return api('GET', '/api/studio/projects').then(function (res) {
      if (res.status === 200 && res.json && Array.isArray(res.json.projects)) {
        state.recentProjects = res.json.projects;
        if (state.showStartScreen || state.noProject) render();
      }
    }).catch(function () { /* non-fatal */ });
  }

  function renderCreate() {
    var hasActiveProject = Boolean(state.project && !state.noProject);
    var shouldCreateInSubfolder = Boolean(win && win.__SITESPEC_INITIAL_STATUS__ && win.__SITESPEC_INITIAL_STATUS__.createInSubfolder);
    var submitStartCreate = function () {
      var name = state.drafts.name.trim();
      if (!name) { state.error = { message: 'Give the project a name.', problems: [] }; return render(); }
      if (hasActiveProject || shouldCreateInSubfolder) {
        busy(api('POST', '/api/studio/projects/create', { name: name }).then(function (res) {
          if (res.status === 201 && res.json && res.json.success) {
            state.drafts.name = '';
            state.showStartScreen = false;
            if (typeof win.syncStudioWorkspace === 'function') win.syncStudioWorkspace(res.json);
            return resetAndRefresh();
          }
          fail(res);
        }));
      } else {
        busy(api('POST', '/api/studio/project/create', { name: name }).then(function (res) {
          if (res.status === 201) {
            state.drafts.name = '';
            state.showStartScreen = false;
            setProject(res.json.project);
            refreshRecentProjects();
            return loadAssistant();
          }
          fail(res);
        }));
      }
    };

    var actions = [
      el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'create' }, text: 'Create project', disabled: state.busy, on: { click: submitStartCreate } })
    ];
    if (typeof win.openNewProjectModal === 'function') {
      actions.push(el('button', {
        className: 'pj-btn',
        attrs: { type: 'button', 'data-action': 'open-new-project-modal', 'data-tooltip': 'Pick a custom folder name or save location' },
        text: 'Choose folder & location\u2026',
        disabled: state.busy,
        on: { click: function (e) { win.openNewProjectModal(e); } }
      }));
    }
    if (hasActiveProject) {
      actions.push(el('button', {
        className: 'pj-btn',
        attrs: { type: 'button', 'data-action': 'resume-project' },
        text: 'Open ' + (state.project.siteName || 'current project') + ' \u2192',
        disabled: state.busy,
        on: { click: openActive }
      }));
    }

    var createCard = el('div', { className: 'pj-create', attrs: { 'data-section': 'start-create' } }, [
      el('h2', { text: 'Start a new project' }),
      el('p', { text: 'Start from the research-first 7-stage workflow: Brief, Research, Structure, Design, Build, Review, and Publish.' }),
      el('label', { className: 'pj-field-label pj-create-label', attrs: { for: 'pj-start-project-name' }, text: 'Project or client name' }),
      el('input', {
        className: 'pj-input',
        attrs: { id: 'pj-start-project-name', type: 'text', placeholder: 'e.g. Harbor Bistro', 'data-field': 'name' },
        value: state.drafts.name,
        on: {
          input: function (e) { state.drafts.name = e.target.value; },
          keydown: onEnterKey(submitStartCreate)
        }
      }),
      el('div', { className: 'pj-create-actions' }, actions)
    ].concat(state.error ? [renderError()] : []));

    var startChildren = [createCard];
    if (isStudioBrowserShell || state.recentProjects.length > 0) {
      var recentList = state.recentProjects || [];
      var recentHeadKids = [
        el('h3', { text: 'Recent projects' }),
        el('span', { className: 'pj-pill pj-pill-draft', text: recentList.length + (recentList.length === 1 ? ' project' : ' projects') })
      ];
      if (typeof win.openSitesSettingsModal === 'function') {
        recentHeadKids.push(el('button', {
          className: 'pj-recent-settings',
          attrs: { type: 'button', 'data-action': 'start-sites-settings', 'data-tooltip': 'Configure where new projects are saved' },
          text: 'Sites folder\u2026',
          on: { click: function (e) { win.openSitesSettingsModal(e); } }
        }));
      }

      var recentBody = recentList.length > 0
        ? el('div', { className: 'pj-recent-list', attrs: { 'data-recent-list': 'true' } }, recentList.slice(0, 8).map(function (proj) {
            var metaBadges = [];
            if (proj.isCurrent) metaBadges.push(el('span', { className: 'pj-pill pj-pill-active', text: 'Active' }));
            if (proj.lifecycle === 'approved') metaBadges.push(el('span', { className: 'pj-pill pj-pill-ok', text: 'Approved' }));
            else if (proj.archetype) metaBadges.push(el('span', { className: 'pj-pill pj-pill-draft', text: proj.archetype }));
            return el('button', {
              className: 'pj-recent-item' + (proj.isCurrent ? ' pj-recent-current' : ''),
              attrs: { type: 'button', 'data-action': 'open-recent-project', 'data-project-dir': proj.dir },
              on: {
                click: function () {
                  if (proj.isCurrent && state.project && !state.noProject) {
                    openActive();
                  } else if (typeof win.switchProject === 'function') {
                    win.switchProject(proj.dir);
                  } else {
                    openActive();
                  }
                }
              }
            }, [
              el('div', { className: 'pj-recent-info' }, [
                el('div', { className: 'pj-recent-title-row' }, [
                  el('span', { className: 'pj-recent-name', text: proj.name || 'Unnamed Project' })
                ].concat(metaBadges)),
                el('div', { className: 'pj-recent-path', text: proj.displayDir || proj.dir })
              ]),
              el('span', { className: 'pj-recent-arrow', attrs: { 'aria-hidden': 'true' }, text: '\u2192' })
            ]);
          }))
        : el('p', { className: 'pj-muted pj-recent-empty', text: 'No recent projects yet. Enter a project name above to get started.' });

      startChildren.push(el('section', { className: 'pj-recent', attrs: { 'data-section': 'recent-projects', 'aria-label': 'Recent projects' } }, [
        el('div', { className: 'pj-recent-head' }, recentHeadKids),
        recentBody
      ]));
    }

    return el('div', { className: 'pj-create-wrap' }, [
      el('div', { className: 'pj-start-col' }, startChildren)
    ]);
  }

  function findStage(stageId) {
    var stages = (state.project && state.project.stages) || [];
    for (var i = 0; i < stages.length; i++) {
      if (stages[i].id === stageId) return stages[i];
    }
    return null;
  }

  function jumpToStage(stageId) {
    if (!stageId) return;
    state.selected = stageId;
    state.userPicked = true;
    render();
    if (stageId === 'research' || stageId === 'structure' || stageId === 'build') loadAssistant();
  }

  function renderRail() {
    var p = state.project;
    var doneCount = p.stages.filter(function (s) { return s.status === 'done'; }).length;
    var pct = p.stages.length ? Math.round((doneCount / p.stages.length) * 100) : 0;
    var globalNext = p.next;
    var nextOpenStage = globalNext && globalNext.stage && globalNext.stage !== state.selected ? findStage(globalNext.stage) : null;
    var progressKids = [
      el('div', { className: 'pj-progress-head' }, [
        el('span', { className: 'pj-progress-label', text: 'Workflow progress' }),
        el('strong', { text: doneCount + ' of ' + p.stages.length })
      ]),
      el('div', { className: 'pj-progress-bar' }, [
        el('div', { className: 'pj-progress-fill', attrs: { style: 'width:' + pct + '%' } })
      ])
    ];
    if (nextOpenStage) {
      progressKids.push(el('button', {
        className: 'pj-rail-next',
        attrs: { type: 'button', 'data-action': 'rail-jump-next', 'data-target-stage': nextOpenStage.id },
        text: 'Next open: ' + nextOpenStage.title + ' \u2192',
        on: { click: function () { jumpToStage(nextOpenStage.id); } }
      }));
    }
    var progressCard = el('div', { className: 'pj-progress', attrs: { 'data-progress': 'true' } }, progressKids);
    var stageButtons = p.stages.map(function (s, idx) {
      var passed = s.checks.filter(function (c) { return c.pass; }).length;
      return el('button', {
        className: 'pj-stage pj-' + s.status + (s.id === state.selected ? ' pj-selected' : ''),
        attrs: { 'data-stage': s.id, 'aria-current': s.id === p.current ? 'step' : 'false' },
        on: { click: function () { state.selected = s.id; state.userPicked = true; render(); if (s.id === 'research' || s.id === 'structure' || s.id === 'build') loadAssistant(); } }
      }, [
        el('span', { className: 'pj-icon', text: ICON[s.status] }),
        el('span', { className: 'pj-stage-num', text: (idx + 1) + '.' }),
        el('span', { className: 'pj-stage-title', text: s.title }),
        el('span', { className: 'pj-count', text: passed + '/' + s.checks.length })
      ]);
    });
    var exitWrap = el('div', { className: 'pj-rail-footer' }, [
      el('button', {
        className: 'pj-rail-reset',
        attrs: { type: 'button', 'data-action': 'reset-project', 'data-tooltip': 'Reset all 7 stages back to a fresh starter draft', 'aria-label': 'Reset all 7 stages to start afresh' },
        text: '\u21BA Reset 7-stage progress',
        disabled: state.busy,
        on: { click: function () { resetProjectWorkflow(); } }
      }),
      el('button', {
        className: 'pj-rail-exit',
        attrs: { type: 'button', 'data-action': 'exit-to-start', 'aria-label': 'Exit to default start screen' },
        text: '\u2190 Exit to start screen',
        on: { click: showStart }
      })
    ]);
    return el('nav', { className: 'pj-rail', attrs: { 'aria-label': 'Stages' } }, [progressCard].concat(stageButtons).concat([exitWrap]));
  }

  function renderStageFooter() {
    var stages = (state.project && state.project.stages) || [];
    var idx = -1;
    for (var i = 0; i < stages.length; i++) {
      if (stages[i].id === state.selected) { idx = i; break; }
    }
    if (idx === -1) return null;
    var prev = idx > 0 ? stages[idx - 1] : null;
    var next = idx < stages.length - 1 ? stages[idx + 1] : null;
    var goTo = function (id) {
      state.selected = id;
      state.userPicked = true;
      try { win.sessionStorage.setItem('sitespec_studio_stage', id); } catch (_) {}
      render();
      var mainEl = qs('.pj-main');
      if (mainEl && typeof mainEl.scrollTo === 'function') mainEl.scrollTo({ top: 0, behavior: 'smooth' });
      if (id === 'research' || id === 'structure' || id === 'build') loadAssistant();
    };
    return el('div', { className: 'pj-stage-footer', attrs: { 'data-section': 'stage-footer' } }, [
      prev
        ? el('button', { className: 'pj-btn', attrs: { 'data-action': 'prev-stage', 'data-target-stage': prev.id }, text: '\u2190 Previous: ' + prev.title, on: { click: function () { goTo(prev.id); } } })
        : el('span', {}),
      next
        ? el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'next-stage', 'data-target-stage': next.id }, text: 'Continue to ' + next.title + ' \u2192', on: { click: function () { goTo(next.id); } } })
        : el('span', {})
    ]);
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
        remindAboutServers(function () {
          return api('POST', '/api/studio/project/preview', { action: 'start' }).then(function (res) { if (res.status === 200) state.preview = res.json.preview; else fail(res); });
        });
      } } }));
    }
    bits.push(el('button', {
      className: 'pj-btn',
      attrs: { 'data-action': 'clear-cache', type: 'button', title: 'Clear cached UI state and reload fresh data from sitespec.yaml' },
      text: 'Clear cache',
      disabled: state.busy,
      on: { click: function () {
        try {
          if (win.sessionStorage) {
            ['sitespec_studio_stage', 'sitespec_studio_in_project'].forEach(function (k) { win.sessionStorage.removeItem(k); });
          }
        } catch (_) {}
        state.sectionNotFound = false;
        state.selectedSection = null;
        state.error = null;
        resetAndRefresh().then(function () {
          state.notice = 'Cache cleared \u2014 reloaded fresh project state from disk.';
          render();
        });
      } }
    }));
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
    var pages = (state.project && state.project.research && state.project.research.pages) || [];
    var pageOptions = pages.map(function (p) { return [p.id, (p.title || p.id) + ' (' + p.path + ')']; });

    var kids = [
      el('div', { className: 'pj-live-head' }, [
        el('h3', { text: 'Editing: ' + loc.componentType + ' on ' + loc.pageTitle }),
        state.returnToStage === 'structure'
          ? el('button', {
              className: 'pj-btn',
              attrs: { type: 'button', 'data-action': 'back-to-structure' },
              text: '\u2190 Back to Structure',
              on: { click: function () { state.returnToStage = null; state.selected = 'structure'; state.userPicked = true; try { win.sessionStorage.setItem('sitespec_studio_stage', 'structure'); } catch (_) {} render(); } }
            })
          : null
      ]),
      el('div', { className: 'pj-muted', text: loc.pagePath })
    ];
    if (loc.editableFields.length === 0 && (!loc.ctaFields || loc.ctaFields.length === 0)) {
      kids.push(el('div', { className: 'pj-hint', text: 'This section has no plain text to edit here.' }));
    }
    loc.editableFields.forEach(function (f) {
      var key = fieldKey(f.path);
      var current = key in state.sectionDraft ? state.sectionDraft[key] : f.value;
      kids.push(el('label', { className: 'pj-field-label', text: f.label }));
      kids.push(el('textarea', {
        className: 'pj-input',
        attrs: { rows: '2', placeholder: todoHint(f.value), 'data-section-field': key },
        value: current,
        on: {
          focus: clearTodoOnFocus(function (v) { state.sectionDraft[key] = v; }),
          input: function (e) { state.sectionDraft[key] = e.target.value; },
          change: function (e) { state.sectionDraft[key] = e.target.value; }
        }
      }));
    });
    (loc.ctaFields || []).forEach(function (c) {
      var key = fieldKey(c.path);
      var current = key in state.ctaDraft ? state.ctaDraft[key] : c.targetPageId;
      kids.push(el('label', { className: 'pj-field-label', text: c.label }));
      kids.push(makeSelect(pageOptions, current, { 'data-cta-field': key }, function (e) { state.ctaDraft[key] = e.target.value; }));
    });
    (loc.repeatableLists || []).forEach(function (listSpec) {
      var key = fieldKey(listSpec.path);
      var removeBtns = [];
      for (var idx = 0; idx < listSpec.count; idx++) {
        (function (itemIdx) {
          removeBtns.push(el('button', {
            className: 'pj-btn',
            attrs: { 'data-action': 'remove-list-item', 'data-list-path': key, 'data-item-index': String(itemIdx) },
            text: 'Remove #' + (itemIdx + 1),
            disabled: state.busy || listSpec.count <= listSpec.minItems,
            on: { click: function () { removeListItem(listSpec, itemIdx); } }
          }));
        })(idx);
      }
      kids.push(el('div', { className: 'pj-subcard', attrs: { 'data-repeatable-list': key } }, [
        el('div', { className: 'pj-live-head' }, [
          el('strong', { text: listSpec.label + ' (' + listSpec.count + ')' }),
          el('button', {
            className: 'pj-btn',
            attrs: { 'data-action': 'add-list-item', 'data-list-path': key },
            text: '+ Add item',
            disabled: state.busy,
            on: { click: function () { addListItem(listSpec); } }
          })
        ]),
        el('div', { className: 'pj-row' }, removeBtns)
      ]));
    });
    kids.push(el('div', { className: 'pj-row' }, [
      el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'save-section' }, text: 'Save section', disabled: state.busy, on: { click: saveSection } }),
      el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-section-up' }, text: '\u2191 Move up', disabled: state.busy || !loc.canMoveUp, on: { click: function () { moveSection(loc.pageId, loc.sectionIndex, loc.sectionIndex - 1, loc.sectionId); } } }),
      el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-section-down' }, text: '\u2193 Move down', disabled: state.busy || !loc.canMoveDown, on: { click: function () { moveSection(loc.pageId, loc.sectionIndex, loc.sectionIndex + 1, loc.sectionId); } } }),
      el('button', { className: 'pj-btn', attrs: { 'data-action': 'close-section' }, text: 'Close', on: { click: closeSection } })
    ]));
    if (loc.editableFields.length > 0) {
      kids.push(renderBuildCopyAssistant(loc));
    }
    return el('div', { className: 'pj-card', attrs: { 'data-section-editor': loc.sectionId } }, kids);
  }

  // ---------------------------------------------------------------- brief editors

  function renderBriefEditors() {
    var b = state.project && state.project.brief;
    var r = state.project && state.project.research;
    if (!b || !r) return [];

    var quickBriefCard = el('div', { className: 'pj-card', attrs: { 'data-section': 'brief-quick-text' } }, [
      el('h3', { text: 'Describe your business (plain text)' }),
      el('p', { className: 'pj-muted', text: 'Write or paste a short paragraph about what this business does, who it serves, and what makes it different. Click "Apply to Brief" to populate the structured fields below automatically.' }),
      el('textarea', {
        className: 'pj-input',
        attrs: { rows: '4', placeholder: 'e.g. We are a specialty coffee roaster in Cape Town offering weekly fresh-roasted subscriptions, local roastery pickup, and simple wholesale ordering for cafés.', 'data-field': 'quickBriefText' },
        value: state.drafts.quickBriefText || '',
        on: { input: function (e) { state.drafts.quickBriefText = e.target.value; } }
      }),
      el('div', { className: 'pj-row' }, [
        el('button', {
          className: 'pj-btn pj-primary',
          attrs: { type: 'button', 'data-action': 'apply-quick-brief' },
          text: 'Apply to Brief',
          disabled: state.busy,
          on: { click: function () {
            var raw = String(state.drafts.quickBriefText || '').trim();
            if (!raw) { state.error = { message: 'Write a short description of your business first.', problems: [] }; return render(); }
            var sentences = raw.split(/(?<=[.!?])\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
            var firstSentence = sentences[0] || raw.slice(0, 120);
            var tagline = firstSentence.length > 90 ? firstSentence.slice(0, 87).trim() + '\u2026' : firstSentence;
            var valueProp = sentences.length > 1 ? sentences.slice(0, 2).join(' ') : raw;
            var seoDesc = raw.length > 155 ? raw.slice(0, 152).trim() + '\u2026' : raw;
            var ops = [
              { op: 'set', path: ['business', 'summary'], value: raw },
              { op: 'set', path: ['business', 'valueProposition'], value: valueProp },
              { op: 'set', path: ['site', 'tagline'], value: tagline },
              { op: 'set', path: ['site', 'seo', 'defaultDescription'], value: seoDesc },
              { op: 'set', path: ['metadata', 'description'], value: seoDesc }
            ];
            if (!r.iaRationale || /^TODO/i.test(String(r.iaRationale).trim())) {
              ops.push({ op: 'set', path: ['research', 'iaRationale'], value: 'Site structure designed around ' + (b.siteName || 'the business') + ': ' + tagline });
            }
            edit(ops).then(function (res) {
              if (res && res.status === 200) {
                state.briefDraft = {};
                notifyResearch('Brief & spec metadata populated from your description.');
                render();
              }
            });
          } }
        })
      ])
    ]);

    var bVal = function (k) {
      if (k in state.briefDraft) return state.briefDraft[k];
      if (k === 'brandVoiceTone') return (b.brandVoiceTone || []).join(', ');
      if (k === 'brandVoiceGuidelines') return (b.brandVoiceGuidelines || []).join(', ');
      return b[k] || '';
    };
    var setB = function (k) { return function (e) { state.briefDraft[k] = e.target.value; }; };
    var focusB = function (k) { return clearTodoOnFocus(function (v) { state.briefDraft[k] = v; }); };
    var briefInput = function (label, key, placeholder, multiline) {
      return el('div', { className: 'pj-tok-field' }, [
        el('label', { className: 'pj-field-label', text: label }),
        multiline
          ? el('textarea', { className: 'pj-input', attrs: { rows: '2', placeholder: placeholder || '', 'data-brief-field': key }, value: bVal(key), on: { focus: focusB(key), input: setB(key), change: setB(key) } })
          : el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: placeholder || '', 'data-brief-field': key }, value: bVal(key), on: { focus: focusB(key), input: setB(key), change: setB(key), keydown: onEnterKey(saveBriefProfile) } })
      ]);
    };

    var profileCard = el('div', { className: 'pj-card', attrs: { 'data-section': 'brief-profile' } }, [
      el('h3', { text: 'Site & business profile' }),
      el('p', { className: 'pj-muted', text: 'Define the core identity, positioning, brand voice, SEO defaults, and contact email that anchor the specification.' }),
      el('div', { className: 'pj-tok-grid' }, [
        briefInput('Site / brand name', 'siteName', 'Acme Co'),
        briefInput('Legal entity name', 'legalName', 'Acme Holdings (Pty) Ltd'),
        briefInput('Tagline', 'tagline', 'Short, plain-language promise'),
        briefInput('Primary domain', 'primaryDomain', 'https://example.com'),
        briefInput('Industry', 'industry', 'e.g. Hospitality, Healthcare, Architecture'),
        briefInput('Contact email', 'primaryEmail', 'hello@example.com'),
        briefInput('Spec author name', 'authorName', 'Your name'),
        briefInput('Brand voice tone (comma-separated)', 'brandVoiceTone', 'warm, direct, clear')
      ]),
      briefInput('Project description', 'projectDescription', 'One line explaining what this website is for'),
      briefInput('Default SEO meta description (50\u2013160 chars)', 'defaultSeoDescription', 'Concise description shown in search results', true),
      briefInput('Business summary', 'summary', 'What does the business do and for whom?', true),
      briefInput('Value proposition', 'valueProposition', 'Why should visitors choose this business?', true),
      briefInput('Writing style guidelines (comma-separated)', 'brandVoiceGuidelines', 'Plain language, avoid jargon, lead with outcomes', true),
      el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'save-brief-profile' }, text: 'Save brief profile', disabled: state.busy, on: { click: saveBriefProfile } })
    ]);

    var audRows = (r.audiences || []).map(function (aud, idx) {
      var d = state.audienceDrafts[aud.id] || {};
      var curName = 'name' in d ? d.name : aud.name;
      var curNeeds = 'needs' in d ? d.needs : (aud.needs || []).join(', ');
      return el('div', { className: 'pj-subcard', attrs: { 'data-audience-id': aud.id } }, [
        el('div', { className: 'pj-live-head' }, [
          el('strong', { text: friendlyTitle(curName, 'Audience #' + (idx + 1), 64) }),
          el('span', { className: 'pj-muted', text: aud.pageIds.length ? 'Served by ' + aud.pageIds.length + ' page(s)' : 'Not served by any page yet' }),
          el('code', { className: 'pj-id-chip', text: aud.id })
        ]),
        el('input', {
          className: 'pj-input',
          attrs: { type: 'text', placeholder: 'Who is this audience?', 'data-audience-name': aud.id },
          value: curName,
          on: {
            focus: clearTodoOnFocus(function (v) { (state.audienceDrafts[aud.id] = state.audienceDrafts[aud.id] || {}).name = v; }),
            input: function (e) { (state.audienceDrafts[aud.id] = state.audienceDrafts[aud.id] || {}).name = e.target.value; },
            change: function (e) { (state.audienceDrafts[aud.id] = state.audienceDrafts[aud.id] || {}).name = e.target.value; },
            keydown: onEnterKey(function () { saveAudience(aud); })
          }
        }),
        el('input', {
          className: 'pj-input',
          attrs: { type: 'text', placeholder: 'Needs (comma-separated)', 'data-audience-needs': aud.id },
          value: curNeeds,
          on: {
            focus: clearTodoOnFocus(function (v) { (state.audienceDrafts[aud.id] = state.audienceDrafts[aud.id] || {}).needs = v; }),
            input: function (e) { (state.audienceDrafts[aud.id] = state.audienceDrafts[aud.id] || {}).needs = e.target.value; },
            change: function (e) { (state.audienceDrafts[aud.id] = state.audienceDrafts[aud.id] || {}).needs = e.target.value; },
            keydown: onEnterKey(function () { saveAudience(aud); })
          }
        }),
        el('div', { className: 'pj-row' }, [
          el('button', { className: 'pj-btn', attrs: { 'data-action': 'save-audience', 'data-id': aud.id }, text: 'Save', disabled: state.busy, on: { click: function () { saveAudience(aud); } } }),
          el('button', { className: 'pj-btn', attrs: { type: 'button', 'data-action': 'clear-audience', 'data-id': aud.id, 'data-tooltip': 'Clear the text fields in this audience card' }, text: 'Clear', disabled: state.busy, on: { click: function () { state.audienceDrafts[aud.id] = { name: '', needs: '' }; state.error = null; render(); } } }),
          el('button', { className: 'pj-btn pj-btn-danger-ghost', attrs: { type: 'button', 'data-action': 'remove-audience', 'data-id': aud.id, 'data-tooltip': r.audiences.length <= 1 ? 'At least one audience is required' : 'Delete this audience card' }, text: 'Delete', disabled: state.busy || r.audiences.length <= 1, on: { click: function () { removeAudience(aud); } } })
        ])
      ]);
    });

    var addAudienceBlock = state.openAddForms.audience
      ? el('div', { className: 'pj-subcard', attrs: { 'data-add-form': 'audience' } }, [
          el('strong', { text: 'New audience' }),
          el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Audience name (e.g. Operations managers)', 'data-field': 'newAudienceName' }, value: state.drafts.newAudienceName, on: { input: function (e) { state.drafts.newAudienceName = e.target.value; } } }),
          el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Key needs, separated by commas', 'data-field': 'newAudienceNeeds' }, value: state.drafts.newAudienceNeeds, on: { input: function (e) { state.drafts.newAudienceNeeds = e.target.value; } } }),
          el('div', { className: 'pj-row' }, [
            el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'add-audience' }, text: '+ Add audience', disabled: state.busy, on: { click: addAudience } }),
            el('button', { className: 'pj-btn', attrs: { type: 'button', 'data-action': 'cancel-add-audience' }, text: 'Cancel', on: { click: function () { state.openAddForms.audience = false; render(); } } })
          ])
        ])
      : el('button', {
          className: 'pj-btn pj-add-trigger',
          attrs: { type: 'button', 'data-action': 'toggle-add-audience' },
          text: '+ Add audience',
          on: { click: function () { state.openAddForms.audience = true; render(); } }
        });

    var audiencesCard = el('div', { className: 'pj-card', attrs: { 'data-section': 'brief-audiences' } }, [
      el('h3', { text: 'Target audiences' }),
      el('p', { className: 'pj-muted', text: 'List the real groups of people visiting this site and what they need to accomplish.' })
    ].concat(audRows).concat([addAudienceBlock]));

    var pageOpts = (r.pages || []).map(function (p) { return [p.id, (p.title || p.id) + ' (' + p.path + ')']; });
    var priorityOpts = [['primary', 'Primary'], ['secondary', 'Secondary']];
    var goalRows = (r.goals || []).map(function (goal, idx) {
      var d = state.goalDrafts[goal.id] || {};
      var curName = 'name' in d ? d.name : goal.name;
      var curPriority = 'priority' in d ? d.priority : goal.priority;
      var curTarget = 'targetPageId' in d ? d.targetPageId : (goal.targetPageId || (pageOpts[0] && pageOpts[0][0]) || '');
      return el('div', { className: 'pj-subcard', attrs: { 'data-goal-id': goal.id } }, [
        el('div', { className: 'pj-live-head' }, [
          el('strong', { text: friendlyTitle(curName, 'Goal #' + (idx + 1), 64) }),
          el('span', { className: 'pj-muted', text: goal.supportingPageIds.length ? 'Supported by ' + goal.supportingPageIds.length + ' page(s)' : 'No supporting page yet' }),
          el('code', { className: 'pj-id-chip', text: goal.id })
        ]),
        el('input', {
          className: 'pj-input',
          attrs: { type: 'text', placeholder: 'What outcome should this site achieve?', 'data-goal-name': goal.id },
          value: curName,
          on: {
            focus: clearTodoOnFocus(function (v) { (state.goalDrafts[goal.id] = state.goalDrafts[goal.id] || {}).name = v; }),
            input: function (e) { (state.goalDrafts[goal.id] = state.goalDrafts[goal.id] || {}).name = e.target.value; },
            change: function (e) { (state.goalDrafts[goal.id] = state.goalDrafts[goal.id] || {}).name = e.target.value; },
            keydown: onEnterKey(function () { saveGoal(goal); })
          }
        }),
        el('div', { className: 'pj-tok-grid' }, [
          makeSelect(priorityOpts, curPriority, { 'data-goal-priority': goal.id }, function (e) { (state.goalDrafts[goal.id] = state.goalDrafts[goal.id] || {}).priority = e.target.value; }),
          makeSelect(pageOpts, curTarget, { 'data-goal-target': goal.id }, function (e) { (state.goalDrafts[goal.id] = state.goalDrafts[goal.id] || {}).targetPageId = e.target.value; })
        ]),
        el('div', { className: 'pj-row' }, [
          el('button', { className: 'pj-btn', attrs: { 'data-action': 'save-goal', 'data-id': goal.id }, text: 'Save', disabled: state.busy, on: { click: function () { saveGoal(goal); } } }),
          el('button', { className: 'pj-btn', attrs: { type: 'button', 'data-action': 'clear-goal', 'data-id': goal.id, 'data-tooltip': 'Clear the goal name field' }, text: 'Clear', disabled: state.busy, on: { click: function () { var cur = state.goalDrafts[goal.id] || {}; state.goalDrafts[goal.id] = Object.assign({}, cur, { name: '' }); state.error = null; render(); } } }),
          el('button', { className: 'pj-btn pj-btn-danger-ghost', attrs: { type: 'button', 'data-action': 'remove-goal', 'data-id': goal.id, 'data-tooltip': r.goals.length <= 1 ? 'At least one goal is required' : 'Delete this goal card' }, text: 'Delete', disabled: state.busy || r.goals.length <= 1, on: { click: function () { removeGoal(goal); } } })
        ])
      ]);
    });

    var newGoalTarget = state.drafts.newGoalTargetPage || (pageOpts[0] && pageOpts[0][0]) || '';
    var addGoalBlock = state.openAddForms.goal
      ? el('div', { className: 'pj-subcard', attrs: { 'data-add-form': 'goal' } }, [
          el('strong', { text: 'New goal' }),
          el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Goal name (e.g. Request a technical consultation)', 'data-field': 'newGoalName' }, value: state.drafts.newGoalName, on: { input: function (e) { state.drafts.newGoalName = e.target.value; } } }),
          el('div', { className: 'pj-tok-grid' }, [
            makeSelect(priorityOpts, state.drafts.newGoalPriority, { 'data-field': 'newGoalPriority' }, function (e) { state.drafts.newGoalPriority = e.target.value; }),
            makeSelect(pageOpts, newGoalTarget, { 'data-field': 'newGoalTargetPage' }, function (e) { state.drafts.newGoalTargetPage = e.target.value; })
          ]),
          el('div', { className: 'pj-row' }, [
            el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'add-goal' }, text: '+ Add goal', disabled: state.busy, on: { click: addGoal } }),
            el('button', { className: 'pj-btn', attrs: { type: 'button', 'data-action': 'cancel-add-goal' }, text: 'Cancel', on: { click: function () { state.openAddForms.goal = false; render(); } } })
          ])
        ])
      : el('button', {
          className: 'pj-btn pj-add-trigger',
          attrs: { type: 'button', 'data-action': 'toggle-add-goal' },
          text: '+ Add goal',
          on: { click: function () { state.openAddForms.goal = true; render(); } }
        });

    var goalsCard = el('div', { className: 'pj-card', attrs: { 'data-section': 'brief-goals' } }, [
      el('h3', { text: 'Site goals' }),
      el('p', { className: 'pj-muted', text: 'Define the concrete outcomes this site must drive and the pages where visitors convert.' })
    ].concat(goalRows).concat([addGoalBlock]));

    return [quickBriefCard, profileCard, audiencesCard, goalsCard];
  }

  // ---------------------------------------------------------------- research manual editors

  function renderResearchManual() {
    var r = state.project && state.project.research;
    if (!r) return [];
    var sources = r.sources || [];
    var findings = r.findings || [];
    var audiences = r.audiences || [];

    var srcRows = sources.map(function (src, idx) {
      var d = state.sourceDrafts[src.id] || {};
      var curTitle = 'title' in d ? d.title : src.title;
      var curType = 'type' in d ? d.type : src.type;
      var curDate = 'date' in d ? d.date : (src.date || '');
      var curParticipants = 'participants' in d ? d.participants : (src.participants || '');
      var curNotes = 'notes' in d ? d.notes : (src.notes || '');
      var dirty = isSourceDirty(src, state.sourceDrafts[src.id]);
      var onSrcEdit = function (field, val) {
        (state.sourceDrafts[src.id] = state.sourceDrafts[src.id] || {})[field] = val;
        syncCardSaveUI('[data-source-id="' + src.id + '"]', isSourceDirty(src, state.sourceDrafts[src.id]));
      };
      var revertSrcBtn = el('button', {
        className: 'pj-btn',
        attrs: { type: 'button', 'data-action': 'revert-source', 'data-id': src.id },
        text: 'Revert',
        disabled: state.busy,
        on: { click: function () { delete state.sourceDrafts[src.id]; state.error = null; render(); } }
      });
      if (!dirty && revertSrcBtn.style) revertSrcBtn.style.display = 'none';
      return el('div', { className: 'pj-subcard', attrs: { 'data-source-id': src.id } }, [
        el('div', { className: 'pj-live-head' }, [
          el('strong', { text: friendlyTitle(curTitle, 'Source #' + (idx + 1), 64) }),
          el('span', { className: 'pj-badge ' + (dirty ? 'pj-badge-warn' : 'pj-badge-ok'), attrs: { 'data-save-badge': '1' }, text: dirty ? 'Unsaved changes' : '\u2713 Saved' }),
          el('code', { className: 'pj-id-chip', text: src.id }),
          el('button', { className: 'pj-collapse-btn', attrs: { type: 'button', 'aria-label': 'Toggle card' }, text: 'Collapse', on: { click: function (e) { var card = e.target.closest('.pj-subcard'); if (!card) return; var collapsed = card.classList.toggle('pj-collapsed'); e.target.textContent = collapsed ? 'Edit' : 'Collapse'; } } })
        ]),
        el('div', { className: 'pj-tok-grid' }, [
          el('label', { className: 'pj-field' }, [
            el('span', { className: 'pj-field-label', text: 'Source title (required)' }),
            el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'e.g. Customer discovery interviews', 'data-source-title': src.id }, value: curTitle, on: { focus: clearTodoOnFocus(function (v) { onSrcEdit('title', v); }), input: function (e) { onSrcEdit('title', e.target.value); }, change: function (e) { onSrcEdit('title', e.target.value); }, keydown: onEnterKey(function () { saveSource(src); }) } })
          ]),
          el('label', { className: 'pj-field' }, [
            el('span', { className: 'pj-field-label', text: 'Source type' }),
            makeSelect(SOURCE_TYPES, curType, { 'data-source-type': src.id }, function (e) { onSrcEdit('type', e.target.value); })
          ]),
          el('label', { className: 'pj-field' }, [
            el('span', { className: 'pj-field-label', text: 'Date (optional)' }),
            el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'YYYY-MM-DD', 'data-source-date': src.id }, value: curDate, on: { input: function (e) { onSrcEdit('date', e.target.value); }, change: function (e) { onSrcEdit('date', e.target.value); } } })
          ]),
          el('label', { className: 'pj-field' }, [
            el('span', { className: 'pj-field-label', text: 'Participants (optional)' }),
            el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'e.g. 5 prospective buyers', 'data-source-participants': src.id }, value: curParticipants, on: { focus: clearTodoOnFocus(function (v) { onSrcEdit('participants', v); }), input: function (e) { onSrcEdit('participants', e.target.value); }, change: function (e) { onSrcEdit('participants', e.target.value); }, keydown: onEnterKey(function () { saveSource(src); }) } })
          ])
        ]),
        el('label', { className: 'pj-field' }, [
          el('span', { className: 'pj-field-label', text: 'Notes (optional)' }),
          el('textarea', { className: 'pj-input', attrs: { rows: '2', placeholder: 'Key takeaways, links, or context from this source', 'data-source-notes': src.id }, value: curNotes, on: { focus: clearTodoOnFocus(function (v) { onSrcEdit('notes', v); }), input: function (e) { onSrcEdit('notes', e.target.value); }, change: function (e) { onSrcEdit('notes', e.target.value); } } })
        ]),
        el('div', { className: 'pj-row' }, [
          el('button', { className: 'pj-btn' + (dirty ? ' pj-primary' : ''), attrs: { 'data-action': 'save-source', 'data-id': src.id }, text: dirty ? 'Save changes' : 'Saved \u2713', disabled: state.busy, on: { click: function () { saveSource(src); } } }),
          revertSrcBtn,
          el('button', { className: 'pj-btn', attrs: { type: 'button', 'data-action': 'clear-source', 'data-id': src.id, 'data-tooltip': 'Clear the title, date, participants, and notes fields so you can retype them' }, text: 'Clear fields', disabled: state.busy, on: { click: function () { state.sourceDrafts[src.id] = { title: '', type: curType, date: '', participants: '', notes: '' }; state.error = null; render(); var inp = qs('[data-source-title="' + src.id + '"]'); if (inp) inp.focus(); } } }),
          el('button', { className: 'pj-btn pj-btn-danger-ghost', attrs: { type: 'button', 'data-action': 'remove-source', 'data-id': src.id, 'data-tooltip': sources.length <= 1 ? 'At least one research source is required' : 'Delete this research source card' }, text: 'Delete', disabled: state.busy || sources.length <= 1, on: { click: function () { removeSource(src); } } }),
          sources.length <= 1 ? el('span', { className: 'pj-muted', text: 'At least 1 source is required (add another before deleting this one).' }) : null
        ])
      ]);
    });

    var addSourceBlock = state.openAddForms.source
      ? el('div', { className: 'pj-subcard', attrs: { 'data-add-form': 'source' } }, [
          el('strong', { text: 'New research source' }),
          el('div', { className: 'pj-tok-grid' }, [
            el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Source title', 'data-field': 'newSourceTitle' }, value: state.drafts.newSourceTitle, on: { input: function (e) { state.drafts.newSourceTitle = e.target.value; } } }),
            makeSelect(SOURCE_TYPES, state.drafts.newSourceType, { 'data-field': 'newSourceType' }, function (e) { state.drafts.newSourceType = e.target.value; }),
            el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'YYYY-MM-DD (optional)', 'data-field': 'newSourceDate' }, value: state.drafts.newSourceDate, on: { input: function (e) { state.drafts.newSourceDate = e.target.value; } } })
          ]),
          el('textarea', { className: 'pj-input', attrs: { rows: '2', placeholder: 'Summary notes (optional)', 'data-field': 'newSourceNotes' }, value: state.drafts.newSourceNotes, on: { input: function (e) { state.drafts.newSourceNotes = e.target.value; } } }),
          el('div', { className: 'pj-row' }, [
            el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'add-source' }, text: '+ Add source', disabled: state.busy, on: { click: addSource } }),
            el('button', { className: 'pj-btn', attrs: { type: 'button', 'data-action': 'cancel-add-source' }, text: 'Cancel', on: { click: function () { state.openAddForms.source = false; render(); } } })
          ])
        ])
      : el('button', {
          className: 'pj-btn pj-add-trigger',
          attrs: { type: 'button', 'data-action': 'toggle-add-source' },
          text: '+ Add research source',
          on: { click: function () { state.openAddForms.source = true; render(); } }
        });

    var sourcesCard = el('div', { className: 'pj-card', attrs: { 'data-section': 'research-sources' } }, [
      el('h3', { text: 'Research sources' }),
      el('p', { className: 'pj-muted', text: 'Record where your evidence came from—interviews, workshops, surveys, analytics, or competitor scans.' })
    ].concat(srcRows).concat([addSourceBlock]));

    var findingRows = findings.map(function (f, idx) {
      var d = state.findingDrafts[f.id] || {};
      var curStmt = 'statement' in d ? d.statement : f.statement;
      var curConf = 'confidence' in d ? d.confidence : f.confidence;
      var curImp = 'implication' in d ? d.implication : (f.implication || '');
      var curSrcIds = 'sourceIds' in d ? d.sourceIds : (f.sourceIds || []);
      var curAudIds = 'audienceIds' in d ? d.audienceIds : (f.audienceIds || []);
      var dirty = isFindingDirty(f, state.findingDrafts[f.id]);
      var onFindingEdit = function (field, val) {
        (state.findingDrafts[f.id] = state.findingDrafts[f.id] || {})[field] = val;
        syncCardSaveUI('[data-finding-id="' + f.id + '"]', isFindingDirty(f, state.findingDrafts[f.id]));
      };
      var revertFindingBtn = el('button', {
        className: 'pj-btn',
        attrs: { type: 'button', 'data-action': 'revert-finding', 'data-id': f.id },
        text: 'Revert',
        disabled: state.busy,
        on: { click: function () { delete state.findingDrafts[f.id]; state.error = null; render(); } }
      });
      if (!dirty && revertFindingBtn.style) revertFindingBtn.style.display = 'none';
      return el('div', { className: 'pj-subcard', attrs: { 'data-finding-id': f.id } }, [
        el('div', { className: 'pj-live-head' }, [
          el('strong', { text: friendlyTitle(curStmt, 'Finding #' + (idx + 1), 68) }),
          el('span', { className: 'pj-badge ' + (dirty ? 'pj-badge-warn' : 'pj-badge-ok'), attrs: { 'data-save-badge': '1' }, text: dirty ? 'Unsaved changes' : '\u2713 Saved' }),
          el('span', { className: 'pj-muted', text: f.citedByPageIds.length ? 'Cited on ' + f.citedByPageIds.length + ' page(s)' : 'Not cited on any page yet' }),
          el('code', { className: 'pj-id-chip', text: f.id }),
          el('button', { className: 'pj-collapse-btn', attrs: { type: 'button', 'aria-label': 'Toggle card' }, text: 'Collapse', on: { click: function (e) { var card = e.target.closest('.pj-subcard'); if (!card) return; var collapsed = card.classList.toggle('pj-collapsed'); e.target.textContent = collapsed ? 'Edit' : 'Collapse'; } } })
        ]),
        el('label', { className: 'pj-field' }, [
          el('span', { className: 'pj-field-label', text: 'Finding statement (required)' }),
          el('textarea', { className: 'pj-input', attrs: { rows: '2', placeholder: 'What did you observe? e.g. 4 of 5 interviewees asked for pricing before booking a call.', 'data-finding-statement': f.id }, value: curStmt, on: { focus: clearTodoOnFocus(function (v) { onFindingEdit('statement', v); }), input: function (e) { onFindingEdit('statement', e.target.value); }, change: function (e) { onFindingEdit('statement', e.target.value); } } })
        ]),
        el('div', { className: 'pj-tok-grid' }, [
          el('label', { className: 'pj-field' }, [
            el('span', { className: 'pj-field-label', text: 'Confidence level' }),
            makeSelect(CONFIDENCE_LEVELS, curConf, { 'data-finding-confidence': f.id }, function (e) { onFindingEdit('confidence', e.target.value); })
          ]),
          el('label', { className: 'pj-field' }, [
            el('span', { className: 'pj-field-label', text: 'Implication for the site (optional)' }),
            el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'How should the website respond to this finding?', 'data-finding-implication': f.id }, value: curImp, on: { focus: clearTodoOnFocus(function (v) { onFindingEdit('implication', v); }), input: function (e) { onFindingEdit('implication', e.target.value); }, change: function (e) { onFindingEdit('implication', e.target.value); }, keydown: onEnterKey(function () { saveFinding(f); }) } })
          ])
        ]),
        el('div', { className: 'pj-field-label', text: 'Supporting sources (select at least one)' }),
        el('div', { className: 'pj-row' }, sources.map(function (src, sIdx) {
          var active = curSrcIds.indexOf(src.id) !== -1;
          var shortLabel = friendlyTitle(src.title, 'Source #' + (sIdx + 1), 44);
          return el('button', {
            className: 'pj-chip' + (active ? ' pj-chip-on' : ''),
            attrs: { type: 'button', 'aria-pressed': String(active), 'data-finding-source': f.id + ':' + src.id, title: src.title },
            text: (active ? '\u2713 ' : '+ ') + shortLabel,
            on: { click: function () { (state.findingDrafts[f.id] = state.findingDrafts[f.id] || {}).sourceIds = toggleInArray(curSrcIds, src.id); render(); } }
          });
        })),
        audiences.length > 0 ? el('div', { className: 'pj-field-label', text: 'Related audiences (optional)' }) : null,
        audiences.length > 0 ? el('div', { className: 'pj-row' }, audiences.map(function (aud, aIdx) {
          var active = curAudIds.indexOf(aud.id) !== -1;
          var shortAud = friendlyTitle(aud.name, 'Audience #' + (aIdx + 1), 44);
          return el('button', {
            className: 'pj-chip' + (active ? ' pj-chip-on' : ''),
            attrs: { type: 'button', 'aria-pressed': String(active), 'data-finding-audience': f.id + ':' + aud.id, title: aud.name },
            text: (active ? '\u2713 ' : '+ ') + shortAud,
            on: { click: function () { (state.findingDrafts[f.id] = state.findingDrafts[f.id] || {}).audienceIds = toggleInArray(curAudIds, aud.id); render(); } }
          });
        })) : null,
        el('div', { className: 'pj-row' }, [
          el('button', { className: 'pj-btn' + (dirty ? ' pj-primary' : ''), attrs: { 'data-action': 'save-finding', 'data-id': f.id }, text: dirty ? 'Save changes' : 'Saved \u2713', disabled: state.busy, on: { click: function () { saveFinding(f); } } }),
          revertFindingBtn,
          el('button', { className: 'pj-btn', attrs: { type: 'button', 'data-action': 'clear-finding', 'data-id': f.id, 'data-tooltip': 'Clear the finding statement and implication fields so you can retype them' }, text: 'Clear fields', disabled: state.busy, on: { click: function () { var cur = state.findingDrafts[f.id] || {}; state.findingDrafts[f.id] = Object.assign({}, cur, { statement: '', implication: '' }); state.error = null; render(); var ta = qs('[data-finding-statement="' + f.id + '"]'); if (ta) ta.focus(); } } }),
          el('button', { className: 'pj-btn pj-btn-danger-ghost', attrs: { type: 'button', 'data-action': 'remove-finding', 'data-id': f.id, 'data-tooltip': findings.length <= 1 ? 'At least one research finding is required' : 'Delete this research finding card' }, text: 'Delete', disabled: state.busy || findings.length <= 1, on: { click: function () { removeFinding(f); } } }),
          findings.length <= 1 ? el('span', { className: 'pj-muted', text: 'At least 1 finding is required (add another before deleting this one).' }) : null
        ])
      ]);
    });

    var addFindingBlock = state.openAddForms.finding
      ? el('div', { className: 'pj-subcard', attrs: { 'data-add-form': 'finding' } }, [
          el('strong', { text: 'New finding' }),
          el('textarea', { className: 'pj-input', attrs: { rows: '2', placeholder: 'What did the research show?', 'data-field': 'newFindingStatement' }, value: state.drafts.newFindingStatement, on: { input: function (e) { state.drafts.newFindingStatement = e.target.value; } } }),
          el('div', { className: 'pj-tok-grid' }, [
            makeSelect(CONFIDENCE_LEVELS, state.drafts.newFindingConfidence, { 'data-field': 'newFindingConfidence' }, function (e) { state.drafts.newFindingConfidence = e.target.value; }),
            el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'What does this mean for the site?', 'data-field': 'newFindingImplication' }, value: state.drafts.newFindingImplication, on: { input: function (e) { state.drafts.newFindingImplication = e.target.value; } } })
          ]),
          el('div', { className: 'pj-field-label', text: 'Sources' }),
          el('div', { className: 'pj-row' }, sources.map(function (src, sIdx) {
            var active = state.drafts.newFindingSourceIds.indexOf(src.id) !== -1;
            var shortLabel = friendlyTitle(src.title, 'Source #' + (sIdx + 1), 44);
            return el('button', {
              className: 'pj-chip' + (active ? ' pj-chip-on' : ''),
              attrs: { type: 'button', 'aria-pressed': String(active), 'data-new-finding-source': src.id, title: src.title },
              text: (active ? '\u2713 ' : '+ ') + shortLabel,
              on: { click: function () { state.drafts.newFindingSourceIds = toggleInArray(state.drafts.newFindingSourceIds, src.id); render(); } }
            });
          })),
          el('div', { className: 'pj-field-label', text: 'Audiences' }),
          el('div', { className: 'pj-row' }, audiences.map(function (aud, aIdx) {
            var active = state.drafts.newFindingAudienceIds.indexOf(aud.id) !== -1;
            var shortAud = friendlyTitle(aud.name, 'Audience #' + (aIdx + 1), 44);
            return el('button', {
              className: 'pj-chip' + (active ? ' pj-chip-on' : ''),
              attrs: { type: 'button', 'aria-pressed': String(active), 'data-new-finding-audience': aud.id, title: aud.name },
              text: (active ? '\u2713 ' : '+ ') + shortAud,
              on: { click: function () { state.drafts.newFindingAudienceIds = toggleInArray(state.drafts.newFindingAudienceIds, aud.id); render(); } }
            });
          })),
          el('div', { className: 'pj-row' }, [
            el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'add-finding' }, text: '+ Add finding', disabled: state.busy, on: { click: addFinding } }),
            el('button', { className: 'pj-btn', attrs: { type: 'button', 'data-action': 'cancel-add-finding' }, text: 'Cancel', on: { click: function () { state.openAddForms.finding = false; render(); } } })
          ])
        ])
      : el('button', {
          className: 'pj-btn pj-add-trigger',
          attrs: { type: 'button', 'data-action': 'toggle-add-finding' },
          text: '+ Add finding manually',
          on: { click: function () { state.openAddForms.finding = true; render(); } }
        });

    var findingsCard = el('div', { className: 'pj-card', attrs: { 'data-section': 'research-findings' } }, [
      el('h3', { text: 'Research findings' }),
      el('p', { className: 'pj-muted', text: 'Author observed facts manually or accept quote-verified proposals from the assistant below. Every finding can be cited in Structure.' })
    ].concat(findingRows).concat([addFindingBlock]));

    return [sourcesCard, findingsCard];
  }

  // ---------------------------------------------------------------- structure builder

  function renderStructureBuilder() {
    var r = state.project && state.project.research;
    if (!r) return [];
    var pages = r.pages || [];
    var audiences = r.audiences || [];
    var goals = r.goals || [];
    var findings = r.findings || [];
    var catalog = (state.project && state.project.sectionCatalog) || [];
    var catalogOpts = catalog.map(function (c) { return [c.type, c.label]; });

    var SITE_BLUEPRINTS = [
      { id: 'landing', label: '1-page Landing', pages: 'Home' },
      { id: 'small-biz', label: 'Small Business (4 pages)', pages: 'Home, Services, About, Contact' },
      { id: 'brand-cms', label: 'Full Brand + CMS (6 pages)', pages: 'Home, Shop, Subscriptions, Wholesale, About, Contact' }
    ];
    var buildSitemapFromList = function () {
      var rawList = String(state.drafts.blueprintPages || '').trim();
      if (!rawList) { state.error = { message: 'Enter at least one page name (e.g. Home, About, Contact).', problems: [] }; return render(); }
      var names = rawList.split(/[,\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      var existingTitles = {};
      pages.forEach(function (p) { existingTitles[String(p.title || '').toLowerCase()] = true; existingTitles[String(p.path || '').toLowerCase()] = true; });
      var toCreate = names.filter(function (n) {
        var low = n.toLowerCase();
        return low !== 'home' && !existingTitles[low] && !existingTitles['/' + slugify(n, 'page')];
      });
      if (toCreate.length === 0) {
        notifyResearch('All listed pages already exist in your sitemap.', 'info');
        return;
      }
      var defaultAudIds = audiences[0] ? [audiences[0].id] : undefined;
      var defaultGoalIds = goals[0] ? [goals[0].id] : undefined;
      var defaultEvIds = findings[0] ? [findings[0].id] : undefined;
      var chain = Promise.resolve();
      toCreate.forEach(function (title) {
        chain = chain.then(function () {
          return postAction('/api/studio/project/pages/add', {
            title: title,
            path: '/' + slugify(title, 'page'),
            purpose: 'Deliver clear ' + title.toLowerCase() + ' information and next steps for visitors.',
            rationale: 'Supports visitor discovery and conversion for ' + title + '.',
            audienceIds: defaultAudIds,
            goalIds: defaultGoalIds,
            evidenceIds: defaultEvIds,
            inPrimaryNav: true
          });
        });
      });
      chain.then(function () {
        state.drafts.blueprintPages = '';
        notifyResearch('Built sitemap with ' + toCreate.length + ' new page' + (toCreate.length === 1 ? '' : 's') + '.');
        render();
      });
    };

    var blueprintCard = el('div', { className: 'pj-card', attrs: { 'data-section': 'site-blueprint-quickstart' } }, [
      el('h3', { text: 'Site Blueprint — Quick Start' }),
      el('p', { className: 'pj-muted', text: 'Pick a site size or type the pages you want separated by commas. SiteSpec will create the pages, generate slugs, and register them in Navigation automatically.' }),
      el('div', { className: 'pj-row' }, SITE_BLUEPRINTS.map(function (bp) {
        return el('button', {
          className: 'pj-chip',
          attrs: { type: 'button', 'data-action': 'pick-blueprint', 'data-blueprint': bp.id },
          text: bp.label,
          on: { click: function () { state.drafts.blueprintPages = bp.pages; render(); } }
        });
      })),
      el('div', { className: 'pj-row' }, [
        el('input', {
          className: 'pj-input',
          attrs: { type: 'text', placeholder: 'e.g. Home, Subscriptions, Wholesale, About, Contact', 'data-field': 'blueprintPages' },
          value: state.drafts.blueprintPages || '',
          on: { input: function (e) { state.drafts.blueprintPages = e.target.value; }, keydown: onEnterKey(buildSitemapFromList) }
        }),
        el('button', { className: 'pj-btn pj-primary', attrs: { type: 'button', 'data-action': 'build-sitemap' }, text: 'Build Sitemap', disabled: state.busy, on: { click: buildSitemapFromList } })
      ])
    ]);

    var curIaRationale = state.iaRationaleDraft !== null ? state.iaRationaleDraft : (r.iaRationale || '');
    var iaRationaleCard = el('details', { className: 'pj-card pj-trace-drawer', attrs: { 'data-section': 'ia-rationale' } }, [
      el('summary', { className: 'pj-trace-summary', text: 'Information architecture rationale & governance (optional)' }),
      el('p', { className: 'pj-muted', text: 'Explain why these pages, in this order, follow from your audiences, goals, and research findings.' }),
      el('textarea', {
        className: 'pj-input',
        attrs: { rows: '2', placeholder: todoHint(r.iaRationale || '') || 'Why this sitemap serves the audiences and goals', 'data-field': 'iaRationale' },
        value: curIaRationale,
        on: {
          focus: clearTodoOnFocus(function (v) { state.iaRationaleDraft = v; }),
          input: function (e) { state.iaRationaleDraft = e.target.value; },
          change: function (e) { state.iaRationaleDraft = e.target.value; }
        }
      }),
      el('button', {
        className: 'pj-btn pj-primary',
        attrs: { 'data-action': 'save-ia-rationale' },
        text: 'Save IA rationale',
        disabled: state.busy,
        on: { click: function () {
          var val = String(state.iaRationaleDraft !== null ? state.iaRationaleDraft : (r.iaRationale || '')).trim();
          if (!val) { state.error = { message: 'Enter an information architecture rationale before saving.', problems: [] }; return render(); }
          edit([{ op: 'set', path: ['research', 'iaRationale'], value: val }]).then(function (res) {
            if (res && res.status === 200) { state.iaRationaleDraft = null; state.notice = 'Information architecture rationale saved.'; render(); }
          });
        } }
      })
    ]);

    var navPages = pages.filter(function (p) { return p.inPrimaryNav; });
    var navPreview = el('div', { className: 'pj-subcard', attrs: { 'data-section': 'site-nav-preview' } }, [
      el('div', { className: 'pj-field-label', text: 'Site Navigation Preview (' + navPages.length + ' link' + (navPages.length === 1 ? '' : 's') + ')' }),
      navPages.length > 0
        ? el('div', { className: 'pj-row' }, navPages.map(function (p) {
            return el('span', { className: 'pj-badge pj-badge-ok', text: (p.title || p.id) + ' (' + p.path + ')' });
          }))
        : el('p', { className: 'pj-muted', text: 'No pages are included in primary navigation yet. Tick "Include in Navigation" on any page below.' })
    ]);

    var addPageCard = el('div', { className: 'pj-card', attrs: { 'data-section': 'structure-add-page' } }, [
      el('h3', { text: 'Site Structure — Add Page & Navigation' }),
      el('p', { className: 'pj-muted', text: 'Manage your site-wide sitemap and top navigation. Typing a page title automatically generates its URL slug.' }),
      navPreview,
      el('div', { className: 'pj-tok-grid' }, [
        el('label', { className: 'pj-field' }, [
          el('span', { className: 'pj-field-label', text: 'Page title (required)' }),
          el('input', {
            className: 'pj-input',
            attrs: { type: 'text', placeholder: 'e.g. Services or Wholesale', 'data-field': 'newPageTitle' },
            value: state.drafts.newPageTitle,
            on: {
              input: function (e) {
                state.drafts.newPageTitle = e.target.value;
                if (!state.drafts.newPagePathTouched) {
                  var autoPath = e.target.value.trim() ? '/' + slugify(e.target.value, 'page') : '';
                  state.drafts.newPagePath = autoPath;
                  var pathInput = qs('[data-field="newPagePath"]');
                  if (pathInput) pathInput.value = autoPath;
                }
              }
            }
          })
        ]),
        el('label', { className: 'pj-field' }, [
          el('span', { className: 'pj-field-label', text: 'URL slug (auto-generated)' }),
          el('input', {
            className: 'pj-input',
            attrs: { type: 'text', placeholder: 'e.g. /services', 'data-field': 'newPagePath' },
            value: state.drafts.newPagePath,
            on: {
              input: function (e) {
                state.drafts.newPagePath = e.target.value;
                state.drafts.newPagePathTouched = Boolean(e.target.value.trim());
              }
            }
          })
        ])
      ]),
      el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Purpose: what this page must achieve', 'data-field': 'newPagePurpose' }, value: state.drafts.newPagePurpose, on: { input: function (e) { state.drafts.newPagePurpose = e.target.value; } } }),
      el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Rationale: why this page belongs in the sitemap', 'data-field': 'newPageRationale' }, value: state.drafts.newPageRationale, on: { input: function (e) { state.drafts.newPageRationale = e.target.value; } } }),
      el('div', { className: 'pj-row' }, [
        el('button', {
          className: 'pj-chip' + (state.drafts.newPageInNav ? ' pj-chip-on' : ''),
          attrs: { type: 'button', 'aria-pressed': String(state.drafts.newPageInNav), 'data-action': 'toggle-new-page-nav' },
          text: (state.drafts.newPageInNav ? '\u2713 ' : '+ ') + 'Include in Navigation',
          on: { click: function () { state.drafts.newPageInNav = !state.drafts.newPageInNav; render(); } }
        }),
        el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'add-page' }, text: '+ Add page', disabled: state.busy, on: { click: addNewPage } })
      ])
    ]);

    var gapBits = [];
    if (r.gaps.unservedAudiences.length) gapBits.push('Unserved audiences: ' + r.gaps.unservedAudiences.join(', '));
    if (r.gaps.goalsWithoutSupport.length) gapBits.push('Unsupported goals: ' + r.gaps.goalsWithoutSupport.join(', '));
    if (r.gaps.uncitedFindings.length) gapBits.push('Uncited findings: ' + r.gaps.uncitedFindings.join(', '));
    if (r.gaps.pagesWithoutAudience.length) gapBits.push('Pages missing audience: ' + r.gaps.pagesWithoutAudience.join(', '));

    var sitemapKids = [
      el('h3', { text: 'Page Structure — Layouts, Sections & Navigation' }),
      el('p', { className: 'pj-muted', text: 'Each page has its own section layout. Apply a layout preset, drag sections (\u22EE\u22EE) to reorder, or toggle whether the page appears in Site Navigation.' })
    ];
    if (gapBits.length > 0) {
      sitemapKids.push(el('div', { className: 'pj-hint', attrs: { 'data-structure-gaps': 'true' }, text: 'Open traceability gaps \u2014 ' + gapBits.join(' \u00B7 ') }));
    }

    pages.forEach(function (page, pIdx) {
      var d = state.pageDrafts[page.id] || {};
      var curTitle = 'title' in d ? d.title : (page.title || '');
      var curPurpose = 'purpose' in d ? d.purpose : (page.purpose || '');
      var curRationale = 'rationale' in d ? d.rationale : (page.rationale || '');
      var secs = page.sections || [];
      var chosenType = state.addSectionChoice[page.id] || (catalog[0] && catalog[0].type) || 'feature-grid';

      var secRows = secs.map(function (sec, sIdx) {
        return el('div', {
          className: 'pj-sec-row',
          attrs: { 'data-structure-section': sec.id, draggable: 'true' },
          on: {
            dragstart: function (e) {
              state.dragSection = { pageId: page.id, fromIdx: sIdx, sectionId: sec.id };
              e.currentTarget.classList.add('pj-dragging');
              if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', sec.id); }
            },
            dragover: function (e) {
              if (!state.dragSection || state.dragSection.pageId !== page.id) return;
              e.preventDefault();
              e.currentTarget.classList.add('pj-drag-over');
            },
            dragleave: function (e) {
              e.currentTarget.classList.remove('pj-drag-over');
            },
            drop: function (e) {
              e.preventDefault();
              e.currentTarget.classList.remove('pj-drag-over');
              var drag = state.dragSection;
              state.dragSection = null;
              if (!drag || drag.pageId !== page.id || drag.fromIdx === sIdx) return;
              moveSection(page.id, drag.fromIdx, sIdx, state.selectedSection && state.selectedSection.sectionId === drag.sectionId ? drag.sectionId : null);
            },
            dragend: function (e) {
              state.dragSection = null;
              e.currentTarget.classList.remove('pj-dragging');
            }
          }
        }, [
          el('div', { className: 'pj-sec-info' }, [
            el('span', { className: 'pj-drag-handle', attrs: { title: 'Drag to reorder' }, text: '\u22EE\u22EE ' }),
            el('strong', { text: sec.componentType }),
            el('span', { className: 'pj-muted', text: '  ' + (sec.headline || sec.id) })
          ]),
          el('div', { className: 'pj-row' }, [
            el('button', { className: 'pj-btn', attrs: { 'data-action': 'edit-section', 'data-section-id': sec.id }, text: 'Edit', disabled: state.busy, on: { click: function () { selectSection(sec.id); } } }),
            el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-up', 'data-section-id': sec.id }, text: '\u2191', disabled: state.busy || sIdx === 0, on: { click: function () { moveSection(page.id, sIdx, sIdx - 1, state.selectedSection && state.selectedSection.sectionId === sec.id ? sec.id : null); } } }),
            el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-down', 'data-section-id': sec.id }, text: '\u2193', disabled: state.busy || sIdx === secs.length - 1, on: { click: function () { moveSection(page.id, sIdx, sIdx + 1, state.selectedSection && state.selectedSection.sectionId === sec.id ? sec.id : null); } } }),
            el('button', { className: 'pj-btn', attrs: { 'data-action': 'remove-section', 'data-section-id': sec.id }, text: 'Remove', disabled: state.busy || secs.length <= 1, on: { click: function () { removeSection(page.id, sec.id); } } })
          ])
        ]);
      });

      var presetBar = el('div', { className: 'pj-row' }, [
        el('span', { className: 'pj-muted', text: 'Quick layout presets:' })
      ].concat(PAGE_PRESETS.map(function (preset) {
        return el('button', {
          className: 'pj-chip',
          attrs: { type: 'button', 'data-action': 'apply-preset', 'data-preset': preset.id, 'data-page-id': page.id },
          text: '+ ' + preset.label,
          disabled: state.busy,
          on: { click: function () { applyPagePreset(page, preset); } }
        });
      })));

      var isPageExpanded = state.expandedStructurePageId === page.id;
      var togglePageExpand = function () {
        state.expandedStructurePageId = isPageExpanded ? null : page.id;
        try {
          if (state.expandedStructurePageId) win.sessionStorage.setItem('sitespec_studio_page', state.expandedStructurePageId);
          else win.sessionStorage.removeItem('sitespec_studio_page');
        } catch (_) {}
        render();
      };
      var pickerOpen = Boolean(state.openAddForms['sec-' + page.id]);
      sitemapKids.push(el('div', { className: 'pj-subcard' + (isPageExpanded ? '' : ' pj-collapsed'), attrs: { 'data-structure-page': page.id } }, [
        el('div', { className: 'pj-live-head', attrs: { style: 'cursor:pointer' }, on: { click: function (e) { if (e.target && e.target.closest && e.target.closest('button')) return; togglePageExpand(); } } }, [
          el('strong', { text: (page.title || page.id) + '  (' + page.path + ')' }),
          page.isHome ? el('span', { className: 'pj-pill pj-pill-ok', text: 'Home' }) : null,
          page.inPrimaryNav ? el('span', { className: 'pj-pill pj-pill-draft', text: 'In Navigation' }) : null,
          el('span', { className: 'pj-muted', text: secs.length + ' section' + (secs.length === 1 ? '' : 's') }),
          el('button', { className: 'pj-collapse-btn', attrs: { type: 'button', 'data-action': 'toggle-page-expand', 'data-page-id': page.id }, text: isPageExpanded ? 'Collapse' : 'Edit page', on: { click: togglePageExpand } })
        ]),
        el('div', { className: 'pj-row' }, [
          el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-page-up', 'data-page-id': page.id }, text: '\u2191 Page up', disabled: state.busy || pIdx === 0, on: { click: function () { movePage(pIdx, pIdx - 1); } } }),
          el('button', { className: 'pj-btn', attrs: { 'data-action': 'move-page-down', 'data-page-id': page.id }, text: '\u2193 Page down', disabled: state.busy || pIdx === pages.length - 1, on: { click: function () { movePage(pIdx, pIdx + 1); } } }),
          el('button', { className: 'pj-btn', attrs: { 'data-action': 'toggle-page-nav', 'data-page-id': page.id }, text: page.inPrimaryNav ? 'Hide from nav' : 'Show in nav', disabled: state.busy, on: { click: function () { togglePageNav(page); } } }),
          el('button', { className: 'pj-btn', attrs: { 'data-action': 'remove-page', 'data-page-id': page.id }, text: 'Remove page', disabled: state.busy || page.isHome || pages.length <= 1, on: { click: function () { removePageById(page); } } })
        ]),
        el('div', { className: 'pj-tok-grid' }, [
          el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Page title', 'data-page-title': page.id }, value: curTitle, on: { focus: clearTodoOnFocus(function (v) { (state.pageDrafts[page.id] = state.pageDrafts[page.id] || {}).title = v; }), input: function (e) { (state.pageDrafts[page.id] = state.pageDrafts[page.id] || {}).title = e.target.value; }, change: function (e) { (state.pageDrafts[page.id] = state.pageDrafts[page.id] || {}).title = e.target.value; }, keydown: onEnterKey(function () { savePageMeta(page); }) } }),
          el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Purpose', 'data-page-purpose': page.id }, value: curPurpose, on: { focus: clearTodoOnFocus(function (v) { (state.pageDrafts[page.id] = state.pageDrafts[page.id] || {}).purpose = v; }), input: function (e) { (state.pageDrafts[page.id] = state.pageDrafts[page.id] || {}).purpose = e.target.value; }, change: function (e) { (state.pageDrafts[page.id] = state.pageDrafts[page.id] || {}).purpose = e.target.value; }, keydown: onEnterKey(function () { savePageMeta(page); }) } }),
          el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Rationale', 'data-page-rationale': page.id }, value: curRationale, on: { focus: clearTodoOnFocus(function (v) { (state.pageDrafts[page.id] = state.pageDrafts[page.id] || {}).rationale = v; }), input: function (e) { (state.pageDrafts[page.id] = state.pageDrafts[page.id] || {}).rationale = e.target.value; }, change: function (e) { (state.pageDrafts[page.id] = state.pageDrafts[page.id] || {}).rationale = e.target.value; }, keydown: onEnterKey(function () { savePageMeta(page); }) } })
        ]),
        el('button', { className: 'pj-btn', attrs: { 'data-action': 'save-page-meta', 'data-page-id': page.id }, text: 'Save page details', disabled: state.busy, on: { click: function () { savePageMeta(page); } } }),
        el('details', { className: 'pj-trace-drawer' }, [
          el('summary', { className: 'pj-trace-summary', text: 'Traceability: Audiences, Goals & Research findings (optional)' }),
          el('div', { className: 'pj-field-label', text: 'Audiences served' }),
          el('div', { className: 'pj-row' }, audiences.map(function (aud) {
            var active = (page.audienceIds || []).indexOf(aud.id) !== -1;
            return el('button', {
              className: 'pj-chip' + (active ? ' pj-chip-on' : ''),
              attrs: { 'aria-pressed': String(active), 'data-link-kind': 'audience', 'data-link-page': page.id, 'data-link-id': aud.id },
              text: (active ? '\u2713 ' : '+ ') + friendlyTitle(aud.name, aud.id, 40),
              disabled: state.busy,
              on: { click: function () { togglePageLink(page, 'audienceIds', aud.id); } }
            });
          })),
          el('div', { className: 'pj-field-label', text: 'Goals supported' }),
          el('div', { className: 'pj-row' }, goals.map(function (g) {
            var active = (page.goalIds || []).indexOf(g.id) !== -1;
            return el('button', {
              className: 'pj-chip' + (active ? ' pj-chip-on' : ''),
              attrs: { 'aria-pressed': String(active), 'data-link-kind': 'goal', 'data-link-page': page.id, 'data-link-id': g.id },
              text: (active ? '\u2713 ' : '+ ') + friendlyTitle(g.name, g.id, 40),
              disabled: state.busy,
              on: { click: function () { togglePageLink(page, 'goalIds', g.id); } }
            });
          })),
          el('div', { className: 'pj-field-label', text: 'Research findings cited' }),
          el('div', { className: 'pj-row' }, findings.map(function (f) {
            var active = (page.evidenceIds || []).indexOf(f.id) !== -1;
            var label = friendlyTitle(f.statement, f.id, 48);
            return el('button', {
              className: 'pj-chip' + (active ? ' pj-chip-on' : ''),
              attrs: { 'aria-pressed': String(active), 'data-link-kind': 'finding', 'data-link-page': page.id, 'data-link-id': f.id },
              text: (active ? '\u2713 ' : '+ ') + label,
              disabled: state.busy,
              on: { click: function () { togglePageLink(page, 'evidenceIds', f.id); } }
            });
          }))
        ]),
        el('div', { className: 'pj-field-label', text: 'Page layout & sections (' + secs.length + ') — drag \u22EE\u22EE to reorder' }),
        presetBar
      ].concat(secRows).concat([
        el('div', { className: 'pj-row' }, [
          el('button', {
            className: 'pj-btn pj-primary',
            attrs: { type: 'button', 'data-action': 'toggle-add-section-picker', 'data-page-id': page.id },
            text: pickerOpen ? 'Close section picker' : '+ Add section',
            disabled: state.busy,
            on: { click: function () { state.openAddForms['sec-' + page.id] = !pickerOpen; render(); } }
          })
        ]),
        pickerOpen ? el('div', { className: 'pj-subcard pj-section-picker', attrs: { 'data-section-picker': page.id } }, [
          el('div', { className: 'pj-field-label', text: 'Choose a section to add to ' + (page.title || page.id) }),
          el('div', { className: 'pj-row' }, catalog.map(function (c) {
            return el('button', {
              className: 'pj-chip',
              attrs: { type: 'button', 'data-action': 'add-section', 'data-page-id': page.id, 'data-section-type': c.type },
              text: '+ ' + c.label,
              disabled: state.busy,
              on: { click: function () { state.openAddForms['sec-' + page.id] = false; addSection(page.id, c.type); } }
            });
          }))
        ]) : null
      ])));
    });

    return [blueprintCard, addPageCard, el('div', { className: 'pj-card', attrs: { 'data-section': 'structure-sitemap' } }, sitemapKids), iaRationaleCard, renderStructureAssistant()];
  }

  // ---------------------------------------------------------------- design tokens

  function renderDesignTokens() {
    var d = state.project && state.project.design;
    if (!d) return null;
    var val = function (key) {
      if (key in state.designDraft) return state.designDraft[key];
      if (key === 'personality') return (d.personality || []).join(', ');
      return d[key] || '';
    };
    var setDraft = function (key) { return function (e) { state.designDraft[key] = e.target.value; }; };
    var setDraftLive = function (key) { return function (e) { state.designDraft[key] = e.target.value; render(); }; };
    var DESIGN_PRESETS = [
      { id: 'editorial', label: 'Warm Editorial', vals: { backgroundPrimary: '#faf7f2', textPrimary: '#1c1917', actionPrimary: '#9a3412', actionSecondary: '#b45309', headingFont: 'Fraunces', bodyFont: 'Plus Jakarta Sans', surfaceStyle: 'bordered', cornerStyle: 'rounded', visualDensity: 'spacious', radiusLg: '12px' } },
      { id: 'saas', label: 'Modern SaaS', vals: { backgroundPrimary: '#ffffff', textPrimary: '#0f172a', actionPrimary: '#4f46e5', actionSecondary: '#0ea5e9', headingFont: 'Plus Jakarta Sans', bodyFont: 'Inter', surfaceStyle: 'subtle-elevation', cornerStyle: 'rounded', visualDensity: 'balanced', radiusLg: '12px' } },
      { id: 'craft', label: 'Earthy Craft', vals: { backgroundPrimary: '#f5f2eb', textPrimary: '#23201b', actionPrimary: '#2f5233', actionSecondary: '#8c5a3c', headingFont: 'DM Serif Display', bodyFont: 'DM Sans', surfaceStyle: 'bordered', cornerStyle: 'sharp', visualDensity: 'spacious', radiusLg: '4px' } },
      { id: 'mono', label: 'Crisp Monochrome', vals: { backgroundPrimary: '#ffffff', textPrimary: '#111111', actionPrimary: '#111111', actionSecondary: '#52525b', headingFont: 'Space Grotesk', bodyFont: 'Inter', surfaceStyle: 'flat', cornerStyle: 'sharp', visualDensity: 'compact', radiusLg: '2px' } }
    ];
    var field = function (label, key, placeholder) {
      return el('div', { className: 'pj-tok-field' }, [
        el('label', { className: 'pj-field-label', text: label }),
        el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: placeholder || '', 'data-design-field': key }, value: val(key), on: { input: setDraft(key), change: setDraftLive(key) } })
      ]);
    };
    var colorField = function (label, key, placeholder) {
      var currentHex = val(key);
      return el('div', { className: 'pj-tok-field' }, [
        el('label', { className: 'pj-field-label', text: label }),
        el('div', { className: 'pj-color-row' }, [
          el('input', {
            className: 'pj-color-swatch',
            attrs: { type: 'color', 'aria-label': label + ' picker', 'data-design-swatch': key },
            value: hexOrFallback(currentHex, placeholder),
            on: {
              input: function (e) {
                state.designDraft[key] = e.target.value;
                var txt = qs('[data-design-field="' + key + '"]');
                if (txt) txt.value = e.target.value;
                var prev = qs('[data-design-preview]');
                if (prev) {
                  if (key === 'backgroundPrimary') prev.style.background = e.target.value;
                  if (key === 'textPrimary') prev.style.color = e.target.value;
                }
              },
              change: function (e) {
                state.designDraft[key] = e.target.value;
                var mainEl = qs('.pj-main');
                var prevScroll = mainEl ? mainEl.scrollTop : 0;
                render();
                var nextMain = qs('.pj-main');
                if (nextMain) nextMain.scrollTop = prevScroll;
              }
            }
          }),
          el('input', {
            className: 'pj-input',
            attrs: { type: 'text', placeholder: placeholder || '', 'data-design-field': key },
            value: currentHex,
            on: { input: setDraft(key), change: setDraftLive(key) }
          })
        ])
      ]);
    };
    var selectField = function (label, key, options) {
      return el('div', { className: 'pj-tok-field' }, [
        el('label', { className: 'pj-field-label', text: label }),
        makeSelect(options, val(key), { 'data-design-field': key }, setDraftLive(key))
      ]);
    };
    var liveRatio = hexContrast(val('textPrimary'), val('backgroundPrimary')) || d.contrastRatio;
    var contrastOk = liveRatio >= 4.5;

    var bgHex = hexOrFallback(val('backgroundPrimary'), '#ffffff');
    var txtHex = hexOrFallback(val('textPrimary'), '#111827');
    var priHex = hexOrFallback(val('actionPrimary'), '#1e3a8a');
    var secHex = hexOrFallback(val('actionSecondary'), '#0284c7');
    var onPri = readableTextOnHex(priHex);
    var rad = val('cornerStyle') === 'sharp' ? '2px' : (val('cornerStyle') === 'pill' ? '20px' : (val('radiusLg') || '12px'));
    var pad = val('visualDensity') === 'compact' ? '1rem' : (val('visualDensity') === 'spacious' ? '1.75rem' : '1.35rem');
    var cardShadow = val('surfaceStyle') === 'subtle-elevation' ? '0 8px 24px rgba(0,0,0,.10)' : 'none';
    var cardBorder = val('surfaceStyle') === 'bordered' ? '1px solid rgba(128,128,128,.35)' : (val('surfaceStyle') === 'glass' ? '1px solid rgba(255,255,255,.35)' : '1px solid rgba(128,128,128,.14)');
    var isMobilePrev = state.designPreviewMode === 'mobile';
    var siteBrand = (state.project && state.project.brief && state.project.brief.siteName) || 'Your Brand';

    var previewBox = el('div', {
      className: 'pj-design-preview-frame',
      attrs: {
        'data-design-preview': state.designPreviewMode,
        style: 'background:' + bgHex + ';color:' + txtHex + ';font-family:' + (val('bodyFont') || 'Inter') + ',sans-serif;border-radius:' + rad + ';padding:' + pad + ';max-width:' + (isMobilePrev ? '375px' : '100%') + ';margin:' + (isMobilePrev ? '0 auto' : '0') + ';border:1px solid rgba(128,128,128,.25);transition:all .2s ease'
      }
    }, [
      el('div', { attrs: { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;padding-bottom:.65rem;border-bottom:1px solid rgba(128,128,128,.2)' } }, [
        el('strong', { attrs: { style: 'font-family:' + (val('headingFont') || 'Plus Jakarta Sans') + ',sans-serif;font-size:1rem' }, text: siteBrand }),
        el('span', { attrs: { style: 'font-size:.8rem;opacity:.75' }, text: isMobilePrev ? '☰ Menu' : 'Home  ·  About  ·  Contact' })
      ]),
      el('h4', { attrs: { style: 'font-family:' + (val('headingFont') || 'Plus Jakarta Sans') + ',sans-serif;font-size:' + (isMobilePrev ? '1.35rem' : '1.65rem') + ';line-height:1.2;margin:0 0 .5rem' }, text: 'Live design token preview' }),
      el('p', { attrs: { style: 'margin:0 0 1rem;opacity:.85;font-size:.92rem;line-height:1.5' }, text: 'Typography, contrast, surface elevation, corner radius, and button styles update in real time.' }),
      el('div', { attrs: { style: 'display:flex;gap:.55rem;flex-wrap:wrap;margin-bottom:1.1rem' } }, [
        el('span', { attrs: { style: 'display:inline-block;padding:.5rem 1rem;background:' + priHex + ';color:' + onPri + ';border-radius:' + rad + ';font-weight:600;font-size:.875rem' }, text: 'Primary CTA' }),
        el('span', { attrs: { style: 'display:inline-block;padding:.5rem 1rem;border:1.5px solid ' + secHex + ';color:' + secHex + ';border-radius:' + rad + ';font-weight:600;font-size:.875rem' }, text: 'Secondary CTA' })
      ]),
      el('div', { attrs: { style: 'display:grid;grid-template-columns:' + (isMobilePrev ? '1fr' : '1fr 1fr') + ';gap:.75rem' } }, [
        el('div', { attrs: { style: 'padding:.85rem;border-radius:' + rad + ';border:' + cardBorder + ';box-shadow:' + cardShadow + ';background:rgba(128,128,128,.05)' } }, [
          el('strong', { attrs: { style: 'display:block;margin-bottom:.25rem;font-family:' + (val('headingFont') || 'Plus Jakarta Sans') + ',sans-serif' }, text: 'Surface & Elevation' }),
          el('span', { attrs: { style: 'font-size:.82rem;opacity:.8' }, text: val('surfaceStyle') + ' · ' + val('cornerStyle') + ' · ' + val('visualDensity') })
        ]),
        el('div', { attrs: { style: 'padding:.85rem;border-radius:' + rad + ';border:' + cardBorder + ';box-shadow:' + cardShadow + ';background:rgba(128,128,128,.05)' } }, [
          el('strong', { attrs: { style: 'display:block;margin-bottom:.25rem;font-family:' + (val('headingFont') || 'Plus Jakarta Sans') + ',sans-serif' }, text: 'Typography Pairing' }),
          el('span', { attrs: { style: 'font-size:.82rem;opacity:.8' }, text: (val('headingFont') || 'Heading') + ' + ' + (val('bodyFont') || 'Body') })
        ])
      ])
    ]);

    return el('div', { className: 'pj-card', attrs: { 'data-section': 'design-tokens' } }, [
      el('div', { className: 'pj-live-head' }, [
        el('h3', { text: 'Design tokens & live style preview' }),
        el('span', { className: 'pj-pill ' + (contrastOk ? 'pj-pill-ok' : 'pj-pill-warn'), attrs: { 'data-contrast': String(liveRatio) }, text: 'WCAG contrast ' + liveRatio + ':1' }),
        el('div', { className: 'pj-row' }, [
          el('button', { className: 'pj-chip' + (!isMobilePrev ? ' pj-chip-on' : ''), attrs: { type: 'button', 'data-action': 'preview-desktop' }, text: 'Desktop', on: { click: function () { state.designPreviewMode = 'desktop'; render(); } } }),
          el('button', { className: 'pj-chip' + (isMobilePrev ? ' pj-chip-on' : ''), attrs: { type: 'button', 'data-action': 'preview-mobile' }, text: 'Mobile (375px)', on: { click: function () { state.designPreviewMode = 'mobile'; render(); } } })
        ])
      ]),
      el('p', { className: 'pj-muted', text: 'Shape brand personality, density, surface/elevation, corner style, semantic colours, and typography. Preview updates live for Desktop and Mobile.' }),
      el('div', { className: 'pj-row' }, [
        el('span', { className: 'pj-muted', text: 'Quick style presets:' })
      ].concat(DESIGN_PRESETS.map(function (p) {
        return el('button', {
          className: 'pj-chip',
          attrs: { type: 'button', 'data-action': 'design-preset', 'data-preset': p.id },
          text: p.label,
          on: { click: function () { Object.assign(state.designDraft, p.vals); render(); } }
        });
      }))),
      previewBox,
      el('div', { className: 'pj-tok-grid' }, [
        field('Brand personality (comma-separated)', 'personality', 'clear, direct, calm'),
        selectField('Visual density', 'visualDensity', DENSITY_OPTIONS),
        selectField('Surface & elevation style', 'surfaceStyle', SURFACE_OPTIONS),
        selectField('Corner & border style', 'cornerStyle', CORNER_OPTIONS),
        colorField('Primary action colour', 'actionPrimary', '#1e3a8a'),
        colorField('Secondary action colour', 'actionSecondary', '#0284c7'),
        colorField('Page background', 'backgroundPrimary', '#ffffff'),
        colorField('Primary text colour', 'textPrimary', '#111827'),
        field('Heading font', 'headingFont', 'Plus Jakarta Sans'),
        field('Body font', 'bodyFont', 'Inter'),
        field('Card corner radius (lg)', 'radiusLg', '12px')
      ]),
      el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'save-design' }, text: 'Save design tokens', disabled: state.busy, on: { click: saveDesignTokens } })
    ]);
  }

  // ---------------------------------------------------------------- build outline

  function saveClientContent(pageId, rawContent, notes) {
    state.busy = true;
    state.error = null;
    render();
    return api('POST', '/api/studio/project/client-content', {
      pageId: pageId,
      rawContent: rawContent,
      notes: notes
    }).then(function (res) {
      state.busy = false;
      if (res.status === 200 && res.json && res.json.project) {
        state.project = res.json.project;
        delete state.clientContentDrafts[pageId];
        delete state.clientContentNotesDrafts[pageId];
        state.notice = 'Saved client content for ' + pageId + '.';
      } else {
        state.error = (res.json && res.json.error) || 'Could not save client content.';
      }
      render();
      return res;
    });
  }

  function synthesizeCompleteSite() {
    state.busy = true;
    state.error = null;
    state.synthesisNotice = null;
    render();
    return api('POST', '/api/studio/project/synthesize-site', {
      apply: true,
      generate: true
    }).then(function (res) {
      state.busy = false;
      if (res.status === 200 && res.json && res.json.project) {
        state.project = res.json.project;
        var pages = (res.json.synthesis && res.json.synthesis.pages) || [];
        var totalSections = pages.reduce(function (sum, p) { return sum + ((p.sections && p.sections.length) || 0); }, 0);
        state.synthesisNotice = 'SiteSpec generated ' + totalSections + ' sections across ' + pages.length + ' page' + (pages.length === 1 ? '' : 's') + ' from your supplied content and compiled the site.';
        state.notice = state.synthesisNotice;
      } else {
        state.error = (res.json && res.json.error) || 'Could not synthesize website.';
      }
      render();
      return res;
    });
  }

  function renderClientContentIntake() {
    var cc = state.project && state.project.clientContent;
    if (!cc || !Array.isArray(cc.pages)) {
      return el('div', { className: 'pj-card', attrs: { 'data-section': 'client-content-intake' } }, [
        el('div', { className: 'pj-card-head' }, [
          el('h3', { className: 'pj-h', text: 'Client page content (required)' })
        ]),
        el('p', { className: 'pj-muted', text: 'Add at least one page in Structure before supplying client content.' })
      ]);
    }
    var rows = cc.pages.map(function (p) {
      var curContent = p.pageId in state.clientContentDrafts ? state.clientContentDrafts[p.pageId] : (p.rawContent || '');
      var curNotes = p.pageId in state.clientContentNotesDrafts ? state.clientContentNotesDrafts[p.pageId] : (p.notes || '');
      var badgeClass = p.status === 'ready' ? 'pj-badge pj-badge-ok' : 'pj-badge pj-badge-warn';
      var badgeText = p.status === 'ready' ? '\u2713 Ready (' + p.wordCount + ' words)' : (p.status === 'missing' ? 'Missing content' : p.status === 'too_short' ? 'Too short' : 'Remove placeholders');
      return el('div', { className: 'pj-subcard', attrs: { 'data-client-content-page': p.pageId } }, [
        el('div', { className: 'pj-live-head' }, [
          el('strong', { text: p.pageTitle + ' (' + p.pagePath + ')' }),
          el('span', { className: badgeClass, attrs: { 'data-client-content-status': p.pageId }, text: badgeText })
        ]),
        el('p', { className: 'pj-muted', text: p.message }),
        el('label', { className: 'pj-field' }, [
          el('span', { className: 'pj-field-label', text: 'Page copy (Markdown or plain text — headings, bullets, FAQs, and paragraphs)' }),
          el('textarea', {
            className: 'pj-textarea',
            attrs: {
              rows: '6',
              placeholder: '# Page Headline\nPaste the client\'s real copy for ' + p.pageTitle + ' here...',
              'data-client-content-input': p.pageId
            },
            value: curContent,
            on: {
              input: function (e) { state.clientContentDrafts[p.pageId] = e.target.value; },
              change: function (e) { state.clientContentDrafts[p.pageId] = e.target.value; }
            }
          })
        ]),
        el('label', { className: 'pj-field' }, [
          el('span', { className: 'pj-field-label', text: 'Optional notes / CTA emphasis for this page' }),
          el('input', {
            className: 'pj-input',
            attrs: {
              type: 'text',
              placeholder: 'e.g. Emphasize cold-chain compliance and link to Contact',
              'data-client-content-notes': p.pageId
            },
            value: curNotes,
            on: {
              input: function (e) { state.clientContentNotesDrafts[p.pageId] = e.target.value; },
              change: function (e) { state.clientContentNotesDrafts[p.pageId] = e.target.value; }
            }
          })
        ]),
        el('div', { className: 'pj-actions' }, [
          el('button', {
            className: 'pj-btn pj-primary',
            attrs: { type: 'button', 'data-action': 'save-client-content', 'data-page-id': p.pageId },
            text: 'Save page content',
            disabled: state.busy,
            on: {
              click: function () {
                var raw = p.pageId in state.clientContentDrafts ? state.clientContentDrafts[p.pageId] : (p.rawContent || '');
                var notes = p.pageId in state.clientContentNotesDrafts ? state.clientContentNotesDrafts[p.pageId] : (p.notes || '');
                saveClientContent(p.pageId, raw, notes);
              }
            }
          })
        ])
      ]);
    });

    var synthKids = [
      el('button', {
        className: 'pj-btn pj-primary',
        attrs: { type: 'button', 'data-action': 'synthesize-complete-site' },
        text: 'Synthesize & Build Complete Site',
        disabled: state.busy || !cc.allReady,
        on: { click: synthesizeCompleteSite }
      }),
      el('span', {
        className: 'pj-muted',
        text: cc.allReady
          ? 'All ' + cc.totalPages + ' pages have client content supplied. SiteSpec is ready to generate your website.'
          : cc.readyCount + ' of ' + cc.totalPages + ' pages ready. Supply content for every page to unlock full-site generation.'
      })
    ];

    var cardKids = [
      el('div', { className: 'pj-card-head' }, [
        el('h3', { className: 'pj-h', text: 'Client page content (required)' }),
        el('span', { className: 'pj-pill ' + (cc.allReady ? 'pj-pill-ok' : 'pj-pill-warn'), text: cc.readyCount + ' / ' + cc.totalPages + ' pages ready' })
      ]),
      el('p', { className: 'pj-muted', text: 'Supply the client\'s real copy for every page below. Once all pages are ready, click Synthesize & Build Complete Site and SiteSpec will map your content into canonical sections and compile the website.' })
    ].concat(rows);

    if (state.synthesisNotice) {
      cardKids.push(el('p', { className: 'pj-notice', attrs: { 'data-synthesis-notice': '1' }, text: state.synthesisNotice }));
    }
    cardKids.push(el('div', { className: 'pj-actions' }, synthKids));

    return el('div', { className: 'pj-card', attrs: { 'data-section': 'client-content-intake' } }, cardKids);
  }

  function renderPagesOutline() {
    var pages = (state.project && state.project.research && state.project.research.pages) || [];
    if (pages.length === 0) return null;
    var catalog = (state.project && state.project.sectionCatalog) || [];
    var catalogOpts = catalog.map(function (c) { return [c.type, c.label]; });
    var kids = [
      el('h3', { text: 'Pages & sections' }),
      el('p', { className: 'pj-muted', text: 'Edit any section\u2019s text (including list items and CTA links), add canonical sections, reorder sections, or remove sections directly from here.' })
    ];
    pages.forEach(function (page) {
      var secs = page.sections || [];
      var chosenType = state.addSectionChoice[page.id] || (catalog[0] && catalog[0].type) || 'feature-grid';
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
      var seoDraft = state.pageSeoDrafts[page.id] || {};
      state.pageSeoDrafts[page.id] = seoDraft;
      var curSeoTitle = 'title' in seoDraft ? seoDraft.title : (page.seoTitle || '');
      var curSeoDesc = 'description' in seoDraft ? seoDraft.description : (page.seoDescription || '');
      var descLen = curSeoDesc.trim().length;
      var descOk = !isTodoText(curSeoDesc) && descLen >= 50 && descLen <= 160;
      var savePageSeo = function () {
        var nextTitle = ('title' in seoDraft ? seoDraft.title : (page.seoTitle || '')).trim();
        var nextDesc = ('description' in seoDraft ? seoDraft.description : (page.seoDescription || '')).trim();
        var ops = [];
        if (nextTitle && nextTitle !== page.seoTitle) ops.push({ op: 'set', path: ['pages', { id: page.id }, 'seo', 'title'], value: nextTitle });
        if (nextDesc && nextDesc !== page.seoDescription) ops.push({ op: 'set', path: ['pages', { id: page.id }, 'seo', 'description'], value: nextDesc });
        if (ops.length === 0) return;
        edit(ops).then(function (res) {
          if (res && res.status === 200) {
            delete state.pageSeoDrafts[page.id];
            state.notice = 'Saved SEO metadata for ' + (page.title || page.id) + '.';
            render();
          }
        });
      };

      kids.push(el('div', { className: 'pj-page-group', attrs: { 'data-outline-page': page.id } }, [
        el('div', { className: 'pj-page-head' }, [
          el('strong', { text: page.title || page.id }),
          el('span', { className: 'pj-muted', text: '  ' + page.path })
        ]),
        el('div', { className: 'pj-subcard', attrs: { 'data-page-seo': page.id } }, [
          el('div', { className: 'pj-live-head' }, [
            el('strong', { text: 'Page SEO metadata' }),
            el('span', { className: 'pj-pill ' + (descOk ? 'pj-pill-ok' : 'pj-pill-warn'), attrs: { 'data-seo-len': page.id }, text: descLen + ' chars (50\u2013160 recommended)' })
          ]),
          el('div', { className: 'pj-tok-grid' }, [
            el('div', { className: 'pj-tok-field' }, [
              el('label', { className: 'pj-field-label', text: 'SEO title' }),
              el('input', {
                className: 'pj-input',
                attrs: { type: 'text', placeholder: todoHint(page.seoTitle || '') || 'Page title | Brand', 'data-page-seo-title': page.id },
                value: curSeoTitle,
                on: {
                  focus: clearTodoOnFocus(function (v) { seoDraft.title = v; }),
                  input: function (e) { seoDraft.title = e.target.value; },
                  change: function (e) { seoDraft.title = e.target.value; },
                  keydown: onEnterKey(savePageSeo)
                }
              })
            ]),
            el('div', { className: 'pj-tok-field' }, [
              el('label', { className: 'pj-field-label', text: 'SEO meta description (50\u2013160 chars)' }),
              el('textarea', {
                className: 'pj-input',
                attrs: { rows: '2', placeholder: todoHint(page.seoDescription || '') || 'Write a 50-160 character search summary for this page', 'data-page-seo-desc': page.id },
                value: curSeoDesc,
                on: {
                  focus: clearTodoOnFocus(function (v) { seoDraft.description = v; }),
                  input: function (e) { seoDraft.description = e.target.value; },
                  change: function (e) { seoDraft.description = e.target.value; }
                }
              })
            ])
          ]),
          el('button', { className: 'pj-btn', attrs: { 'data-action': 'save-page-seo', 'data-page-id': page.id }, text: 'Save page SEO', disabled: state.busy, on: { click: savePageSeo } })
        ])
      ].concat(secNodes).concat([
        el('div', { className: 'pj-row' }, [
          makeSelect(catalogOpts, chosenType, { 'data-outline-add-select': page.id }, function (e) { state.addSectionChoice[page.id] = e.target.value; }),
          el('button', { className: 'pj-btn', attrs: { 'data-action': 'outline-add-section', 'data-page-id': page.id }, text: '+ Add section', disabled: state.busy, on: { click: function () { addSection(page.id, state.addSectionChoice[page.id] || chosenType); } } })
        ])
      ])));
    });
    return el('div', { className: 'pj-card', attrs: { 'data-section': 'pages-outline' } }, kids);
  }

  // ---------------------------------------------------------------- content model & assets editors (042)

  function renderContentModelEditor() {
    var cm = state.project && state.project.contentModel;
    var types = (cm && cm.contentTypes) || [];
    var kids = [
      el('div', { className: 'pj-live-head' }, [
        el('h3', { text: 'Content collections & entries' }),
        el('span', { className: 'pj-pill pj-pill-draft', text: types.length + ' collection' + (types.length === 1 ? '' : 's') })
      ]),
      el('p', { className: 'pj-muted', text: 'Define structured content collections (like Testimonials, Case Studies, or Team Members) and author real sample entries. These collections sync directly with your headless CMS in CMS Sync & Drift.' })
    ];

    types.forEach(function (ct) {
      var nf = state.newFieldDrafts[ct.id] || { label: '', type: 'shortText', required: false };
      state.newFieldDrafts[ct.id] = nf;

      var fieldRows = (ct.fields || []).map(function (f) {
        var badges = [f.type];
        if (f.required) badges.push('required');
        if (f.isIdentifier) badges.push('identifier');
        return el('div', { className: 'pj-sec-row', attrs: { 'data-cm-field': ct.id + ':' + f.id } }, [
          el('div', { className: 'pj-sec-info' }, [
            el('strong', { text: f.label }),
            el('span', { className: 'pj-muted', text: '  (' + f.id + ' \u00B7 ' + badges.join(' \u00B7 ') + ')' })
          ]),
          el('button', {
            className: 'pj-btn',
            attrs: { 'data-action': 'remove-cm-field', 'data-ct-id': ct.id, 'data-field-id': f.id },
            text: 'Remove',
            disabled: state.busy || f.isIdentifier || f.isSlug || (ct.fields || []).length <= 1,
            on: { click: function () {
              postAction('/api/studio/project/content-types/fields/remove', { contentTypeId: ct.id, fieldId: f.id }, 'Removed field "' + f.label + '".');
            } }
          })
        ]);
      });

      var addFieldRow = el('div', { className: 'pj-row', attrs: { 'data-cm-add-field': ct.id } }, [
        el('input', {
          className: 'pj-input',
          attrs: { type: 'text', placeholder: 'New field label (e.g. Company)', 'data-cm-new-field-label': ct.id },
          value: nf.label,
          on: { input: function (e) { nf.label = e.target.value; } }
        }),
        makeSelect(FIELD_TYPE_OPTIONS, nf.type, { 'data-cm-new-field-type': ct.id }, function (e) { nf.type = e.target.value; }),
        el('button', {
          className: 'pj-btn',
          attrs: { 'data-action': 'add-cm-field', 'data-ct-id': ct.id },
          text: '+ Add field',
          disabled: state.busy,
          on: { click: function () {
            if (!String(nf.label || '').trim()) {
              state.error = { message: 'Enter a label for the new field.', problems: [] };
              render();
              return;
            }
            postAction('/api/studio/project/content-types/fields/add', { contentTypeId: ct.id, label: nf.label, type: nf.type, required: false }, 'Added field "' + nf.label.trim() + '" to ' + ct.name + '.').then(function (res) {
              if (res && res.status === 201) { nf.label = ''; render(); }
            });
          } }
        })
      ]);

      var entryCards = (ct.seedEntries || []).map(function (entry) {
        var ek = ct.id + ':' + entry.id;
        var ed = state.entryDrafts[ek] || {};
        state.entryDrafts[ek] = ed;

        var saveEntry = function () {
          var payload = {};
          (ct.fields || []).forEach(function (f) {
            payload[f.id] = f.id in ed ? ed[f.id] : (entry.values && entry.values[f.id] !== undefined ? entry.values[f.id] : '');
          });
          postAction('/api/studio/project/seed-entries/upsert', { contentTypeId: ct.id, entryId: entry.id, values: payload }, 'Saved entry "' + entry.id + '".').then(function (res) {
            if (res && res.status === 200) { delete state.entryDrafts[ek]; render(); }
          });
        };

        var inputNodes = (ct.fields || []).map(function (f) {
          var rawVal = f.id in ed ? ed[f.id] : (entry.values && entry.values[f.id] !== undefined ? entry.values[f.id] : '');
          var strVal = rawVal === undefined || rawVal === null ? '' : String(rawVal);
          var isLong = f.type === 'longText' || f.type === 'richText';
          return el('div', { className: 'pj-tok-field' }, [
            el('label', { className: 'pj-field-label', text: f.label }),
            f.type === 'boolean'
              ? makeSelect([['true', 'Yes'], ['false', 'No']], strVal === 'false' ? 'false' : 'true', { 'data-entry-field': ek + ':' + f.id }, function (e) { ed[f.id] = e.target.value === 'true'; })
              : el(isLong ? 'textarea' : 'input', {
                  className: 'pj-input',
                  attrs: isLong
                    ? { rows: '2', placeholder: todoHint(strVal) || f.label, 'data-entry-field': ek + ':' + f.id }
                    : { type: 'text', placeholder: todoHint(strVal) || f.label, 'data-entry-field': ek + ':' + f.id },
                  value: strVal,
                  on: {
                    focus: clearTodoOnFocus(function (v) { ed[f.id] = v; }),
                    input: function (e) { ed[f.id] = e.target.value; },
                    change: function (e) { ed[f.id] = e.target.value; },
                    keydown: isLong ? undefined : function (e) { if (e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); saveEntry(); } }
                  }
                })
          ]);
        });

        return el('div', { className: 'pj-subcard', attrs: { 'data-seed-entry': ek } }, [
          el('div', { className: 'pj-live-head' }, [
            el('strong', { text: entry.id }),
            entry.unfinished ? el('span', { className: 'pj-pill pj-pill-warn', text: 'Needs real copy' }) : el('span', { className: 'pj-pill pj-pill-ok', text: 'Ready' })
          ]),
          el('div', { className: 'pj-tok-grid' }, inputNodes),
          el('div', { className: 'pj-row' }, [
            el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'save-seed-entry', 'data-entry-key': ek }, text: 'Save entry', disabled: state.busy, on: { click: saveEntry } }),
            el('button', { className: 'pj-btn', attrs: { 'data-action': 'remove-seed-entry', 'data-entry-key': ek }, text: 'Remove entry', disabled: state.busy, on: { click: function () {
              postAction('/api/studio/project/seed-entries/remove', { contentTypeId: ct.id, entryId: entry.id }, 'Removed entry "' + entry.id + '".');
            } } })
          ])
        ]);
      });

      var ne = state.newEntryDrafts[ct.id] || {};
      state.newEntryDrafts[ct.id] = ne;
      var newEntryInputs = (ct.fields || []).map(function (f) {
        var cur = f.id in ne ? String(ne[f.id]) : '';
        return el('div', { className: 'pj-tok-field' }, [
          el('label', { className: 'pj-field-label', text: 'New ' + f.label.toLowerCase() }),
          el('input', {
            className: 'pj-input',
            attrs: { type: 'text', placeholder: f.label, 'data-new-entry-field': ct.id + ':' + f.id },
            value: cur,
            on: { input: function (e) { ne[f.id] = e.target.value; } }
          })
        ]);
      });

      kids.push(el('div', { className: 'pj-page-group', attrs: { 'data-content-type': ct.id } }, [
        el('div', { className: 'pj-live-head' }, [
          el('div', {}, [
            el('strong', { text: ct.name }),
            el('span', { className: 'pj-muted', text: '  (' + ct.id + ' \u00B7 ' + ct.kind + ' \u00B7 ' + (ct.seedEntries || []).length + ' entr' + ((ct.seedEntries || []).length === 1 ? 'y' : 'ies') + ')' })
          ]),
          el('button', {
            className: 'pj-btn',
            attrs: { 'data-action': 'remove-content-type', 'data-ct-id': ct.id },
            text: 'Remove collection',
            disabled: state.busy || types.length <= 1,
            on: { click: function () {
              postAction('/api/studio/project/content-types/remove', { contentTypeId: ct.id }, 'Removed collection "' + ct.name + '".');
            } }
          })
        ]),
        el('div', { className: 'pj-field-label', text: 'Fields' })
      ].concat(fieldRows).concat([
        addFieldRow,
        el('div', { className: 'pj-field-label', text: 'Sample / seed entries' })
      ]).concat(entryCards).concat([
        el('div', { className: 'pj-subcard', attrs: { 'data-add-seed-entry': ct.id } }, [
          el('strong', { text: 'Add a new ' + ct.name.toLowerCase() + ' entry' }),
          el('div', { className: 'pj-tok-grid' }, newEntryInputs),
          el('button', {
            className: 'pj-btn',
            attrs: { 'data-action': 'add-seed-entry', 'data-ct-id': ct.id },
            text: '+ Add entry',
            disabled: state.busy,
            on: { click: function () {
              var values = {};
              (ct.fields || []).forEach(function (f) {
                if (f.id in ne && String(ne[f.id]).trim() !== '') values[f.id] = ne[f.id];
              });
              postAction('/api/studio/project/seed-entries/upsert', { contentTypeId: ct.id, values: values }, 'Added new entry to ' + ct.name + '.').then(function (res) {
                if (res && res.status === 200) { state.newEntryDrafts[ct.id] = {}; render(); }
              });
            } }
          })
        ])
      ])));
    });

    kids.push(el('div', { className: 'pj-subcard', attrs: { 'data-add-content-type': 'true' } }, [
      el('strong', { text: 'Add a content collection' }),
      el('div', { className: 'pj-row' }, [
        el('input', {
          className: 'pj-input',
          attrs: { type: 'text', placeholder: 'Collection name (e.g. Case Study, Team Member, Menu Item)', 'data-field': 'newCollectionName' },
          value: state.drafts.newCollectionName,
          on: { input: function (e) { state.drafts.newCollectionName = e.target.value; } }
        }),
        makeSelect(COLLECTION_KIND_OPTIONS, state.drafts.newCollectionKind, { 'data-field': 'newCollectionKind' }, function (e) { state.drafts.newCollectionKind = e.target.value; }),
        el('button', {
          className: 'pj-btn pj-primary',
          attrs: { 'data-action': 'add-content-type' },
          text: '+ Add collection',
          disabled: state.busy,
          on: { click: function () {
            if (!String(state.drafts.newCollectionName || '').trim()) {
              state.error = { message: 'Enter a name for the new content collection.', problems: [] };
              render();
              return;
            }
            var colName = state.drafts.newCollectionName.trim();
            postAction('/api/studio/project/content-types/add', { name: colName, kind: state.drafts.newCollectionKind }, 'Added collection "' + colName + '".').then(function (res) {
              if (res && res.status === 201) { state.drafts.newCollectionName = ''; render(); }
            });
          } }
        })
      ])
    ]));

    return el('div', { className: 'pj-card', attrs: { 'data-section': 'content-model' } }, kids);
  }

  function renderAssetsEditor() {
    var assets = (state.project && state.project.assets) || [];
    var bindings = (state.project && state.project.assetBindings) || {};
    var assetOptions = assets.map(function (a) { return [a.id, a.id + ' (' + a.logicalPath + ')']; });

    var kids = [
      el('div', { className: 'pj-live-head' }, [
        el('h3', { text: 'Brand & media assets' }),
        el('span', { className: 'pj-pill pj-pill-draft', text: assets.length + ' asset' + (assets.length === 1 ? '' : 's') })
      ]),
      el('p', { className: 'pj-muted', text: 'Register your logos, social sharing (OG) card, and media paths with descriptive alt text so generated pages stay accessible and free of broken references.' })
    ];

    if (assetOptions.length > 0) {
      var slotPicker = function (label, slotKey, currentId) {
        return el('div', { className: 'pj-tok-field' }, [
          el('label', { className: 'pj-field-label', text: label }),
          makeSelect(assetOptions, currentId || assetOptions[0][0], { 'data-asset-slot': slotKey }, function (e) {
            postAction('/api/studio/project/assets/bind', { slot: slotKey, assetId: e.target.value }, 'Updated ' + label.toLowerCase() + '.');
          })
        ]);
      };
      kids.push(el('div', { className: 'pj-subcard', attrs: { 'data-asset-bindings': 'true' } }, [
        el('strong', { text: 'Brand asset slots' }),
        el('div', { className: 'pj-tok-grid' }, [
          slotPicker('Primary logo', 'logoPrimary', bindings.logoPrimary),
          slotPicker('Inverse logo', 'logoInverse', bindings.logoInverse),
          slotPicker('Default social sharing (OG) image', 'defaultOg', bindings.defaultOg)
        ])
      ]));
    }

    assets.forEach(function (asset) {
      var d = state.assetDrafts[asset.id] || {};
      state.assetDrafts[asset.id] = d;
      var val = function (k) { return k in d ? d[k] : (asset[k] !== undefined && asset[k] !== null ? String(asset[k]) : ''); };
      var saveAsset = function () {
        var payload = {
          id: asset.id,
          kind: val('kind') || asset.kind,
          logicalPath: val('logicalPath'),
          altText: val('altText'),
          width: val('width'),
          height: val('height')
        };
        postAction('/api/studio/project/assets/upsert', payload, 'Saved asset "' + asset.id + '".').then(function (res) {
          if (res && res.status === 200) { delete state.assetDrafts[asset.id]; render(); }
        });
      };

      var inUse = (asset.referencedBy || []).length > 0;
      kids.push(el('div', { className: 'pj-subcard', attrs: { 'data-asset-item': asset.id } }, [
        el('div', { className: 'pj-live-head' }, [
          el('div', {}, [
            el('strong', { text: asset.id }),
            el('span', { className: 'pj-muted', text: inUse ? '  \u00B7 Used by: ' + asset.referencedBy.join(', ') : '  \u00B7 Unused' })
          ]),
          asset.unfinished ? el('span', { className: 'pj-pill pj-pill-warn', text: 'Alt text placeholder' }) : el('span', { className: 'pj-pill pj-pill-ok', text: 'Ready' })
        ]),
        el('div', { className: 'pj-tok-grid' }, [
          el('div', { className: 'pj-tok-field' }, [
            el('label', { className: 'pj-field-label', text: 'Alt text (accessibility description)' }),
            el('input', {
              className: 'pj-input',
              attrs: { type: 'text', placeholder: todoHint(asset.altText) || 'Describe this asset', 'data-asset-field': asset.id + ':altText' },
              value: val('altText'),
              on: {
                focus: clearTodoOnFocus(function (v) { d.altText = v; }),
                input: function (e) { d.altText = e.target.value; },
                change: function (e) { d.altText = e.target.value; },
                keydown: function (e) { if (e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); saveAsset(); } }
              }
            })
          ]),
          el('div', { className: 'pj-tok-field' }, [
            el('label', { className: 'pj-field-label', text: 'Logical path' }),
            el('input', {
              className: 'pj-input',
              attrs: { type: 'text', placeholder: 'media/hero.jpg', 'data-asset-field': asset.id + ':logicalPath' },
              value: val('logicalPath'),
              on: { input: function (e) { d.logicalPath = e.target.value; } }
            })
          ]),
          el('div', { className: 'pj-tok-field' }, [
            el('label', { className: 'pj-field-label', text: 'Asset kind' }),
            makeSelect(ASSET_KIND_OPTIONS, val('kind') || asset.kind, { 'data-asset-field': asset.id + ':kind' }, function (e) { d.kind = e.target.value; })
          ]),
          el('div', { className: 'pj-tok-field' }, [
            el('label', { className: 'pj-field-label', text: 'Width \u00D7 Height (px, optional)' }),
            el('div', { className: 'pj-row' }, [
              el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Width', 'data-asset-field': asset.id + ':width' }, value: val('width'), on: { input: function (e) { d.width = e.target.value; } } }),
              el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Height', 'data-asset-field': asset.id + ':height' }, value: val('height'), on: { input: function (e) { d.height = e.target.value; } } })
            ])
          ])
        ]),
        el('div', { className: 'pj-row' }, [
          el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'save-asset', 'data-asset-id': asset.id }, text: 'Save asset', disabled: state.busy, on: { click: saveAsset } }),
          el('button', { className: 'pj-btn', attrs: { 'data-action': 'remove-asset', 'data-asset-id': asset.id }, text: 'Remove', disabled: state.busy || inUse, on: { click: function () {
            postAction('/api/studio/project/assets/remove', { assetId: asset.id }, 'Removed asset "' + asset.id + '".');
          } } })
        ])
      ]));
    });

    kids.push(el('div', { className: 'pj-subcard', attrs: { 'data-add-asset': 'true' } }, [
      el('strong', { text: 'Register a new asset' }),
      el('div', { className: 'pj-tok-grid' }, [
        el('div', { className: 'pj-tok-field' }, [
          el('label', { className: 'pj-field-label', text: 'Asset kind' }),
          makeSelect(ASSET_KIND_OPTIONS, state.drafts.newAssetKind, { 'data-field': 'newAssetKind' }, function (e) { state.drafts.newAssetKind = e.target.value; })
        ]),
        el('div', { className: 'pj-tok-field' }, [
          el('label', { className: 'pj-field-label', text: 'Logical path' }),
          el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'media/hero-photo.jpg', 'data-field': 'newAssetPath' }, value: state.drafts.newAssetPath, on: { input: function (e) { state.drafts.newAssetPath = e.target.value; } } })
        ]),
        el('div', { className: 'pj-tok-field' }, [
          el('label', { className: 'pj-field-label', text: 'Alt text' }),
          el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Barista pouring coffee at the counter', 'data-field': 'newAssetAlt' }, value: state.drafts.newAssetAlt, on: { input: function (e) { state.drafts.newAssetAlt = e.target.value; } } })
        ]),
        el('div', { className: 'pj-tok-field' }, [
          el('label', { className: 'pj-field-label', text: 'Width \u00D7 Height (optional)' }),
          el('div', { className: 'pj-row' }, [
            el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: '1200', 'data-field': 'newAssetWidth' }, value: state.drafts.newAssetWidth, on: { input: function (e) { state.drafts.newAssetWidth = e.target.value; } } }),
            el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: '800', 'data-field': 'newAssetHeight' }, value: state.drafts.newAssetHeight, on: { input: function (e) { state.drafts.newAssetHeight = e.target.value; } } })
          ])
        ])
      ]),
      el('button', {
        className: 'pj-btn pj-primary',
        attrs: { 'data-action': 'add-asset' },
        text: '+ Add asset',
        disabled: state.busy,
        on: { click: function () {
          postAction('/api/studio/project/assets/upsert', {
            kind: state.drafts.newAssetKind,
            logicalPath: state.drafts.newAssetPath,
            altText: state.drafts.newAssetAlt,
            width: state.drafts.newAssetWidth,
            height: state.drafts.newAssetHeight
          }, 'Registered new asset.').then(function (res) {
            if (res && res.status === 200) {
              state.drafts.newAssetPath = '';
              state.drafts.newAssetAlt = '';
              state.drafts.newAssetWidth = '';
              state.drafts.newAssetHeight = '';
              render();
            }
          });
        } }
      })
    ]));

    return el('div', { className: 'pj-card', attrs: { 'data-section': 'assets' } }, kids);
  }

  // ---------------------------------------------------------------- review summary

  function renderReviewSummary() {
    var sum = state.project && state.project.reviewSummary;
    var r = state.project && state.project.research;
    if (!sum || !r) return null;
    var metric = function (label, value, ok, key) {
      return el('div', { className: 'pj-metric', attrs: { 'data-review-metric': key } }, [
        el('div', { className: 'pj-muted', text: label }),
        el('strong', { className: ok ? 'pj-ok' : 'pj-open', text: value })
      ]);
    };
    var kids = [
      el('h3', { text: 'Traceability & readiness summary' }),
      el('p', { className: 'pj-muted', text: 'Audit every audience, goal, finding, placeholder, and validation rule before recording sign-off.' }),
      el('div', { className: 'pj-tok-grid' }, [
        metric('Audiences served', sum.audiencesServed + ' / ' + sum.audiencesTotal, sum.audiencesServed === sum.audiencesTotal && sum.audiencesTotal > 0, 'audiences'),
        metric('Goals supported', sum.goalsSupported + ' / ' + sum.goalsTotal, sum.goalsSupported === sum.goalsTotal && sum.goalsTotal > 0, 'goals'),
        metric('Findings cited', sum.findingsCited + ' / ' + sum.findingsTotal, sum.findingsCited === sum.findingsTotal && sum.findingsTotal > 0, 'findings'),
        metric('Validation', sum.errorCount + ' errors \u00B7 ' + sum.warningCount + ' warnings', sum.errorCount === 0 && sum.warningCount === 0, 'validation'),
        metric('Placeholders remaining', String(sum.placeholderCount), sum.placeholderCount === 0, 'placeholders')
      ])
    ];
    if (r.gaps.unservedAudiences.length) kids.push(el('div', { className: 'pj-hint', text: 'Unserved audiences: ' + r.gaps.unservedAudiences.join(', ') }));
    if (r.gaps.goalsWithoutSupport.length) kids.push(el('div', { className: 'pj-hint', text: 'Unsupported goals: ' + r.gaps.goalsWithoutSupport.join(', ') }));
    if (r.gaps.uncitedFindings.length) kids.push(el('div', { className: 'pj-hint', text: 'Uncited findings: ' + r.gaps.uncitedFindings.join(', ') }));
    (sum.diagnostics || []).slice(0, 8).forEach(function (diag) {
      kids.push(el('div', { className: 'pj-hint', attrs: { 'data-review-diagnostic': diag.code }, text: '[' + diag.severity.toUpperCase() + '] ' + (diag.path ? humanizeJsonPath(diag.path) + ': ' : '') + diag.message }));
    });
    var approved = state.project.lifecycle === 'approved';
    var signoffKids = [
      el('div', { className: 'pj-live-head' }, [
        el('strong', { text: 'Sign-off & approval' }),
        el('span', { className: 'pj-pill ' + (approved ? 'pj-pill-ok' : (sum.readyToApprove ? 'pj-pill-ok' : 'pj-pill-draft')), text: approved ? 'Approved by ' + state.project.approvedBy : (sum.readyToApprove ? 'Ready for sign-off' : 'Complete remaining items first') })
      ])
    ];
    if (!approved) {
      signoffKids.push(el('input', {
        className: 'pj-input',
        attrs: { type: 'text', placeholder: 'Who is signing off? Name and role (e.g. Nina M., Owner)', 'data-review-field': 'approvedBy' },
        value: state.drafts.approvedBy,
        on: { input: function (e) { state.drafts.approvedBy = e.target.value; } }
      }));
      signoffKids.push(el('button', {
        className: 'pj-btn pj-primary',
        attrs: { 'data-action': 'review-approve' },
        text: 'Record sign-off',
        disabled: state.busy || !sum.readyToApprove,
        on: { click: function () {
          busy(api('POST', '/api/studio/project/approve', { approvedBy: state.drafts.approvedBy, ifMatch: state.project.etag }).then(function (res) {
            if (res.status === 200) { setProject(res.json.project); state.notice = 'Signed off by ' + res.json.approvedBy + '.'; } else fail(res);
          }));
        } }
      }));
    } else {
      signoffKids.push(el('button', {
        className: 'pj-btn',
        attrs: { 'data-action': 'review-approved', type: 'button' },
        text: '\u2713 Signed-off' + (state.project.approvedBy ? ' (' + state.project.approvedBy + ')' : ''),
        disabled: true
      }));
    }
    kids.push(el('div', { className: 'pj-subcard', attrs: { 'data-section': 'review-signoff' } }, signoffKids));
    return el('div', { className: 'pj-card', attrs: { 'data-section': 'review-summary' } }, kids);
  }

  function renderNext() {
    var activeStage = findStage(state.selected) || (state.project.stages && state.project.stages[0]);
    if (!activeStage) return null;
    var n = activeStage.next || null;
    var globalNext = state.project.next || null;
    var globalStage = globalNext && globalNext.stage ? findStage(globalNext.stage) : null;
    var hasOtherBlocker = Boolean(globalNext && globalStage && globalStage.id !== activeStage.id);

    if (!n) {
      var doneKids = [
        el('div', { className: 'pj-next-label pj-next-label-done', text: '\u2713 ' + activeStage.title + ' checks pass' })
      ];
      if (hasOtherBlocker) {
        doneKids.push(el('div', { className: 'pj-next-message', text: 'Next open stage: ' + globalStage.title + ' \u2014 ' + globalNext.message }));
        doneKids.push(el('div', { className: 'pj-row' }, [
          el('button', {
            className: 'pj-btn pj-primary',
            attrs: { 'data-action': 'jump-next-stage', 'data-target-stage': globalStage.id },
            text: 'Jump to ' + globalStage.title + ' \u2192',
            on: { click: function () { jumpToStage(globalStage.id); } }
          })
        ]));
      } else {
        doneKids.push(el('div', { className: 'pj-next-message', text: 'All checks for ' + activeStage.title + ' are complete.' }));
      }
      return el('div', { className: 'pj-next pj-next-done', attrs: { 'data-kind': 'stage-done', 'data-next-stage': activeStage.id } }, doneKids);
    }

    var checkIndex = activeStage.checks.findIndex(function (check) {
      return check.action && check.action.message === n.message && check.action.path === n.path;
    });
    var activeCheck = checkIndex >= 0 ? activeStage.checks[checkIndex] : null;
    var substep = checkIndex >= 0 ? checkIndex + 1 : 1;
    var stageNumber = state.project.stages.indexOf(activeStage) + 1;
    var substepStrip = el('div', { className: 'pj-substep-strip', attrs: { 'data-substep-strip': activeStage.id } }, (activeStage.checks || []).map(function (chk, idx) {
      var isCurrent = idx === checkIndex;
      var statusIcon = chk.pass ? '\u2713 ' : (isCurrent ? '\u25CF ' : '\u25CB ');
      var badge = !chk.pass && chk.detail ? ' (' + chk.detail + ')' : '';
      return el('span', {
        className: 'pj-pill ' + (chk.pass ? 'pj-pill-done' : (isCurrent ? 'pj-pill-active' : 'pj-pill-pending')),
        text: statusIcon + (idx + 1) + '. ' + chk.label + badge
      });
    }));
    var kids = [
      el('div', { className: 'pj-next-label', text: 'Next step \u00B7 Step ' + stageNumber + ' of ' + state.project.stages.length + ' \u00B7 ' + activeStage.title }),
      substepStrip,
      el('strong', {
        className: 'pj-next-substep',
        attrs: { 'data-next-substep': String(substep) },
        text: 'Sub-step ' + substep + ' of ' + (activeStage.checks ? activeStage.checks.length : 1) + ': ' + (activeCheck ? activeCheck.label : n.message) + (activeCheck && activeCheck.detail ? ' \u2014 ' + activeCheck.detail : '')
      }),
      el('p', {
        className: 'pj-next-guidance',
        text: activeCheck && STEP_GUIDANCE[activeCheck.id] ? STEP_GUIDANCE[activeCheck.id] : n.message
      }),
      el('div', { className: 'pj-next-message', text: n.message })
    ];
    if (n.path) {
      kids.push(el('div', { className: 'pj-next-loc' }, [
        el('span', { className: 'pj-muted', text: humanizeJsonPath(n.path) }),
        el('code', { className: 'pj-path', text: n.path })
      ]));
    }

    if (n.kind === 'edit' && n.editPath) {
      var key = JSON.stringify(n.editPath);
      if (state.drafts.value === null || state.drafts.valueFor !== key) { state.drafts.value = n.currentValue || ''; state.drafts.valueFor = key; }
      var nextInput;
      var saveNextEdit = function () {
        var rawVal = state.drafts.value !== null ? state.drafts.value : (nextInput ? nextInput.value : '');
        var trimmed = String(rawVal || '').trim();
        if (!trimmed) {
          state.error = { message: 'Type your text before saving.', problems: [] };
          render();
          return;
        }
        if (isTodoText(trimmed)) {
          state.error = { message: 'Replace the TODO placeholder text with your own wording before saving.', problems: [] };
          render();
          return;
        }
        edit([{ op: 'set', path: n.editPath, value: trimmed }]).then(function (res) {
          if (res && res.status === 200) {
            var updatedStage = findStage(activeStage.id);
            var nextAfter = updatedStage && updatedStage.next ? updatedStage.next : null;
            var globalAfter = state.project && state.project.next ? state.project.next : null;
            if (nextAfter) {
              var nextIdx = (updatedStage.checks || []).findIndex(function (c) { return c.action && c.action.message === nextAfter.message && c.action.path === nextAfter.path; });
              var nextChk = nextIdx >= 0 ? updatedStage.checks[nextIdx] : null;
              var nextTarget = nextAfter.path ? humanizeJsonPath(nextAfter.path) : (nextChk ? nextChk.label : nextAfter.message);
              state.notice = 'Saved \u2014 Next: ' + (nextChk ? 'Sub-step ' + (nextIdx + 1) + ' (' + nextTarget + ')' : nextTarget) + '.';
            } else if (globalAfter && globalAfter.stage) {
              var nextStageObj = findStage(globalAfter.stage);
              state.notice = 'Saved \u2014 ' + activeStage.title + ' complete! Next stage: ' + (nextStageObj ? nextStageObj.title : globalAfter.stage) + '.';
            } else {
              state.notice = 'Saved \u2014 All checks complete!';
            }
            render();
          }
        });
      };
      nextInput = el('textarea', {
        className: 'pj-input',
        attrs: { rows: '3', placeholder: todoHint(n.currentValue || ''), 'data-field': 'value' },
        value: state.drafts.value,
        on: {
          focus: clearTodoOnFocus(function (v) { state.drafts.value = v; }),
          input: function (e) { state.drafts.value = e.target.value; },
          change: function (e) { state.drafts.value = e.target.value; },
          keydown: function (e) { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); saveNextEdit(); } }
        }
      });
      kids.push(nextInput);
      var editRow = [
        el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'save-edit' }, text: 'Save now', disabled: state.busy, on: { click: function () { saveNextEdit(); } } })
      ];
      if (activeStage.id === 'research') {
        var fileInput = el('input', {
          attrs: { type: 'file', accept: '.txt,.md,.markdown,.csv,.json', style: 'display:none', 'data-field': 'research-file' },
          on: {
            change: function (e) {
              var file = e.target && e.target.files && e.target.files[0];
              if (!file || typeof FileReader === 'undefined') return;
              var reader = new FileReader();
              reader.onload = function () {
                var content = String(reader.result || '').trim();
                if (!content) return;
                state.drafts.value = content;
                if (nextInput) nextInput.value = content;
                state.notice = 'Loaded "' + file.name + '" (' + content.length + ' chars). Review and click Save now.';
                render();
              };
              reader.readAsText(file);
            }
          }
        });
        kids.push(fileInput);
        editRow.push(el('button', {
          className: 'pj-btn',
          attrs: { 'data-action': 'attach-research-file', type: 'button' },
          text: 'Attach research file\u2026',
          on: { click: function () { if (fileInput && fileInput.click) fileInput.click(); } }
        }));
      }
      if (activeStage.id === 'build') {
        editRow.push(el('button', {
          className: 'pj-btn',
          attrs: { 'data-action': 'generate-brief-copy', type: 'button' },
          text: 'Draft from brief',
          on: { click: function () {
            var suggested = suggestBriefCopyForPath(n.path);
            state.drafts.value = suggested;
            if (nextInput) nextInput.value = suggested;
            state.notice = 'Drafted copy aligned to your brief. Edit inline or click Save now.';
            render();
          } }
        }));
      }
      if (hasOtherBlocker) {
        editRow.push(el('button', {
          className: 'pj-btn',
          attrs: { 'data-action': 'jump-next-stage', 'data-target-stage': globalStage.id },
          text: '\u2190 Earlier open stage: ' + globalStage.title,
          on: { click: function () { jumpToStage(globalStage.id); } }
        }));
      }
      kids.push(el('div', { className: 'pj-row' }, editRow));
    } else if (n.kind === 'approve') {
      kids.push(el('input', { className: 'pj-input', attrs: { type: 'text', placeholder: 'Who is signing off? Name and role', 'data-field': 'approvedBy' }, value: state.drafts.approvedBy, on: { input: function (e) { state.drafts.approvedBy = e.target.value; } } }));
      kids.push(el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'approve' }, text: 'Record sign-off', disabled: state.busy, on: { click: function () {
        busy(api('POST', '/api/studio/project/approve', { approvedBy: state.drafts.approvedBy, ifMatch: state.project.etag }).then(function (res) {
          if (res.status === 200) { setProject(res.json.project); state.notice = 'Signed off by ' + res.json.approvedBy + '.'; } else fail(res);
        }));
      } } }));
    } else if (n.kind === 'generate') {
      kids.push(el('button', {
        className: 'pj-btn pj-primary',
        attrs: { 'data-action': 'go-publish' },
        text: activeStage.id === 'publish' ? 'Ready to publish below' : 'Go to Publish \u2192',
        on: { click: function () { jumpToStage('publish'); } }
      }));
    } else {
      var targetStageObj = findStage(n.stage);
      var actionRow = [];
      if (n.stage && n.stage !== activeStage.id) {
        actionRow.push(el('button', {
          className: 'pj-btn pj-primary',
          attrs: { 'data-action': 'go-next-stage', 'data-target-stage': n.stage },
          text: 'Open ' + (targetStageObj ? targetStageObj.title : n.stage) + ' \u2192',
          on: { click: function () { jumpToStage(n.stage); } }
        }));
      } else {
        kids.push(el('div', { className: 'pj-muted', text: 'Complete this step using the ' + activeStage.title + ' editors below.' }));
      }
      if (hasOtherBlocker && globalStage.id !== n.stage) {
        actionRow.push(el('button', {
          className: 'pj-btn',
          attrs: { 'data-action': 'jump-next-stage', 'data-target-stage': globalStage.id },
          text: '\u2190 Earlier open stage: ' + globalStage.title,
          on: { click: function () { jumpToStage(globalStage.id); } }
        }));
      }
      if (actionRow.length > 0) kids.push(el('div', { className: 'pj-row' }, actionRow));
    }
    return el('div', { className: 'pj-next', attrs: { 'data-kind': n.kind, 'data-next-stage': activeStage.id } }, kids);
  }

  function renderStage() {
    var stages = state.project.stages;
    var s = stages.filter(function (x) { return x.id === state.selected; })[0] || stages[0];
    var stepNum = stages.indexOf(s) + 1;
    var guide = STAGE_GUIDE[s.id] || s.summary;
    var passed = s.checks.filter(function (c) { return c.pass; }).length;
    var checksOpen = Boolean(state.stageChecksOpen[s.id]);
    var isDone = s.status === 'done';
    var isReopened = Boolean(state.reopenedStages && state.reopenedStages[s.id]);
    var kids = [
      el('div', { className: 'pj-live-head' }, [
        el('span', { className: 'pj-pill ' + (isDone ? 'pj-pill-ok' : 'pj-pill-draft'), text: 'Stage ' + stepNum + ' of ' + stages.length }),
        el('h3', { text: s.title }),
        isDone ? el('span', { className: 'pj-badge pj-badge-ok', attrs: { 'data-stage-complete': s.id }, text: '\u2713 Complete' }) : null,
        isDone
          ? el('button', {
              className: 'pj-btn',
              attrs: { type: 'button', 'data-action': 'reopen-stage', 'data-stage-id': s.id },
              text: isReopened ? 'Done editing' : 'Re-open & Edit',
              on: { click: function () { state.reopenedStages[s.id] = !isReopened; render(); } }
            })
          : null,
        el('button', {
          className: 'pj-checks-toggle' + (passed === s.checks.length ? ' pj-checks-toggle-ok' : ''),
          attrs: {
            type: 'button',
            'data-action': 'toggle-stage-checks',
            'aria-expanded': String(checksOpen)
          },
          text: passed + '/' + s.checks.length + ' checks ' + (checksOpen ? '\u25B4' : '\u25BE'),
          on: { click: function () { state.stageChecksOpen[s.id] = !checksOpen; render(); } }
        })
      ]),
      el('p', { className: 'pj-guide', text: isDone && !isReopened ? 'This stage is complete. Click "Re-open & Edit" above if you want to make changes, or continue to the next stage.' : guide })
    ];
    if (checksOpen) {
      kids.push(el('ul', { className: 'pj-checks' }, s.checks.map(function (c) {
        var stageComplete = s.status === 'done';
        var itemClass = c.pass ? (stageComplete ? 'pj-ok' : 'pj-sub-ok') : 'pj-open';
        var prefix = c.pass ? (stageComplete ? '\u2713 ' : '\u2022 ') : '\u25CB ';
        return el('li', { className: itemClass, attrs: { 'data-check': c.id, 'data-pass': String(c.pass) } }, [
          el('span', { text: prefix + c.label }),
          c.detail ? el('span', { className: 'pj-muted', text: '  ' + c.detail }) : null
        ]);
      })));
    }
    return el('div', { className: 'pj-card pj-stage-banner', attrs: { 'data-detail': s.id } }, kids);
  }

  function renderPublish() {
    var approved = state.project.lifecycle === 'approved';
    var run = function (draft) {
      remindAboutServers(function () {
        return api('POST', '/api/studio/project/generate', { draft: draft }).then(function (res) {
          if (res.status === 200) {
            state.notice = (res.json.draft ? 'Draft preview built' : 'Approved site built') + ' in ' + res.json.outDir + '.';
            state.generatedApproved = res.json.draft ? null : res.json.outDir;
          } else fail(res);
        });
      });
    };
    var kids = [
      el('h3', { text: 'Generate the site' }),
      el('p', { className: 'pj-muted', text: approved ? 'This project is approved. Generating builds the real site.' : 'The project is not approved yet. You can still build a draft to look at; it is labelled as a draft and must not be published.' }),
      el('button', { className: 'pj-btn pj-primary', attrs: { 'data-action': 'generate' }, text: 'Generate approved site', disabled: state.busy || !approved, on: { click: function () { run(false); } } }),
      el('button', { className: 'pj-btn', attrs: { 'data-action': 'generate-draft' }, text: 'Build a draft preview', disabled: state.busy, on: { click: function () { run(true); } } })
    ];
    if (state.generatedApproved) {
      kids.push(el('div', { className: 'pj-generated', attrs: { 'data-generated-approved': 'true', role: 'status' } }, [
        el('span', { className: 'pj-generated-check', attrs: { 'aria-hidden': 'true' }, text: '\u2713' }),
        el('div', {}, [
          el('strong', { text: 'Approved site generated' }),
          el('p', { text: 'Production-ready output: ' + state.generatedApproved })
        ])
      ]));
    }
    return el('div', { className: 'pj-card', attrs: { 'data-section': 'publish' } }, kids);
  }

  function renderAssistantKeyControls(kids) {
    var a = state.assistant;
    if (!a || !a.key.configured) {
      kids.push(el('input', { className: 'pj-input', attrs: { type: 'password', autocomplete: 'off', placeholder: 'Your Anthropic API key', 'data-field': 'apiKey' }, value: state.drafts.apiKey, on: { input: function (e) { state.drafts.apiKey = e.target.value; } } }));
      kids.push(el('button', { className: 'pj-btn', attrs: { 'data-action': 'save-key' }, text: 'Use this key', disabled: state.busy, on: { click: function () {
        var key = state.drafts.apiKey;
        state.drafts.apiKey = '';
        assistantSeq++;
        busy(api('POST', '/api/studio/assistant/key', { apiKey: key }).then(function (res) { if (res.status === 200) state.assistant = res.json; else fail(res); }));
      } } }));
      kids.push(el('div', { className: 'pj-hint', text: 'The key is kept in memory while the Studio runs. It is never saved to disk or shown again.' }));
    } else {
      var used = a.usage && a.usage.used ? a.usage.used + ' tokens used' + (a.usage.limit ? ' of ' + a.usage.limit : '') : 'No tokens used yet';
      kids.push(el('div', { className: 'pj-hint', attrs: { 'data-usage': 'true' }, text: 'Key set for this session. ' + used + '.' }));
    }
  }

  function renderStructureAssistant() {
    var a = state.assistant;
    var configured = Boolean(a && a.key && a.key.configured);
    var hasActivity = configured || Boolean(state.structureIaProposal) || state.structureProposals.length > 0 || state.structureDiscarded > 0;
    var isOpen = state.openAssistants.structure !== undefined ? state.openAssistants.structure : hasActivity;
    if (!isOpen) {
      return el('div', { className: 'pj-card pj-ai-bar', attrs: { 'data-section': 'structure-assistant' } }, [
        el('div', { className: 'pj-live-head' }, [
          el('strong', { text: '\u2728 Structure assistant' }),
          el('span', { className: 'pj-muted', text: 'Optional BYOK AI \u2014 propose sitemap pages & sections from your Brief and Research' }),
          el('button', {
            className: 'pj-btn',
            attrs: { type: 'button', 'data-action': 'toggle-assistant', 'data-assistant-kind': 'structure', 'aria-expanded': 'false' },
            text: 'Expand \u25BE',
            on: { click: function () { state.openAssistants.structure = true; render(); } }
          })
        ])
      ]);
    }
    var kids = [
      el('div', { className: 'pj-live-head' }, [
        el('h3', { text: '\u2728 Structure assistant (optional BYOK AI)' }),
        el('span', {}),
        el('button', {
          className: 'pj-btn',
          attrs: { type: 'button', 'data-action': 'toggle-assistant', 'data-assistant-kind': 'structure', 'aria-expanded': 'true' },
          text: 'Collapse \u25B4',
          on: { click: function () { state.openAssistants.structure = false; render(); } }
        })
      ]),
      el('p', { className: 'pj-muted', text: 'Generate sitemap page and canonical section proposals grounded in your Brief and Research findings. Every proposal is validated and requires your approval before touching sitespec.yaml.' })
    ];
    renderAssistantKeyControls(kids);

    kids.push(el('input', {
      className: 'pj-input',
      attrs: { type: 'text', placeholder: 'Optional guidance (e.g. emphasize local pickup, group bookings, and FAQ)', 'data-field': 'structureGuidance' },
      value: state.drafts.structureGuidance,
      on: { input: function (e) { state.drafts.structureGuidance = e.target.value; } }
    }));
    kids.push(el('button', {
      className: 'pj-btn pj-primary',
      attrs: { 'data-action': 'propose-structure' },
      text: 'Propose sitemap & sections',
      disabled: state.busy || !a || !a.key.configured,
      on: { click: function () {
        busy(api('POST', '/api/studio/assistant/structure/propose', { guidance: state.drafts.structureGuidance }).then(function (res) {
          if (res.status === 200) {
            state.structureIaProposal = res.json.iaRationaleProposal || null;
            state.structureProposals = res.json.pages || [];
            state.structureDiscarded = (res.json.rejected || []).length;
            state.assistant = res.json;
            state.notice = state.structureProposals.length
              ? state.structureProposals.length + ' page' + (state.structureProposals.length === 1 ? '' : 's') + ' proposed. Review each one before accepting.'
              : (state.structureIaProposal ? 'IA rationale proposed. Review before accepting.' : 'No new pages were proposed.');
          } else {
            fail(res);
          }
        }));
      } }
    }));

    if (state.structureIaProposal) {
      var iaProp = state.structureIaProposal;
      kids.push(el('div', { className: 'pj-proposal', attrs: { 'data-structure-ia-proposal': iaProp.id } }, [
        el('div', { className: 'pj-proposal-statement', text: 'Proposed IA rationale' }),
        el('div', { className: 'pj-muted', text: iaProp.text }),
        el('div', { className: 'pj-row' }, [
          el('button', {
            className: 'pj-btn pj-primary',
            attrs: { 'data-action': 'accept-structure-rationale' },
            text: 'Accept IA rationale',
            disabled: state.busy,
            on: { click: function () {
              postAction('/api/studio/assistant/structure/accept', { proposalId: iaProp.id }, 'Information architecture rationale applied.').then(function (res) {
                if (res) { state.structureIaProposal = null; state.iaRationaleDraft = null; render(); }
              });
            } }
          }),
          el('button', {
            className: 'pj-btn',
            attrs: { 'data-action': 'dismiss-structure-rationale' },
            text: 'Dismiss',
            on: { click: function () {
              api('POST', '/api/studio/assistant/dismiss', { proposalId: iaProp.id });
              state.structureIaProposal = null;
              render();
            } }
          })
        ])
      ]));
    }

    state.structureProposals.forEach(function (pr) {
      var metaBits = [];
      if (pr.inPrimaryNav) metaBits.push('Header nav');
      if (pr.sectionTypes && pr.sectionTypes.length) metaBits.push('Sections: ' + pr.sectionTypes.join(', '));
      if (pr.audienceIds && pr.audienceIds.length) metaBits.push('Audiences: ' + pr.audienceIds.join(', '));
      if (pr.goalIds && pr.goalIds.length) metaBits.push('Goals: ' + pr.goalIds.join(', '));
      if (pr.evidenceIds && pr.evidenceIds.length) metaBits.push('Evidence: ' + pr.evidenceIds.join(', '));
      kids.push(el('div', { className: 'pj-proposal', attrs: { 'data-structure-proposal': pr.id } }, [
        el('div', { className: 'pj-proposal-statement', text: pr.title + '  (' + pr.path + ')' }),
        el('div', { className: 'pj-muted', text: 'Purpose: ' + pr.purpose }),
        el('div', { className: 'pj-muted', text: 'Rationale: ' + pr.rationale }),
        metaBits.length ? el('div', { className: 'pj-muted', text: metaBits.join(' \u00B7 ') }) : null,
        el('div', { className: 'pj-row' }, [
          el('button', {
            className: 'pj-btn pj-primary',
            attrs: { 'data-action': 'accept-structure-page' },
            text: 'Accept page',
            disabled: state.busy,
            on: { click: function () {
              postAction('/api/studio/assistant/structure/accept', { proposalId: pr.id }, 'Page "' + pr.title + '" added to the sitemap.').then(function (res) {
                if (res) {
                  state.structureProposals = state.structureProposals.filter(function (x) { return x.id !== pr.id; });
                  render();
                }
              });
            } }
          }),
          el('button', {
            className: 'pj-btn',
            attrs: { 'data-action': 'dismiss-structure-proposal' },
            text: 'Dismiss',
            on: { click: function () {
              api('POST', '/api/studio/assistant/dismiss', { proposalId: pr.id });
              state.structureProposals = state.structureProposals.filter(function (x) { return x.id !== pr.id; });
              render();
            } }
          })
        ])
      ]));
    });

    if (state.structureDiscarded > 0) {
      kids.push(el('div', {
        className: 'pj-hint',
        attrs: { 'data-structure-discarded': String(state.structureDiscarded) },
        text: state.structureDiscarded + ' proposed page' + (state.structureDiscarded === 1 ? ' was' : 's were') + ' discarded because of invalid paths, duplicates, or placeholder text.'
      }));
    }

    return el('div', { className: 'pj-card', attrs: { 'data-section': 'structure-assistant' } }, kids);
  }

  function renderBuildCopyAssistant(loc) {
    var a = state.assistant;
    var configured = Boolean(a && a.key && a.key.configured);
    var propActive = Boolean(state.buildProposal && state.buildProposal.sectionId === loc.sectionId);
    var isOpen = state.openAssistants.build !== undefined ? state.openAssistants.build : (configured || propActive || state.buildDiscarded > 0);
    if (!isOpen) {
      return el('div', { className: 'pj-subcard pj-ai-bar', attrs: { 'data-section': 'build-assistant' } }, [
        el('div', { className: 'pj-live-head' }, [
          el('strong', { text: '\u2728 Copy assistant' }),
          el('span', { className: 'pj-muted', text: 'Optional BYOK AI \u2014 draft copy grounded in Brief & Research' }),
          el('button', {
            className: 'pj-btn',
            attrs: { type: 'button', 'data-action': 'toggle-assistant', 'data-assistant-kind': 'build', 'aria-expanded': 'false' },
            text: 'Expand \u25BE',
            on: { click: function () { state.openAssistants.build = true; render(); } }
          })
        ])
      ]);
    }
    var kids = [
      el('div', { className: 'pj-live-head' }, [
        el('strong', { text: '\u2728 Copy assistant (optional BYOK AI)' }),
        el('span', { className: 'pj-muted', text: 'Grounded in Brief, Brand Voice & Research' }),
        el('button', {
          className: 'pj-btn',
          attrs: { type: 'button', 'data-action': 'toggle-assistant', 'data-assistant-kind': 'build', 'aria-expanded': 'true' },
          text: 'Collapse \u25B4',
          on: { click: function () { state.openAssistants.build = false; render(); } }
        })
      ])
    ];
    renderAssistantKeyControls(kids);

    kids.push(el('input', {
      className: 'pj-input',
      attrs: { type: 'text', placeholder: 'Optional guidance (e.g. concise headline, emphasize warranty)', 'data-field': 'buildGuidance' },
      value: state.drafts.buildGuidance,
      on: { input: function (e) { state.drafts.buildGuidance = e.target.value; } }
    }));
    kids.push(el('button', {
      className: 'pj-btn',
      attrs: { 'data-action': 'propose-build-copy' },
      text: 'Draft section copy with AI',
      disabled: state.busy || !a || !a.key.configured,
      on: { click: function () {
        busy(api('POST', '/api/studio/assistant/build/propose', { sectionId: loc.sectionId, guidance: state.drafts.buildGuidance }).then(function (res) {
          if (res.status === 200) {
            var prop = res.json.proposal;
            state.assistant = res.json;
            state.buildDiscarded = (res.json.rejected || []).length;
            if (prop && prop.id && prop.fields && prop.fields.length) {
              state.buildProposal = prop;
              state.buildProposalDraft = {};
              state.buildProposalSelected = {};
              prop.fields.forEach(function (f) {
                state.buildProposalDraft[f.key] = f.proposedValue;
                state.buildProposalSelected[f.key] = true;
              });
              state.notice = prop.fields.length + ' field' + (prop.fields.length === 1 ? '' : 's') + ' drafted. Review and edit before applying.';
            } else {
              state.buildProposal = null;
              state.notice = 'The assistant did not return any valid copy suggestions for this section.';
            }
          } else {
            fail(res);
          }
        }));
      } }
    }));

    var prop = state.buildProposal && state.buildProposal.sectionId === loc.sectionId ? state.buildProposal : null;
    if (prop) {
      var propKids = [];
      if (prop.rationale) {
        propKids.push(el('div', { className: 'pj-muted', text: 'Why: ' + prop.rationale }));
      }
      prop.fields.forEach(function (f) {
        var included = state.buildProposalSelected[f.key] !== false;
        var draftVal = f.key in state.buildProposalDraft ? state.buildProposalDraft[f.key] : f.proposedValue;
        propKids.push(el('div', { className: 'pj-subcard', attrs: { 'data-build-proposal-field': f.key } }, [
          el('div', { className: 'pj-live-head' }, [
            el('strong', { text: f.label }),
            el('button', {
              className: 'pj-chip' + (included ? ' pj-chip-on' : ''),
              attrs: { 'aria-pressed': String(included), 'data-action': 'toggle-build-field', 'data-field-key': f.key },
              text: included ? '\u2713 Include' : 'Skip',
              on: { click: function () { state.buildProposalSelected[f.key] = !included; render(); } }
            })
          ]),
          el('div', { className: 'pj-muted', text: 'Current: ' + (f.currentValue || '(empty)') }),
          el('textarea', {
            className: 'pj-input',
            attrs: { rows: '2', 'data-build-proposed-value': f.key },
            value: draftVal,
            on: {
              input: function (e) { state.buildProposalDraft[f.key] = e.target.value; },
              change: function (e) { state.buildProposalDraft[f.key] = e.target.value; }
            }
          })
        ]));
      });
      propKids.push(el('div', { className: 'pj-row' }, [
        el('button', {
          className: 'pj-btn pj-primary',
          attrs: { 'data-action': 'accept-build-copy' },
          text: 'Apply proposed copy',
          disabled: state.busy,
          on: { click: function () {
            var selectedKeys = prop.fields.filter(function (f) { return state.buildProposalSelected[f.key] !== false; }).map(function (f) { return f.key; });
            var overrides = {};
            selectedKeys.forEach(function (k) {
              if (k in state.buildProposalDraft) overrides[k] = state.buildProposalDraft[k];
            });
            postAction('/api/studio/assistant/build/accept', { proposalId: prop.id, selectedKeys: selectedKeys, overrides: overrides }, 'Proposed copy applied to section.').then(function (res) {
              if (res) {
                state.buildProposal = null;
                state.buildProposalDraft = {};
                state.buildProposalSelected = {};
                state.sectionDraft = {};
                if (res.json.section) state.selectedSection = res.json.section;
                render();
              }
            });
          } }
        }),
        el('button', {
          className: 'pj-btn',
          attrs: { 'data-action': 'dismiss-build-copy' },
          text: 'Dismiss',
          on: { click: function () {
            api('POST', '/api/studio/assistant/dismiss', { proposalId: prop.id });
            state.buildProposal = null;
            state.buildProposalDraft = {};
            state.buildProposalSelected = {};
            render();
          } }
        })
      ]));
      kids.push(el('div', { className: 'pj-proposal', attrs: { 'data-build-proposal': prop.id } }, propKids));
    }

    if (state.buildDiscarded > 0) {
      kids.push(el('div', {
        className: 'pj-hint',
        attrs: { 'data-build-discarded': String(state.buildDiscarded) },
        text: state.buildDiscarded + ' proposed field' + (state.buildDiscarded === 1 ? ' was' : 's were') + ' discarded because of invalid field keys or placeholder text.'
      }));
    }

    return el('div', { className: 'pj-subcard', attrs: { 'data-section': 'build-assistant' } }, kids);
  }

  function renderAssistant() {
    var a = state.assistant;
    var configured = Boolean(a && a.key && a.key.configured);
    var hasActivity = configured || state.notes.length > 0 || state.proposals.length > 0 || state.discarded > 0;
    var isOpen = state.openAssistants.research !== undefined ? state.openAssistants.research : hasActivity;
    if (!isOpen) {
      return el('div', { className: 'pj-card pj-ai-bar', attrs: { 'data-section': 'assistant' } }, [
        el('div', { className: 'pj-live-head' }, [
          el('strong', { text: '\u2728 Research assistant' }),
          el('span', { className: 'pj-muted', text: 'Optional BYOK AI \u2014 paste interview notes to extract quote-verified findings' }),
          el('button', {
            className: 'pj-btn',
            attrs: { type: 'button', 'data-action': 'toggle-assistant', 'data-assistant-kind': 'research', 'aria-expanded': 'false' },
            text: 'Expand \u25BE',
            on: { click: function () { state.openAssistants.research = true; render(); } }
          })
        ])
      ]);
    }
    var kids = [
      el('div', { className: 'pj-live-head' }, [
        el('h3', { text: '\u2728 Research assistant' }),
        el('span', {}),
        el('button', {
          className: 'pj-btn',
          attrs: { type: 'button', 'data-action': 'toggle-assistant', 'data-assistant-kind': 'research', 'aria-expanded': 'true' },
          text: 'Collapse \u25B4',
          on: { click: function () { state.openAssistants.research = false; render(); } }
        })
      ])
    ];
    kids.push(el('p', { className: 'pj-muted', text: 'Paste interview notes or a workshop transcript. The assistant proposes findings, and each one comes with a quote that really is in your notes. Nothing is added to the project until you accept it.' }));
    renderAssistantKeyControls(kids);

    var typeSelect = makeSelect(SOURCE_TYPES, state.drafts.noteType, { 'data-field': 'noteType' }, function (e) { state.drafts.noteType = e.target.value; });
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
    '.pj-shell{display:flex;flex:0 0 auto;gap:1.5rem;min-height:100%;height:auto;align-items:flex-start;padding:1.5rem 1.75rem 5rem;overflow:visible;color:var(--text,#fafafa);font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,sans-serif;font-size:1rem;font-weight:400;line-height:1.55;max-width:1360px;width:100%;margin:0 auto}',
    '.pj-rail{display:flex;flex-direction:column;gap:.45rem;min-width:260px;width:260px;flex-shrink:0;position:sticky;top:1.25rem;align-self:flex-start;max-height:calc(100vh - 6.5rem);overflow-y:auto;padding-bottom:.5rem}',
    '.pj-rail-footer{margin-top:.5rem;padding-top:.75rem;border-top:1px solid var(--border,#27272a);display:flex;flex-direction:column;gap:.45rem}',
    '.pj-rail-reset{width:100%;display:flex;align-items:center;justify-content:center;gap:.4rem;padding:.54rem .85rem;border-radius:9px;border:1px solid rgba(239,68,68,.28);background:rgba(239,68,68,.06);color:#fca5a5;cursor:pointer;font-family:inherit;font-size:.875rem;font-weight:600;transition:color .15s ease,border-color .15s ease,background .15s ease}',
    '.pj-rail-reset:hover:not([disabled]){color:#fecaca;border-color:rgba(239,68,68,.6);background:rgba(239,68,68,.15)}',
    '.pj-rail-reset:focus-visible{outline:2px solid var(--danger,#ef4444);outline-offset:2px}',
    '.pj-rail-reset[disabled]{opacity:.48;cursor:not-allowed}',
    '.pj-rail-exit{width:100%;display:flex;align-items:center;justify-content:center;gap:.4rem;padding:.58rem .85rem;border-radius:9px;border:1px solid var(--border,#27272a);background:rgba(255,255,255,.025);color:var(--text-muted,#a1a1aa);cursor:pointer;font-family:inherit;font-size:.9375rem;font-weight:600;transition:color .15s ease,border-color .15s ease,background .15s ease}',
    '.pj-rail-exit:hover{color:#fff;border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.06)}',
    '.pj-rail-exit:focus-visible{outline:2px solid var(--primary,#6366f1);outline-offset:2px}',
    '.pj-progress{padding:.85rem .95rem;border:1px solid var(--border,#27272a);border-radius:10px;background:rgba(255,255,255,.03);display:flex;flex-direction:column;gap:.45rem;margin-bottom:.3rem}',
    '.pj-progress-head{display:flex;justify-content:space-between;align-items:center;font-size:.9375rem;font-weight:600}',
    '.pj-progress-label{color:var(--text-muted,#a1a1aa);font-weight:600}',
    '.pj-progress-bar{height:6px;border-radius:999px;background:rgba(148,163,184,.2);overflow:hidden}',
    '.pj-progress-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,var(--primary,#6366f1),var(--success,#22c55e));transition:width .25s ease}',
    '.pj-rail-next{margin-top:.3rem;width:100%;padding:.42rem .65rem;border-radius:7px;border:1px solid rgba(99,102,241,.4);background:rgba(99,102,241,.12);color:#c7d2fe;font-family:inherit;font-size:.8125rem;font-weight:600;text-align:left;cursor:pointer;transition:background .15s ease,border-color .15s ease}',
    '.pj-rail-next:hover{background:rgba(99,102,241,.22);border-color:rgba(99,102,241,.7);color:#fff}',
    '.pj-rail-next:focus-visible{outline:2px solid var(--primary,#6366f1);outline-offset:2px}',
    '.pj-stage{display:flex;align-items:center;gap:.5rem;padding:.68rem .85rem;border:1px solid var(--border,#27272a);border-radius:9px;background:var(--surface,#121214);color:inherit;cursor:pointer;text-align:left;font-family:inherit;font-size:.9375rem;font-weight:500;line-height:1.35;transition:border-color .15s ease,background .15s ease}',
    '.pj-stage:hover{border-color:rgba(99,102,241,.55);background:#18181c}',
    '.pj-stage.pj-selected{border-color:var(--primary,#6366f1);background:rgba(99,102,241,.14)}',
    '.pj-stage.pj-selected .pj-stage-title{font-weight:700;color:#fff}',
    '.pj-stage.pj-done .pj-icon{color:var(--success,#22c55e)}.pj-stage.pj-in-progress .pj-icon{color:var(--primary,#6366f1)}.pj-stage.pj-todo{opacity:.82}',
    '.pj-stage-num{color:var(--text-muted,#9a9aa6);font-size:.8125rem;font-weight:600;min-width:1.15rem}',
    '.pj-stage-title{flex:1;font-weight:600}.pj-count{color:var(--text-muted,#9a9aa6);font-size:.8125rem;font-weight:600}',
    '.pj-main{flex:1;display:flex;flex-direction:column;gap:1.25rem;min-width:0;padding-bottom:4.5rem}',
    '.pj-header{display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;padding-bottom:.3rem}.pj-header h2{margin:0 .4rem 0 0;font-size:2.125rem;font-weight:800;line-height:1.15;letter-spacing:-.03em;color:#fff}',
    '.pj-pill{padding:.24rem .72rem;border-radius:999px;font-size:.8125rem;font-weight:700;letter-spacing:.01em}',
    '.pj-pill-ok{background:#064e3b;color:#6ee7b7}.pj-pill-draft{background:#1e293b;color:#cbd5e1}.pj-pill-warn{background:#451a03;color:#fcd34d}',
    '.pj-card,.pj-next,.pj-create{border:1px solid var(--border,#27272a);border-radius:12px;background:var(--surface,#121214);padding:1.35rem 1.5rem;display:flex;flex-direction:column;gap:.8rem}',
    '.pj-card h3{font-size:1.4375rem;line-height:1.25;font-weight:700;letter-spacing:-.02em;color:#fff;margin:0}',
    '.pj-create h2{font-size:2.125rem;line-height:1.15;font-weight:800;letter-spacing:-.03em;color:#fff;margin:0}',
    '.pj-create p{font-size:1rem;font-weight:400;line-height:1.6;color:var(--text-muted,#a1a1aa)}',
    '.pj-stage-banner{background:linear-gradient(180deg,rgba(99,102,241,.1),rgba(18,18,20,.96))}',
    '.pj-stage-banner h3{font-size:1.75rem;line-height:1.2;font-weight:800;letter-spacing:-.025em;color:#fff}',
    '.pj-guide{color:#d4d4d8;font-size:1rem;font-weight:500;line-height:1.6;max-width:72ch}',
    '.pj-subcard{border:1px solid var(--border,#27272a);border-radius:10px;background:rgba(255,255,255,.025);padding:1.05rem;display:flex;flex-direction:column;gap:.65rem}',
    '.pj-subcard>.pj-live-head strong{font-size:1.1875rem;font-weight:700;color:#fff;letter-spacing:-.01em}',
    '.pj-next{border-color:rgba(99,102,241,.65);background:rgba(99,102,241,.07)}.pj-next-done{border-color:rgba(34,197,94,.45);background:rgba(34,197,94,.07)}.pj-next-label{font-size:.8125rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--primary,#6366f1)}.pj-next-label-done{color:#4ade80}.pj-next-message{font-weight:700;font-size:1.1875rem;line-height:1.35;color:#fff}',
    '.pj-next-substep{font-size:1.125rem;font-weight:700;color:#fff}.pj-next-guidance{margin:0;color:#d4d4d8;font-size:1rem;line-height:1.55;max-width:72ch}',
    '.pj-next-loc{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}',
    '.pj-path{font-size:.8125rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--text-muted,#9a9aa6);opacity:.85}.pj-muted,.pj-hint{color:var(--text-muted,#a1a1aa);font-size:.9375rem;font-weight:400;line-height:1.55}',
    '.pj-input{width:100%;padding:.56rem .75rem;border-radius:7px;border:1px solid var(--border,#22304d);background:var(--bg,#0b0f19);color:inherit;font:inherit;transition:border-color .15s ease}',
    '.pj-input:focus-visible,.pj-btn:focus-visible,.pj-chip:focus-visible,.pj-stage:focus-visible{outline:2px solid var(--primary,#3b82f6);outline-offset:2px}',
    '.pj-btn{padding:.52rem 1rem;border-radius:7px;border:1px solid var(--border,#27272a);background:var(--surface-light,#18181c);color:inherit;cursor:pointer;font:inherit;font-weight:600;text-decoration:none;align-self:flex-start;transition:background .15s ease,border-color .15s ease}',
    '.pj-btn:hover:not([disabled]){background:#26354d;border-color:#3b4d6e}',
    '.pj-btn[disabled]{opacity:.48;cursor:not-allowed}.pj-primary{background:var(--primary,#6366f1);border-color:var(--primary,#6366f1);color:#fff;font-weight:600}',
    '.pj-primary:hover:not([disabled]){background:var(--primary-hover,#4f46e5);border-color:var(--primary-hover,#4f46e5)}',
    '.pj-btn-danger-ghost{border-color:rgba(239,68,68,.3);background:rgba(239,68,68,.06);color:#fca5a5}',
    '.pj-btn-danger-ghost:hover:not([disabled]){border-color:rgba(239,68,68,.6);background:rgba(239,68,68,.16);color:#fecaca}',
    '.pj-checks-toggle{margin-left:auto;padding:.3rem .75rem;border-radius:999px;border:1px solid var(--border,#27272a);background:rgba(255,255,255,.04);color:#e4e4e7;cursor:pointer;font-family:inherit;font-size:.8125rem;font-weight:700;transition:border-color .15s ease,background .15s ease}',
    '.pj-checks-toggle:hover{border-color:rgba(99,102,241,.55);background:rgba(99,102,241,.14);color:#fff}',
    '.pj-checks-toggle-ok{border-color:rgba(34,197,94,.4);background:rgba(34,197,94,.12);color:#86efac}',
    '.pj-id-chip{font-size:.75rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--text-muted,#9a9aa6);background:rgba(255,255,255,.04);border:1px solid var(--border,#27272a);border-radius:6px;padding:.14rem .45rem;white-space:nowrap}',
    '.pj-add-trigger{border-style:dashed;background:rgba(255,255,255,.02);color:#e4e4e7}',
    '.pj-add-trigger:hover:not([disabled]){border-color:var(--primary,#6366f1);background:rgba(99,102,241,.1);color:#fff}',
    '.pj-ai-bar{padding:.9rem 1.15rem;background:rgba(99,102,241,.04);border-color:rgba(99,102,241,.28)}',
    '.pj-chip{padding:.36rem .8rem;border-radius:999px;border:1px solid var(--border,#27272a);background:transparent;color:inherit;cursor:pointer;font-size:.875rem;font-weight:600;transition:all .15s ease}',
    '.pj-chip:hover:not([disabled]){border-color:var(--primary,#6366f1)}',
    '.pj-chip-on{background:rgba(99,102,241,.22);border-color:var(--primary,#6366f1);color:#c7d2fe;font-weight:700}',
    '.pj-color-row{display:flex;align-items:center;gap:.45rem}',
    '.pj-color-swatch{width:38px;height:36px;padding:2px;border:1px solid var(--border,#22304d);border-radius:7px;background:var(--bg,#0b0f19);cursor:pointer;flex-shrink:0}',
    '.pj-stage-footer{display:flex;justify-content:space-between;align-items:center;gap:.75rem;flex-wrap:wrap;padding-top:.75rem;border-top:1px solid var(--border,#22304d)}',
    '.pj-metric{border:1px solid var(--border,#22304d);border-radius:9px;padding:.85rem;background:rgba(255,255,255,.02);display:flex;flex-direction:column;gap:.25rem}',
    '.pj-checks{list-style:none;display:flex;flex-direction:column;gap:.4rem}.pj-ok{color:var(--success,#10b981)}.pj-sub-ok{color:#94a3b8}.pj-open{color:#fca5a5}',
    '.pj-error{border:1px solid #7f1d1d;background:#2a1111;color:#fca5a5;border-radius:9px;padding:.8rem}.pj-problem{font-family:monospace;font-size:.875rem;margin-top:.25rem}',
    '.pj-notice{border:1px solid #14532d;background:#0f2a1a;color:#86efac;border-radius:9px;padding:.7rem .9rem}',
    '.pj-server-reminder{border:1px solid #854d0e;background:#2b1d0b;color:#fde68a;border-radius:9px;padding:.8rem 1rem;font-weight:600}',
    '.pj-generated{display:flex;align-items:flex-start;gap:.85rem;border:1px solid #15803d;background:#0b2418;color:#bbf7d0;border-radius:10px;padding:1rem 1.1rem}.pj-generated-check{display:grid;place-items:center;flex:0 0 2rem;height:2rem;border-radius:50%;background:#166534;color:#dcfce7;font-size:1.2rem;font-weight:800}.pj-generated strong{display:block;color:#dcfce7;font-size:1.05rem}.pj-generated p{margin:.25rem 0 0;color:#a7f3d0;overflow-wrap:anywhere}',
    '.pj-proposal{border:1px solid var(--border,#27272a);border-radius:10px;padding:1rem;display:flex;flex-direction:column;gap:.5rem}',
    '.pj-proposal-statement{font-size:1.1875rem;font-weight:700;color:#fff;line-height:1.4}.pj-quote{border-left:3px solid var(--primary,#6366f1);padding-left:.8rem;color:#d4d4d8;font-size:.9375rem;font-weight:400;font-style:italic;line-height:1.55}',
    '.pj-notes-form{display:flex;flex-direction:column;gap:.6rem}.pj-empty{margin:auto;color:var(--text-muted,#9a9aa6)}',
    '.pj-live-head{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}.pj-live-head h3{margin:0;margin-right:.2rem}.pj-live-head span{flex:1}',
    '.pj-live-frame{width:100%;height:clamp(320px,55vh,560px);border:1px solid var(--border,#27272a);border-radius:10px;background:#fff}',
    '.pj-field{display:flex;flex-direction:column;gap:.25rem;min-width:0}',
    '.pj-field-label{font-size:1rem;font-weight:700;color:#f4f4f5;line-height:1.4;margin-top:.45rem;letter-spacing:0}',
    '.pj-badge{display:inline-flex;align-items:center;padding:.15rem .5rem;border-radius:999px;font-size:.75rem;font-weight:600;line-height:1.3;white-space:nowrap}',
    '.pj-badge-ok{background:rgba(16,185,129,.16);color:#6ee7b7;border:1px solid rgba(16,185,129,.35)}',
    '.pj-badge-warn{background:rgba(245,158,11,.16);color:#fcd34d;border:1px solid rgba(245,158,11,.4)}',
    '.pj-shell{width:100%;max-width:none;gap:2.25rem;padding:1.5rem 2rem 5rem}',
    '.pj-main{max-width:none;width:100%;flex:1;min-width:0}',
    '.pj-row{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}.pj-row>.pj-input{width:auto;min-width:190px;flex:1}',
    '.pj-tok-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:.95rem}',
    '.pj-tok-field{display:flex;flex-direction:column;gap:.35rem}',
    '.pj-page-group{border-top:1px solid var(--border,#27272a);padding-top:.95rem;display:flex;flex-direction:column;gap:.55rem}',
    '.pj-page-head{font-size:1.1875rem;font-weight:700;color:#fff;letter-spacing:-.01em}',
    '.pj-sec-row{display:flex;align-items:center;justify-content:space-between;gap:.6rem;flex-wrap:wrap;padding:.55rem .7rem;border-radius:7px;background:rgba(255,255,255,.035)}',
    '.pj-create-wrap{flex:1;min-height:100%;display:flex;align-items:flex-start;justify-content:center;padding:2.5rem 1.5rem 5.5rem}',
    '.pj-start-col{max-width:600px;width:100%;display:flex;flex-direction:column;gap:1.5rem}',
    '.pj-create{width:100%;text-align:left;box-shadow:var(--shadow-md,0 8px 24px -8px rgba(0,0,0,.55))}',
    '.pj-create-label{margin-top:.1rem}',
    '.pj-create-actions{display:flex;flex-wrap:wrap;gap:.65rem;align-items:center;margin-top:.25rem}',
    '.pj-recent{border:1px solid var(--border,#27272a);border-radius:12px;background:var(--surface,#121214);padding:1.25rem 1.4rem;display:flex;flex-direction:column;gap:.85rem}',
    '.pj-recent-head{display:flex;align-items:center;gap:.65rem;flex-wrap:wrap}',
    '.pj-recent-head h3{margin:0;font-size:1.25rem;font-weight:700;letter-spacing:-.015em;color:#fff}',
    '.pj-recent-settings{margin-left:auto;background:transparent;border:none;color:var(--primary,#6366f1);font-family:inherit;font-size:.875rem;font-weight:600;cursor:pointer;padding:.25rem .45rem;border-radius:6px;transition:background .15s ease,color .15s ease}',
    '.pj-recent-settings:hover{background:rgba(99,102,241,.14);color:#c7d2fe}',
    '.pj-recent-settings:focus-visible{outline:2px solid var(--primary,#6366f1);outline-offset:2px}',
    '.pj-recent-list{display:flex;flex-direction:column;gap:.45rem}',
    '.pj-recent-item{width:100%;display:flex;align-items:center;justify-content:space-between;gap:.85rem;padding:.78rem .95rem;border-radius:10px;border:1px solid var(--border,#27272a);background:rgba(255,255,255,.02);color:inherit;text-align:left;cursor:pointer;font-family:inherit;transition:border-color .15s ease,background .15s ease,transform .15s ease}',
    '.pj-recent-item:hover{border-color:rgba(99,102,241,.55);background:rgba(99,102,241,.08)}',
    '.pj-recent-item:hover .pj-recent-arrow{transform:translateX(3px);color:#fff}',
    '.pj-recent-item:focus-visible{outline:2px solid var(--primary,#6366f1);outline-offset:2px}',
    '.pj-recent-current{border-color:rgba(99,102,241,.4);background:rgba(99,102,241,.05)}',
    '.pj-recent-info{min-width:0;display:flex;flex-direction:column;gap:.2rem}',
    '.pj-recent-title-row{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}',
    '.pj-recent-name{font-size:1rem;font-weight:700;color:#fff}',
    '.pj-recent-path{font-size:.8125rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--text-muted,#9a9aa6);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.pj-recent-arrow{font-size:1.1rem;font-weight:700;color:var(--text-muted,#9a9aa6);flex-shrink:0;transition:transform .15s ease,color .15s ease}',
    '.pj-pill-active{background:rgba(99,102,241,.22);color:#c7d2fe}',
    '.pj-recent-empty{margin:0;padding:.35rem 0}',
    '.pj-input-prompt{border-style:dashed;background:rgba(255,255,255,.015)}',
    '.pj-input-prompt::placeholder{color:var(--text-muted,#9a9aa6);opacity:.85;font-style:italic}',
    '.pj-sec-info{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.pj-subcard:focus-within{border-color:var(--primary,#6366f1);box-shadow:0 0 0 1px rgba(99,102,241,.4);background:rgba(99,102,241,.04)}',
    '.pj-card[data-section="section-editor"]{border-color:var(--primary,#6366f1);box-shadow:0 0 0 1px rgba(99,102,241,.35)}',
    '.pj-trace-drawer{border:1px solid var(--border,#27272a);border-radius:8px;padding:.55rem .8rem;background:rgba(255,255,255,.015)}',
    '.pj-trace-summary{cursor:pointer;font-size:.875rem;font-weight:600;color:var(--text-muted,#a1a1aa);user-select:none}.pj-trace-summary:hover{color:#fff}',
    '.pj-section-picker{border-style:dashed;border-color:rgba(99,102,241,.45);background:rgba(99,102,241,.05)}',
    'textarea.pj-input{min-height:110px;resize:vertical;line-height:1.55}',
    '.pj-drag-handle{cursor:grab;color:var(--text-muted,#9a9aa6);user-select:none;font-weight:700;letter-spacing:-1px}.pj-drag-handle:active{cursor:grabbing}',
    '.pj-sec-row.pj-dragging{opacity:.45}',
    '.pj-sec-row.pj-drag-over{outline:2px dashed var(--primary,#6366f1);outline-offset:2px;background:rgba(99,102,241,.12)}',
    '.pj-show-attention .pj-needs-attention,.pj-show-attention .pj-input.pj-input-prompt{border-color:#ef4444 !important;box-shadow:0 0 0 1px rgba(239,68,68,.35)}',
    '.pj-hint[data-structure-gaps]{border:1px solid rgba(239,68,68,.55);background:rgba(239,68,68,.08);color:#fca5a5;border-radius:8px;padding:.65rem .85rem}',
    '.pj-chip{max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}',
    '.pj-id-chip{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.7rem;color:var(--text-muted,#71717a);opacity:.65;padding:.1rem .35rem;border-radius:4px;background:rgba(255,255,255,.03)}',
    '.pj-collapse-btn{background:transparent;border:none;color:var(--text-muted,#9a9aa6);font-size:.8rem;cursor:pointer;padding:.15rem .4rem;border-radius:4px}.pj-collapse-btn:hover{color:#fff;background:rgba(255,255,255,.06)}',
    '.pj-subcard.pj-collapsed>*:not(.pj-live-head){display:none}',
    '@media (max-width: 960px){.pj-shell{flex-direction:column;padding:1.1rem 1rem 4rem}.pj-rail{position:static;top:auto;max-height:none;width:100%;min-width:0;overflow:visible}.pj-main{padding-bottom:3.5rem}}',
    '@media (max-width: 640px){.pj-header h2,.pj-create h2{font-size:1.625rem}.pj-stage-banner h3{font-size:1.375rem}.pj-card h3{font-size:1.25rem}.pj-card,.pj-next,.pj-create,.pj-recent{padding:1.05rem}.pj-tok-grid{grid-template-columns:1fr}}'
  ].join('\n');

  // Restore last active stage on browser refresh
  try {
    var savedStage = win.sessionStorage.getItem('sitespec_studio_stage');
    if (savedStage) {
      state.selected = savedStage;
      state.userPicked = true;
    }
  } catch (_) {}

  // Persist stage whenever user clicks a rail item
  root.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.pj-rail [data-stage]') : null;
    if (btn) {
      var st = btn.getAttribute('data-stage');
      if (st) {
        try { win.sessionStorage.setItem('sitespec_studio_stage', st); } catch (_) {}
      }
    }
  });

  if (doc.addEventListener) doc.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 's' || e.key === 'S')) {
      if (!root || root.offsetParent === null) return;
      e.preventDefault();
      var active = doc.activeElement;
      var scope = active && active.closest ? active.closest('.pj-subcard, .pj-card') : null;
      var saveBtn = scope && scope.querySelector('[data-action^="save-"]');
      if (!saveBtn) saveBtn = qs('.pj-btn.pj-primary[data-action^="save-"]');
      if (saveBtn && !saveBtn.disabled) saveBtn.click();
    }
  });

  win.SiteSpecProject = { init: load, refresh: load, resetAndRefresh: resetAndRefresh, openActive: openActive, showStart: showStart, setRecentProjects: setRecentProjects, edit: edit, selectSection: selectSection, state: state };
  load();
})(window, document, fetch);
