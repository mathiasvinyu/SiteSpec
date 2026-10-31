import { z } from "zod";

export const BlueprintMetadataSchema = z.object({
  name: z.string().min(1, "Blueprint name cannot be empty"),
  sourceBusinessProfileId: z.string().min(1, "Source BusinessProfile ID required"),
  sourceArchitectureBlueprintId: z.string().min(1, "Source ArchitectureBlueprint ID required"),
  sourceContentModelBlueprintId: z.string().min(1, "Source ContentModelBlueprint ID required"),
  createdAt: z.string().datetime({ message: "createdAt must be an ISO 8601 string" }),
  updatedAt: z.string().datetime({ message: "updatedAt must be an ISO 8601 string" }),
  generatorVersion: z.string().min(1, "Generator version required"),
  contentHash: z.string().optional(),
});

export type BlueprintMetadata = z.infer<typeof BlueprintMetadataSchema>;

export const ReviewStatusSchema = z.enum([
  "draft",
  "in-review",
  "changes-requested",
  "approved",
]);

export type ReviewStatus = z.infer<typeof ReviewStatusSchema>;

export const ReviewRevisionSchema = z.object({
  revisionIndex: z.number().int().nonnegative(),
  timestamp: z.string().datetime(),
  reviewerId: z.string().optional(),
  changesSummary: z.string(),
});

export type ReviewRevision = z.infer<typeof ReviewRevisionSchema>;

export const DesignReviewSchema = z.object({
  status: ReviewStatusSchema.default("draft"),
  revisions: z.array(ReviewRevisionSchema).default([]),
  approvedBy: z.string().optional(),
  approvedAt: z.string().datetime().optional(),
  notes: z.string().optional(),
});

export type DesignReview = z.infer<typeof DesignReviewSchema>;

