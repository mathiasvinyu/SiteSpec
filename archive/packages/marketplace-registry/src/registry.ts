import {
  AssetLifecycleStatus,
  AssetVersion,
  MarketplaceAsset
} from "@sitespec/marketplace-core";
import { RegistryQueryFilter, RegistryStore } from "./store.js";

export class MarketplaceRegistry {
  constructor(private store = new RegistryStore()) {}

  registerAsset(asset: MarketplaceAsset): MarketplaceAsset {
    this.store.saveAsset(asset);
    return asset;
  }

  getAssetById(id: string): MarketplaceAsset | undefined {
    return this.store.getAsset(id);
  }

  getAssetBySlug(slug: string, visibility = "global"): MarketplaceAsset | undefined {
    return this.store.getAssetBySlug(slug, visibility);
  }

  updateAssetStatus(id: string, status: AssetLifecycleStatus): MarketplaceAsset {
    const asset = this.store.getAsset(id);
    if (!asset) {
      throw new Error(`Asset not found: ${id}`);
    }
    asset.status = status;
    this.store.saveAsset(asset);
    return asset;
  }

  addVersion(version: AssetVersion): void {
    const asset = this.store.getAsset(version.assetId);
    if (!asset) {
      throw new Error(`Asset not found: ${version.assetId}`);
    }
    this.store.addVersion(version);
    asset.currentVersion = version.versionNumber;
    this.store.saveAsset(asset);
  }

  getVersions(assetId: string): AssetVersion[] {
    return this.store.getVersions(assetId);
  }

  query(filter: RegistryQueryFilter = {}): MarketplaceAsset[] {
    return this.store.listAssets(filter);
  }
}

