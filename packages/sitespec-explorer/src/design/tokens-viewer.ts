import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";
import { readSpacing } from "./design-data.js";

export function renderTokensViewer(context: VisualizationContext): string {
  const designDoc = (context.blueprints.designSystem || context.blueprints.siteSpec || {}) as Record<string, unknown>;
  const { baseUnit, tokens } = readSpacing(designDoc);
  const widest = Math.max(1, ...tokens.map((t) => t.px));

  return `
    <div class="card" data-spacing>
      <h3 class="card-title">Spacing Scale</h3>
      ${tokens.length === 0 ? `<div data-empty style="font-size: 12px; color: var(--text-muted); margin-top: 8px;">No spacing tokens defined</div>` : `
      <div style="margin-top: 12px;">
        ${baseUnit ? `<div style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">Base unit ${escapeHtml(baseUnit)}</div>` : ""}
        <div style="display: flex; flex-direction: column; gap: 6px;">
          ${tokens.map((t) => `
            <div style="display: flex; align-items: center; gap: 10px; font-size: 12px;">
              <span style="width: 110px; font-weight: 600;">${escapeHtml(t.name)}</span>
              <span style="width: 60px; font-family: monospace; color: var(--text-muted);">${escapeHtml(t.value)}</span>
              <div style="height: 10px; width: ${Math.max(2, Math.round((t.px / widest) * 140))}px; background: #6366F1; border-radius: 3px;"></div>
            </div>`).join("")}
        </div>
      </div>`}
    </div>
  `;
}
