import { describe, it, expect } from "vitest";
import { LifecycleStateMachine, PublicationSubmissionCoordinator } from "../src/index.js";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceValidator } from "@sitespec/marketplace-validation";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("@sitespec/marketplace-publishing", () => {
  it("enforces valid lifecycle transitions", () => {
    const sm = new LifecycleStateMachine();
    expect(sm.canTransition("draft", "under-review")).toBe(true);
    expect(sm.canTransition("draft", "published")).toBe(false);
    expect(() => sm.assertTransition("draft", "published")).toThrow();
  });

  it("submits, validates, and publishes an asset into the registry", () => {
    const registry = new MarketplaceRegistry();
    const validator = new MarketplaceValidator();
    const coordinator = new PublicationSubmissionCoordinator(registry, validator);

    const asset: MarketplaceAsset = {
      id: "ast-publish-01",
      name: "SaaS Blueprint",
      slug: "saas-blueprint",
      type: "architecture-blueprint",
      publisher: {
        id: "pub-01",
        name: "Cloud Corp",
        tier: "verified-partner",
        verified: true
      },
      metadata: {
        title: "B2B SaaS Spec",
        description: "Standard B2B SaaS architecture",
        industryTags: ["saas"],
        audienceTags: ["enterprises"],
        keywords: ["subscription"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "draft",
      currentVersion: "0.1.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] },
      stats: { downloads: 0, rating: 5, reviewCount: 0, forkCount: 0 }
    };

    const published = coordinator.submitAndPublish({
      asset,
      versionNumber: "1.0.0",
      payload: {
        manifest: { name: "SaaS Blueprint" },
        blueprints: { dashboard: { type: "portal" } }
      },
      changelog: "Initial production release",
      submittedBy: "maintainer@cloudcorp.com"
    });

    expect(published.status).toBe("published");
    expect(published.currentVersion).toBe("1.0.0");
    expect(registry.getAssetById("ast-publish-01")?.status).toBe("published");
    expect(registry.getVersions("ast-publish-01").length).toBe(1);
  });
});

