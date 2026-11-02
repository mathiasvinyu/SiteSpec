# Data Model: Collaborative Review & Approval Workflow v1

**Feature**: Collaborative Review & Approval Workflow v1  
**Status**: Completed  
**Date**: 2026-11-02  

## 1. Domain Entities & Enumerations

### 1.1 Enumerations

```typescript
export enum WorkflowState {
  DRAFT = 'Draft',
  IN_REVIEW = 'In Review',
  CHANGES_REQUESTED = 'Changes Requested',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  ARCHIVED = 'Archived'
}

export enum ReviewerRole {
  AUTHOR = 'Author',
  REVIEWER = 'Reviewer',
  APPROVER = 'Approver',
  OBSERVER = 'Observer',
  ADMINISTRATOR = 'Administrator'
}

export enum TargetType {
  BUSINESS_PROFILE = 'Business Profile',
  ARCHITECTURE_BLUEPRINT = 'Architecture Blueprint',
  CONTENT_MODEL_BLUEPRINT = 'Content Model Blueprint',
  DESIGN_SYSTEM_BLUEPRINT = 'Design System Blueprint',
  SITESPEC = 'SiteSpec',
  CHANGE_PROPOSAL = 'Change Proposal'
}

export enum FeedbackType {
  COMMENT = 'Comment',
  QUESTION = 'Question',
  APPROVAL_NOTE = 'Approval Note',
  CHANGE_REQUEST = 'Change Request'
}

export enum FeedbackStatus {
  OPEN = 'Open',
  ADDRESSED = 'Addressed',
  RESOLVED = 'Resolved'
}

export enum ApprovalStrategy {
  SINGLE_APPROVAL = 'Single Approval',
  MULTI_APPROVAL = 'Multi Approval',
  MAJORITY_APPROVAL = 'Majority Approval',
  MANDATORY_APPROVER = 'Mandatory Approver'
}

export enum GateType {
  ARCHITECTURE = 'Architecture',
  CONTENT = 'Content',
  DESIGN = 'Design',
  SITESPEC = 'SiteSpec'
}

export enum GateStatus {
  LOCKED = 'Locked',
  PENDING = 'Pending',
  IN_REVIEW = 'In Review',
  CHANGES_REQUESTED = 'Changes Requested',
  APPROVED = 'Approved',
  REJECTED = 'Rejected'
}

export enum GovernanceEventType {
  REVIEW_REQUESTED = 'Review Requested',
  APPROVAL_REQUIRED = 'Approval Required',
  CHANGES_REQUESTED = 'Changes Requested',
  APPROVAL_GRANTED = 'Approval Granted',
  PROPOSAL_REJECTED = 'Proposal Rejected',
  APPROVAL_INVALIDATED = 'Approval Invalidated',
  WORKFLOW_COMPLETED = 'Workflow Completed'
}
```

---

## 2. Core Entities

### 2.1 ReviewAssignment
Represents an assigned stakeholder and their role for a given reviewable target or gate.

```typescript
export interface ReviewAssignment {
  id: string;
  actorId: string;
  actorName: string;
  role: ReviewerRole;
  targetType: TargetType;
  targetId: string;
  isMandatory?: boolean;
  assignedAt: string; // ISO 8601
  assignedBy: string; // actorId
}
```

### 2.2 FeedbackItem
Threaded feedback or change request attached to a specific target and optional element path.

```typescript
export interface FeedbackItem {
  id: string;
  reviewCycleId: string;
  targetType: TargetType;
  targetId: string;
  targetVersion: string;
  elementPath?: string; // RFC 6901 JSON pointer (e.g. "/pages/0/sections/1")
  authorId: string;
  authorName: string;
  authorRole: ReviewerRole;
  type: FeedbackType;
  status: FeedbackStatus;
  content: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  resolvedAt?: string;
  resolvedBy?: string;
  parentId?: string; // For threaded replies
}
```

### 2.3 ApprovalDecision
A recorded vote or decision cast by an Approver.

```typescript
export interface ApprovalDecision {
  id: string;
  gateId: string;
  actorId: string;
  actorName: string;
  decision: 'Approve' | 'Reject' | 'Request Changes';
  rationale: string;
  timestamp: string; // ISO 8601
  targetContentHash: string; // Verifies exact content snapshot reviewed
}
```

### 2.4 ApprovalGate
A checkpoint representing a stage in the review process.

```typescript
export interface ApprovalGate {
  id: string;
  gateType: GateType;
  name: string;
  status: GateStatus;
  prerequisiteGateIds: string[]; // Sequential gate dependencies
  strategy: ApprovalStrategy;
  mandatoryApproverIds?: string[];
  assignedApproverIds: string[];
  decisions: ApprovalDecision[];
  blockingChangeRequestCount: number;
}
```

### 2.5 ReviewCycle
The container representing an active governance lifecycle for a target specification or proposal.

```typescript
export interface ReviewCycle {
  id: string;
  targetType: TargetType;
  targetId: string;
  targetVersion: string;
  targetContentHash: string;
  state: WorkflowState;
  title: string;
  description?: string;
  authorId: string;
  authorName: string;
  assignments: ReviewAssignment[];
  gates: ApprovalGate[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}
```

### 2.6 AuditEntry
Append-only log entry recording every governance action.

```typescript
export interface AuditEntry {
  id: string;
  index: number;
  timestamp: string; // ISO 8601
  actorId: string;
  actorName: string;
  actorRole: ReviewerRole;
  action: string; // e.g. "SUBMIT_FOR_REVIEW", "ADD_COMMENT", "APPROVE_GATE"
  targetType: TargetType;
  targetId: string;
  targetVersion: string;
  beforeState?: string;
  afterState?: string;
  rationale?: string;
  elementPath?: string;
  metadata?: Record<string, unknown>;
  previousHash: string;
  entryHash: string;
}
```

### 2.7 ActivityMilestone
Aggregated milestone presented on the Activity Timeline.

```typescript
export interface ActivityMilestone {
  id: string;
  type: 'Version Created' | 'Review Requested' | 'Changes Requested' | 'Version Approved' | 'Version Rejected' | 'Version Published';
  timestamp: string;
  actorName: string;
  targetType: TargetType;
  targetVersion: string;
  summary: string;
  auditEntryId: string;
}
```

### 2.8 GovernanceNotification
Payload emitted when review events occur.

```typescript
export interface GovernanceNotification {
  id: string;
  eventType: GovernanceEventType;
  timestamp: string;
  actorId: string;
  actorName: string;
  targetType: TargetType;
  targetId: string;
  targetVersion: string;
  recipientIds: string[];
  message: string;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
}
```

---

## 3. Storage & Schema Persistence

- **Review Cycles**: Stored under `.sitespec/governance/cycles/<cycleId>.json`
- **Feedback & Comments**: Stored under `.sitespec/governance/comments/<cycleId>.json`
- **Audit Ledger**: Stored under `.sitespec/governance/audit-trail.jsonl`
- **Active Governance Policy**: Stored under `.sitespec/governance/policy.json` (defines default approval strategies and required gates)

