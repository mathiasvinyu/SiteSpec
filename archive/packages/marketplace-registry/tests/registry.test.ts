import { describe, it, expect } from "vitest";
import { MarketplaceRegistry } from "../src/index.js";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("@sitespec/marketplace-registry", () => {
  it("registers, retrieves, and filters assets", () => {
    const registry = new MarketplaceRegistry();
    const asset: MarketplaceAsset = {
      id: "ast-001",
      name: "Veterinary Clinic Blueprint",
      slug: "vet-clinic",
      type: "accelerator",
      publisher: {
        id: "pub-01",
        name: "Pet Platforms",
        tier: "verified-partner",
        verified: true
      },
      metadata: {
        title: "Vet Spec",
        description: "Pet clinic architecture",
        industryTags: ["veterinary", "pets"],
        audienceTags: ["owners"],
        keywords: ["vet"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "published",
      currentVersion: "1.0.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] },
      stats: { downloads: 10, rating: 5.0, reviewCount: 2, forkCount: 0 }
    };

    registry.registerAsset(asset);
    expect(registry.getAssetById("ast-001")?.name).toBe("Veterinary Clinic Blueprint");
    expect(registry.getAssetBySlug("vet-clinic")?.id).toBe("ast-001");

    const filtered = registry.query({ industry: "veterinary" });
    expect(filtered.length).toBe(1);

    const nonMatching = registry.query({ industry: "legal" });
    expect(nonMatching.length).toBe(0);
  });
});

