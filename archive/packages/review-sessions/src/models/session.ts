import { z } from 'zod';

export const SessionStatusSchema = z.enum([
  'created',
  'active',
  'paused',
  'completed',
  'archived'
]);

export type SessionStatus = z.infer<typeof SessionStatusSchema>;

export const SessionTargetTypeSchema = z.enum([
  'business_profile',
  'architecture_blueprint',
  'content_model',
  'design_blueprint',
  'sitespec',
  'change_proposal'
]);

export type SessionTargetType = z.infer<typeof SessionTargetTypeSchema>;

export const SessionTargetSchema = z.object({
  targetType: SessionTargetTypeSchema,
  targetId: z.string().min(1),
  title: z.string().min(1),
  version: z.string().optional(),
  metadata: z.record(z.unknown()).optional()
});

export type SessionTarget = z.infer<typeof SessionTargetSchema>;

export const ReviewSessionSchema = z.object({
  sessionId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  status: SessionStatusSchema,
  target: SessionTargetSchema,
  hostUserId: z.string().min(1),
  hostDisplayName: z.string().min(1),
  participantIds: z.array(z.string()).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
  completedAt: z.string().optional(),
  archivedAt: z.string().optional(),
  metadata: z.record(z.unknown()).optional()
});

export type ReviewSession = z.infer<typeof ReviewSessionSchema>;

