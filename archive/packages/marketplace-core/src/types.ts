export type AssetType =
  | "accelerator"
  | "architecture-blueprint"
  | "content-model"
  | "design-system"
  | "sitespec-template";

export type PublisherTier =
  | "individual"
  | "organization"
  | "platform-team"
  | "verified-partner";

export type VisibilityScope = "global" | "organization" | "team";

export type AssetLifecycleStatus =
  | "draft"
  | "under-review"
  | "approved"
  | "published"
  | "deprecated";

export interface PublisherRef {
  id: string;
  name: string;
  tier: PublisherTier;
  verified: boolean;
}

export interface CompatibilityConstraint {
  minSiteSpecVersion: string;
  maxSiteSpecVersion?: string;
  supportedGenerators: string[];
}

export interface AssetStats {
  downloads: number;
  rating: number;
  reviewCount: number;
  forkCount: number;
}

