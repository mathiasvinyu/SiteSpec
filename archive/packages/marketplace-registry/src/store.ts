import { MarketplaceAsset, AssetVersion } from "@sitespec/marketplace-core";

export interface RegistryQueryFilter {
  type?: string;
  industry?: string;
  visibility?: string;
  publisherTier?: string;
  minRating?: number;
}

export class RegistryStore {
  private assets = new Map<string, MarketplaceAsset>();
  private versions = new Map<string, AssetVersion[]>();

  saveAsset(asset: MarketplaceAsset): void {
    this.assets.set(asset.id, asset);
    if (!this.versions.has(asset.id)) {
      this.versions.set(asset.id, []);
    }
  }

  getAsset(id: string): MarketplaceAsset | undefined {
    return this.assets.get(id);
  }

  getAssetBySlug(slug: string, visibility = "global"): MarketplaceAsset | undefined {
    return Array.from(this.assets.values()).find(
      (a) => a.slug === slug && a.visibility === visibility
    );
  }

  addVersion(version: AssetVersion): void {
    const list = this.versions.get(version.assetId) || [];
    list.push(version);
    this.versions.set(version.assetId, list);
  }

  getVersions(assetId: string): AssetVersion[] {
    return this.versions.get(assetId) || [];
  }

  listAssets(filter: RegistryQueryFilter = {}): MarketplaceAsset[] {
    return Array.from(this.assets.values()).filter((asset) => {
      if (filter.type && asset.type !== filter.type) return false;
      if (filter.visibility && asset.visibility !== filter.visibility) return false;
      if (filter.publisherTier && asset.publisher.tier !== filter.publisherTier) return false;
      if (filter.minRating && asset.stats.rating < filter.minRating) return false;
      if (filter.industry && !asset.metadata.industryTags.includes(filter.industry)) return false;
      return true;
    });
  }
}

