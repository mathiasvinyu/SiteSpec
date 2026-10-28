import fs from "node:fs";
import http from "node:http";
import { validateSiteSpec } from "../validator/index.js";
import { meetsContrastTarget } from "../validator/wcag-contrast.js";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Generates a self-contained, zero-dependency interactive HTML Blueprint Inspector & Live Site Preview
 * for any SiteSpec v1 document.
 */
export function renderPreviewHtml(rawContent: string, fileLabel = "specification.sitespec.yaml"): string {
  const result = validateSiteSpec(rawContent, { verifyContentHash: true });
  const doc = result.document;

  const semanticLight = doc?.designSystem.colors.semantic.light;
  const contrastTarget = doc?.designSystem.colors.contrastTarget ?? "WCAG-AA";

  const contrastChecks = semanticLight
    ? [
        {
          label: "textPrimary on backgroundPrimary",
          fg: semanticLight.textPrimary,
          bg: semanticLight.backgroundPrimary,
          ...meetsContrastTarget(semanticLight.textPrimary, semanticLight.backgroundPrimary, contrastTarget)
        },
        {
          label: "textPrimary on surfaceCard",
          fg: semanticLight.textPrimary,
          bg: semanticLight.surfaceCard,
          ...meetsContrastTarget(semanticLight.textPrimary, semanticLight.surfaceCard, contrastTarget)
        },
        {
          label: "textOnBrand on actionPrimary",
          fg: semanticLight.textOnBrand,
          bg: semanticLight.actionPrimary,
          ...meetsContrastTarget(semanticLight.textOnBrand, semanticLight.actionPrimary, contrastTarget)
        },
        {
          label: "textInverse on backgroundInverse",
          fg: semanticLight.textInverse,
          bg: semanticLight.backgroundInverse,
          ...meetsContrastTarget(semanticLight.textInverse, semanticLight.backgroundInverse, contrastTarget)
        }
      ]
    : [];

  const payloadJson = JSON.stringify({
    fileLabel,
    valid: result.valid,
    readyForGeneration: result.readyForGeneration,
    computedContentHash: result.computedContentHash,
    errors: result.errors,
    warnings: result.warnings,
    contrastChecks,
    document: doc
  }).replace(/</g, "\\u003c");

  const bgPrimary = semanticLight?.backgroundPrimary ?? "#F8FAFC";
  const bgSecondary = semanticLight?.backgroundSecondary ?? "#EEF3F6";
  const bgMuted = semanticLight?.backgroundMuted ?? "#E3F5EE";
  const bgInverse = semanticLight?.backgroundInverse ?? "#071F18";
  const surfaceCard = semanticLight?.surfaceCard ?? "#FFFFFF";
  const textPrimary = semanticLight?.textPrimary ?? "#0B1114";
  const textSecondary = semanticLight?.textSecondary ?? "#233038";
  const textMuted = semanticLight?.textMuted ?? "#4A5A65";
  const textInverse = semanticLight?.textInverse ?? "#F8FAFC";
  const textOnBrand = semanticLight?.textOnBrand ?? "#FFFFFF";
  const actionPrimary = semanticLight?.actionPrimary ?? "#0D3328";
  const actionPrimaryHover = semanticLight?.actionPrimaryHover ?? "#144D3C";
  const actionSecondary = semanticLight?.actionSecondary ?? "#C97A10";
  const borderSubtle = semanticLight?.borderSubtle ?? "#D5DEE4";
  const statusSuccess = semanticLight?.statusSuccess ?? "#1B6650";
  const statusError = semanticLight?.statusError ?? "#B42318";
  const statusWarning = semanticLight?.statusWarning ?? "#C97A10";
  const headingFont = doc?.designSystem.typography.fontFamilies.heading.name ?? "system-ui";
  const bodyFont = doc?.designSystem.typography.fontFamilies.body.name ?? "system-ui";

  return `<!DOCTYPE html>
<html lang="${escapeHtml(doc?.site.locales.default ?? "en")}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(doc?.site.name ?? "SiteSpec v1")} — SiteSpec v1 Blueprint & Live Preview</title>
  <style>
    :root {
      --bg-primary: ${escapeHtml(bgPrimary)};
      --bg-secondary: ${escapeHtml(bgSecondary)};
      --bg-muted: ${escapeHtml(bgMuted)};
      --bg-inverse: ${escapeHtml(bgInverse)};
      --surface-card: ${escapeHtml(surfaceCard)};
      --text-primary: ${escapeHtml(textPrimary)};
      --text-secondary: ${escapeHtml(textSecondary)};
      --text-muted: ${escapeHtml(textMuted)};
      --text-inverse: ${escapeHtml(textInverse)};
      --text-on-brand: ${escapeHtml(textOnBrand)};
      --action-primary: ${escapeHtml(actionPrimary)};
      --action-primary-hover: ${escapeHtml(actionPrimaryHover)};
      --action-secondary: ${escapeHtml(actionSecondary)};
      --border-subtle: ${escapeHtml(borderSubtle)};
      --status-success: ${escapeHtml(statusSuccess)};
      --status-error: ${escapeHtml(statusError)};
      --status-warning: ${escapeHtml(statusWarning)};
      --font-heading: "${escapeHtml(headingFont)}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --font-body: "${escapeHtml(bodyFont)}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-body);
      background: var(--bg-primary);
      color: var(--text-primary);
      line-height: 1.6;
    }
    /* Studio Control Bar */
    .studio-bar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: #0B1114;
      color: #F8FAFC;
      padding: 0.65rem 1.25rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      border-bottom: 1px solid #233038;
      font-size: 0.85rem;
    }
    .studio-bar-left, .studio-bar-right {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.02em;
    }
    .badge-pass { background: rgba(27, 102, 80, 0.25); color: #6EE7B7; border: 1px solid #1B6650; }
    .badge-fail { background: rgba(180, 35, 24, 0.25); color: #FCA5A5; border: 1px solid #B42318; }
    .badge-neutral { background: #1E293B; color: #CBD5E1; border: 1px solid #334155; }
    .mode-switch {
      display: inline-flex;
      background: #162026;
      padding: 0.2rem;
      border-radius: 6px;
      border: 1px solid #2A3A44;
    }
    .mode-btn {
      background: transparent;
      color: #94A3B8;
      border: none;
      padding: 0.35rem 0.75rem;
      border-radius: 4px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
    }
    .mode-btn.active {
      background: var(--action-primary);
      color: var(--text-on-brand);
    }
    .route-select {
      background: #162026;
      color: #F8FAFC;
      border: 1px solid #2A3A44;
      padding: 0.35rem 0.65rem;
      border-radius: 6px;
      font-size: 0.8rem;
    }

    /* Live Site Preview Styling */
    .site-header {
      background: var(--surface-card);
      border-bottom: 1px solid var(--border-subtle);
      padding: 1rem 2rem;
    }
    .site-header-inner {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      flex-wrap: wrap;
    }
    .site-brand {
      display: flex;
      flex-direction: column;
      text-decoration: none;
      color: var(--text-primary);
      cursor: pointer;
    }
    .site-brand-name {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 1.25rem;
      letter-spacing: -0.02em;
    }
    .site-brand-tagline {
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .site-nav {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      flex-wrap: wrap;
    }
    .nav-link {
      background: none;
      border: none;
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--text-secondary);
      cursor: pointer;
      padding: 0.4rem 0.6rem;
      border-radius: 6px;
    }
    .nav-link:hover, .nav-link.active {
      color: var(--action-primary);
      background: var(--bg-secondary);
    }
    .nav-cta {
      background: var(--action-primary);
      color: var(--text-on-brand);
      border: none;
      padding: 0.55rem 1.1rem;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.88rem;
      cursor: pointer;
    }
    .nav-cta:hover { background: var(--action-primary-hover); }

    .section {
      padding: 4.5rem 2rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .section-inverse {
      background: var(--bg-inverse);
      color: var(--text-inverse);
    }
    .section-muted {
      background: var(--bg-muted);
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }
    .overline {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--action-secondary);
      margin-bottom: 0.6rem;
    }
    .h1 {
      font-family: var(--font-heading);
      font-size: 2.5rem;
      line-height: 1.15;
      font-weight: 700;
      margin-bottom: 1rem;
      letter-spacing: -0.02em;
    }
    .h2 {
      font-family: var(--font-heading);
      font-size: 1.85rem;
      line-height: 1.2;
      font-weight: 700;
      margin-bottom: 1rem;
      letter-spacing: -0.015em;
    }
    .lead {
      font-size: 1.15rem;
      opacity: 0.9;
      max-width: 720px;
      margin-bottom: 1.75rem;
    }
    .btn-row { display: flex; gap: 1rem; flex-wrap: wrap; }
    .btn-primary {
      background: var(--action-secondary);
      color: #0B1114;
      border: none;
      padding: 0.75rem 1.4rem;
      border-radius: 6px;
      font-weight: 700;
      font-size: 0.95rem;
      cursor: pointer;
    }
    .btn-secondary {
      background: transparent;
      color: inherit;
      border: 1px solid currentColor;
      padding: 0.75rem 1.4rem;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.95rem;
      cursor: pointer;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-top: 1.75rem;
    }
    .card {
      background: var(--surface-card);
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1rem;
    }
    .card-badge {
      display: inline-block;
      align-self: flex-start;
      background: var(--bg-muted);
      color: var(--action-primary);
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
    }
    .stat-box {
      background: var(--surface-card);
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      padding: 1.5rem;
      text-align: center;
    }
    .stat-value {
      font-family: var(--font-heading);
      font-size: 2.1rem;
      font-weight: 700;
      color: var(--action-primary);
    }
    .stat-label {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }
    .site-footer {
      background: var(--bg-inverse);
      color: var(--text-inverse);
      padding: 3.5rem 2rem;
      font-size: 0.9rem;
    }

    /* Blueprint Inspector Styling */
    .inspector-wrap {
      max-width: 1240px;
      margin: 2rem auto;
      padding: 0 1.5rem 4rem;
    }
    .inspector-tabs {
      display: flex;
      gap: 0.5rem;
      border-bottom: 1px solid var(--border-subtle);
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .tab-btn {
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      padding: 0.65rem 1rem;
      font-weight: 600;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 0.9rem;
    }
    .tab-btn.active {
      color: var(--action-primary);
      border-bottom-color: var(--action-primary);
    }
    .panel-card {
      background: var(--surface-card);
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1.25rem;
    }
    .panel-title {
      font-family: var(--font-heading);
      font-size: 1.15rem;
      font-weight: 700;
      margin-bottom: 0.75rem;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
    }
    th, td {
      text-align: left;
      padding: 0.65rem 0.75rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    th {
      background: var(--bg-secondary);
      font-weight: 600;
      color: var(--text-secondary);
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.82rem;
      background: var(--bg-secondary);
      padding: 0.15rem 0.4rem;
      border-radius: 4px;
    }
    .swatch-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
      gap: 0.85rem;
    }
    .swatch {
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      overflow: hidden;
      background: var(--surface-card);
    }
    .swatch-color { height: 56px; }
    .swatch-meta { padding: 0.6rem 0.75rem; font-size: 0.8rem; }
    .form-field { margin-bottom: 1rem; }
    .form-field label { display: block; font-weight: 600; margin-bottom: 0.35rem; font-size: 0.9rem; }
    .form-field input, .form-field select, .form-field textarea {
      width: 100%;
      padding: 0.65rem 0.8rem;
      border: 1px solid var(--border-subtle);
      border-radius: 6px;
      font-family: inherit;
      font-size: 0.92rem;
    }
  </style>
</head>
<body>
  <div class="studio-bar">
    <div class="studio-bar-left">
      <strong>SiteSpec v1 Studio Preview</strong>
      <span class="badge badge-neutral" id="spec-file-label"></span>
      <span class="badge" id="validation-badge"></span>
      <span class="badge badge-neutral" id="hash-badge"></span>
    </div>
    <div class="studio-bar-right">
      <label for="route-picker" id="route-picker-label">Route:</label>
      <select id="route-picker" class="route-select"></select>
      <div class="mode-switch">
        <button class="mode-btn active" id="btn-mode-live" type="button">Live Website Preview</button>
        <button class="mode-btn" id="btn-mode-inspector" type="button">Blueprint Inspector</button>
      </div>
    </div>
  </div>

  <div id="live-preview-root"></div>
  <div id="inspector-root" style="display:none;"></div>

  <script>
    const PAYLOAD = ${payloadJson};
    const doc = PAYLOAD.document;

    let currentMode = "live"; // "live" | "inspector"
    let currentRoute = "/";
    let currentInspectorTab = "overview";

    const fileLabelEl = document.getElementById("spec-file-label");
    const valBadgeEl = document.getElementById("validation-badge");
    const hashBadgeEl = document.getElementById("hash-badge");
    const routePickerEl = document.getElementById("route-picker");
    const routePickerLabelEl = document.getElementById("route-picker-label");
    const btnLive = document.getElementById("btn-mode-live");
    const btnInspector = document.getElementById("btn-mode-inspector");
    const liveRoot = document.getElementById("live-preview-root");
    const inspectorRoot = document.getElementById("inspector-root");

    fileLabelEl.textContent = PAYLOAD.fileLabel + " (v" + (doc ? doc.specVersion : "1.0.0") + ")";
    if (PAYLOAD.valid) {
      valBadgeEl.className = "badge badge-pass";
      valBadgeEl.textContent = "VALIDATION PASS • READY FOR GENERATION: " + (PAYLOAD.readyForGeneration ? "YES" : "NO");
    } else {
      valBadgeEl.className = "badge badge-fail";
      valBadgeEl.textContent = "VALIDATION FAIL (" + PAYLOAD.errors.length + " errors)";
    }
    hashBadgeEl.textContent = PAYLOAD.computedContentHash ? PAYLOAD.computedContentHash.slice(0, 23) + "…" : "no-hash";

    function getAvailableRoutes() {
      if (!doc) return [];
      const routes = [];
      for (const page of doc.pages) {
        if (page.kind === "static" || page.kind === "collectionIndex") {
          routes.push({
            path: page.path,
            label: page.title + " (" + page.path + ")",
            page,
            item: null
          });
        } else if (page.kind === "collectionDetail" && page.contentTypeId) {
          const entries = (doc.contentModel.seedEntries && doc.contentModel.seedEntries[page.contentTypeId]) || [];
          for (const entry of entries) {
            const slug = entry.slug || entry.id;
            const concretePath = (page.routePattern || page.path).replace("{slug}", slug);
            routes.push({
              path: concretePath,
              label: (entry.title || entry.fullName || slug) + " (" + concretePath + ")",
              page,
              item: entry
            });
          }
        }
      }
      return routes;
    }

    const availableRoutes = getAvailableRoutes();

    function populateRoutePicker() {
      routePickerEl.innerHTML = "";
      for (const r of availableRoutes) {
        const opt = document.createElement("option");
        opt.value = r.path;
        opt.textContent = r.label;
        if (r.path === currentRoute) opt.selected = true;
        routePickerEl.appendChild(opt);
      }
    }

    function navigateToPageId(pageId, itemSlug) {
      if (!doc) return;
      const targetPage = doc.pages.find(p => p.id === pageId);
      if (!targetPage) return;
      if (targetPage.kind === "collectionDetail") {
        const entries = (doc.contentModel.seedEntries && doc.contentModel.seedEntries[targetPage.contentTypeId]) || [];
        const chosen = itemSlug ? entries.find(e => e.slug === itemSlug || e.id === itemSlug) : entries[0];
        if (chosen) {
          currentRoute = (targetPage.routePattern || targetPage.path).replace("{slug}", chosen.slug || chosen.id);
        }
      } else {
        currentRoute = targetPage.path;
      }
      populateRoutePicker();
      renderLiveSite();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    window.navigateToPageId = navigateToPageId;

    function resolveBoundItems(binding, currentItem) {
      if (!doc || !binding) return [];
      if (binding.source === "currentPageItem") {
        return currentItem ? [currentItem] : [];
      }
      if (binding.source === "contentType" && binding.contentTypeId) {
        let entries = [...((doc.contentModel.seedEntries && doc.contentModel.seedEntries[binding.contentTypeId]) || [])];
        if (binding.filter && binding.filter.field) {
          const { field, operator, value } = binding.filter;
          entries = entries.filter(e => {
            if (operator === "eq") return e[field] === value;
            if (operator === "neq") return e[field] !== value;
            return true;
          });
        }
        if (binding.limit) {
          entries = entries.slice(0, binding.limit);
        }
        return entries;
      }
      return [];
    }

    function renderSection(section, currentItem) {
      const props = section.props || {};
      const themeClass = section.themeOverride === "inverse"
        ? "section section-inverse"
        : section.themeOverride === "muted"
        ? "section section-muted"
        : "section";

      if (section.componentType === "hero-banner" || section.componentType === "page-header") {
        const pCta = props.primaryCta;
        const sCta = props.secondaryCta;
        return \`
          <section class="\${themeClass}">
            <div class="container">
              \${props.overline ? \`<div class="overline">\${props.overline}</div>\` : ""}
              <h1 class="h1">\${props.headline || ""}</h1>
              \${props.subheadline ? \`<p class="lead">\${props.subheadline}</p>\` : ""}
              \${(pCta || sCta) ? \`
                <div class="btn-row">
                  \${pCta ? \`<button class="btn-primary" onclick="navigateToPageId('\${pCta.targetPageId}')">\${pCta.label}</button>\` : ""}
                  \${sCta ? \`<button class="btn-secondary" onclick="navigateToPageId('\${sCta.targetPageId}')">\${sCta.label}</button>\` : ""}
                </div>
              \` : ""}
            </div>
          </section>
        \`;
      }

      if (section.componentType === "stats-band") {
        const items = props.items || [];
        return \`
          <section class="\${themeClass}">
            <div class="container">
              \${props.headline ? \`<h2 class="h2">\${props.headline}</h2>\` : ""}
              <div class="grid">
                \${items.map(st => \`
                  <div class="stat-box">
                    <div class="stat-value">\${st.value}</div>
                    <div class="stat-label">\${st.label}</div>
                  </div>
                \`).join("")}
              </div>
            </div>
          </section>
        \`;
      }

      if (section.componentType === "collection-grid" || section.componentType === "collection-featured") {
        const binding = section.dataBindings && section.dataBindings.items;
        const items = resolveBoundItems(binding, currentItem);
        const fm = (binding && binding.fieldMapping) || {};
        return \`
          <section class="\${themeClass}">
            <div class="container">
              \${props.overline ? \`<div class="overline">\${props.overline}</div>\` : ""}
              \${props.headline ? \`<h2 class="h2">\${props.headline}</h2>\` : ""}
              <div class="grid">
                \${items.map(item => {
                  const title = item[fm.title] || item.title || item.fullName || item.id;
                  const subtitle = fm.subtitle ? item[fm.subtitle] : "";
                  const summary = fm.summary ? item[fm.summary] : "";
                  const badgeVal = fm.badgeText ? item[fm.badgeText] : "";
                  const metrics = fm.metrics && Array.isArray(item[fm.metrics]) ? item[fm.metrics] : [];
                  const ctaPageId = fm.ctaPageId;
                  return \`
                    <div class="card">
                      <div>
                        \${badgeVal ? \`<span class="card-badge">\${typeof badgeVal === "number" ? badgeVal + " Mo Payback" : badgeVal}</span>\` : ""}
                        <h3 style="font-size:1.2rem;margin:0.6rem 0 0.35rem;font-family:var(--font-heading);">\${title}</h3>
                        \${subtitle ? \`<div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:0.5rem;font-weight:600;">\${subtitle}</div>\` : ""}
                        \${summary ? \`<p style="font-size:0.92rem;color:var(--text-secondary);">\${summary}</p>\` : ""}
                        \${metrics.length > 0 ? \`
                          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.85rem;">
                            \${metrics.map(m => \`
                              <div style="background:var(--bg-secondary);padding:0.45rem 0.7rem;border-radius:6px;">
                                <strong style="color:var(--action-primary);">\${m.metricValue}</strong>
                                <span style="font-size:0.75rem;color:var(--text-muted);display:block;">\${m.metricLabel}</span>
                              </div>
                            \`).join("")}
                          </div>
                        \` : ""}
                      </div>
                      \${ctaPageId ? \`
                        <div>
                          <button class="nav-cta" onclick="navigateToPageId('\${ctaPageId}', '\${item.slug || item.id}')">View Specification Details →</button>
                        </div>
                      \` : ""}
                    </div>
                  \`;
                }).join("")}
              </div>
            </div>
          </section>
        \`;
      }

      if (section.componentType === "collection-detail-view") {
        const item = currentItem || {};
        const deliverables = Array.isArray(item.deliverables) ? item.deliverables : [];
        const metrics = Array.isArray(item.impactMetrics) ? item.impactMetrics : [];
        return \`
          <section class="\${themeClass}">
            <div class="container">
              <div class="overline">COLLECTION DETAIL VIEW (\${section.variant})</div>
              <h1 class="h1">\${item.title || "Item Detail"}</h1>
              \${item.clientName ? \`<p class="lead">Client: <strong>\${item.clientName}</strong> (\${item.publishedDate || ""})</p>\` : ""}
              \${item.shortSummary ? \`<p class="lead">\${item.shortSummary}</p>\` : ""}
              \${item.body ? \`<div class="panel-card"><h3 class="panel-title">Technical Overview</h3><p>\${item.body}</p></div>\` : ""}
              \${item.challenge ? \`<div class="panel-card"><h3 class="panel-title">Operational Challenge</h3><p>\${item.challenge}</p></div>\` : ""}
              \${item.solution ? \`<div class="panel-card"><h3 class="panel-title">Engineered Solution</h3><p>\${item.solution}</p></div>\` : ""}
              \${deliverables.length > 0 ? \`
                <h3 class="h2" style="font-size:1.35rem;margin-top:1.5rem;">Key Engineering Deliverables</h3>
                <div class="grid">
                  \${deliverables.map(d => \`
                    <div class="card">
                      <div>
                        <strong>\${d.title}</strong>
                        <p style="font-size:0.9rem;color:var(--text-secondary);margin-top:0.35rem;">\${d.description}</p>
                      </div>
                    </div>
                  \`).join("")}
                </div>
              \` : ""}
              \${metrics.length > 0 ? \`
                <h3 class="h2" style="font-size:1.35rem;margin-top:1.5rem;">Verified Impact Metrics</h3>
                <div class="grid">
                  \${metrics.map(m => \`
                    <div class="stat-box">
                      <div class="stat-value">\${m.metricValue}</div>
                      <div class="stat-label">\${m.metricLabel}</div>
                    </div>
                  \`).join("")}
                </div>
              \` : ""}
            </div>
          </section>
        \`;
      }

      if (section.componentType === "testimonial-showcase") {
        const binding = section.dataBindings && section.dataBindings.items;
        const items = resolveBoundItems(binding, currentItem);
        return \`
          <section class="\${themeClass}">
            <div class="container">
              \${props.headline ? \`<h2 class="h2">\${props.headline}</h2>\` : ""}
              <div class="grid">
                \${items.map(t => \`
                  <div class="card">
                    <blockquote style="font-size:1.1rem;font-style:italic;">"\${t.quote}"</blockquote>
                    <div style="font-size:0.88rem;color:var(--text-muted);">
                      <strong>\${t.authorName}</strong> — \${t.authorRole}, \${t.companyName}
                    </div>
                  </div>
                \`).join("")}
              </div>
            </div>
          </section>
        \`;
      }

      if (section.componentType === "location-directory") {
        const binding = section.dataBindings && section.dataBindings.items;
        const items = resolveBoundItems(binding, currentItem);
        return \`
          <section class="\${themeClass}">
            <div class="container">
              \${props.headline ? \`<h2 class="h2">\${props.headline}</h2>\` : ""}
              <div class="grid">
                \${items.map(loc => \`
                  <div class="card">
                    <div>
                      <span class="card-badge">\${loc.country}</span>
                      <h3 style="font-size:1.25rem;margin:0.5rem 0;">\${loc.city}</h3>
                      <p style="font-size:0.9rem;color:var(--text-secondary);">\${loc.address ? loc.address.street + ", " + loc.address.postalCode : ""}</p>
                      <p style="font-size:0.85rem;color:var(--text-muted);margin-top:0.5rem;">\${loc.phone} • \${loc.email}</p>
                    </div>
                  </div>
                \`).join("")}
              </div>
            </div>
          </section>
        \`;
      }

      if (section.componentType === "form-section") {
        const formId = section.dataBindings && section.dataBindings.form && section.dataBindings.form.formId;
        const formDef = (doc.forms || []).find(f => f.id === formId);
        return \`
          <section class="\${themeClass}">
            <div class="container" style="max-width:760px;">
              \${props.overline ? \`<div class="overline">\${props.overline}</div>\` : ""}
              <h1 class="h1">\${props.headline || (formDef ? formDef.name : "Form")}</h1>
              \${props.supportingCopy ? \`<p class="lead">\${props.supportingCopy}</p>\` : ""}
              \${formDef ? \`
                <form class="panel-card" onsubmit="event.preventDefault(); alert('\${formDef.submissionPolicy.successMessage}');">
                  \${formDef.fields.map(f => \`
                    <div class="form-field">
                      <label>\${f.label} \${f.required ? "*" : ""}</label>
                      \${f.type === "enum" ? \`
                        <select \${f.required ? "required" : ""}>
                          \${(f.options || []).map(o => \`<option value="\${o.value}">\${o.label}</option>\`).join("")}
                        </select>
                      \` : f.type === "longText" ? \`
                        <textarea rows="4" \${f.required ? "required" : ""}></textarea>
                      \` : \`
                        <input type="\${f.type === "email" ? "email" : "text"}" \${f.required ? "required" : ""} />
                      \`}
                    </div>
                  \`).join("")}
                  \${formDef.consent && formDef.consent.required ? \`
                    <div class="form-field" style="display:flex;align-items:center;gap:0.5rem;">
                      <input type="checkbox" required style="width:auto;" />
                      <span style="font-size:0.85rem;">\${formDef.consent.label}</span>
                    </div>
                  \` : ""}
                  <button type="submit" class="nav-cta">\${formDef.submissionPolicy.submitButtonLabel}</button>
                </form>
              \` : ""}
            </div>
          </section>
        \`;
      }

      if (section.componentType === "rich-text-block") {
        return \`
          <section class="\${themeClass}">
            <div class="container" style="max-width:780px;">
              \${props.headline ? \`<h1 class="h1">\${props.headline}</h1>\` : ""}
              <div class="panel-card"><p>\${props.content || ""}</p></div>
            </div>
          </section>
        \`;
      }

      if (section.componentType === "cta-banner") {
        const pCta = props.primaryCta;
        return \`
          <section class="\${themeClass}">
            <div class="container" style="display:flex;align-items:center;justify-content:space-between;gap:1.5rem;flex-wrap:wrap;">
              <div>
                <h2 class="h2" style="margin-bottom:0.35rem;">\${props.headline || ""}</h2>
                \${props.subheadline ? \`<p style="opacity:0.9;">\${props.subheadline}</p>\` : ""}
              </div>
              \${pCta ? \`<button class="btn-primary" onclick="navigateToPageId('\${pCta.targetPageId}')">\${pCta.label}</button>\` : ""}
            </div>
          </section>
        \`;
      }

      return \`
        <section class="\${themeClass}">
          <div class="container">
            <div class="panel-card">
              <strong>Component: \${section.componentType}</strong> (<code>\${section.id}</code>)
            </div>
          </div>
        </section>
      \`;
    }

    function renderLiveSite() {
      if (!doc) {
        liveRoot.innerHTML = "<div class='inspector-wrap'><div class='panel-card'>Specification failed Stage 1 parsing. Switch to Blueprint Inspector to view errors.</div></div>";
        return;
      }

      const routeEntry = availableRoutes.find(r => r.path === currentRoute) || availableRoutes[0];
      const activePage = routeEntry.page;
      const activeItem = routeEntry.item;

      const primaryNav = (doc.navigation || []).find(n => n.placement === "primaryHeader") || doc.navigation[0];
      const navItemsHtml = primaryNav
        ? primaryNav.items.map(item => {
            const targetPage = doc.pages.find(p => p.id === item.pageId);
            const isActive = targetPage && targetPage.path === currentRoute;
            if (item.emphasis === "primaryButton") {
              return \`<button class="nav-cta" onclick="navigateToPageId('\${item.pageId}')">\${item.label}</button>\`;
            }
            return \`<button class="nav-link \${isActive ? 'active' : ''}" onclick="navigateToPageId('\${item.pageId}')">\${item.label}</button>\`;
          }).join("")
        : "";

      const sectionsHtml = (activePage.sections || []).map(sec => renderSection(sec, activeItem)).join("");

      liveRoot.innerHTML = \`
        <header class="site-header">
          <div class="site-header-inner">
            <div class="site-brand" onclick="navigateToPageId('page-home')">
              <span class="site-brand-name">\${doc.site.name}</span>
              <span class="site-brand-tagline">\${doc.site.tagline || ""}</span>
            </div>
            <nav class="site-nav">\${navItemsHtml}</nav>
          </div>
        </header>
        <main>\${sectionsHtml}</main>
        <footer class="site-footer">
          <div class="container" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:2rem;">
            <div style="max-width:420px;">
              <strong style="font-size:1.1rem;">\${doc.business.legalName}</strong>
              <p style="opacity:0.8;margin-top:0.5rem;font-size:0.85rem;">\${doc.business.valueProposition}</p>
              <p style="opacity:0.7;margin-top:0.75rem;font-size:0.8rem;">\${doc.business.contacts.primaryEmail} • \${doc.business.contacts.primaryPhone || ""}</p>
            </div>
            <div>
              <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;opacity:0.7;margin-bottom:0.5rem;">Trust & Accreditations</div>
              \${(doc.business.trustSignals || []).map(ts => \`<div style="font-size:0.84rem;margin-bottom:0.25rem;">✓ \${ts.label}</div>\`).join("")}
            </div>
          </div>
        </footer>
      \`;
    }

    function setInspectorTab(tab) {
      currentInspectorTab = tab;
      renderInspector();
    }
    window.setInspectorTab = setInspectorTab;

    function renderInspector() {
      let tabContent = "";

      if (currentInspectorTab === "overview") {
        tabContent = \`
          <div class="panel-card">
            <div class="panel-title">Three-Stage Validation & Readiness Report</div>
            <table>
              <tr><th>Property</th><th>Value</th></tr>
              <tr><td>Specification ID</td><td><code>\${doc ? doc.metadata.id : "N/A"}</code></td></tr>
              <tr><td>Lifecycle Status</td><td><code>\${doc ? doc.metadata.status : "N/A"}</code></td></tr>
              <tr><td>Approved By</td><td>\${doc && doc.metadata.approval ? doc.metadata.approval.approvedBy + " (" + doc.metadata.approval.approvedAt + ")" : "Not approved"}</td></tr>
              <tr><td>Canonical SHA-256 Hash</td><td><code>\${PAYLOAD.computedContentHash || "N/A"}</code></td></tr>
              <tr><td>Blocking Errors / Warnings</td><td>\${PAYLOAD.errors.length} errors / \${PAYLOAD.warnings.length} warnings</td></tr>
            </table>
          </div>
          <div class="panel-card">
            <div class="panel-title">Mathematical WCAG 2.1 Contrast Verification (VAL-CON-005)</div>
            <table>
              <tr><th>Token Pair</th><th>Foreground</th><th>Background</th><th>Contrast Ratio</th><th>Status</th></tr>
              \${PAYLOAD.contrastChecks.map(c => \`
                <tr>
                  <td>\${c.label}</td>
                  <td><code>\${c.fg}</code></td>
                  <td><code>\${c.bg}</code></td>
                  <td><strong>\${c.ratio}:1</strong> (min \${c.requiredRatio}:1)</td>
                  <td><span class="badge \${c.passes ? 'badge-pass' : 'badge-fail'}">\${c.passes ? "PASS" : "FAIL"}</span></td>
                </tr>
              \`).join("")}
            </table>
          </div>
        \`;
      } else if (currentInspectorTab === "pages") {
        tabContent = (doc ? doc.pages : []).map(p => \`
          <div class="panel-card">
            <div class="panel-title">\${p.title} (<code>\${p.id}</code> — <code>\${p.kind}</code> — <code>\${p.routePattern || p.path}</code>)</div>
            <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:0.75rem;">Template: <code>\${p.templateId}</code> | SEO Title: \${p.seo.title}</p>
            <table>
              <tr><th>Section ID</th><th>Component Type</th><th>Intent</th><th>Variant</th><th>Region</th><th>Empty State</th></tr>
              \${p.sections.map(s => \`
                <tr>
                  <td><code>\${s.id}</code></td>
                  <td><code>\${s.componentType}</code></td>
                  <td>\${s.intent}</td>
                  <td><code>\${s.variant}</code></td>
                  <td><code>\${s.region}</code></td>
                  <td><code>\${s.emptyState}</code></td>
                </tr>
              \`).join("")}
            </table>
          </div>
        \`).join("");
      } else if (currentInspectorTab === "content") {
        tabContent = \`
          \${(doc ? doc.contentModel.contentTypes : []).map(ct => \`
            <div class="panel-card">
              <div class="panel-title">\${ct.name} / \${ct.pluralName} (<code>\${ct.id}</code> — <code>\${ct.kind}</code> — Routeable: <code>\${ct.routeable}</code>)</div>
              <table>
                <tr><th>Field ID</th><th>Label</th><th>Type</th><th>Required</th></tr>
                \${ct.fields.map(f => \`
                  <tr>
                    <td><code>\${f.id}</code></td>
                    <td>\${f.label}</td>
                    <td><code>\${f.type}</code></td>
                    <td>\${f.required ? "Yes" : "No"}</td>
                  </tr>
                \`).join("")}
              </table>
            </div>
          \`).join("")}
          <div class="panel-card">
            <div class="panel-title">Explicit Relationships</div>
            <table>
              <tr><th>ID</th><th>Source</th><th>Target</th><th>Cardinality</th><th>On Delete</th></tr>
              \${(doc && doc.contentModel.relationships ? doc.contentModel.relationships : []).map(r => \`
                <tr>
                  <td><code>\${r.id}</code></td>
                  <td><code>\${r.sourceContentTypeId}.\${r.sourceFieldId}</code></td>
                  <td><code>\${r.targetContentTypeId}.\${r.inverseFieldId || ""}</code></td>
                  <td><code>\${r.cardinality}</code></td>
                  <td><code>\${r.onDelete}</code></td>
                </tr>
              \`).join("")}
            </table>
          </div>
        \`;
      } else if (currentInspectorTab === "tokens") {
        const sem = doc ? doc.designSystem.colors.semantic.light : {};
        tabContent = \`
          <div class="panel-card">
            <div class="panel-title">Semantic Light Mode Colour Tokens</div>
            <div class="swatch-grid">
              \${Object.entries(sem).map(([k, v]) => \`
                <div class="swatch">
                  <div class="swatch-color" style="background:\${v};"></div>
                  <div class="swatch-meta"><strong>\${k}</strong><br/><code>\${v}</code></div>
                </div>
              \`).join("")}
            </div>
          </div>
        \`;
      }

      inspectorRoot.innerHTML = \`
        <div class="inspector-wrap">
          <div class="inspector-tabs">
            <button class="tab-btn \${currentInspectorTab === 'overview' ? 'active' : ''}" onclick="setInspectorTab('overview')">Validation & WCAG Contrast</button>
            <button class="tab-btn \${currentInspectorTab === 'pages' ? 'active' : ''}" onclick="setInspectorTab('pages')">Sitemap & Page Sections (\${doc ? doc.pages.length : 0})</button>
            <button class="tab-btn \${currentInspectorTab === 'content' ? 'active' : ''}" onclick="setInspectorTab('content')">Content Model & Relationships (\${doc ? doc.contentModel.contentTypes.length : 0})</button>
            <button class="tab-btn \${currentInspectorTab === 'tokens' ? 'active' : ''}" onclick="setInspectorTab('tokens')">Design System Tokens</button>
          </div>
          \${tabContent}
        </div>
      \`;
    }

    routePickerEl.addEventListener("change", (e) => {
      currentRoute = e.target.value;
      renderLiveSite();
    });

    btnLive.addEventListener("click", () => {
      currentMode = "live";
      btnLive.classList.add("active");
      btnInspector.classList.remove("active");
      liveRoot.style.display = "block";
      inspectorRoot.style.display = "none";
      routePickerEl.style.display = "inline-block";
      routePickerLabelEl.style.display = "inline-block";
      renderLiveSite();
    });

    btnInspector.addEventListener("click", () => {
      currentMode = "inspector";
      btnInspector.classList.add("active");
      btnLive.classList.remove("active");
      liveRoot.style.display = "none";
      inspectorRoot.style.display = "block";
      routePickerEl.style.display = "none";
      routePickerLabelEl.style.display = "none";
      renderInspector();
    });

    populateRoutePicker();
    renderLiveSite();
  </script>
</body>
</html>`;
}

export function startPreviewServer(filePath: string, port = 4173): http.Server {
  const server = http.createServer((req, res) => {
    try {
      const rawContent = fs.readFileSync(filePath, "utf8");
      const html = renderPreviewHtml(rawContent, filePath.split("/").pop() || filePath);
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(`Failed to load specification file: ${(err as Error).message}`);
    }
  });

  server.listen(port, () => {
    console.log(`SiteSpec v1 Studio Preview running at http://localhost:${port}`);
    console.log(`Previewing specification: ${filePath}`);
    console.log(`Press Ctrl+C to stop.`);
  });

  return server;
}

