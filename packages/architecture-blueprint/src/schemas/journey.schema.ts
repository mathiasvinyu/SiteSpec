import { z } from 'zod';

export const JourneyStepSchema = z.object({
  stepNumber: z.number().int().min(1),
  pageId: z.string().min(1, 'Step pageId is required'),
  visitorObjective: z.string().min(1, 'Visitor objective is required'),
  keyInformationNeeded: z.array(z.string()).default([])
});

export const TerminalConversionActionSchema = z.object({
  label: z.string().min(1, 'Action label is required'),
  actionType: z.string().min(1, 'Action type is required'),
  targetPageId: z.string().min(1, 'Target pageId is required')
});

export const UserJourneySchema = z.object({
  id: z.string().min(1, 'Journey id is required'),
  title: z.string().min(1, 'Journey title is required'),
  targetPersonaId: z.string().min(1, 'Target persona id is required'),
  entryPageId: z.string().min(1, 'Entry page id is required'),
  steps: z.array(JourneyStepSchema).min(1, 'At least one step is required'),
  validationMilestones: z.array(z.string()).default([]),
  terminalConversionAction: TerminalConversionActionSchema,
  isHumanModified: z.boolean().optional()
});

export type JourneyStep = z.infer<typeof JourneyStepSchema>;
export type TerminalConversionAction = z.infer<typeof TerminalConversionActionSchema>;
export type UserJourney = z.infer<typeof UserJourneySchema>;

