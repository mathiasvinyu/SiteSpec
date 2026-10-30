import { z } from 'zod';

export const ConversionGoalPrioritySchema = z.enum(['primary', 'secondary']);

export const ConversionGoalSchema = z.object({
  id: z.string().min(1, 'Goal id is required'),
  name: z.string().min(1, 'Goal name is required'),
  priority: ConversionGoalPrioritySchema,
  actionType: z.string().min(1, 'Action type is required'),
  targetPageId: z.string().min(1, 'Target pageId is required'),
  description: z.string().min(1, 'Description is required')
});

export const LeadCaptureFormIntentSchema = z.object({
  fieldsRequired: z.array(z.string()).default([]),
  purpose: z.string().min(1, 'Form purpose is required')
});

export const ConversionStrategySchema = z.object({
  primaryGoal: ConversionGoalSchema,
  secondaryGoals: z.array(ConversionGoalSchema).default([]),
  leadCaptureFormIntent: LeadCaptureFormIntentSchema
});

export type ConversionGoalPriority = z.infer<typeof ConversionGoalPrioritySchema>;
export type ConversionGoal = z.infer<typeof ConversionGoalSchema>;
export type LeadCaptureFormIntent = z.infer<typeof LeadCaptureFormIntentSchema>;
export type ConversionStrategy = z.infer<typeof ConversionStrategySchema>;

