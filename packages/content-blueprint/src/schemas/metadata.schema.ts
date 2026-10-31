import { z } from 'zod';

export const BlueprintStatusSchema = z.enum([
  'draft',
  'in_review',
  'changes_requested',
  'approved',
]);

export type BlueprintStatus = z.infer<typeof BlueprintStatusSchema>;

export const ReviewActionSchema = z.enum([
  'created',
  'edited',
  'status_changed',
  'approved',
]);

export type ReviewAction = z.infer<typeof ReviewActionSchema>;

export const ReviewRecordSchema = z.object({
  record_id: z.string().min(1),
  timestamp: z.string().datetime(),
  actor: z.string().min(1),
  action: ReviewActionSchema,
  from_status: BlueprintStatusSchema.optional(),
  to_status: BlueprintStatusSchema.optional(),
  comments: z.string().optional(),
});

export type ReviewRecord = z.infer<typeof ReviewRecordSchema>;

export const BlueprintMetadataSchema = z.object({
  site_id: z.string().min(1),
  business_profile_id: z.string().min(1),
  architecture_blueprint_id: z.string().min(1),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  engine_version: z.string().default('1.0.0'),
  spec_hash: z.string().optional(),
});

export type BlueprintMetadata = z.infer<typeof BlueprintMetadataSchema>;

