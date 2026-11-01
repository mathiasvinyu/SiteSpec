import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";

export function renderTypographyViewer(context: VisualizationContext): string {
  const designDoc = context.blueprints.designSystem || context.blueprints.siteSpec || {};
  const typography = (designDoc.typography as Record<string, unknown>) || {};
  const primaryFont = String(typography.primaryFont || "Inter, -apple-system, sans-serif");
  const headingFont = String(typography.headingFont || "Cinzel, Playfair Display, serif");

  const scales = [
    { label: "Display 1", size: "48px", weight: "700", font: headingFont },
    { label: "Heading 1", size: "36px", weight: "700", font: headingFont },
    { label: "Heading 2", size: "28px", weight: "600", font: headingFont },
    { label: "Body Regular", size: "16px", weight: "400", font: primaryFont },
    { label: "Caption / Meta", size: "12px", weight: "500", font: primaryFont }
  ];

  return `
    <div class="card">
      <h3 class="card-title">Typography Scale</h3>
      <div style="display: flex; flex-direction: column; gap: 16px; margin-top: 12px;">
        ${scales.map((s) => `
          <div style="border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); margin-bottom: 4px;">
              <span>${escapeHtml(s.label)} (${s.size})</span>
              <span style="font-family: monospace;">${escapeHtml(s.font)}</span>
            </div>
            <div style="font-family: ${escapeHtml(s.font)}; font-size: ${s.size}; font-weight: ${s.weight}; line-height: 1.2;">
              The quick brown fox jumps over the lazy dog
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

