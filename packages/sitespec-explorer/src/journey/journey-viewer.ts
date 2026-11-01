import { VisualizationContext, GraphNode, GraphEdge, escapeHtml } from "@sitespec/visualization-core";
import { computeDagLayout } from "@sitespec/graph-renderer";

export function renderJourneyViewer(context: VisualizationContext): string {
  // Extract or synthesize user journeys from Architecture Blueprint or SiteSpec
  const archDoc = context.blueprints.architecture || context.blueprints.siteSpec || {};
  const journeys = (archDoc.userJourneys || archDoc.journeys || []) as Array<Record<string, unknown>>;

  const nodes: GraphNode[] = [
    { id: "visitor", label: "Prospective Client", category: "journey-step" },
    { id: "service-page", label: "Advisory Service Page", category: "journey-step" },
    { id: "case-study", label: "Verified Case Study", category: "journey-step" },
    { id: "contact-form", label: "Confidential Inquiry Form", category: "journey-step" },
    { id: "lead", label: "Qualified Advisory Lead", category: "journey-step", status: "valid" }
  ];

  const edges: GraphEdge[] = [
    { id: "e1", source: "visitor", target: "service-page", kind: "journey-transition", directed: true },
    { id: "e2", source: "service-page", target: "case-study", kind: "journey-transition", directed: true },
    { id: "e3", source: "case-study", target: "contact-form", kind: "journey-transition", directed: true },
    { id: "e4", source: "contact-form", target: "lead", kind: "journey-transition", directed: true }
  ];

  const layout = computeDagLayout(nodes, edges);

  const edgeSvgs = layout.edges.map((e) => {
    const [p1, p2] = e.points;
    const midY = (p1[1] + p2[1]) / 2;
    return `
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#2563EB" />
        </marker>
      </defs>
      <path d="M ${p1[0]} ${p1[1]} C ${p1[0]} ${midY}, ${p2[0]} ${midY}, ${p2[0]} ${p2[1]}" fill="none" stroke="#2563EB" stroke-width="2" marker-end="url(#arrow)" />
    `;
  });

  const nodeSvgs = layout.nodes.map((n) => {
    const nodeData = nodes.find((d) => d.id === n.id);
    const label = nodeData?.label || n.id;
    return `
      <g class="journey-node">
        <rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="24" fill="#FFFFFF" stroke="#2563EB" stroke-width="2" filter="drop-shadow(0 2px 4px rgba(37,99,235,0.08))" />
        <text x="${n.x + n.width / 2}" y="${n.y + 35}" font-size="13" font-weight="600" fill="#0F172A" text-anchor="middle">${escapeHtml(label)}</text>
      </g>
    `;
  });

  return `
    <div class="card" style="margin-bottom: 16px;">
      <h2 class="card-title">User Journey & Conversion Funnels</h2>
      <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
        Visualizing visitor engagement pathways, critical touchpoints, and conversion objectives.
      </p>
    </div>
    <div class="card" style="display: flex; justify-content: center; background: #FAFBFD; padding: 40px; overflow: auto;">
      <svg width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}" style="font-family: -apple-system, sans-serif;">
        <g class="edges">${edgeSvgs.join("\n")}</g>
        <g class="nodes">${nodeSvgs.join("\n")}</g>
      </svg>
    </div>
  `;
}

