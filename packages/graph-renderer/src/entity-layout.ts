import { GraphNode, GraphEdge } from "@sitespec/visualization-core";

export interface EntityLayoutResult {
  nodes: Array<{ id: string; x: number; y: number; width: number; height: number }>;
  edges: Array<{ id: string; points: Array<[number, number]>; label?: string }>;
  width: number;
  height: number;
  hasCycle: boolean;
}

export function detectCycles(nodes: GraphNode[], edges: GraphEdge[]): boolean {
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of edges) adj.get(e.source)?.push(e.target);

  const visited = new Set<string>();
  const inStack = new Set<string>();

  function dfs(curr: string): boolean {
    visited.add(curr);
    inStack.add(curr);

    for (const neighbor of adj.get(curr) || []) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true;
      } else if (inStack.has(neighbor)) {
        return true;
      }
    }

    inStack.delete(curr);
    return false;
  }

  for (const n of nodes) {
    if (!visited.has(n.id)) {
      if (dfs(n.id)) return true;
    }
  }

  return false;
}

export function computeEntityLayout(
  nodes: GraphNode[],
  edges: GraphEdge[],
  options: { nodeWidth?: number; nodeHeight?: number; colCount?: number; spacingX?: number; spacingY?: number } = {}
): EntityLayoutResult {
  const nodeWidth = options.nodeWidth ?? 260;
  const nodeHeight = options.nodeHeight ?? 140;
  const colCount = options.colCount ?? Math.max(2, Math.ceil(Math.sqrt(nodes.length || 1)));
  const spacingX = options.spacingX ?? 60;
  const spacingY = options.spacingY ?? 60;

  const nodeMap = new Map<string, { id: string; x: number; y: number; width: number; height: number }>();

  nodes.forEach((n, idx) => {
    const row = Math.floor(idx / colCount);
    const col = idx % colCount;
    const x = 40 + col * (nodeWidth + spacingX);
    const y = 40 + row * (nodeHeight + spacingY);
    nodeMap.set(n.id, { id: n.id, x, y, width: nodeWidth, height: nodeHeight });
  });

  const layoutEdges = edges
    .map((e) => {
      const src = nodeMap.get(e.source);
      const tgt = nodeMap.get(e.target);
      if (!src || !tgt) return null;

      // Orthogonal connector
      const startX = src.x + src.width;
      const startY = src.y + src.height / 2;
      const endX = tgt.x;
      const endY = tgt.y + tgt.height / 2;
      const midX = (startX + endX) / 2;

      return {
        id: e.id,
        label: e.label || e.cardinality,
        points: [
          [startX, startY],
          [midX, startY],
          [midX, endY],
          [endX, endY]
        ] as Array<[number, number]>
      };
    })
    .filter((e): e is { id: string; label: string | undefined; points: Array<[number, number]> } => e !== null);

  const maxRow = Math.ceil(nodes.length / colCount);
  const totalWidth = 80 + colCount * (nodeWidth + spacingX);
  const totalHeight = 80 + maxRow * (nodeHeight + spacingY);

  return {
    nodes: Array.from(nodeMap.values()),
    edges: layoutEdges,
    width: totalWidth,
    height: totalHeight,
    hasCycle: detectCycles(nodes, edges)
  };
}
