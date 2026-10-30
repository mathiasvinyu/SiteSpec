import { z } from 'zod';

export const BlueprintStatusSchema = z.enum(['draft', 'in_review', 'approved']);

export const BlueprintApprovalSchema = z.object({
  approvedBy: z.string().min(1, 'Approver identifier is required'),
  approvedAt: z.string().datetime(),
  approvalNotes: z.string().optional()
});

export const BlueprintMetadataSchema = z.object({
  id: z.string().min(1, 'Blueprint id is required'),
  version: z.number().int().min(1),
  status: BlueprintStatusSchema,
  sourceProfileId: z.string().min(1, 'Source profile id is required'),
  sourceProfileVersion: z.number().int().min(1),
  sourceProfileHash: z.string().min(1, 'Source profile hash is required'),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  generatorVersion: z.string().min(1, 'Generator version is required'),
  approval: BlueprintApprovalSchema.optional()
});

export type BlueprintStatus = z.infer<typeof BlueprintStatusSchema>;
export type BlueprintApproval = z.infer<typeof BlueprintApprovalSchema>;
export type BlueprintMetadata = z.infer<typeof BlueprintMetadataSchema>;

