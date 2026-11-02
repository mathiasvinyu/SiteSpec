import { z } from 'zod';
import {
  WorkflowState,
  ReviewerRole,
  TargetType,
  FeedbackType,
  FeedbackStatus,
  ApprovalStrategy,
  GateType,
  GateStatus,
  GovernanceEventType
} from './enums.js';

export const ReviewAssignmentSchema = z.object({
  id: z.string().min(1),
  actorId: z.string().min(1),
  actorName: z.string().min(1),
  role: z.nativeEnum(ReviewerRole),
  targetType: z.nativeEnum(TargetType),
  targetId: z.string().min(1),
  isMandatory: z.boolean().optional(),
  assignedAt: z.string().datetime(),
  assignedBy: z.string().min(1)
});

export type ReviewAssignment = z.infer<typeof ReviewAssignmentSchema>;

export const FeedbackItemSchema = z.object({
  id: z.string().min(1),
  reviewCycleId: z.string().min(1),
  targetType: z.nativeEnum(TargetType),
  targetId: z.string().min(1),
  targetVersion: z.string().min(1),
  elementPath: z.string().optional(),
  authorId: z.string().min(1),
  authorName: z.string().min(1),
  authorRole: z.nativeEnum(ReviewerRole),
  type: z.nativeEnum(FeedbackType),
  status: z.nativeEnum(FeedbackStatus),
  content: z.string().min(1),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  resolvedAt: z.string().datetime().optional(),
  resolvedBy: z.string().optional(),
  parentId: z.string().optional()
});

export type FeedbackItem = z.infer<typeof FeedbackItemSchema>;

export const ApprovalDecisionSchema = z.object({
  id: z.string().min(1),
  gateId: z.string().min(1),
  actorId: z.string().min(1),
  actorName: z.string().min(1),
  decision: z.enum(['Approve', 'Reject', 'Request Changes']),
  rationale: z.string().min(1),
  timestamp: z.string().datetime(),
  targetContentHash: z.string().min(1)
});

export type ApprovalDecision = z.infer<typeof ApprovalDecisionSchema>;

export const ApprovalGateSchema = z.object({
  id: z.string().min(1),
  gateType: z.nativeEnum(GateType),
  name: z.string().min(1),
  status: z.nativeEnum(GateStatus),
  prerequisiteGateIds: z.array(z.string()),
  strategy: z.nativeEnum(ApprovalStrategy),
  mandatoryApproverIds: z.array(z.string()).optional(),
  assignedApproverIds: z.array(z.string()),
  decisions: z.array(ApprovalDecisionSchema),
  blockingChangeRequestCount: z.number().int().nonnegative().default(0)
});

export type ApprovalGate = z.infer<typeof ApprovalGateSchema>;

export const ReviewCycleSchema = z.object({
  id: z.string().min(1),
  targetType: z.nativeEnum(TargetType),
  targetId: z.string().min(1),
  targetVersion: z.string().min(1),
  targetContentHash: z.string().min(1),
  state: z.nativeEnum(WorkflowState),
  title: z.string().min(1),
  description: z.string().optional(),
  authorId: z.string().min(1),
  authorName: z.string().min(1),
  assignments: z.array(ReviewAssignmentSchema),
  gates: z.array(ApprovalGateSchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  completedAt: z.string().datetime().optional()
});

export type ReviewCycle = z.infer<typeof ReviewCycleSchema>;

export const AuditEntrySchema = z.object({
  id: z.string().min(1),
  index: z.number().int().nonnegative(),
  timestamp: z.string().datetime(),
  actorId: z.string().min(1),
  actorName: z.string().min(1),
  actorRole: z.nativeEnum(ReviewerRole),
  action: z.string().min(1),
  targetType: z.nativeEnum(TargetType),
  targetId: z.string().min(1),
  targetVersion: z.string().min(1),
  beforeState: z.string().optional(),
  afterState: z.string().optional(),
  rationale: z.string().optional(),
  elementPath: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  previousHash: z.string(),
  entryHash: z.string()
});

export type AuditEntry = z.infer<typeof AuditEntrySchema>;

export const GovernanceNotificationSchema = z.object({
  id: z.string().min(1),
  eventType: z.nativeEnum(GovernanceEventType),
  timestamp: z.string().datetime(),
  actorId: z.string().min(1),
  actorName: z.string().min(1),
  targetType: z.nativeEnum(TargetType),
  targetId: z.string().min(1),
  targetVersion: z.string().min(1),
  recipientIds: z.array(z.string()),
  message: z.string().min(1),
  actionUrl: z.string().optional(),
  metadata: z.record(z.unknown()).optional()
});

export type GovernanceNotification = z.infer<typeof GovernanceNotificationSchema>;

