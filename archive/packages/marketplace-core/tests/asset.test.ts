import { describe, it, expect } from "vitest";
import {
  computePayloadChecksum,
  packageAssetVersion,
  validateMarketplaceAsset,
  MarketplaceAsset
} from "../src/index.js";

describe("@sitespec/marketplace-core", () => {
  const sampleAsset: MarketplaceAsset = {
    id: "asset-health-01",
    name: "Healthcare Clinic Accelerator",
    slug: "healthcare-clinic",
    type: "accelerator",
    publisher: {
      id: "pub-medical-solutions",
      name: "Medical Web Solutions",
      tier: "verified-partner",
      verified: true
    },
    metadata: {
      title: "Healthcare Clinic Pro",
      description: "Complete HIPAA-ready clinic specification",
      industryTags: ["healthcare", "clinic", "medical"],
      audienceTags: ["patients", "doctors"],
      keywords: ["clinic", "booking"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    visibility: "global",
    status: "published",
    currentVersion: "1.0.0",
    compatibility: {
      minSiteSpecVersion: "1.0.0",
      supportedGenerators: ["astro-generator", "wordpress-adapter"]
    },
    stats: {
      downloads: 42,
      rating: 4.9,
      reviewCount: 15,
      forkCount: 3
    }
  };

  it("validates a properly formed MarketplaceAsset", () => {
    expect(validateMarketplaceAsset(sampleAsset)).toBe(true);
    expect(validateMarketplaceAsset({ id: "invalid" })).toBe(false);
  });

  it("computes reproducible payload checksums and packages versions", () => {
    const payload = {
      manifest: { name: "Clinic Spec" },
      blueprints: { home: { layout: "grid" } }
    };

    const checksum1 = computePayloadChecksum(payload);
    const checksum2 = computePayloadChecksum(payload);
    expect(checksum1).toBe(checksum2);
    expect(checksum1).toMatch(/^[a-f0-9]{64}$/);

    const version = packageAssetVersion(
      sampleAsset.id,
      "1.0.0",
      payload,
      "Initial Release",
      sampleAsset.compatibility,
      {
        passed: true,
        score: 100,
        schemaValid: true,
        governanceValid: true,
        compatibilityValid: true,
        issues: []
      }
    );

    expect(version.assetId).toBe(sampleAsset.id);
    expect(version.versionNumber).toBe("1.0.0");
    expect(version.checksum).toBe(checksum1);
  });
});

