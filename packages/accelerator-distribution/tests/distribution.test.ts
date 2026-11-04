import { describe, it, expect } from "vitest";
import { AcceleratorDistributionService, ProjectManifestManager } from "../src/index.js";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("@sitespec/accelerator-distribution", () => {
  it("installs an asset into a project manifest and updates version tracking", () => {
    const registry = new MarketplaceRegistry();
    const service = new AcceleratorDistributionService(registry);
    const manifestMgr = new ProjectManifestManager();

    const asset: MarketplaceAsset = {
      id: "ast-dist-01",
      name: "E-Commerce Checkout Blueprint",
      slug: "checkout-blueprint",
      type: "architecture-blueprint",
      publisher: { id: "p1", name: "ShopTeam", tier: "platform-team", verified: true },
      metadata: {
        title: "Checkout Flow",
        description: "PCI-compliant checkout spec",
        industryTags: ["retail"],
        audienceTags: ["shoppers"],
        keywords: ["checkout"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "published",
      currentVersion: "1.0.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] },
      stats: { downloads: 0, rating: 5, reviewCount: 0, forkCount: 0 }
    };

    registry.registerAsset(asset);

    let projectManifest = manifestMgr.createInitialManifest("My Store Spec");
    const { installation, manifest } = service.installAsset("ast-dist-01", "proj-101", projectManifest);

    expect(installation.version).toBe("1.0.0");
    expect(manifest.dependencies["ast-dist-01"]).toBeDefined();
    expect(manifest.dependencies["ast-dist-01"].version).toBe("1.0.0");
    expect(asset.stats.downloads).toBe(1);

    // Update
    const updated = service.updateAsset("ast-dist-01", "proj-101", "1.1.0", manifest);
    expect(updated.installation.version).toBe("1.1.0");
    expect(updated.manifest.dependencies["ast-dist-01"].version).toBe("1.1.0");
  });
});

