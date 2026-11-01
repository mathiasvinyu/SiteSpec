import type { SemanticChange } from '@sitespec/change-analysis';

export function renderDesignDiff(changes: SemanticChange[]): string {
  const designChanges = changes.filter(c => c.category.startsWith('DESIGN_'));
  if (designChanges.length === 0) {
    return `<div class="diff-empty">No design system token or component changes detected.</div>`;
  }

  const tokens = designChanges.filter(c => c.category === 'DESIGN_TOKEN');
  const comps = designChanges.filter(c => c.category === 'DESIGN_COMPONENT_GUIDE');

  let html = `<div class="diff-section design-diff">`;
  html += `<h3>Design System Tokens & Components Delta</h3>`;

  if (tokens.length > 0) {
    html += `<h4>Design Tokens (Colors, Typography, Spacing)</h4><ul class="diff-list">`;
    for (const t of tokens) {
      const badgeClass = t.type.toLowerCase();
      const isColor = typeof t.newValue === 'string' && (t.newValue.startsWith('#') || t.newValue.startsWith('rgb'));
      html += `<li class="diff-item diff-${badgeClass}">
        <span class="badge ${badgeClass}">${t.type}</span>
        <strong>${t.label}</strong>
        ${t.type === 'MODIFIED' ? `
          <div class="swatch-compare">
            <span class="color-chip" style="background:${t.oldValue || '#ccc'}"></span>
            <code>${t.oldValue}</code> ➔ 
            <span class="color-chip" style="background:${t.newValue || '#ccc'}"></span>
            <code>${t.newValue}</code>
          </div>` : ''}
        ${t.type === 'ADDED' && isColor ? `
          <div class="swatch-compare">
            <span class="color-chip" style="background:${t.newValue}"></span>
            <code>${t.newValue}</code>
          </div>` : ''}
      </li>`;
    }
    html += `</ul>`;
  }

  if (comps.length > 0) {
    html += `<h4>Component Guidelines & UI Elements</h4><ul class="diff-list">`;
    for (const c of comps) {
      const badgeClass = c.type.toLowerCase();
      html += `<li class="diff-item diff-${badgeClass}">
        <span class="badge ${badgeClass}">${c.type}</span>
        <strong>${c.label}</strong>
      </li>`;
    }
    html += `</ul>`;
  }

  html += `</div>`;
  return html;
}

