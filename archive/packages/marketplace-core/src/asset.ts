import {
  AssetLifecycleStatus,
  AssetStats,
  AssetType,
  CompatibilityConstraint,
  PublisherRef,
  VisibilityScope
} from "./types.js";

export interface AssetMetadata {
  title: string;
  description: string;
  industryTags: string[];
  audienceTags: string[];
  keywords: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MarketplaceAsset {
  id: string;
  name: string;
  slug: string;
  type: AssetType;
  publisher: PublisherRef;
  metadata: AssetMetadata;
  visibility: VisibilityScope;
  status: AssetLifecycleStatus;
  currentVersion: string;
  compatibility: CompatibilityConstraint;
  stats: AssetStats;
}

export function validateMarketplaceAsset(asset: unknown): asset is MarketplaceAsset {
  if (typeof asset !== "object" || asset === null) return false;
  const a = asset as Partial<MarketplaceAsset>;
  return (
    typeof a.id === "string" &&
    typeof a.name === "string" &&
    typeof a.slug === "string" &&
    typeof a.type === "string" &&
    typeof a.currentVersion === "string" &&
    typeof a.status === "string" &&
    typeof a.visibility === "string" &&
    typeof a.publisher === "object" &&
    a.publisher !== null &&
    typeof a.metadata === "object" &&
    a.metadata !== null &&
    typeof a.compatibility === "object" &&
    a.compatibility !== null &&
    typeof a.stats === "object" &&
    a.stats !== null
  );
}

