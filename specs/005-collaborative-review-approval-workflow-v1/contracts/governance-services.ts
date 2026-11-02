import {
  WorkflowState,
  ReviewerRole,
  TargetType,
  FeedbackType,
  FeedbackStatus,
  ApprovalStrategy,
  GateType,
  GateStatus,
  ReviewCycle,
  ReviewAssignment,
  FeedbackItem,
  ApprovalGate,
  ApprovalDecision,
  AuditEntry,
  GovernanceNotification,
  ActivityMilestone
} from '../data-model';

/**
 * Service managing review lifecycle state transitions and assignments
 */
export interface IReviewWorkflowEngine {
  createCycle(input: {
    targetType: TargetType;
    targetId: string;
    targetVersion: string;
    targetContentHash: string;
    title: string;
    description?: string;
    authorId: string;
    authorName: string;
  }): Promise<ReviewCycle>;

  getCycle(cycleId: string): Promise<ReviewCycle | null>;
  getActiveCycleForTarget(targetType: TargetType, targetId: string): Promise<ReviewCycle | null>;

  assignStakeholder(cycleId: string, assignment: Omit<ReviewAssignment, 'id' | 'assignedAt'>): Promise<ReviewCycle>;
  removeStakeholder(cycleId: string, assignmentId: string, actorId: string, rationale: string): Promise<ReviewCycle>;

  submitForReview(cycleId: string, actorId: string): Promise<ReviewCycle>;
  requestChanges(cycleId: string, actorId: string, feedbackId: string): Promise<ReviewCycle>;
  submitRevision(cycleId: string, actorId: string, newContentHash: string): Promise<ReviewCycle>;
  archiveCycle(cycleId: string, actorId: string, rationale: string): Promise<ReviewCycle>;
}

/**
 * Service managing threaded feedback and change request blockers
 */
export interface IReviewCommentsService {
  addFeedback(input: {
    reviewCycleId: string;
    targetType: TargetType;
    targetId: string;
    targetVersion: string;
    elementPath?: string;
    authorId: string;
    authorName: string;
    authorRole: ReviewerRole;
    type: FeedbackType;
    content: string;
    parentId?: string;
  }): Promise<FeedbackItem>;

  getFeedbackForCycle(cycleId: string, options?: { elementPath?: string; status?: FeedbackStatus }): Promise<FeedbackItem[]>;
  updateFeedbackStatus(feedbackId: string, status: FeedbackStatus, actorId: string): Promise<FeedbackItem>;
  hasBlockingChangeRequests(cycleId: string, targetType?: TargetType): Promise<boolean>;
}

/**
 * Engine evaluating approval rules, sequential gates, and generation blocks
 */
export interface IApprovalEngine {
  recordDecision(input: {
    cycleId: string;
    gateId: string;
    actorId: string;
    actorName: string;
    decision: 'Approve' | 'Reject' | 'Request Changes';
    rationale: string;
    contentHash: string;
  }): Promise<{ cycle: ReviewCycle; gate: ApprovalGate; approved: boolean }>;

  evaluateGate(gate: ApprovalGate): { status: GateStatus; satisfied: boolean; missingApprovals: string[] };

  verifyGenerationEligibility(sitespecId: string): Promise<{
    eligible: boolean;
    missingGates: string[];
    blockingCycleId?: string;
    reasons: string[];
  }>;
}

/**
 * Append-only immutable audit trail and activity timeline service
 */
export interface IAuditTrailService {
  recordAction(entry: Omit<AuditEntry, 'id' | 'index' | 'timestamp' | 'previousHash' | 'entryHash'>): Promise<AuditEntry>;
  getHistory(targetType: TargetType, targetId: string): Promise<AuditEntry[]>;
  getActivityTimeline(targetType: TargetType, targetId: string): Promise<ActivityMilestone[]>;
  verifyLedgerIntegrity(): Promise<{ valid: boolean; corruptedEntries: number[] }>;
}

/**
 * Decoupled event emitter for governance notifications
 */
export interface IGovernanceEventBus {
  publish(event: Omit<GovernanceNotification, 'id' | 'timestamp'>): Promise<void>;
  subscribe(eventType: string, handler: (event: GovernanceNotification) => Promise<void> | void): () => void;
}

