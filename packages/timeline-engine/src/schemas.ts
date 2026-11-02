import { z } from 'zod';
import { TimelineMilestoneCategory, MilestoneActorType } from './enums.js';

export const TimelineMilestoneSchema = z.object({
  id: z.string().min(1),
  sequenceIndex: z.number().int().nonnegative(),
  timestamp: z.string().datetime(),
  category: z.nativeEnum(TimelineMilestoneCategory),
  title: z.string().min(1),
  summary: z.string().min(1),
  actorId: z.string().min(1),
  actorName: z.string().min(1),
  actorRole: z.string().min(1),
  actorType: z.nativeEnum(MilestoneActorType),
  targetType: z.string().min(1),
  targetId: z.string().min(1),
  targetVersion: z.string().min(1),
  contentHash: z.string().min(1),
  snapshotAvailable: z.boolean(),
  snapshotRef: z.string().optional(),
  relatedCycleId: z.string().optional(),
  relatedProposalId: z.string().optional(),
  auditEntryId: z.string().optional(),
  tags: z.array(z.string()).default([])
});

export type TimelineMilestone = z.infer<typeof TimelineMilestoneSchema>;

export const DecisionProvenanceSchema = z.object({
  elementPath: z.string().min(1),
  originatingPrompt: z.string().optional(),
  changeRationale: z.string().optional(),
  proposedAction: z.string().optional(),
  reviewedBy: z.array(
    z.object({
      actorName: z.string(),
      role: z.string(),
      decision: z.string(),
      timestamp: z.string().datetime(),
      rationale: z.string().optional()
    })
  ).default([]),
  relatedComments: z.array(
    z.object({
      id: z.string(),
      authorName: z.string(),
      type: z.string(),
      content: z.string(),
      status: z.string(),
      createdAt: z.string().datetime()
    })
  ).default([]),
  approvedGate: z.object({
    gateName: z.string(),
    approvedAt: z.string().datetime(),
    approvedBy: z.string(),
    strategy: z.string()
  }).optional(),
  introducedInMilestoneId: z.string().min(1),
  introducedInVersion: z.string().min(1)
});

export type DecisionProvenance = z.infer<typeof DecisionProvenanceSchema>;

export const MilestoneComparisonSchema = z.object({
  sourceMilestone: TimelineMilestoneSchema,
  targetMilestone: TimelineMilestoneSchema,
  computedAt: z.string().datetime(),
  summary: z.object({
    totalAdditions: z.number().int().nonnegative(),
    totalDeletions: z.number().int().nonnegative(),
    totalModifications: z.number().int().nonnegative(),
    breakingChangesCount: z.number().int().nonnegative()
  }),
  domainDiffs: z.record(z.unknown()).default({})
});

export type MilestoneComparison = z.infer<typeof MilestoneComparisonSchema>;

export const TimelineFilterSchema = z.object({
  categories: z.array(z.nativeEnum(TimelineMilestoneCategory)).optional(),
  actors: z.array(z.string()).optional(),
  targetTypes: z.array(z.string()).optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  searchTerm: z.string().optional(),
  limit: z.number().int().positive().optional(),
  offset: z.number().int().nonnegative().optional()
});

export type TimelineFilter = z.infer<typeof TimelineFilterSchema>;

