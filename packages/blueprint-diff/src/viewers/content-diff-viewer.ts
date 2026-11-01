import type { SemanticChange } from '@sitespec/change-analysis';

export function renderContentDiff(changes: SemanticChange[]): string {
  const contentChanges = changes.filter(c => c.category.startsWith('CONTENT_'));
  if (contentChanges.length === 0) {
    return `<div class="diff-empty">No content model changes detected.</div>`;
  }

  const entities = contentChanges.filter(c => c.category === 'CONTENT_ENTITY');
  const fields = contentChanges.filter(c => c.category === 'CONTENT_FIELD');
  const rels = contentChanges.filter(c => c.category === 'CONTENT_RELATIONSHIP');

  let html = `<div class="diff-section content-diff">`;
  html += `<h3>Content Model & Schema Delta</h3>`;

  if (entities.length > 0) {
    html += `<h4>Entity Definitions</h4><ul class="diff-list">`;
    for (const e of entities) {
      const badgeClass = e.type.toLowerCase();
      html += `<li class="diff-item diff-${badgeClass}">
        <span class="badge ${badgeClass}">${e.type}</span>
        <strong>${e.label}</strong>
      </li>`;
    }
    html += `</ul>`;
  }

  if (fields.length > 0) {
    html += `<h4>Field Adjustments</h4><ul class="diff-list">`;
    for (const f of fields) {
      const badgeClass = f.type.toLowerCase();
      html += `<li class="diff-item diff-${badgeClass}">
        <span class="badge ${badgeClass}">${f.type}</span>
        <strong>${f.label}</strong>
      </li>`;
    }
    html += `</ul>`;
  }

  if (rels.length > 0) {
    html += `<h4>Entity Relationships</h4><ul class="diff-list">`;
    for (const r of rels) {
      const badgeClass = r.type.toLowerCase();
      html += `<li class="diff-item diff-${badgeClass}">
        <span class="badge ${badgeClass}">${r.type}</span>
        <strong>${r.label}</strong>
      </li>`;
    }
    html += `</ul>`;
  }

  html += `</div>`;
  return html;
}

