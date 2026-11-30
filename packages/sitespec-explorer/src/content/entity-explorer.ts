import { VisualizationContext } from "@sitespec/visualization-core";
import { SvgGraphRenderer } from "@sitespec/graph-renderer";
import { adaptContentModelToGraph } from "./adapter.js";
import { renderFieldViewer } from "./field-viewer.js";
import { renderTaxonomyViewer } from "./taxonomy-viewer.js";

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

function counts(nodes: Array<{ category: string }>, edges: unknown[]): string {
  const entities = nodes.filter((n) => n.category === "entity").length;
  const taxonomies = nodes.filter((n) => n.category === "taxonomy").length;
  return [plural(entities, "Entity", "Entities"), plural(edges.length, "Relation", "Relations"), ...(taxonomies ? [plural(taxonomies, "Taxonomy", "Taxonomies")] : [])].join(" • ");
}

export function renderContentEntityExplorer(context: VisualizationContext): string {
  const contentDoc = context.blueprints.contentModel || context.blueprints.siteSpec || {};
  const { nodes, edges } = adaptContentModelToGraph(contentDoc);
  const renderer = new SvgGraphRenderer();
  const graphResult = renderer.render(nodes, edges);

  return `
    <div style="display: flex; gap: 24px; height: 100%;">
      <div style="flex: 1; display: flex; flex-direction: column; min-width: 0;">
        <div class="card" style="margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h2 class="card-title" style="margin: 0;">Content Model & Entity Relationships</h2>
              <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
                Entity-relationship architecture showing schema fields, data types, and relational cardinality.
              </p>
            </div>
            <div style="font-size: 13px; color: var(--text-muted); background: var(--bg-secondary); padding: 4px 12px; border-radius: 6px;">
              ${counts(nodes, edges)}
            </div>
          </div>
        </div>
        <div class="card" style="flex: 1; overflow: auto; padding: 24px; background: #FAFBFD; display: flex; justify-content: center;">
          ${nodes.length === 0
            ? `<div data-empty style="align-self: center; font-size: 13px; color: var(--text-muted);">No content types are defined in this specification yet.</div>`
            : graphResult.svg}
        </div>
      </div>
      <div style="width: 320px; flex-shrink: 0; display: flex; flex-direction: column; gap: 16px;">
        ${renderFieldViewer(nodes[0])}
        ${renderTaxonomyViewer(context)}
      </div>
    </div>
  `;
}

