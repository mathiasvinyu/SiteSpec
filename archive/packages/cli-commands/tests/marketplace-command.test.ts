import { describe, it, expect } from "vitest";
import { MarketplaceCliHandler } from "../src/marketplace-commands.js";
import { MarketplaceAsset } from "@sitespec/marketplace-core";

describe("Marketplace CLI Commands", () => {
  it("executes CLI search, publish, install, fork, and recommend flows", () => {
    const cli = new MarketplaceCliHandler();

    const asset: MarketplaceAsset = {
      id: "cli-asset-01",
      name: "Construction Contractor Blueprint",
      slug: "contractor-blueprint",
      type: "accelerator",
      publisher: { id: "p1", name: "BuildCorp", tier: "verified-partner", verified: true },
      metadata: {
        title: "Contractor Hub",
        description: "Project bidding and quote spec",
        industryTags: ["construction"],
        audienceTags: ["homeowners"],
        keywords: ["quotes", "bids"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      visibility: "global",
      status: "draft",
      currentVersion: "0.9.0",
      compatibility: { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] },
      stats: { downloads: 0, rating: 5, reviewCount: 0, forkCount: 0 }
    };

    // 1. Publish
    const published = cli.publish(
      asset,
      "1.0.0",
      { manifest: { name: "Contractor" }, blueprints: { quotes: {} } },
      "v1.0.0 release",
      "builder@buildcorp.com"
    );
    expect(published.status).toBe("published");

    // 2. Search
    const searchResult = cli.search({ industry: "construction" });
    expect(searchResult.total).toBe(1);

    // 3. Install
    const manifest = { name: "My Project", version: "1.0.0", dependencies: {} };
    const installResult = cli.install("cli-asset-01", "project-builder-1", manifest);
    expect(installResult.manifest.dependencies["cli-asset-01"]).toBeDefined();

    // 4. Fork
    const forked: MarketplaceAsset = {
      ...published,
      id: "cli-asset-01-fork",
      name: "Acme Civil Works Variant",
      slug: "acme-civil-works",
      visibility: "organization",
      currentVersion: "1.0.0-acme"
    };
    cli.fork("cli-asset-01", forked, "org-acme");

    const tree = cli.getLineageTree("cli-asset-01-fork");
    expect(tree).toContain("Contractor Blueprint");
    expect(tree).toContain("Acme Civil Works Variant");

    // 5. Recommend
    const recs = cli.recommend("construction", ["quotes"], ["homeowners"]);
    expect(recs.length).toBe(1);
    expect(recs[0].asset.id).toBe("cli-asset-01");
  });
});

