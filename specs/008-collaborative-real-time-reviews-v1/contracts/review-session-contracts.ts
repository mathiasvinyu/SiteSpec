/**
 * contracts/review-session-contracts.ts
 *
 * Core domain service contracts and transport interfaces for Collaborative Real-Time Reviews v1.
 */

import {
  ReviewSession,
  SessionParticipant,
  ReviewAnnotation,
  ReviewComment,
  SessionActivityEvent,
  SessionApprovalSummary,
  GovernanceRole,
  AnnotationTargetType,
  CommentType,
  ThreadResolutionStatus
} from '../data-model';

export interface CreateSessionParams {
  title: string;
  description?: string;
  targetType: 'blueprint' | 'change_proposal' | 'sitespec_version';
  targetId: string;
  hostUserId: string;
  hostDisplayName: string;
  hostRole: GovernanceRole;
  metadata?: Record<string, unknown>;
}

export interface JoinSessionParams {
  sessionId: string;
  userId: string;
  displayName: string;
  role: GovernanceRole;
}

export interface AddAnnotationParams {
  sessionId: string;
  targetType: AnnotationTargetType;
  targetKey: string;
  title?: string;
  creatorId: string;
  creatorName: string;
  creatorRole: GovernanceRole;
  initialComment: {
    type: CommentType;
    content: string;
  };
}

export interface AddCommentParams {
  sessionId: string;
  annotationId: string;
  authorId: string;
  authorName: string;
  authorRole: GovernanceRole;
  type: CommentType;
  content: string;
}

export interface ResolveThreadParams {
  sessionId: string;
  annotationId: string;
  resolverId: string;
  status: ThreadResolutionStatus;
  resolutionNote?: string;
}

export interface RecordApprovalDecisionParams {
  sessionId: string;
  proposalId: string;
  approverId: string;
  approverName: string;
  approverRole: GovernanceRole;
  decision: 'approved' | 'rejected';
  notes?: string;
}

/**
 * Service managing ReviewSession persistence, state transitions, and participant lifecycles.
 */
export interface IReviewSessionService {
  createSession(params: CreateSessionParams): Promise<ReviewSession>;
  getSession(sessionId: string): Promise<ReviewSession | null>;
  listActiveSessions(targetId?: string): Promise<ReviewSession[]>;
  joinSession(params: JoinSessionParams): Promise<SessionParticipant>;
  leaveSession(sessionId: string, userId: string): Promise<void>;
  closeSession(sessionId: string, userId: string, summary?: string): Promise<ReviewSession>;
}

/**
 * Service managing presence, heartbeats, and viewer/reviewer/approver liveness.
 */
export interface IPresenceService {
  recordHeartbeat(sessionId: string, userId: string, focusKey?: string): Promise<SessionParticipant>;
  getActiveParticipants(sessionId: string): Promise<SessionParticipant[]>;
  updateParticipantFocus(sessionId: string, userId: string, targetType: string, targetKey: string): Promise<void>;
  sweepStaleParticipants(sessionId: string, timeoutMs?: number): Promise<SessionParticipant[]>;
}

/**
 * Service managing contextual annotations, threads, comments, and decision notes.
 */
export interface IAnnotationService {
  createAnnotation(params: AddAnnotationParams): Promise<ReviewAnnotation>;
  addComment(params: AddCommentParams): Promise<ReviewComment>;
  resolveThread(params: ResolveThreadParams): Promise<ReviewAnnotation>;
  listAnnotationsForSession(sessionId: string): Promise<ReviewAnnotation[]>;
  listAnnotationsForTarget(targetType: string, targetKey: string): Promise<ReviewAnnotation[]>;
}

/**
 * Service managing the live event feed, sequence ordering, and audit trail aggregation.
 */
export interface IActivityFeedService {
  recordEvent(event: Omit<SessionActivityEvent, 'eventId' | 'seq' | 'timestamp'>): Promise<SessionActivityEvent>;
  getFeed(sessionId: string, options?: { sinceSeq?: number; limit?: number }): Promise<SessionActivityEvent[]>;
  exportSessionTimeline(sessionId: string): Promise<SessionActivityEvent[]>;
}

/**
 * Real-time event broker/transport adapter interface.
 */
export interface IRealtimeEventBus {
  publish(sessionId: string, event: SessionActivityEvent): Promise<void>;
  subscribe(sessionId: string, handler: (event: SessionActivityEvent) => void): () => void;
}

