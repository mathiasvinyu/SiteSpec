import { describe, it, expect } from "vitest";
import { MarketplaceRecommender } from "../src/index.js";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("@sitespec/marketplace-recommendation", () => {
  it("scores and ranks assets according to project industry and goals", () => {
    const registry = new MarketplaceRegistry();
    const recommender = new MarketplaceRecommender(registry);

    const asset1: MarketplaceAsset = {
      id: "ast-rec-01",
      name: "SaaS Enterprise Engine",
      slug: "saas-engine",
      type: "accelerator",
      publisher: { id: "p1", name: "CloudSoft", tier: "verified-partner", verified: true },
      metadata: {
        title: "SaaS Blueprint",
        description: "B2B SaaS with auth and billing",
        industryTags: ["saas"],
        audienceTags: ["enterprises"],
        keywords: ["lead-generation", "conversion", "billing"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "published",
      currentVersion: "1.0.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: [] },
      stats: { downloads: 50, rating: 4.9, reviewCount: 5, forkCount: 2 }
    };

    const asset2: MarketplaceAsset = {
      id: "ast-rec-02",
      name: "Local Bakery Spec",
      slug: "local-bakery",
      type: "accelerator",
      publisher: { id: "p2", name: "FoodTeam", tier: "individual", verified: false },
      metadata: {
        title: "Bakery Store",
        description: "Food menu and hours",
        industryTags: ["hospitality"],
        audienceTags: ["locals"],
        keywords: ["menu"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "published",
      currentVersion: "1.0.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: [] },
      stats: { downloads: 2, rating: 4.0, reviewCount: 1, forkCount: 0 }
    };

    registry.registerAsset(asset1);
    registry.registerAsset(asset2);

    const recommendations = recommender.recommend({
      industry: "saas",
      businessGoals: ["lead-generation"],
      audience: ["enterprises"]
    });

    expect(recommendations.length).toBe(1);
    expect(recommendations[0].asset.id).toBe("ast-rec-01");
    expect(recommendations[0].score).toBeGreaterThanOrEqual(75);
    expect(recommendations[0].reasons.some((r) => r.includes("saas"))).toBe(true);
  });
});

