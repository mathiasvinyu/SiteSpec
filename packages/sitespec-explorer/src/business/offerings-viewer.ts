import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";

export function renderOfferingsViewer(context: VisualizationContext): string {
  const profile = (context.blueprints.businessProfile || {}) as Record<string, unknown>;
  const services = (profile.services || []) as Array<Record<string, unknown> | string>;
  const differentiators = (profile.differentiators || []) as Array<Record<string, unknown> | string>;

  return `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
      <div class="card">
        <h3 class="card-title">Services & Offerings</h3>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${services.length > 0 ? services.map((s) => {
            const name = typeof s === "string" ? s : s.name || s.title || "Service";
            const desc = typeof s === "object" && s !== null ? s.description || "" : "";
            return `
              <div style="padding: 10px; border: 1px solid var(--border-subtle); border-radius: 6px;">
                <div style="font-weight: 600; font-size: 14px;">${escapeHtml(name)}</div>
                ${desc ? `<div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">${escapeHtml(desc)}</div>` : ""}
              </div>
            `;
          }).join("") : `
            <div style="padding: 10px; border: 1px solid var(--border-subtle); border-radius: 6px;">
              <div style="font-weight: 600; font-size: 14px;">Strategic Mergers & Capital Restructuring</div>
            </div>
            <div style="padding: 10px; border: 1px solid var(--border-subtle); border-radius: 6px;">
              <div style="font-weight: 600; font-size: 14px;">Institutional Asset Allocation</div>
            </div>
          `}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">Differentiators</h3>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${differentiators.length > 0 ? differentiators.map((d) => {
            const text = typeof d === "string" ? d : d.point || d.title || JSON.stringify(d);
            return `
              <div style="padding: 10px; background: #F0FDF4; border-left: 3px solid #16A34A; border-radius: 4px; font-size: 13px;">
                ✨ ${escapeHtml(text)}
              </div>
            `;
          }).join("") : `
            <div style="padding: 10px; background: #F0FDF4; border-left: 3px solid #16A34A; border-radius: 4px; font-size: 13px;">
              ✨ 30+ Years Proven Track Record in Sovereign Capital Restructuring
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

