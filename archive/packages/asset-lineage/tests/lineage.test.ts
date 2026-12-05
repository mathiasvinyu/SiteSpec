import { describe, it, expect } from "vitest";
import { AssetLineageService, LineageDAG } from "../src/index.js";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("@sitespec/asset-lineage", () => {
  it("prevents cycles in lineage graphs", () => {
    const dag = new LineageDAG();
    dag.addNode({ assetId: "a", name: "A", version: "1.0", scope: "global" });
    dag.addNode({ assetId: "b", name: "B", version: "1.0", scope: "organization" });

    dag.addEdge("a", "b", "fork");
    expect(() => dag.addEdge("b", "a", "fork")).toThrow(/Cycle detected/);
  });

  it("forks an asset, traces ancestry, and renders ASCII tree", () => {
    const registry = new MarketplaceRegistry();
    const service = new AssetLineageService(registry);

    const globalParent: MarketplaceAsset = {
      id: "ast-global-01",
      name: "Standard Clinic",
      slug: "std-clinic",
      type: "accelerator",
      publisher: { id: "p1", name: "Platform", tier: "platform-team", verified: true },
      metadata: {
        title: "Standard Clinic",
        description: "Origin",
        industryTags: ["healthcare"],
        audienceTags: [],
        keywords: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "published",
      currentVersion: "1.0.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: [] },
      stats: { downloads: 5, rating: 5, reviewCount: 1, forkCount: 0 }
    };
    registry.registerAsset(globalParent);

    const orgVariant: MarketplaceAsset = {
      ...globalParent,
      id: "ast-org-01",
      name: "Acme Specialized Clinic",
      slug: "acme-clinic",
      visibility: "organization",
      currentVersion: "1.0.0-acme"
    };

    service.forkAsset("ast-global-01", orgVariant, "org-acme");

    const ancestors = service.getAncestry("ast-org-01");
    expect(ancestors.length).toBe(1);
    expect(ancestors[0].name).toBe("Standard Clinic");
    expect(globalParent.stats.forkCount).toBe(1);

    const tree = service.formatAsciiTree("ast-org-01");
    expect(tree).toContain("[global] Standard Clinic");
    expect(tree).toContain("[organization] Acme Specialized Clinic");
  });
});

