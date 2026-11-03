import { z } from 'zod';

export const PresenceStatusSchema = z.enum([
  'active',
  'idle',
  'disconnected',
  'recently_active'
]);

export type PresenceStatus = z.infer<typeof PresenceStatusSchema>;

export const ParticipantRoleSchema = z.enum([
  'Author',
  'Reviewer',
  'Approver',
  'Observer',
  'Administrator'
]);

export type ParticipantRole = z.infer<typeof ParticipantRoleSchema>;

export const ParticipantFocusSchema = z.object({
  targetType: z.string(),
  targetKey: z.string(),
  updatedAt: z.string()
});

export type ParticipantFocus = z.infer<typeof ParticipantFocusSchema>;

export const SessionParticipantSchema = z.object({
  participantId: z.string().min(1),
  sessionId: z.string().min(1),
  userId: z.string().min(1),
  displayName: z.string().min(1),
  role: ParticipantRoleSchema,
  status: PresenceStatusSchema,
  joinedAt: z.string(),
  lastHeartbeatAt: z.string(),
  focus: ParticipantFocusSchema.optional()
});

export type SessionParticipant = z.infer<typeof SessionParticipantSchema>;

