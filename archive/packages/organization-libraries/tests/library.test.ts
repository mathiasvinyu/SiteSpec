import { describe, it, expect } from "vitest";
import { OrganizationLibraryService, UserContext } from "../src/index.js";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("@sitespec/organization-libraries", () => {
  it("enforces tenant boundary access controls", () => {
    const registry = new MarketplaceRegistry();
    const service = new OrganizationLibraryService(registry);

    service.createLibrary("lib-acme", "org-acme", "Acme Enterprise Standards");

    const acmeUser: UserContext = {
      userId: "usr-1",
      organizationId: "org-acme",
      role: "admin"
    };

    const externalUser: UserContext = {
      userId: "usr-2",
      organizationId: "org-other",
      role: "member"
    };

    const asset: MarketplaceAsset = {
      id: "ast-priv-01",
      name: "Acme Brand Blueprint",
      slug: "acme-brand",
      type: "design-system",
      publisher: { id: "pub-acme", name: "Acme", tier: "organization", verified: false },
      metadata: {
        title: "Acme Design Tokens",
        description: "Internal design system",
        industryTags: ["internal"],
        audienceTags: ["employees"],
        keywords: ["tokens"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "organization",
      status: "published",
      currentVersion: "1.0.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] },
      stats: { downloads: 1, rating: 5, reviewCount: 1, forkCount: 0 }
    };

    service.addAssetToLibrary("lib-acme", asset, acmeUser);

    const assets = service.getLibraryAssets("lib-acme", acmeUser);
    expect(assets.length).toBe(1);
    expect(assets[0].name).toBe("Acme Brand Blueprint");

    expect(() => service.getLibraryAssets("lib-acme", externalUser)).toThrow(/Unauthorized/);
  });
});

