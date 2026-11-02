# Data Model: AI Refinement Assistant v1

**Branch**: `ai-refinement-assistant-v1` | **Date**: 2026-11-01  
**Feature**: AI Refinement Assistant v1 (`specs/004-ai-refinement-assistant-v1`)

---

## 1. Domain Entity Model

The following entities formalize the lifecycle of a natural language refinement request:

```mermaid
classDiagram
    class RefinementRequest {
        +string id
        +string prompt
        +string baselineRevisionId
        +string author
        +Date createdAt
    }

    class RefinementIntent {
        +string id
        +string requestId
        +IntentCategory primaryCategory
        +IntentCategory[] secondaryCategories
        +string[] targetDomains
        +number confidence
        +string summary
        +string[] ambiguities
    }

    class ChangeProposal {
        +string id
        +string sourceRequest
        +string baselineRevisionId
        +RefinementIntent intent
        +ProposedOperation[] proposedOperations
        +ChangeRationale[] rationales
        +BlueprintImpactReport impactAnalysis
        +ProposalDiffSummary diff
        +ProposalStatus status
        +ProposalSummary summary
        +ProposalReview review
        +Date createdAt
        +Date updatedAt
    }

    class ProposedOperation {
        +string id
        +string target
        +OperationAction action
        +any payload
        +string rationaleId
        +string rationale
        +any previousValue
    }

    class ChangeRationale {
        +string id
        +string operationId
        +string title
        +string reason
        +string businessDriver
        +string architecturalPattern
    }

    class BlueprintImpactReport {
        +string proposalId
        +BlueprintStatus businessProfile
        +BlueprintStatus architecture
        +BlueprintStatus contentModel
        +BlueprintStatus designSystem
        +BlueprintStatus siteSpec
        +DetailedImpactItem[] downstreamImpacts
        +boolean hasBreakingChanges
    }

    class RefinementAuditRecord {
        +string id
        +string proposalId
        +string prompt
        +string baselineRevisionId
        +string resultingRevisionId
        +string reviewer
        +Date appliedAt
        +string lineageHash
    }

    RefinementRequest --> RefinementIntent : classified into
    RefinementIntent --> ChangeProposal : captured in
    ChangeProposal *-- ProposedOperation : contains operations
    ChangeProposal *-- ChangeRationale : explains with
    ChangeProposal --> BlueprintImpactReport : encapsulates
    ChangeProposal --> RefinementAuditRecord : generates upon approved apply
```

---

## 2. TypeScript Data Structures

### 2.1 Refinement Request & Intent

```typescript
export type IntentCategory =
  | 'BUSINESS_CHANGE'
  | 'ARCHITECTURE_CHANGE'
  | 'CONTENT_CHANGE'
  | 'DESIGN_CHANGE'
  | 'MULTI_BLUEPRINT_CHANGE'
  | 'AMBIGUOUS'
  | 'OUT_OF_SCOPE';

export interface RefinementRequest {
  id: string;
  prompt: string;
  baselineRevisionId: string;
  author?: string;
  createdAt: string;
}

export interface RefinementIntent {
  id: string;
  requestId: string;
  primaryCategory: IntentCategory;
  secondaryCategories: IntentCategory[];
  targetDomains: ('PAGES' | 'NAVIGATION' | 'CONTENT_ENTITIES' | 'TAXONOMIES' | 'DESIGN_TOKENS' | 'BUSINESS_GOALS')[];
  confidence: number; // 0.0 to 1.0
  summary: string;
  detectedKeywords: string[];
  ambiguities?: string[];
  suggestedClarifications?: string[];
}
```

### 2.2 Change Proposal & Proposed Operations

```typescript
export type ProposalStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUPERSEDED'
  | 'APPLIED';

export type OperationAction = 'add' | 'remove' | 'modify' | 'rename' | 'move';

/**
 * ProposedOperation is the fundamental atomic change unit.
 * Operations serve as the lingua franca across:
 * Intent -> Operations -> Diff -> Impact -> Review -> Apply
 *
 * Example:
 * {
 *   "target": "architecture.pages",
 *   "action": "add",
 *   "payload": {
 *     "id": "careers",
 *     "title": "Careers",
 *     "slug": "/careers",
 *     "template": "standard"
 *   }
 * }
 */
export interface ProposedOperation {
  id: string;
  target: string; // Hierarchical target path, e.g. "architecture.pages", "contentModel.entities", "designSystem.tokens.colors"
  action: OperationAction;
  payload: unknown;
  previousValue?: unknown; // Snapshot of previous value when action is 'modify', 'remove', or 'rename'
  rationaleId?: string;
  rationale?: string;
}

export interface ChangeRationale {
  id: string;
  operationId: string;
  title: string;
  reason: string;
  businessDriver?: string;
  architecturalPattern?: string;
}

export interface ProposalDiffSummary {
  changeSetId?: string;
  addedCount: number;
  modifiedCount: number;
  removedCount: number;
  movedCount: number;
  renamedCount: number;
  summaryText: string;
}

export interface ProposalSummary {
  addedCount: number;
  modifiedCount: number;
  removedCount: number;
  movedCount: number;
  renamedCount: number;
  affectedBlueprints: BlueprintTarget[];
}

export interface ProposalReview {
  status: ProposalStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  feedback?: string;
}

/**
 * ChangeProposal is a first-class domain object.
 * It encapsulates the entire refinement proposal lifecycle: source request,
 * proposed operations, rationales, impact blast-radius, semantic diff, and review status.
 */
export interface ChangeProposal {
  id: string;
  sourceRequest: string;
  requestId: string;
  baselineRevisionId: string;
  intent: RefinementIntent;
  proposedOperations: ProposedOperation[];
  rationales: ChangeRationale[];
  impactAnalysis?: BlueprintImpactReport;
  diff?: ProposalDiffSummary;
  status: ProposalStatus;
  summary: ProposalSummary;
  review?: ProposalReview;
  createdAt: string;
  updatedAt: string;
}
```

### 2.3 Blueprint & Downstream Impact Report

```typescript
export type BlueprintStatusState = 'UNCHANGED' | 'MODIFIED' | 'ADDED' | 'REMOVED';

export interface BlueprintStatus {
  state: BlueprintStatusState;
  changeCount: number;
  summary: string;
}

export interface BlueprintImpactReport {
  proposalId: string;
  baselineRevisionId: string;
  blueprints: {
    businessProfile: BlueprintStatus;
    architecture: BlueprintStatus;
    contentModel: BlueprintStatus;
    designSystem: BlueprintStatus;
    siteSpec: BlueprintStatus;
  };
  siteSpecDelta: {
    pagesAdded: number;
    pagesModified: number;
    pagesRemoved: number;
    entitiesAdded: number;
    entitiesModified: number;
    entitiesRemoved: number;
    tokensModified: number;
  };
  downstreamImpacts: {
    target: string; // 'ACF_FIELD_GROUP' | 'WPGRAPHQL_SCHEMA' | 'ASTRO_PAGE_TEMPLATE' | 'NAVIGATION_MENU' etc.
    severity: 'INFO' | 'MINOR' | 'MAJOR' | 'CRITICAL';
    title: string;
    description: string;
    breaking: boolean;
  }[];
  hasBreakingChanges: boolean;
}
```

### 2.4 Audit & Lineage Traceability Record

```typescript
export interface RefinementAuditRecord {
  id: string;
  proposalId: string;
  prompt: string;
  baselineRevisionId: string;
  resultingRevisionId: string;
  appliedOperationsCount: number;
  reviewer: string;
  appliedAt: string;
  lineageHash: string;
}
```

