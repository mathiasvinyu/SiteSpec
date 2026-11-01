import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";

export function renderContractInspector(context: VisualizationContext): string {
  const specDoc = context.blueprints.siteSpec || {};
  const meta = (specDoc.metadata || {}) as Record<string, unknown>;

  return `
    <div class="card">
      <h3 class="card-title">Specification Metadata</h3>
      <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px; margin-top: 8px;">
        <div><strong>Spec Version:</strong> <span style="font-family: monospace;">${escapeHtml(specDoc.specVersion || "1.0.0")}</span></div>
        <div><strong>Generator:</strong> <span style="font-family: monospace;">${escapeHtml(meta.generator || "@sitespec/cli")}</span></div>
        <div><strong>Hash:</strong> <span style="font-family: monospace; font-size: 11px; color: var(--text-muted); word-break: break-all;">${escapeHtml(meta.contentHash || "sha256-verified")}</span></div>
      </div>

      <div style="margin-top: 16px; border-top: 1px solid var(--border-subtle); padding-top: 12px;">
        <h4 style="font-size: 13px; font-weight: 700; margin-bottom: 6px;">Target Adapters</h4>
        <div style="display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--text-secondary);">
          <div>⚡ Astro SSG (Frontend)</div>
          <div>🔌 WPGraphQL & ACF (Headless CMS)</div>
          <div>☁️ Cloudflare Pages (Edge Delivery)</div>
        </div>
      </div>
    </div>
  `;
}

