# Marketplace Interface Contracts: Marketplace & Knowledge Exchange v1

**Feature**: Marketplace & Knowledge Exchange v1
**Directory**: `specs/011-marketplace-knowledge-exchange-v1/contracts`
**Status**: Completed

## 1. Core Asset & Packaging Contracts

```typescript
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

export interface AssetMetadata {
  title: string;
  description: string;
  industryTags: string[];
  audienceTags: string[];
  keywords: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CompatibilityConstraint {
  minSiteSpecVersion: string;
  maxSiteSpecVersion?: string;
  supportedGenerators: string[];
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
  downloadCount: number;
  rating: number;
  reviewCount: number;
}
```

## 2. Registry & Discovery Contracts

```typescript
export interface SearchFilter {
  query?: string;
  types?: AssetType[];
  industries?: string[];
  visibility?: VisibilityScope;
  publisherTiers?: PublisherTier[];
  minRating?: number;
  sort?: "relevance" | "downloads" | "rating" | "recent";
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  total: number;
  assets: MarketplaceAsset[];
  facets: {
    types: Record<AssetType, number>;
    industries: Record<string, number>;
  };
}

export interface IMarketplaceRegistry {
  registerAsset(asset: MarketplaceAsset): Promise<MarketplaceAsset>;
  getAssetById(id: string): Promise<MarketplaceAsset | null>;
  getAssetBySlug(slug: string, scope: VisibilityScope): Promise<MarketplaceAsset | null>;
  searchAssets(filter: SearchFilter): Promise<SearchResult>;
  updateAssetStatus(id: string, status: AssetLifecycleStatus): Promise<MarketplaceAsset>;
}
```

## 3. Validation & Governance Contracts

```typescript
export interface ValidationIssue {
  severity: "error" | "warning" | "info";
  rule: string;
  message: string;
  path?: string;
}

export interface ValidationReport {
  passed: boolean;
  score: number;
  schemaValid: boolean;
  governanceValid: boolean;
  compatibilityValid: boolean;
  issues: ValidationIssue[];
}

export interface IMarketplaceValidator {
  validateAssetPackage(payload: unknown, constraints: CompatibilityConstraint): Promise<ValidationReport>;
}

export interface PublicationSubmission {
  assetId: string;
  versionNumber: string;
  changelog: string;
  submittedBy: string;
  notes?: string;
}

export interface ReviewDecision {
  submissionId: string;
  reviewerId: string;
  approved: boolean;
  comments: string;
}
```

## 4. Distribution, Installation & Lineage Contracts

```typescript
export interface AssetInstallation {
  installationId: string;
  assetId: string;
  version: string;
  projectId: string;
  installedAt: string;
  status: "active" | "outdated" | "customized" | "removed";
}

export interface LineageNode {
  assetId: string;
  version: string;
  name: string;
  publisher: PublisherRef;
  scope: VisibilityScope;
}

export interface LineageEdge {
  fromAssetId: string;
  toAssetId: string;
  type: "fork" | "clone" | "variant";
  timestamp: string;
}

export interface AssetLineageGraph {
  rootAssetId: string;
  nodes: Record<string, LineageNode>;
  edges: LineageEdge[];
}

export interface IAssetLineageService {
  recordFork(parentAssetId: string, parentVersion: string, childAssetId: string): Promise<void>;
  getLineageGraph(assetId: string): Promise<AssetLineageGraph>;
  computeDiffWithUpstream(childAssetId: string): Promise<unknown>;
}

export interface IAcceleratorDistributionService {
  installAsset(assetId: string, version: string, projectId: string): Promise<AssetInstallation>;
  updateAsset(installationId: string, targetVersion: string): Promise<AssetInstallation>;
  uninstallAsset(installationId: string): Promise<void>;
  listProjectInstallations(projectId: string): Promise<AssetInstallation[]>;
}
```

## 5. Recommendation Engine Contracts

```typescript
export interface ProjectProfileInput {
  industry: string;
  businessGoals: string[];
  audience: string[];
  projectType: string;
}

export interface RecommendationMatch {
  asset: MarketplaceAsset;
  confidenceScore: number; // 0.0 - 1.0
  reasons: string[];
  expectedBenefits: string[];
}

export interface IMarketplaceRecommender {
  recommendAssets(profile: ProjectProfileInput): Promise<RecommendationMatch[]>;
}
```

