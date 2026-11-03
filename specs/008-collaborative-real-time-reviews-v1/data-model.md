# Data Model: Collaborative Real-Time Reviews v1

**Date**: 2026-11-03  
**Status**: Completed  
**Branch**: `collaborative-real-time-reviews`

---

## 1. Domain Entities & Schemas

### ReviewSession
The primary domain object managing the collaborative review session lifecycle.

```typescript
export type ReviewSessionStatus = 'created' | 'active' | 'in_review' | 'concluded' | 'closed';

export interface ReviewSessionTarget {
  targetType: 'blueprint' | 'change_proposal' | 'sitespec_version';
  targetId: string;       // e.g. "proposal-042", "blueprint-v1.2", "sitespec-2026-11-01"
  version?: string;
  title: string;
}

export interface ReviewSession {
  sessionId: string;             // UUID or structured id: "session-20261103-..."
  title: string;
  description?: string;
  target: ReviewSessionTarget;
  status: ReviewSessionStatus;
  hostUserId: string;
  createdAt: string;             // ISO-8601
  updatedAt: string;             // ISO-8601
  concludedAt?: string;          // ISO-8601
  closedAt?: string;             // ISO-8601
  metadata?: Record<string, unknown>;
}
```

---

### SessionParticipant & PresenceState
Tracks live participation, role governance, focus, and heartbeats.

```typescript
export type GovernanceRole = 'Author' | 'Reviewer' | 'Approver' | 'Observer' | 'Administrator';

export type PresenceStatus = 'viewing' | 'reviewing' | 'recently_active' | 'offline';

export interface ParticipantFocus {
  targetType: 'page' | 'entity' | 'relationship' | 'token' | 'journey' | 'section' | 'proposal_diff';
  targetKey: string;             // e.g. "pages/home", "entities/Product"
  updatedAt: string;
}

export interface SessionParticipant {
  participantId: string;
  sessionId: string;
  userId: string;
  displayName: string;
  role: GovernanceRole;
  status: PresenceStatus;
  joinedAt: string;
  lastHeartbeatAt: string;
  currentFocus?: ParticipantFocus;
}
```

---

### ReviewAnnotation & ReviewComment
Hierarchical contextual discussion attached to specification elements.

```typescript
export type AnnotationTargetType =
  | 'page'
  | 'entity'
  | 'relationship'
  | 'token'
  | 'journey'
  | 'section'
  | 'proposal_diff';

export type ThreadResolutionStatus = 'open' | 'under_discussion' | 'resolved' | 'closed';

export type CommentType = 'comment' | 'reply' | 'question' | 'decision_note' | 'review_note';

export interface ReviewComment {
  commentId: string;
  annotationId: string;
  sessionId: string;
  authorId: string;
  authorName: string;
  authorRole: GovernanceRole;
  type: CommentType;
  content: string;               // Markdown
  createdAt: string;
  updatedAt?: string;
}

export interface ReviewAnnotation {
  annotationId: string;
  sessionId: string;
  targetType: AnnotationTargetType;
  targetKey: string;             // Identifier within artifact (e.g., "entities/Customer/fields/email")
  title?: string;
  status: ThreadResolutionStatus;
  createdBy: string;
  createdAt: string;
  resolvedBy?: string;
  resolvedAt?: string;
  resolutionNote?: string;
  comments: ReviewComment[];
}
```

---

### SessionActivityEvent & Live Feed
Chronological event stream for real-time visibility, live feed cards, and audit logging.

```typescript
export type SessionEventType =
  | 'session_created'
  | 'session_joined'
  | 'session_left'
  | 'participant_presence_changed'
  | 'annotation_created'
  | 'comment_added'
  | 'thread_status_changed'
  | 'approval_requested'
  | 'approval_granted'
  | 'approval_rejected'
  | 'ai_analyst_queried'
  | 'session_concluded'
  | 'session_closed';

export interface SessionActivityEvent {
  eventId: string;
  sessionId: string;
  seq: number;                   // Monotonically increasing sequence number
  eventType: SessionEventType;
  actorId: string;
  actorName: string;
  actorRole: GovernanceRole;
  timestamp: string;
  summary: string;
  payload: Record<string, unknown>;
}
```

---

### SessionApprovalSummary
Live snapshot of governance approval progress within the session.

```typescript
export type OverallApprovalStatus = 'pending' | 'partially_approved' | 'approved' | 'rejected';

export interface ApproverDecision {
  approverId: string;
  approverName: string;
  decision: 'approved' | 'rejected' | 'pending';
  timestamp?: string;
  notes?: string;
}

export interface SessionApprovalSummary {
  sessionId: string;
  proposalId?: string;
  requiredRoles: GovernanceRole[];
  status: OverallApprovalStatus;
  decisions: ApproverDecision[];
  pendingApprovers: string[];
  updatedAt: string;
}
```

---

### InSessionAIAnalystQuery & RefinementReview
AI collaboration models anchored to session context.

```typescript
export interface InSessionAIAnalystQuery {
  queryId: string;
  sessionId: string;
  userId: string;
  question: string;              // e.g. "Why was this structure chosen?"
  targetKey?: string;
  answer: string;
  citations: Array<{ source: string; reference: string }>;
  timestamp: string;
}
```

