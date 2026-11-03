import { z } from 'zod';

export const AnalystQueryIntentSchema = z.enum([
  'ARCHITECTURE_RATIONALE',
  'RECENT_CHANGES',
  'OBJECTIVE_COVERAGE',
  'BLOCKED_APPROVALS',
  'UNUSED_ENTITIES',
  'RISK_ASSESSMENT',
  'CUSTOM_INQUIRY'
]);

export const SourceCitationSchema = z.object({
  id: z.string(),
  type: z.enum(['SPECIFICATION', 'DIFF', 'APPROVAL', 'COMMENT', 'TIMELINE', 'AUDIT']),
  reference: z.string(),
  summary: z.string()
});

export const AnalystQuerySchema = z.object({
  id: z.string(),
  question: z.string(),
  intent: AnalystQueryIntentSchema.optional(),
  targetScope: z.object({
    blueprint: z.string().optional(),
    entityId: z.string().optional(),
    timeframeDays: z.number().optional(),
    sinceMilestoneId: z.string().optional()
  }).optional(),
  submittedAt: z.string()
});

export const AnalystResponseSchema = z.object({
  queryId: z.string(),
  intent: AnalystQueryIntentSchema,
  summary: z.string(),
  detailedAnswer: z.string(),
  structuredData: z.record(z.unknown()).optional(),
  citations: z.array(SourceCitationSchema),
  suggestedFollowUps: z.array(z.string()),
  generatedAt: z.string()
});

