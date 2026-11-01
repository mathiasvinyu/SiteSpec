import type { SemanticChange } from '@sitespec/change-analysis';

export function renderArchitectureDiff(changes: SemanticChange[]): string {
  const archChanges = changes.filter(c => c.category.startsWith('ARCHITECTURE_'));
  if (archChanges.length === 0) {
    return `<div class="diff-empty">No architecture or navigation changes detected between revisions.</div>`;
  }

  const pages = archChanges.filter(c => c.category === 'ARCHITECTURE_PAGE');
  const nav = archChanges.filter(c => c.category === 'ARCHITECTURE_NAVIGATION');
  const journeys = archChanges.filter(c => c.category === 'ARCHITECTURE_JOURNEY');

  let html = `<div class="diff-section architecture-diff">`;
  html += `<h3>Architecture & Information Architecture Delta</h3>`;

  if (pages.length > 0) {
    html += `<h4>Page Hierarchy Shifts</h4><ul class="diff-list">`;
    for (const p of pages) {
      const badgeClass = p.type.toLowerCase();
      html += `<li class="diff-item diff-${badgeClass}">
        <span class="badge ${badgeClass}">${p.type}</span>
        <strong>${p.label}</strong>
        ${p.type === 'RENAMED' ? `<span class="diff-detail">(${p.oldValue} → ${p.newValue})</span>` : ''}
        ${p.type === 'MOVED' ? `<span class="diff-detail">Parent: ${p.oldValue} ➔ ${p.newValue}</span>` : ''}
      </li>`;
    }
    html += `</ul>`;
  }

  if (nav.length > 0) {
    html += `<h4>Navigation Menu Changes</h4><ul class="diff-list">`;
    for (const n of nav) {
      html += `<li class="diff-item diff-modified">
        <span class="badge modified">MODIFIED</span>
        <strong>${n.label}</strong>
      </li>`;
    }
    html += `</ul>`;
  }

  if (journeys.length > 0) {
    html += `<h4>User Journey & Conversion Path Shifts</h4><ul class="diff-list">`;
    for (const j of journeys) {
      const badgeClass = j.type.toLowerCase();
      html += `<li class="diff-item diff-${badgeClass}">
        <span class="badge ${badgeClass}">${j.type}</span>
        <strong>${j.label}</strong>
      </li>`;
    }
    html += `</ul>`;
  }

  html += `</div>`;
  return html;
}

