# Data Model: Marketplace & Knowledge Exchange v1

**Feature**: Marketplace & Knowledge Exchange v1
**Directory**: `specs/011-marketplace-knowledge-exchange-v1`
**Status**: Completed

## 1. Entity Relationship Overview

```mermaid
classDiagram
    class MarketplaceAsset {
        +string id
        +string name
        +string slug
        +AssetType type
        +PublisherRef publisher
        +AssetMetadata metadata
        +AssetLifecycleStatus status
        +string currentVersion
        +VisibilityScope visibility
    }

    class AssetVersion {
        +string versionId
        +string assetId
        +string versionNumber
        +string changelog
        +AssetPayload specPayload
        +ValidationReport validation
        +CompatibilityConstraint compatibility
        +string checksum
        +string publishedAt
    }

    class AssetLineage {
        +string assetId
        +string parentAssetId
        +string originAssetId
        +string forkedAtVersion
        +LineageType lineageType
        +string[] descendants
        +LineageEdge[] history
    }

    class OrganizationLibrary {
        +string libraryId
        +string organizationId
        +string teamId
        +VisibilityScope scope
        +string[] assetIds
        +LibraryPolicy policy
    }

    class AssetGovernanceRecord {
        +string reviewId
        +string assetId
        +string version
        +ReviewStatus status
        +ApprovalRecord[] approvals
        +AuditLogEntry[] auditTrail
    }

    class AssetRecommendation {
        +string assetId
        +number score
        +string[] matchingTags
        +string rationale
    }

    MarketplaceAsset "1" *-- "many" AssetVersion : has
    MarketplaceAsset "1" -- "1" AssetLineage : tracks
    MarketplaceAsset "many" -- "1" OrganizationLibrary : partitioned_in
    MarketplaceAsset "1" -- "many" AssetGovernanceRecord : governed_by
    MarketplaceAsset "1" -- "many" AssetRecommendation : evaluated_as
```

## 2. Core Entities & Attributes

### 2.1 `MarketplaceAsset`
Represents the core catalog item across all asset classifications.
- `id` (string, UUID): Unique identifier.
- `name` (string): Human-readable display title.
- `slug` (string): URL-friendly unique identifier within scope.
- `type` (`AssetType`): 
  - `"accelerator"` (Industry or organizational accelerator)
  - `"architecture-blueprint"` (Site/system architecture patterns)
  - `"content-model"` (Content types, relations, field schemas)
  - `"design-system"` (Design tokens, component contracts, style systems)
  - `"sitespec-template"` (Complete reference SiteSpec)
- `publisher` (`PublisherRef`):
  - `id`: Publisher identifier.
  - `name`: Display name.
  - `tier`: `"individual"` | `"organization"` | `"platform-team"` | `"verified-partner"`.
- `metadata` (`AssetMetadata`): Title, description, industry tags, keywords, audience tags.
- `visibility` (`VisibilityScope`): `"global"` | `"organization"` | `"team"`.
- `status` (`AssetLifecycleStatus`): `"draft"` | `"under-review"` | `"approved"` | `"published"` | `"deprecated"`.
- `currentVersion` (string): Latest stable semantic version.
- `stats` (`AssetStats`): `downloads`, `rating`, `reviewCount`, `forkCount`.

### 2.2 `AssetVersion`
An immutable, sealed release of an asset.
- `versionId` (string, UUID): Unique version identifier.
- `assetId` (string, UUID): Parent asset reference.
- `versionNumber` (string): SemVer formatted (`e.g. 1.2.0`).
- `changelog` (string): Markdown release notes.
- `specPayload` (`AssetPayload`): Structured specification documents (blueprints, content schemas, tokens).
- `compatibility` (`CompatibilityConstraint`):
  - `minSiteSpecVersion`: String (e.g. `1.0.0`).
  - `maxSiteSpecVersion`: String optional.
  - `supportedGenerators`: Array of supported generators/adapters.
- `validation` (`ValidationReport`): Schema, governance, and compatibility check results.
- `checksum` (string): SHA-256 integrity hash.
- `publishedAt` (string, ISO 8601): Timestamp.

### 2.3 `AssetLineage`
Tracks the complete provenance DAG.
- `assetId` (string, UUID): The child/derivative asset.
- `parentAssetId` (string, UUID, optional): Direct upstream asset.
- `originAssetId` (string, UUID, optional): Root public or foundational accelerator.
- `forkedAtVersion` (string, optional): Version of parent when fork occurred.
- `lineageType`: `"root"` | `"fork"` | `"variant"` | `"clone"`.
- `descendants` (string[]): Child asset IDs derived from this asset.
- `edges` (`LineageEdge[]`): Array of timestamps, actions (`"fork"`, `"sync"`, `"merge"`), and diff summaries.

### 2.4 `OrganizationLibrary`
Scoped workspace partition for private catalogs.
- `libraryId` (string, UUID): Unique partition ID.
- `organizationId` (string): Organization identifier.
- `teamId` (string, optional): Workgroup identifier.
- `scope`: `"organization"` | `"team"`.
- `assetIds` (string[]): Assets curated or published into this library.
- `policy` (`LibraryPolicy`):
  - `allowPublicPromotion`: boolean.
  - `requireMandatoryReviews`: boolean.
  - `minApprovers`: number.

### 2.5 `AssetGovernanceRecord`
Integrates with the platform governance, review, diff, and audit systems.
- `reviewId` (string, UUID): Review tracking record.
- `assetId` (string, UUID): Asset reference.
- `version` (string): Target version under review.
- `status`: `"pending"` | `"approved"` | `"rejected"` | `"cancelled"`.
- `approvals` (`ApprovalRecord[]`): Reviewers, timestamps, comments, decisions.
- `diffSummary` (`StructuralDiff`): Automated diff output compared to previous version or upstream parent.
- `auditTrail` (`AuditLogEntry[]`): Complete event log of submissions, reviews, state transitions.

### 2.6 `AssetInstallation`
Represents the adoption of an asset inside a customer project.
- `installationId` (string, UUID): Installation record.
- `assetId` (string, UUID): Installed asset.
- `version` (string): Installed version.
- `projectId` (string): Target SiteSpec project ID.
- `installedAt` (string, ISO 8601): Timestamp.
- `status`: `"active"` | `"outdated"` | `"customized"` | `"removed"`.

## 3. State Transitions

```mermaid
stateDiagram-v2
    [*] --> Draft : Create Asset
    Draft --> UnderReview : Submit for Review
    UnderReview --> Draft : Review Rejected
    UnderReview --> Approved : Governance Approval
    Approved --> Published : Publish to Registry
    Published --> Deprecated : Deprecate
    Deprecated --> [*]
```

