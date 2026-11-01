import { GraphNode, escapeHtml } from "@sitespec/visualization-core";

export function renderFieldViewer(node?: GraphNode): string {
  if (!node) {
    return `
      <div class="card">
        <h3 class="card-title">Entity Inspector</h3>
        <p style="font-size: 13px; color: var(--text-muted);">Select an entity in the graph to view its schema fields.</p>
      </div>
    `;
  }

  const attrs = node.attributes || [];

  return `
    <div class="card">
      <h3 class="card-title">${escapeHtml(node.label)} Schema</h3>
      <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">Category: ${escapeHtml(node.category)}</div>
      
      <div style="display: flex; flex-direction: column; gap: 6px;">
        ${attrs.length > 0 ? attrs.map((a) => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; background: var(--bg-primary); border-radius: 4px; font-size: 12px;">
            <span style="font-weight: 600;">${escapeHtml(a.name)}</span>
            <span style="font-family: monospace; color: var(--action-primary); background: #EFF6FF; padding: 1px 6px; border-radius: 4px;">${escapeHtml(a.type)}</span>
          </div>
        `).join("") : `<div style="font-size: 12px; color: var(--text-muted);">No fields defined</div>`}
      </div>
    </div>
  `;
}

