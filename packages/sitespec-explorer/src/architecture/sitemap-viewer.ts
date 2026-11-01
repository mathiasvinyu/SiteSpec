import { VisualizationContext } from "@sitespec/visualization-core";
import { SvgTreeRenderer } from "@sitespec/tree-renderer";
import { adaptArchitectureToTree } from "./adapter.js";
import { renderNavigationViewer } from "./navigation-viewer.js";
import { renderPageDetailPanel } from "./page-detail-panel.js";

export function renderSitemapViewer(context: VisualizationContext): string {
  const archDoc = context.blueprints.architecture || context.blueprints.siteSpec || {};
  const treeRoot = adaptArchitectureToTree(archDoc);
  const renderer = new SvgTreeRenderer();
  const renderedTree = renderer.render(treeRoot);

  return `
    <div style="display: flex; gap: 24px; height: 100%;">
      <div style="flex: 1; display: flex; flex-direction: column; min-width: 0;">
        <div class="card" style="margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h2 class="card-title" style="margin: 0;">Architecture Sitemap</h2>
              <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
                Visual hierarchy and routing tree derived directly from the canonical Architecture Blueprint.
              </p>
            </div>
            <div style="font-size: 13px; color: var(--text-muted); background: var(--bg-secondary); padding: 4px 12px; border-radius: 6px;">
              ${renderedTree.nodes.length} Pages Mapped
            </div>
          </div>
        </div>
        <div class="card" style="flex: 1; overflow: auto; padding: 24px; background: #FAFBFD; display: flex; justify-content: center;">
          ${renderedTree.svg}
        </div>
      </div>
      <div style="width: 320px; flex-shrink: 0; display: flex; flex-direction: column; gap: 16px;">
        ${renderNavigationViewer(context)}
        ${renderPageDetailPanel(treeRoot)}
      </div>
    </div>
  `;
}

