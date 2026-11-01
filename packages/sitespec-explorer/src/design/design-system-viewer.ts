import { VisualizationContext } from "@sitespec/visualization-core";
import { renderBrandViewer } from "./brand-viewer.js";
import { renderPaletteViewer } from "./palette-viewer.js";
import { renderTypographyViewer } from "./typography-viewer.js";
import { renderTokensViewer } from "./tokens-viewer.js";
import { renderComponentGuidanceViewer } from "./component-guidance-viewer.js";

export function renderDesignSystemViewer(context: VisualizationContext): string {
  return `
    <div style="display: flex; flex-direction: column; gap: 20px;">
      <div class="card" style="margin-bottom: 0;">
        <h2 class="card-title">Design System & Token Architecture</h2>
        <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
          Visual audit of brand personality, color palettes, typographic hierarchies, and component guidance.
        </p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div style="display: flex; flex-direction: column; gap: 20px;">
          ${renderBrandViewer(context)}
          ${renderPaletteViewer(context)}
          ${renderTokensViewer(context)}
        </div>
        <div style="display: flex; flex-direction: column; gap: 20px;">
          ${renderTypographyViewer(context)}
          ${renderComponentGuidanceViewer(context)}
        </div>
      </div>
    </div>
  `;
}

