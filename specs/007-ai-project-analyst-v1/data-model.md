# Data Model: AI Project Analyst v1

## 1. Domain Entities & Type Definitions

### 1.1 Intent & Query Types

```typescript
export type AnalystQueryIntent =
  | 'ARCHITECTURE_RATIONALE'
  | 'RECENT_CHANGES'
  | 'OBJECTIVE_COVERAGE'
  | 'BLOCKED_APPROVALS'
  | 'UNUSED_ENTITIES'
  | 'RISK_ASSESSMENT'
  | 'CUSTOM_INQUIRY';

export interface AnalystQuery {
  id: string;
  question: string;
  intent?: AnalystQueryIntent;
  targetScope?: {
    blueprint?: string;
    entityId?: string;
    timeframeDays?: number;
    sinceMilestoneId?: string;
  };
  submittedAt: string;
}
```

---

### 1.2 Deterministic Analysis Bundles

```typescript
export interface UnusedEntityReport {
  unusedContentTypes: Array<{
    name: string;
    description?: string;
    definedIn: string;
  }>;
  unusedComponents: Array<{
    name: string;
    blueprint: string;
    definedIn: string;
  }>;
  unusedFields: Array<{
    contentType: string;
    fieldName: string;
  }>;
  summary: {
    totalEntitiesChecked: number;
    unusedCount: number;
    cleanStatus: boolean;
  };
}

export interface BlockedApprovalReport {
  blockedCycles: Array<{
    cycleId: string;
    targetBlueprint: string;
    status: string;
    pendingRoles: string[];
    pendingReviewers: string[];
    daysPending: number;
    blockingComments: Array<{
      commentId: string;
      author: string;
      content: string;
      createdAt: string;
    }>;
  }>;
  summary: {
    totalActiveCycles: number;
    blockedCyclesCount: number;
  };
}

export interface ObjectiveCoverageReport {
  coveredObjectives: Array<{
    objectiveId: string;
    title: string;
    description: string;
    mappedPages: string[];
    mappedSections: string[];
    status: 'FULLY_SUPPORTED' | 'PARTIALLY_SUPPORTED';
    notes?: string;
  }>;
  unsupportedObjectives: Array<{
    objectiveId: string;
    title: string;
    description: string;
    reason: string;
    suggestedMitigation?: string;
  }>;
  summary: {
    totalObjectives: number;
    supportedCount: number;
    unsupportedCount: number;
    coveragePercentage: number;
  };
}

export interface RiskIndicator {
  id: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  category: 'GOVERNANCE' | 'ARCHITECTURE' | 'COMPLEXITY' | 'CHURN';
  title: string;
  description: string;
  affectedPath: string;
  metrics: {
    modificationFrequency?: number;
    unresolvedDiscussions?: number;
    structuralDepth?: number;
  };
  suggestedAction: string;
}

export interface RiskAssessmentReport {
  overallRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  indicators: RiskIndicator[];
  summary: {
    highRiskCount: number;
    mediumRiskCount: number;
    lowRiskCount: number;
  };
}

export interface RecentChangeSummary {
  timeframe: {
    since: string;
    until: string;
  };
  milestoneCount: number;
  changedBlueprints: string[];
  addedElements: string[];
  modifiedElements: string[];
  removedElements: string[];
  recentApprovals: Array<{
    cycleId: string;
    blueprint: string;
    approvedAt: string;
    approvers: string[];
  }>;
}
```

---

### 1.3 Consolidated Project Context Bundle

```typescript
export interface ProjectContextBundle {
  projectMetadata: {
    name: string;
    version: string;
    generatedAt: string;
  };
  specificationOverview: {
    pagesCount: number;
    contentTypesCount: number;
    componentsCount: number;
    businessObjectivesCount: number;
  };
  unusedEntities: UnusedEntityReport;
  blockedApprovals: BlockedApprovalReport;
  objectiveCoverage: ObjectiveCoverageReport;
  riskAssessment: RiskAssessmentReport;
  recentChanges: RecentChangeSummary;
}
```

---

### 1.4 Analyst Response & Source Citations

```typescript
export interface SourceCitation {
  id: string;
  type: 'SPECIFICATION' | 'DIFF' | 'APPROVAL' | 'COMMENT' | 'TIMELINE' | 'AUDIT';
  reference: string; // e.g. "specs/pages/about.yaml#hero" or "cycle_arch_123"
  summary: string;
}

export interface AnalystResponse {
  queryId: string;
  intent: AnalystQueryIntent;
  summary: string;
  detailedAnswer: string;
  structuredData?: Record<string, unknown>;
  citations: SourceCitation[];
  suggestedFollowUps: string[];
  generatedAt: string;
}
```

