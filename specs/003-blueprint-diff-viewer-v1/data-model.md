# Phase 1 Data Model: Blueprint Diff Viewer v1

## 1. Core Data Entities

### 1.1 Change Classification Model (`packages/change-analysis`)

```typescript
export type ChangeClassificationType = 
  | 'ADDED'
  | 'REMOVED'
  | 'MODIFIED'
  | 'MOVED'
  | 'RENAMED';

export type ChangeCategory =
  | 'BUSINESS_OBJECTIVE'
  | 'BUSINESS_AUDIENCE'
  | 'ARCHITECTURE_PAGE'
  | 'ARCHITECTURE_NAVIGATION'
  | 'ARCHITECTURE_JOURNEY'
  | 'CONTENT_ENTITY'
  | 'CONTENT_FIELD'
  | 'CONTENT_RELATIONSHIP'
  | 'DESIGN_TOKEN'
  | 'DESIGN_COMPONENT_GUIDE'
  | 'SITESPEC_METADATA'
  | 'GENERAL_STRUCTURAL';

export interface SemanticChange {
  id: string;                      // Unique deterministic change ID
  type: ChangeClassificationType;  // ADDED | REMOVED | MODIFIED | MOVED | RENAMED
  category: ChangeCategory;        // Domain category
  path: string;                    // JSON-like or dot-notation path (e.g. "architecture.pages.careers")
  identifier: string;              // Primary identifier of subject (e.g. "careers", "LinkedInURL")
  label: string;                   // Human readable label (e.g. "Careers Page", "LinkedIn URL Field")
  oldValue?: unknown;              // Value in revision A (undefined if ADDED)
  newValue?: unknown;              // Value in revision B (undefined if REMOVED)
  details?: Record<string, unknown>; // Domain-specific contextual attributes
}

export interface ChangeSet {
  sourceVersion: string;
  targetVersion: string;
  timestamp: string;
  changes: SemanticChange[];
  stats: {
    total: number;
    added: number;
    removed: number;
    modified: number;
    moved: number;
    renamed: number;
  };
}
```

### 1.2 Impact Analysis Model (`packages/impact-analysis`)

```typescript
export type ImpactSeverity = 'CRITICAL' | 'MAJOR' | 'MINOR' | 'INFO';

export type DownstreamTarget =
  | 'ACF_FIELD_GROUP'
  | 'WPGRAPHQL_SCHEMA'
  | 'ASTRO_PAGE_TEMPLATE'
  | 'ASTRO_COMPONENT'
  | 'GLOBAL_STYLES_CSS'
  | 'NAVIGATION_MENU'
  | 'SITEMAP_ROUTING'
  | 'SEO_METADATA'
  | 'BUSINESS_TRACEABILITY';

export interface ImpactItem {
  id: string;
  sourceChangeId: string;
  target: DownstreamTarget;
  severity: ImpactSeverity;
  title: string;
  description: string;
  recommendedAction: string;
  breaking: boolean;
}

export interface ImpactReport {
  items: ImpactItem[];
  summary: {
    criticalCount: number;
    majorCount: number;
    minorCount: number;
    infoCount: number;
    hasBreakingChanges: boolean;
  };
}
```

### 1.3 Validation Delta Model (`packages/version-history`)

```typescript
export interface ValidationIssueRef {
  ruleId: string;
  message: string;
  severity: 'ERROR' | 'WARNING' | 'INFO';
  path?: string;
}

export interface ValidationDelta {
  sourceIssues: ValidationIssueRef[];
  targetIssues: ValidationIssueRef[];
  resolvedIssues: ValidationIssueRef[];
  introducedIssues: ValidationIssueRef[];
  persistentIssues: ValidationIssueRef[];
  netHealthScore: number; // Positive if warnings/errors resolved, negative if introduced
}
```

### 1.4 Version Timeline Model (`packages/version-history`)

```typescript
export interface VersionSnapshot {
  version: string;
  tag?: string;
  createdAt: string;
  author?: string;
  description?: string;
  spec: unknown; // Parsed specification or blueprint
}

export interface VersionTimeline {
  revisions: VersionSnapshot[];
  currentVersion: string;
}
```

### 1.5 Unified Diff Report (`packages/blueprint-diff`)

```typescript
export interface DiffSummary {
  headline: string;
  executiveSummary: string[];
  keyAdditions: string[];
  keyModifications: string[];
  keyRemovals: string[];
}

export interface BlueprintDiffReport {
  sourceVersion: string;
  targetVersion: string;
  generatedAt: string;
  changeSet: ChangeSet;
  impactReport: ImpactReport;
  validationDelta: ValidationDelta;
  summary: DiffSummary;
}
```

