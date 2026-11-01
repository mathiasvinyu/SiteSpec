import { GraphNode, GraphEdge } from "@sitespec/visualization-core";

export function clusterGraphNodes(nodes: GraphNode[], edges: GraphEdge[], maxNodes = 50): { nodes: GraphNode[]; edges: GraphEdge[] } {
  if (nodes.length <= maxNodes) {
    return { nodes, edges };
  }

  // Cluster by category
  const clusters = new Map<string, GraphNode[]>();
  for (const n of nodes) {
    const list = clusters.get(n.category) || [];
    list.push(n);
    clusters.set(n.category, list);
  }

  const clusteredNodes: GraphNode[] = [];
  for (const [cat, list] of clusters.entries()) {
    clusteredNodes.push({
      id: `cluster_${cat}`,
      label: `${cat.toUpperCase()} Cluster (${list.length})`,
      category: "entity",
      metrics: { count: list.length }
    });
  }

  return { nodes: clusteredNodes, edges: [] };
}

