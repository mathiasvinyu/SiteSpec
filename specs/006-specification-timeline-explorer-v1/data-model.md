# Data Model: Specification Timeline Explorer v1

**Feature**: Specification Timeline Explorer v1  
**Status**: Completed  
**Date**: 2026-11-02  

## 1. Enumerations

```typescript
export enum TimelineMilestoneCategory {
  DISCOVERY = 'Discovery',
  PROPOSAL = 'Proposal',
  REVIEW = 'Review',
  REVISION_REQUIRED = 'Revision Required',
  APPROVAL = 'Approval',
  REVISION_COMMITTED = 'Revision Committed',
  DEPLOYMENT = 'Deployment'
}

export enum MilestoneActorType {
  HUMAN = 'Human',
  AI_ASSISTANT = 'AI Assistant',
  SYSTEM_PIPELINE = 'System Pipeline'
}
```

---

## 2. Core Entities

### 2.1 TimelineMilestone
A single, correlated milestone on the project timeline.

```typescript
export interface TimelineMilestone {
  id: string;
  sequenceIndex: number;
  timestamp: string; // ISO 8601
  category: TimelineMilestoneCategory;
  title: string;
  summary: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  actorType: MilestoneActorType;
  targetType: string; // e.g. "Architecture Blueprint", "SiteSpec", "Change Proposal"
  targetId: string;
  targetVersion: string;
  contentHash: string;
  snapshotAvailable: boolean;
  snapshotRef?: string;
  relatedCycleId?: string;
  relatedProposalId?: string;
  auditEntryId?: string;
  tags: string[];
}
```

### 2.2 DecisionProvenance
Full decision audit and context bundle explaining why an element exists.

```typescript
export interface DecisionProvenance {
  elementPath: string;
  originatingPrompt?: string;
  changeRationale?: string;
  proposedAction?: string;
  reviewedBy: Array<{
    actorName: string;
    role: string;
    decision: string;
    timestamp: string;
    rationale?: string;
  }>;
  relatedComments: Array<{
    id: string;
    authorName: string;
    type: string;
    content: string;
    status: string;
    createdAt: string;
  }>;
  approvedGate?: {
    gateName: string;
    approvedAt: string;
    approvedBy: string;
    strategy: string;
  };
  introducedInMilestoneId: string;
  introducedInVersion: string;
}
```

### 2.3 MilestoneComparison
The computed comparison between two arbitrary milestones.

```typescript
export interface MilestoneComparison {
  sourceMilestone: TimelineMilestone;
  targetMilestone: TimelineMilestone;
  computedAt: string;
  summary: {
    totalAdditions: number;
    totalDeletions: number;
    totalModifications: number;
    breakingChangesCount: number;
  };
  domainDiffs: {
    informationArchitecture?: any;
    contentModel?: any;
    designSystem?: any;
    sitespec?: any;
  };
}
```

### 2.4 TimelineFilter
Filtering options for querying the project timeline.

```typescript
export interface TimelineFilter {
  categories?: TimelineMilestoneCategory[];
  actors?: string[];
  targetTypes?: string[];
  dateFrom?: string; // ISO 8601
  dateTo?: string; // ISO 8601
  searchTerm?: string;
  limit?: number;
  offset?: number;
}
```

