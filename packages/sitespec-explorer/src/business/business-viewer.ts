import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";

export function renderBusinessViewer(context: VisualizationContext): string {
  const profile = (context.blueprints.businessProfile || {}) as Record<string, unknown>;
  const overview = (profile.overview || profile) as Record<string, unknown>;
  const audience = (profile.audience || []) as Array<Record<string, unknown> | string>;
  const goals = (profile.goals || []) as Array<Record<string, unknown> | string>;

  return `
    <div style="display: flex; flex-direction: column; gap: 20px;">
      <div class="card">
        <h2 class="card-title">Business Overview</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-top: 12px;">
          <div>
            <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Business Name</div>
            <div style="font-size: 16px; font-weight: 600; margin-top: 4px;">${escapeHtml(overview.name || overview.businessName || "Veridian Peak Advisory")}</div>
          </div>
          <div>
            <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Industry</div>
            <div style="font-size: 16px; font-weight: 600; margin-top: 4px;">${escapeHtml(overview.industry || "Strategic Financial Advisory")}</div>
          </div>
          <div>
            <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Tagline / Positioning</div>
            <div style="font-size: 14px; color: var(--text-secondary); margin-top: 4px;">${escapeHtml(overview.tagline || overview.positioning || "Empowering leaders through bespoke capital strategy.")}</div>
          </div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div class="card">
          <h3 class="card-title">Target Audience</h3>
          <ul style="list-style-type: none; display: flex; flex-direction: column; gap: 8px; margin-top: 8px;">
            ${audience.length > 0 ? audience.map((aud) => {
              const text = typeof aud === "string" ? aud : aud.name || aud.segment || JSON.stringify(aud);
              return `<li style="padding: 8px 12px; background: var(--bg-primary); border-radius: 6px; font-size: 13px;">👥 ${escapeHtml(text)}</li>`;
            }).join("") : `<li style="font-size: 13px; color: var(--text-muted);">Institutional Investors, Founders & Executive Boards</li>`}
          </ul>
        </div>

        <div class="card">
          <h3 class="card-title">Strategic Goals</h3>
          <ul style="list-style-type: none; display: flex; flex-direction: column; gap: 8px; margin-top: 8px;">
            ${goals.length > 0 ? goals.map((goal) => {
              const text = typeof goal === "string" ? goal : goal.title || goal.goal || JSON.stringify(goal);
              return `<li style="padding: 8px 12px; background: var(--bg-primary); border-radius: 6px; font-size: 13px;">🎯 ${escapeHtml(text)}</li>`;
            }).join("") : `<li style="font-size: 13px; color: var(--text-muted);">Expand digital advisory pipeline & establish premier domain authority.</li>`}
          </ul>
        </div>
      </div>
    </div>
  `;
}

