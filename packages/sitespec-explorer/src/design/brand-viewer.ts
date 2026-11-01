import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";

export function renderBrandViewer(context: VisualizationContext): string {
  const designDoc = context.blueprints.designSystem || context.blueprints.siteSpec || {};
  const personality = (designDoc.brandPersonality || designDoc.personality || ["Professional", "Trusted", "Modern", "Authoritative"]) as string[];

  return `
    <div class="card">
      <h3 class="card-title">Brand Personality & Tone</h3>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
        ${personality.map((p) => `
          <span style="font-size: 13px; font-weight: 600; padding: 6px 14px; background: #EEF2FF; color: #4338CA; border-radius: 16px;">
            💎 ${escapeHtml(p)}
          </span>
        `).join("")}
      </div>
    </div>
  `;
}

