import { MarketplaceAsset } from "@sitespec/marketplace-core";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { LineageDAG, LineageNode } from "./dag.js";

export class AssetLineageService {
  private dag = new LineageDAG();

  constructor(private registry: MarketplaceRegistry) {}

  registerAssetNode(asset: MarketplaceAsset, orgId?: string): void {
    this.dag.addNode({
      assetId: asset.id,
      name: asset.name,
      version: asset.currentVersion,
      scope: asset.visibility,
      organizationId: orgId
    });
  }

  forkAsset(
    sourceAssetId: string,
    forkedAsset: MarketplaceAsset,
    orgId?: string
  ): MarketplaceAsset {
    const source = this.registry.getAssetById(sourceAssetId);
    if (!source) {
      throw new Error(`Source asset not found: ${sourceAssetId}`);
    }

    this.registerAssetNode(source);
    this.registerAssetNode(forkedAsset, orgId);

    this.dag.addEdge(source.id, forkedAsset.id, "fork");
    this.registry.registerAsset(forkedAsset);

    source.stats.forkCount += 1;
    return forkedAsset;
  }

  getAncestry(assetId: string): LineageNode[] {
    return this.dag.getAncestors(assetId);
  }

  getDescendants(assetId: string): LineageNode[] {
    return this.dag.getDescendants(assetId);
  }

  formatAsciiTree(assetId: string): string {
    const node = this.dag.getNode(assetId);
    if (!node) return `[Unknown Asset: ${assetId}]`;

    const ancestors = this.getAncestry(assetId).reverse();
    let out = "";
    ancestors.forEach((anc, i) => {
      out += `${"  ".repeat(i)}[${anc.scope}] ${anc.name} (${anc.version})\n`;
      out += `${"  ".repeat(i)}  ↓ (fork)\n`;
    });
    out += `${"  ".repeat(ancestors.length)}[${node.scope}] ${node.name} (${node.version})\n`;

    const descendants = this.getDescendants(assetId);
    descendants.forEach((desc, i) => {
      out += `${"  ".repeat(ancestors.length + i + 1)}└── [${desc.scope}] ${desc.name} (${desc.version})\n`;
    });

    return out.trim();
  }
}

