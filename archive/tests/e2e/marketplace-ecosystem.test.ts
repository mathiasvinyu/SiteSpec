import { describe, it, expect } from "vitest";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceValidator } from "@sitespec/marketplace-validation";
import { PublicationSubmissionCoordinator } from "@sitespec/marketplace-publishing";
import { AcceleratorDistributionService, ProjectManifestManager } from "@sitespec/accelerator-distribution";
import { AssetLineageService } from "@sitespec/asset-lineage";
import { MarketplaceRecommender } from "@sitespec/marketplace-recommendation";
import { OrganizationLibraryService, UserContext } from "@sitespec/organization-libraries";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("E2E Marketplace Knowledge Exchange Ecosystem", () => {
  const industries = [
    "legal",
    "accounting",
    "saas",
    "healthcare",
    "education",
    "construction",
    "agency",
    "veterinary"
  ];

  it("simulates publishing and cross-industry verification across 8 benchmark domains", () => {
    const registry = new MarketplaceRegistry();
    const validator = new MarketplaceValidator();
    const coordinator = new PublicationSubmissionCoordinator(registry, validator);
    const distribution = new AcceleratorDistributionService(registry);
    const lineage = new AssetLineageService(registry);
    const recommender = new MarketplaceRecommender(registry);
    const orgLibService = new OrganizationLibraryService(registry);
    const manifestMgr = new ProjectManifestManager();

    // 1. Publish verified assets for each of the 8 industries
    industries.forEach((ind, index) => {
      const asset: MarketplaceAsset = {
        id: `bench-${ind}-01`,
        name: `${ind.toUpperCase()} Industry Accelerator`,
        slug: `${ind}-accelerator`,
        type: "accelerator",
        publisher: {
          id: `pub-${ind}`,
          name: `${ind} Partners`,
          tier: "verified-partner",
          verified: true
        },
        metadata: {
          title: `${ind} Accelerator Spec`,
          description: `Comprehensive ${ind} specification`,
          industryTags: [ind],
          audienceTags: ["professionals"],
          keywords: ["standard", "compliance"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        visibility: "global",
        status: "draft",
        currentVersion: "0.1.0",
        compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] },
        stats: { downloads: 10 * (index + 1), rating: 4.8, reviewCount: 5, forkCount: 0 }
      };

      coordinator.submitAndPublish({
        asset,
        versionNumber: "1.0.0",
        payload: {
          manifest: { name: asset.name },
          blueprints: { primary: { archetype: ind } }
        },
        changelog: "Initial verified publication",
        submittedBy: `author@${ind}.org`
      });
    });

    expect(registry.query().length).toBe(8);

    // 2. Recommend for Healthcare
    const healthRecs = recommender.recommend({
      industry: "healthcare",
      businessGoals: ["compliance"],
      audience: ["professionals"]
    });
    expect(healthRecs.length).toBeGreaterThanOrEqual(1);
    expect(healthRecs[0].asset.id).toBe("bench-healthcare-01");

    // 3. Organization Fork & Lineage tracking
    const globalHealth = registry.getAssetById("bench-healthcare-01")!;
    const orgVariant: MarketplaceAsset = {
      ...globalHealth,
      id: "bench-healthcare-org-fork",
      name: "Acme Private Telehealth",
      slug: "acme-telehealth",
      visibility: "organization",
      currentVersion: "1.0.0-acme"
    };

    lineage.forkAsset(globalHealth.id, orgVariant, "org-acme");
    expect(globalHealth.stats.forkCount).toBe(1);

    const ancestry = lineage.getAncestry("bench-healthcare-org-fork");
    expect(ancestry.length).toBe(1);
    expect(ancestry[0].name).toBe(globalHealth.name);

    // 4. Organization Private Library isolation
    orgLibService.createLibrary("lib-acme", "org-acme", "Acme Health Standards");
    const userAcme: UserContext = { userId: "u1", organizationId: "org-acme", role: "admin" };
    orgLibService.addAssetToLibrary("lib-acme", orgVariant, userAcme);

    const userOther: UserContext = { userId: "u2", organizationId: "org-other", role: "member" };
    expect(() => orgLibService.getLibraryAssets("lib-acme", userOther)).toThrow();

    // 5. Install into project
    let projectManifest = manifestMgr.createInitialManifest("Local Clinic Website");
    const { installation, manifest } = distribution.installAsset(
      "bench-healthcare-01",
      "proj-clinic-01",
      projectManifest
    );

    expect(installation.status).toBe("active");
    expect(manifest.dependencies["bench-healthcare-01"]).toBeDefined();
    expect(globalHealth.stats.downloads).toBe(41); // 40 initial + 1 download
  });
});
