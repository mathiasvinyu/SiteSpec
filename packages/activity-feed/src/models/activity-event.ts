import { z } from 'zod';

export const ActivityEventTypeSchema = z.enum([
  'Review Started',
  'Participant Joined',
  'Comment Added',
  'Reply Added',
  'Annotation Added',
  'Thread Resolved',
  'Approval Requested',
  'Approval Granted',
  'Approval Rejected',
  'Analyst Consulted',
  'Session Closed'
]);

export type ActivityEventType = z.infer<typeof ActivityEventTypeSchema>;

export const ActivityEventSchema = z.object({
  eventId: z.string().min(1),
  sessionId: z.string().min(1),
  seq: z.number().int().nonnegative(),
  type: ActivityEventTypeSchema,
  actorId: z.string().min(1),
  actorName: z.string().min(1),
  summary: z.string().min(1),
  timestamp: z.string(),
  details: z.record(z.unknown()).optional()
});

export type ActivityEvent = z.infer<typeof ActivityEventSchema>;

