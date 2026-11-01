import { VisualizationContext } from "@sitespec/visualization-core";

export function renderComponentGuidanceViewer(context: VisualizationContext): string {
  const components = [
    { name: "Hero Section", rule: "Full-bleed background, strong primary value proposition, single focal CTA." },
    { name: "Call To Action (CTA)", rule: "High-contrast action brand color, clear imperative verb, responsive padding." },
    { name: "Content Card", rule: "Subtle 1px border, surface elevation on hover, consistent typography tokens." },
    { name: "Lead Form", rule: "Accessible labels, clear focus outline (2px primary), minimal friction fields." }
  ];

  return `
    <div class="card">
      <h3 class="card-title">Component Guidance</h3>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px;">
        ${components.map((c) => `
          <div style="padding: 12px; border: 1px solid var(--border-subtle); border-radius: 6px; background: #FFFFFF;">
            <div style="font-weight: 700; font-size: 13px; color: var(--text-primary);">${c.name}</div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">${c.rule}</div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

