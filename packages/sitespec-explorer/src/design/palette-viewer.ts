import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";

export function renderPaletteViewer(context: VisualizationContext): string {
  const designDoc = context.blueprints.designSystem || context.blueprints.siteSpec || {};
  const colors = (designDoc.colors as Record<string, unknown>) || {};
  const palette = (colors.palette as Record<string, string>) || {
    primary: "#0A2540",
    secondary: "#635BFF",
    accent: "#00D4B2",
    neutralDark: "#0B0F19",
    neutralLight: "#F8FAFC",
    surface: "#FFFFFF"
  };

  return `
    <div class="card">
      <h3 class="card-title">Color Palette & Tokens</h3>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; margin-top: 12px;">
        ${Object.entries(palette).map(([name, hex]) => `
          <div style="border: 1px solid var(--border-subtle); border-radius: 8px; overflow: hidden; background: #FFFFFF;">
            <div style="height: 60px; background: ${escapeHtml(hex)}; width: 100%;"></div>
            <div style="padding: 8px;">
              <div style="font-weight: 600; font-size: 13px;">${escapeHtml(name)}</div>
              <div style="font-family: monospace; font-size: 11px; color: var(--text-muted);">${escapeHtml(hex)}</div>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

