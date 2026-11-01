import { TreeNode, TreeRenderResult, RenderOptions, ITreeRenderer, escapeHtml } from "@sitespec/visualization-core";
import { computeTreeLayout, LayoutNode } from "./layout.js";

export class SvgTreeRenderer implements ITreeRenderer {
  render(root: TreeNode, options: RenderOptions = {}): TreeRenderResult {
    const layout = computeTreeLayout(root, {
      nodeWidth: options.maxWidth ?? 220,
      nodeHeight: 64,
      horizontalSpacing: 48,
      verticalSpacing: 72
    });

    const flatNodes: Array<{ id: string; x: number; y: number; width: number; height: number }> = [];
    const edgePaths: string[] = [];
    const nodeSvgs: string[] = [];

    function processNode(n: LayoutNode) {
      flatNodes.push({ id: n.id, x: n.x, y: n.y, width: n.width, height: n.height });

      const isActive = options.activeId === n.id;
      const stroke = isActive ? "#2563EB" : "#CBD5E1";
      const strokeWidth = isActive ? "2.5" : "1.5";

      // Render edge to children
      for (const child of n.children) {
        const startX = n.x + n.width / 2;
        const startY = n.y + n.height;
        const endX = child.x + child.width / 2;
        const endY = child.y;
        const midY = (startY + endY) / 2;

        edgePaths.push(
          `<path d="M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" />`
        );
        processNode(child);
      }

      // Badges
      const badgeText = n.badges && n.badges.length > 0
        ? `<text x="${n.x + n.width - 12}" y="${n.y + 20}" font-size="10" font-weight="600" fill="#2563EB" text-anchor="end">${escapeHtml(n.badges[0].label)}</text>`
        : "";

      nodeSvgs.push(`
        <g class="tree-node" data-id="${escapeHtml(n.id)}" style="cursor: pointer;">
          <rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="8" fill="#FFFFFF" stroke="${stroke}" stroke-width="${strokeWidth}" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.04))" />
          <text x="${n.x + 14}" y="${n.y + 26}" font-size="14" font-weight="600" fill="#0F172A">${escapeHtml(n.label)}</text>
          <text x="${n.x + 14}" y="${n.y + 46}" font-size="11" font-weight="400" fill="#64748B">${escapeHtml(n.path)}</text>
          ${badgeText}
        </g>
      `);
    }

    processNode(layout.root);

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}" style="font-family: -apple-system, sans-serif;">
        <g class="edges">${edgePaths.join("\n")}</g>
        <g class="nodes">${nodeSvgs.join("\n")}</g>
      </svg>
    `;

    return {
      svg,
      width: layout.width,
      height: layout.height,
      nodes: flatNodes
    };
  }
}

