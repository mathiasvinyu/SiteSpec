import { describe, it, expect } from "vitest";
import { MarketplaceGovernanceService } from "../src/index.js";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceValidator } from "@sitespec/marketplace-validation";
import { PublicationSubmissionCoordinator } from "@sitespec/marketplace-publishing";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("@sitespec/marketplace-governance", () => {
  it("records governance submission and publication events in audit ledger", () => {
    const registry = new MarketplaceRegistry();
    const validator = new MarketplaceValidator();
    const coordinator = new PublicationSubmissionCoordinator(registry, validator);
    const govService = new MarketplaceGovernanceService(registry, coordinator);

    const asset: MarketplaceAsset = {
      id: "ast-gov-01",
      name: "Accounting Firm Standard",
      slug: "accounting-firm",
      type: "accelerator",
      publisher: { id: "p1", name: "FinTech", tier: "verified-partner", verified: true },
      metadata: {
        title: "Accounting Firm",
        description: "Tax practice blueprint",
        industryTags: ["accounting"],
        audienceTags: ["clients"],
        keywords: ["tax"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "draft",
      currentVersion: "0.1.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] },
      stats: { downloads: 0, rating: 5, reviewCount: 0, forkCount: 0 }
    };

    govService.submitAssetForReview(
      asset,
      "1.0.0",
      { manifest: { name: "Accounting" }, blueprints: { portal: {} } },
      "Initial production release",
      "auditor@compliance.org"
    );

    const trail = govService.getAuditTrail("ast-gov-01");
    expect(trail.length).toBe(2);
    expect(trail[0].eventType).toBe("SUBMITTED");
    expect(trail[1].eventType).toBe("PUBLISHED");
    expect(registry.getAssetById("ast-gov-01")?.status).toBe("published");
  });
});

