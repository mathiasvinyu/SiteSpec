import { GraphNode, GraphEdge } from "@sitespec/visualization-core";

export interface DagLayoutResult {
  nodes: Array<{ id: string; x: number; y: number; width: number; height: number }>;
  edges: Array<{ id: string; points: Array<[number, number]> }>;
  width: number;
  height: number;
}

export function computeDagLayout(
  nodes: GraphNode[],
  edges: GraphEdge[],
  options: { nodeWidth?: number; nodeHeight?: number; rankSpacing?: number; nodeSpacing?: number } = {}
): DagLayoutResult {
  const nodeWidth = options.nodeWidth ?? 180;
  const nodeHeight = options.nodeHeight ?? 60;
  const rankSpacing = options.rankSpacing ?? 80;
  const nodeSpacing = options.nodeSpacing ?? 50;

  // Topological / layer assignment via in-degree
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  for (const n of nodes) {
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
  }

  for (const e of edges) {
    inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
    adj.get(e.source)?.push(e.target);
  }

  const layers: string[][] = [];
  let currentLayer = nodes.filter((n) => (inDegree.get(n.id) || 0) === 0).map((n) => n.id);

  if (currentLayer.length === 0 && nodes.length > 0) {
    // Cycle or all have in-degrees; default to first node
    currentLayer = [nodes[0].id];
  }

  const visited = new Set<string>();

  while (currentLayer.length > 0) {
    layers.push(currentLayer);
    currentLayer.forEach((id) => visited.add(id));

    const nextLayerSet = new Set<string>();
    for (const id of currentLayer) {
      for (const target of adj.get(id) || []) {
        if (!visited.has(target)) {
          nextLayerSet.add(target);
        }
      }
    }
    currentLayer = Array.from(nextLayerSet);
  }

  // Any unplaced nodes go to the final layer
  const unplaced = nodes.filter((n) => !visited.has(n.id)).map((n) => n.id);
  if (unplaced.length > 0) {
    layers.push(unplaced);
  }

  const nodeMap = new Map<string, { id: string; x: number; y: number; width: number; height: number }>();
  let maxWidth = 400;

  layers.forEach((layer, rankIdx) => {
    const y = 40 + rankIdx * (nodeHeight + rankSpacing);
    const layerWidth = layer.length * nodeWidth + (layer.length - 1) * nodeSpacing;
    if (layerWidth + 80 > maxWidth) maxWidth = layerWidth + 80;

    layer.forEach((id, colIdx) => {
      const x = 40 + colIdx * (nodeWidth + nodeSpacing);
      nodeMap.set(id, { id, x, y, width: nodeWidth, height: nodeHeight });
    });
  });

  const layoutNodes = Array.from(nodeMap.values());
  const layoutEdges = edges
    .map((e) => {
      const src = nodeMap.get(e.source);
      const tgt = nodeMap.get(e.target);
      if (!src || !tgt) return null;

      const p1: [number, number] = [src.x + src.width / 2, src.y + src.height];
      const p2: [number, number] = [tgt.x + tgt.width / 2, tgt.y];
      return {
        id: e.id,
        points: [p1, p2] as Array<[number, number]>
      };
    })
    .filter((e): e is { id: string; points: Array<[number, number]> } => e !== null);

  const totalHeight = 80 + layers.length * (nodeHeight + rankSpacing);

  return {
    nodes: layoutNodes,
    edges: layoutEdges,
    width: maxWidth,
    height: totalHeight
  };
}

