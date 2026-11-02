import { z } from 'zod';

export const OperationActionSchema = z.enum(['add', 'remove', 'modify', 'rename', 'move']);

export const IntentCategorySchema = z.enum([
  'BUSINESS_CHANGE',
  'ARCHITECTURE_CHANGE',
  'CONTENT_CHANGE',
  'DESIGN_CHANGE',
  'MULTI_BLUEPRINT_CHANGE',
  'AMBIGUOUS',
  'OUT_OF_SCOPE'
]);

export const TargetDomainSchema = z.enum([
  'PAGES',
  'NAVIGATION',
  'CONTENT_ENTITIES',
  'TAXONOMIES',
  'DESIGN_TOKENS',
  'BUSINESS_GOALS'
]);

export const RefinementIntentSchema = z.object({
  id: z.string(),
  requestId: z.string(),
  primaryCategory: IntentCategorySchema,
  secondaryCategories: z.array(IntentCategorySchema),
  targetDomains: z.array(TargetDomainSchema),
  confidence: z.number().min(0).max(1),
  summary: z.string(),
  detectedKeywords: z.array(z.string()),
  ambiguities: z.array(z.string()).optional(),
  suggestedClarifications: z.array(z.string()).optional()
});

export const ProposedOperationSchema = z.object({
  id: z.string(),
  target: z.string().min(1),
  action: OperationActionSchema,
  payload: z.unknown(),
  previousValue: z.unknown().optional(),
  rationaleId: z.string().optional(),
  rationale: z.string().optional()
});

export const ChangeRationaleSchema = z.object({
  id: z.string(),
  operationId: z.string(),
  title: z.string(),
  reason: z.string(),
  businessDriver: z.string().optional(),
  architecturalPattern: z.string().optional()
});

export const ProposalStatusSchema = z.enum([
  'DRAFT',
  'PENDING_REVIEW',
  'APPROVED',
  'REJECTED',
  'SUPERSEDED',
  'APPLIED'
]);

export const ProposalSummarySchema = z.object({
  addedCount: z.number().int().nonnegative(),
  modifiedCount: z.number().int().nonnegative(),
  removedCount: z.number().int().nonnegative(),
  movedCount: z.number().int().nonnegative(),
  renamedCount: z.number().int().nonnegative(),
  affectedBlueprints: z.array(z.string())
});

export const ChangeProposalSchema = z.object({
  id: z.string(),
  sourceRequest: z.string(),
  requestId: z.string(),
  baselineRevisionId: z.string(),
  intent: RefinementIntentSchema,
  proposedOperations: z.array(ProposedOperationSchema),
  rationales: z.array(ChangeRationaleSchema),
  impactAnalysis: z.unknown().optional(),
  diff: z.unknown().optional(),
  status: ProposalStatusSchema,
  summary: ProposalSummarySchema,
  review: z.object({
    status: ProposalStatusSchema,
    reviewedBy: z.string().optional(),
    reviewedAt: z.string().optional(),
    feedback: z.string().optional()
  }).optional(),
  createdAt: z.string(),
  updatedAt: z.string()
});

