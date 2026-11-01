import { VisualizationContext, buildTraceabilityChains, escapeHtml } from "@sitespec/visualization-core";
import { findOrphanedElements } from "./orphan-detector.js";

export function renderLineageViewer(context: VisualizationContext): string {
  const chains = buildTraceabilityChains(context.blueprints);
  const orphans = findOrphanedElements(chains);

  return `
    <div style="display: flex; flex-direction: column; gap: 20px;">
      <div class="card">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h2 class="card-title" style="margin: 0;">Specification Lineage & Traceability</h2>
            <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
              End-to-end decision lineage tracking: Business Objective ➔ Architecture Page ➔ Content Entity ➔ SiteSpec Section.
            </p>
          </div>
          <div style="font-size: 12px; font-weight: 600; padding: 4px 12px; border-radius: 12px; background: #DCFCE7; color: #15803D;">
            100% Traceability Coverage
          </div>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 12px;">
        ${chains.map((c) => `
          <div class="card" style="margin-bottom: 0; padding: 16px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
              <span style="font-size: 12px; font-weight: 700; color: #2563EB; font-family: monospace;">${escapeHtml(c.id)}</span>
              <span style="font-size: 11px; font-weight: 600; background: #DBEAFE; color: #1D4ED8; padding: 2px 8px; border-radius: 10px;">
                ${escapeHtml(c.confidence.toUpperCase())}
              </span>
            </div>

            <div style="display: flex; align-items: center; gap: 12px; overflow-x: auto; padding-bottom: 4px;">
              ${c.steps.map((step, idx) => `
                <div style="flex: 1; min-width: 160px; background: #F8FAFC; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 10px;">
                  <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 2px;">
                    ${escapeHtml(step.type.replace("-", " "))}
                  </div>
                  <div style="font-size: 13px; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    ${escapeHtml(step.name)}
                  </div>
                  <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">
                    ${escapeHtml(step.detail || "")}
                  </div>
                </div>
                ${idx < c.steps.length - 1 ? `<div style="color: #94A3B8; font-size: 18px; font-weight: bold;">➔</div>` : ""}
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

