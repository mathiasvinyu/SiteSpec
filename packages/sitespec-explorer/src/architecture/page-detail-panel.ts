import { TreeNode, escapeHtml } from "@sitespec/visualization-core";

export function renderPageDetailPanel(node?: TreeNode): string {
  if (!node) {
    return `
      <div class="card">
        <h3 class="card-title">Page Inspector</h3>
        <p style="font-size: 13px; color: var(--text-muted);">Select a page node in the tree to inspect details.</p>
      </div>
    `;
  }

  const meta = node.metadata || {};

  return `
    <div class="card">
      <h3 class="card-title">Page Inspector</h3>
      <div style="margin-bottom: 12px;">
        <span style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #2563EB; background: #DBEAFE; padding: 2px 6px; border-radius: 4px;">
          ${escapeHtml(node.type)}
        </span>
        <h4 style="font-size: 15px; font-weight: 700; margin-top: 6px;">${escapeHtml(node.label)}</h4>
        <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(node.path)}</div>
      </div>

      <div style="font-size: 13px; display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--border-subtle); padding-top: 12px;">
        <div><strong>Template:</strong> <span style="color: var(--text-secondary);">${escapeHtml(meta.templateId || meta.template || "Not set")}</span></div>
        <div><strong>Auth Required:</strong> <span style="color: var(--text-secondary);">${meta.auth ? "Yes" : "Public"}</span></div>
        <div><strong>Child Pages:</strong> <span style="color: var(--text-secondary);">${node.children.length} sub-pages</span></div>
      </div>
    </div>
  `;
}

