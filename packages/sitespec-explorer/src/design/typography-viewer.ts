import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";
import { readTypography, safeFontName } from "./design-data.js";

const cssStack = (stack: string): string =>
  stack.split(",").map((part) => safeFontName(part)).filter(Boolean).map((p) => (/\s/.test(p) ? `'${p}'` : p)).join(", ");

export function renderTypographyViewer(context: VisualizationContext): string {
  const designDoc = (context.blueprints.designSystem || context.blueprints.siteSpec || {}) as Record<string, unknown>;
  const { families, scale, legacy } = readTypography(designDoc);

  if (families.length === 0) {
    return `
    <div class="card" data-typography>
      <h3 class="card-title">Typography Scale</h3>
      <div data-empty style="font-size: 12px; color: var(--text-muted); margin-top: 8px;">No typography defined</div>
    </div>`;
  }

  return `
    <div class="card" data-typography>
      <h3 class="card-title">Typography Scale</h3>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
        ${families.map((f) => `<span style="font-size: 12px; padding: 4px 10px; background: #F1F5F9; border-radius: 12px;"><strong>${escapeHtml(f.role)}</strong>: ${escapeHtml(f.name || f.stack)}</span>`).join("")}
      </div>
      <div style="display: flex; flex-direction: column; gap: 14px; margin-top: 12px;">
        ${scale.map((s) => `
          <div style="border-bottom: 1px solid var(--border-subtle); padding-bottom: 10px;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); margin-bottom: 4px;">
              <span>${escapeHtml(s.label)}${s.size ? ` (${escapeHtml(s.size)})` : ""}</span>
              <span style="font-family: monospace;">${escapeHtml([s.weight && `weight ${s.weight}`, s.lineHeight && `line ${s.lineHeight}`, s.letterSpacing && `tracking ${s.letterSpacing}`].filter(Boolean).join(" · "))}</span>
            </div>
            <div style="font-family: ${cssStack(s.family)}; font-size: ${/^[0-9.]+(rem|px|em)$/.test(s.size) ? s.size : "16px"}; font-weight: ${/^[0-9]+$/.test(s.weight) ? s.weight : "400"}; line-height: 1.2;">
              The quick brown fox jumps over the lazy dog
            </div>
          </div>`).join("")}
      </div>
      ${legacy ? "" : `<div style="margin-top: 10px; font-size: 11px; color: var(--text-muted);">Samples use the heading family for display and heading steps and the body family for the rest.</div>`}
    </div>
  `;
}
