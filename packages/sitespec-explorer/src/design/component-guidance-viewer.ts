import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";
import { readComponentsInUse } from "./design-data.js";

/** Lists the section components the pages actually use, counted from the spec. */
export function renderComponentGuidanceViewer(context: VisualizationContext): string {
  const components = readComponentsInUse((context.blueprints.siteSpec || {}) as Record<string, unknown>);

  return `
    <div class="card" data-components>
      <h3 class="card-title">Components in Use</h3>
      ${components.length === 0 ? `<div data-empty style="font-size: 12px; color: var(--text-muted); margin-top: 8px;">No page sections defined</div>` : `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px;">
        ${components.map((c) => `
          <div style="padding: 12px; border: 1px solid var(--border-subtle); border-radius: 6px; background: #FFFFFF;">
            <div style="font-weight: 700; font-size: 13px; color: var(--text-primary);">${escapeHtml(c.componentType)}</div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">${c.uses} use${c.uses === 1 ? "" : "s"} on ${escapeHtml(c.pages.join(", "))}</div>
          </div>`).join("")}
      </div>`}
    </div>
  `;
}
