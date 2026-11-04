import { VisibilityScope } from "@sitespec/marketplace-core";

export interface LineageNode {
  assetId: string;
  name: string;
  version: string;
  scope: VisibilityScope;
  organizationId?: string;
}

export interface LineageEdge {
  fromAssetId: string;
  toAssetId: string;
  type: "fork" | "variant" | "clone";
  timestamp: string;
}

export class LineageDAG {
  private nodes = new Map<string, LineageNode>();
  private edges: LineageEdge[] = [];

  addNode(node: LineageNode): void {
    this.nodes.set(node.assetId, node);
  }

  addEdge(fromAssetId: string, toAssetId: string, type: LineageEdge["type"]): void {
    if (this.wouldFormCycle(fromAssetId, toAssetId)) {
      throw new Error(`Cycle detected: cannot link asset ${fromAssetId} to ${toAssetId}`);
    }
    this.edges.push({
      fromAssetId,
      toAssetId,
      type,
      timestamp: new Date().toISOString()
    });
  }

  private wouldFormCycle(fromId: string, toId: string): boolean {
    if (fromId === toId) return true;
    const visited = new Set<string>();
    const queue = [fromId];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (curr === toId) return true;
      visited.add(curr);
      const incoming = this.edges.filter((e) => e.toAssetId === curr).map((e) => e.fromAssetId);
      for (const parent of incoming) {
        if (!visited.has(parent)) queue.push(parent);
      }
    }
    return false;
  }

  getNode(id: string): LineageNode | undefined {
    return this.nodes.get(id);
  }

  getAncestors(id: string): LineageNode[] {
    const ancestors: LineageNode[] = [];
    const directParents = this.edges.filter((e) => e.toAssetId === id).map((e) => e.fromAssetId);
    for (const pId of directParents) {
      const node = this.nodes.get(pId);
      if (node) {
        ancestors.push(node);
        ancestors.push(...this.getAncestors(pId));
      }
    }
    return ancestors;
  }

  getDescendants(id: string): LineageNode[] {
    const descendants: LineageNode[] = [];
    const directChildren = this.edges.filter((e) => e.fromAssetId === id).map((e) => e.toAssetId);
    for (const cId of directChildren) {
      const node = this.nodes.get(cId);
      if (node) {
        descendants.push(node);
        descendants.push(...this.getDescendants(cId));
      }
    }
    return descendants;
  }

  getAllEdges(): LineageEdge[] {
    return [...this.edges];
  }
}

