import { z } from "zod";
import { KebabIdSchema, SemVerSchema, Sha256DigestSchema } from "./primitives.js";

export const LifecycleStatusSchema = z.enum(["draft", "in_review", "approved", "archived"]);

export const AuthorEntrySchema = z
  .object({
    name: z.string().min(1),
    role: z.string().min(1).optional()
  })
  .strict();

export const ApprovalRecordSchema = z
  .object({
    approvedBy: z.string().min(1),
    approvedAt: z.string().datetime({ offset: true })
  })
  .strict();

export const MetadataSchema = z
  .object({
    id: KebabIdSchema,
    version: SemVerSchema,
    status: LifecycleStatusSchema,
    createdAt: z.string().datetime({ offset: true }),
    updatedAt: z.string().datetime({ offset: true }),
    contentHash: Sha256DigestSchema,
    authors: z.array(AuthorEntrySchema).min(1),
    approval: ApprovalRecordSchema.optional(),
    description: z.string().optional()
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.status === "approved" && !val.approval) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["approval"],
        message: "metadata.approval (approvedBy and approvedAt) is mandatory when metadata.status is 'approved'"
      });
    }
  });

