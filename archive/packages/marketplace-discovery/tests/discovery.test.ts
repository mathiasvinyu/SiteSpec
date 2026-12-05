import { describe, it, expect } from "vitest";
import { FacetedFilter, AssetInspector } from "../src/index.js";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("@sitespec/marketplace-discovery", () => {
  const assets: MarketplaceAsset[] = [
    {
      id: "ast-01",
      name: "Dental Practice Pro",
      slug: "dental-practice",
      type: "accelerator",
      publisher: { id: "p1", name: "DocTeam", tier: "verified-partner", verified: true },
      metadata: {
        title: "Dental Practice",
        description: "Clinic spec",
        industryTags: ["healthcare", "dental"],
        audienceTags: ["patients"],
        keywords: ["clinic"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "published",
      currentVersion: "1.0.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] },
      stats: { downloads: 150, rating: 4.9, reviewCount: 12, forkCount: 1 }
    },
    {
      id: "ast-02",
      name: "Corporate Legal Counsel",
      slug: "legal-counsel",
      type: "architecture-blueprint",
      publisher: { id: "p2", name: "LegalTech", tier: "organization", verified: false },
      metadata: {
        title: "Legal Firm Blueprint",
        description: "Corporate law site spec",
        industryTags: ["legal"],
        audienceTags: ["corporate"],
        keywords: ["law"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "published",
      currentVersion: "1.1.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] },
      stats: { downloads: 20, rating: 4.2, reviewCount: 4, forkCount: 0 }
    }
  ];

  it("filters assets by faceted criteria (industry, query, rating)", () => {
    const filter = new FacetedFilter();
    const result = filter.filterAssets(assets, {
      query: "dental",
      industries: ["healthcare"],
      minRating: 4.5
    });

    expect(result.total).toBe(1);
    expect(result.assets[0].name).toBe("Dental Practice Pro");
    expect(result.facets.industries["healthcare"]).toBe(1);
    expect(result.facets.industries["legal"]).toBe(1);
  });

  it("inspects an asset and assigns appropriate trust badges", () => {
    const registry = new MarketplaceRegistry();
    registry.registerAsset(assets[0]);

    const inspector = new AssetInspector(registry);
    const detail = inspector.inspect("ast-01");

    expect(detail.asset.name).toBe("Dental Practice Pro");
    expect(detail.badges).toContain("Verified Partner");
    expect(detail.badges).toContain("Top Rated");
    expect(detail.badges).toContain("Popular");
    expect(detail.compatibilitySummary).toContain("SiteSpec >= 1.0.0");
  });
});

