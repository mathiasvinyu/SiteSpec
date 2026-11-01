import { VisualizationContext } from "@sitespec/visualization-core";

export function renderTokensViewer(context: VisualizationContext): string {
  const spacing = [
    { name: "xs (4px)", size: 4 },
    { name: "sm (8px)", size: 8 },
    { name: "md (16px)", size: 16 },
    { name: "lg (24px)", size: 24 },
    { name: "xl (32px)", size: 32 },
    { name: "2xl (48px)", size: 48 }
  ];

  return `
    <div class="card">
      <h3 class="card-title">Spacing & Elevation Primitives</h3>
      <div style="margin-top: 12px;">
        <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px;">
          Spacing Scale
        </div>
        <div style="display: flex; align-items: flex-end; gap: 12px; height: 60px; padding: 8px 0;">
          ${spacing.map((sp) => `
            <div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
              <div style="width: ${sp.size}px; height: ${sp.size}px; background: #6366F1; border-radius: 4px;"></div>
              <span style="font-size: 10px; color: var(--text-muted);">${sp.name.split(" ")[0]}</span>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

