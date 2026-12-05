import { MarketplaceAsset, AssetVersion } from "@sitespec/marketplace-core";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";

export interface AssetInspectionDetail {
  asset: MarketplaceAsset;
  versions: AssetVersion[];
  badges: string[];
  compatibilitySummary: string;
}

export class AssetInspector {
  constructor(private registry: MarketplaceRegistry) {}

  inspect(assetIdOrSlug: string, visibility = "global"): AssetInspectionDetail {
    let asset = this.registry.getAssetById(assetIdOrSlug);
    if (!asset) {
      asset = this.registry.getAssetBySlug(assetIdOrSlug, visibility);
    }
    if (!asset) {
      throw new Error(`Asset not found: ${assetIdOrSlug}`);
    }

    const versions = this.registry.getVersions(asset.id);
    const badges: string[] = [];

    if (asset.publisher.verified) badges.push("Verified Partner");
    if (asset.stats.rating >= 4.8) badges.push("Top Rated");
    if (asset.stats.downloads > 100) badges.push("Popular");
    if (asset.visibility === "global") badges.push("Global Marketplace");
    else if (asset.visibility === "organization") badges.push("Private Org Library");

    const compatibilitySummary = `Requires SiteSpec >= ${asset.compatibility.minSiteSpecVersion}. Supported targets: ${
      asset.compatibility.supportedGenerators.join(", ") || "All"
    }`;

    return {
      asset,
      versions,
      badges,
      compatibilitySummary
    };
  }
}

