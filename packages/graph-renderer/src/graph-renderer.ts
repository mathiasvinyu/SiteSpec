import { GraphNode, GraphEdge, GraphRenderResult, RenderOptions, IGraphRenderer, escapeHtml } from "@sitespec/visualization-core";
import { computeEntityLayout } from "./entity-layout.js";

export class SvgGraphRenderer implements IGraphRenderer {
  render(nodes: GraphNode[], edges: GraphEdge[], options: RenderOptions = {}): GraphRenderResult {
    const layout = computeEntityLayout(nodes, edges);

    const edgeSvgs = layout.edges.map((e) => {
      const d = e.points.reduce((acc, pt, idx) => (idx === 0 ? `M ${pt[0]} ${pt[1]}` : `${acc} L ${pt[0]} ${pt[1]}`), "");
      const midPoint = e.points[1] || e.points[0];
      const labelText = e.label ? `<text x="${midPoint[0]}" y="${midPoint[1] - 6}" font-size="10" font-weight="700" fill="#475569" text-anchor="middle">${escapeHtml(e.label)}</text>` : "";

      return `
        <g class="graph-edge">
          <path d="${d}" fill="none" stroke="#64748B" stroke-width="1.5" stroke-dasharray="4,2" />
          ${labelText}
        </g>
      `;
    });

    const nodeSvgs = layout.nodes.map((n) => {
      const nodeData = nodes.find((d) => d.id === n.id);
      const label = nodeData?.label || n.id;
      const attrs = nodeData?.attributes || [];

      const attrRows = attrs.slice(0, 4).map((a, i) => `
        <text x="${n.x + 14}" y="${n.y + 55 + i * 18}" font-size="11" fill="#475569">
          <tspan font-weight="600">${escapeHtml(a.name)}</tspan>: <tspan fill="#64748B">${escapeHtml(a.type)}</tspan>
        </text>
      `).join("\n");

      return `
        <g class="entity-node" data-id="${escapeHtml(n.id)}" style="cursor: pointer;">
          <rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.04))" />
          <path d="M ${n.x} ${n.y + 34} L ${n.x + n.width} ${n.y + 34}" stroke="#E2E8F0" stroke-width="1" />
          <rect x="${n.x + 10}" y="${n.y + 8}" width="16" height="16" rx="3" fill="#DBEAFE" />
          <text x="${n.x + 18}" y="${n.y + 20}" font-size="10" font-weight="700" fill="#1D4ED8" text-anchor="middle">E</text>
          <text x="${n.x + 34}" y="${n.y + 22}" font-size="13" font-weight="700" fill="#0F172A">${escapeHtml(label)}</text>
          ${attrRows}
        </g>
      `;
    });

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}" style="font-family: -apple-system, sans-serif;">
        <g class="edges">${edgeSvgs.join("\n")}</g>
        <g class="nodes">${nodeSvgs.join("\n")}</g>
      </svg>
    `;

    return {
      svg,
      width: layout.width,
      height: layout.height,
      nodes: layout.nodes,
      edges: layout.edges.map((e) => ({ id: e.id, points: e.points }))
    };
  }
}

