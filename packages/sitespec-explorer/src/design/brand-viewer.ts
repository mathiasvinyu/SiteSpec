import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";
import { readBrand } from "./design-data.js";

export function renderBrandViewer(context: VisualizationContext): string {
  const designDoc = (context.blueprints.designSystem || context.blueprints.siteSpec || {}) as Record<string, unknown>;
  const { personality, traits } = readBrand(designDoc);

  return `
    <div class="card" data-brand>
      <h3 class="card-title">Brand Personality & Tone</h3>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
        ${personality.length ? personality.map((p) => `
          <span style="font-size: 13px; font-weight: 600; padding: 6px 14px; background: #EEF2FF; color: #4338CA; border-radius: 16px;">
            💎 ${escapeHtml(p)}
          </span>`).join("") : `<span data-empty style="font-size: 12px; color: var(--text-muted);">No brand personality defined</span>`}
      </div>
      ${traits.length ? `<div style="margin-top: 12px; font-size: 12px; color: var(--text-secondary);">${traits.map(([k, v]) => `${escapeHtml(k)}: <strong>${escapeHtml(v)}</strong>`).join(" · ")}</div>` : ""}
    </div>
  `;
}
