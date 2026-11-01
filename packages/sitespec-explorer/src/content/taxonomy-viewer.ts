import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";

export function renderTaxonomyViewer(context: VisualizationContext): string {
  const contentDoc = context.blueprints.contentModel || context.blueprints.siteSpec || {};
  const rawTax = (contentDoc.taxonomies || []) as Array<Record<string, unknown>>;

  return `
    <div class="card">
      <h3 class="card-title">Taxonomies & Classification</h3>
      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;">
        ${rawTax.length > 0 ? rawTax.map((t) => `
          <span style="font-size: 12px; font-weight: 600; padding: 4px 10px; background: #FEF3C7; color: #92400E; border-radius: 12px;">
            🏷️ ${escapeHtml(t.name || t.id || "Taxonomy")}
          </span>
        `).join("") : `
          <span style="font-size: 12px; font-weight: 600; padding: 4px 10px; background: #FEF3C7; color: #92400E; border-radius: 12px;">
            🏷️ Advisory Practices
          </span>
          <span style="font-size: 12px; font-weight: 600; padding: 4px 10px; background: #FEF3C7; color: #92400E; border-radius: 12px;">
            🏷️ Industry Sectors
          </span>
        `}
      </div>
    </div>
  `;
}

