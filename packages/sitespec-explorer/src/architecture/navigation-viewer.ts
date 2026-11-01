import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";

export function renderNavigationViewer(context: VisualizationContext): string {
  const archDoc = context.blueprints.architecture || context.blueprints.siteSpec || {};
  const nav = (archDoc.navigation as Record<string, unknown>) || {};
  const primary = (nav.primary as Array<Record<string, unknown>>) || [];
  const footer = (nav.footer as Array<Record<string, unknown>>) || [];

  return `
    <div class="card">
      <h3 class="card-title">Navigation Menus</h3>
      <div style="margin-bottom: 16px;">
        <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">
          Primary Header (${primary.length})
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          ${primary.length > 0 ? primary.map((item) => `
            <div style="display: flex; justify-content: space-between; padding: 6px 10px; background: var(--bg-primary); border-radius: 4px; font-size: 13px;">
              <span style="font-weight: 600;">${escapeHtml(item.label || item.title || item.name)}</span>
              <span style="color: var(--text-muted);">${escapeHtml(item.path || item.url || "/")}</span>
            </div>
          `).join("") : `<div style="font-size: 12px; color: var(--text-muted);">No primary navigation defined</div>`}
        </div>
      </div>

      <div>
        <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">
          Footer Navigation (${footer.length})
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          ${footer.length > 0 ? footer.map((item) => `
            <div style="display: flex; justify-content: space-between; padding: 6px 10px; background: var(--bg-primary); border-radius: 4px; font-size: 13px;">
              <span style="font-weight: 600;">${escapeHtml(item.label || item.title || item.name)}</span>
              <span style="color: var(--text-muted);">${escapeHtml(item.path || item.url || "/")}</span>
            </div>
          `).join("") : `<div style="font-size: 12px; color: var(--text-muted);">No footer navigation defined</div>`}
        </div>
      </div>
    </div>
  `;
}

