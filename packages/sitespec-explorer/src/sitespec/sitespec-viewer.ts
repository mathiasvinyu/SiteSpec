import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";
import { renderContractInspector } from "./contract-inspector.js";

export function renderSiteSpecViewer(context: VisualizationContext): string {
  const specDoc = context.blueprints.siteSpec || {};
  const pages = (specDoc.pages || []) as Array<Record<string, unknown>>;
  const site = (specDoc.site || {}) as Record<string, unknown>;

  return `
    <div style="display: flex; gap: 24px; height: 100%;">
      <div style="flex: 1; display: flex; flex-direction: column; min-width: 0;">
        <div class="card" style="margin-bottom: 16px;">
          <h2 class="card-title">Compiled SiteSpec Explorer</h2>
          <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
            Canonical representation ready for deterministic compilation to Astro, WordPress, and Cloudflare.
          </p>
        </div>

        <div class="card" style="flex: 1; overflow-y: auto;">
          <div style="font-size: 13px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 12px;">
            Assembled Pages (${pages.length})
          </div>

          <div style="display: flex; flex-direction: column; gap: 12px;">
            ${pages.map((p) => {
              const sections = (p.sections || []) as Array<Record<string, unknown>>;
              return `
                <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; background: #FAFBFD;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <div>
                      <span style="font-weight: 700; font-size: 14px;">${escapeHtml(p.title || p.path)}</span>
                      <span style="color: var(--text-muted); font-size: 12px; margin-left: 8px;">${escapeHtml(p.path)}</span>
                    </div>
                    <span style="font-size: 11px; background: #E0E7FF; color: #3730A3; padding: 2px 8px; border-radius: 12px; font-weight: 600;">
                      ${sections.length} Sections
                    </span>
                  </div>

                  <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                    ${sections.map((s) => `
                      <span style="font-size: 11px; background: #FFFFFF; border: 1px solid var(--border-subtle); padding: 3px 8px; border-radius: 4px; color: var(--text-secondary);">
                        🧩 ${escapeHtml(s.component || s.id || "section")}
                      </span>
                    `).join("")}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>

      <div style="width: 320px; flex-shrink: 0;">
        ${renderContractInspector(context)}
      </div>
    </div>
  `;
}

