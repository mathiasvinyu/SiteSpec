import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";
import { isHexColor, readPalette } from "./design-data.js";

export function renderPaletteViewer(context: VisualizationContext): string {
  const designDoc = (context.blueprints.designSystem || context.blueprints.siteSpec || {}) as Record<string, unknown>;
  const groups = readPalette(designDoc);

  return `
    <div class="card" data-palette>
      <h3 class="card-title">Color Palette & Tokens</h3>
      ${groups.length === 0 ? `<div data-empty style="font-size: 12px; color: var(--text-muted); margin-top: 8px;">No color palette defined</div>` : groups.map((g) => `
      <div style="margin-top: 12px;">
        ${groups.length > 1 || g.group !== "Palette" ? `<div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 6px;">${escapeHtml(g.group)}</div>` : ""}
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px;">
          ${g.swatches.map((s) => `
          <div style="border: 1px solid var(--border-subtle); border-radius: 8px; overflow: hidden; background: #FFFFFF;">
            <div style="height: 44px; background: ${isHexColor(s.hex) ? s.hex : "transparent"}; width: 100%;"></div>
            <div style="padding: 6px 8px;">
              <div style="font-weight: 600; font-size: 12px;">${escapeHtml(s.name)}</div>
              <div style="font-family: monospace; font-size: 11px; color: var(--text-muted);">${escapeHtml(s.hex)}</div>
            </div>
          </div>`).join("")}
        </div>
      </div>`).join("")}
    </div>
  `;
}
