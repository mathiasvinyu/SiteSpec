import { z } from 'zod';
import { BusinessProfileSchema } from './business-profile.schema.js';

export const DiscoveryStageSchema = z.enum([
  'business_basics',
  'audience',
  'offerings',
  'goals_and_ctas',
  'content_priorities',
  'review'
]);

export const DiscoveryMessageSchema = z.object({
  id: z.string().min(1),
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().min(1),
  timestamp: z.string().datetime(),
  metadata: z
    .object({
      stage: DiscoveryStageSchema.optional(),
      generatedQuestions: z.array(z.string()).optional()
    })
    .optional()
});

export const DiscoveryQuestionSchema = z.object({
  id: z.string().min(1),
  stage: DiscoveryStageSchema,
  targetSection: z.enum([
    'overview',
    'audience',
    'offerings',
    'locations',
    'positioning',
    'goals',
    'contentPriorities',
    'trustSignals'
  ]),
  targetField: z.string().optional(),
  question: z.string().min(1),
  rationale: z.string().min(1),
  importance: z.enum(['critical', 'recommended', 'optional']),
  suggestedAnswers: z.array(z.string()).optional()
});

export const DiscoverySessionSchema = z.object({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  currentStage: DiscoveryStageSchema,
  messages: z.array(DiscoveryMessageSchema),
  profile: BusinessProfileSchema,
  isComplete: z.boolean().default(false)
});

