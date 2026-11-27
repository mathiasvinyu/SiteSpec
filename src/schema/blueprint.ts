import { z } from "zod";
import { KebabIdSchema } from "./primitives.js";

/**
 * Blueprint layer: research evidence, page traceability and URL migration.
 * Every field is optional at the root and on pages so existing specs stay valid.
 */

export const RESEARCH_SOURCE_TYPES = [
  "interview",
  "survey",
  "analytics",
  "stakeholderWorkshop",
  "contentAudit",
  "competitorReview",
  "usabilityTest",
  "other"
] as const;

export const ResearchSourceSchema = z
  .object({
    id: KebabIdSchema,
    type: z.enum(RESEARCH_SOURCE_TYPES),
    title: z.string().min(1),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD")
      .optional(),
    participants: z.string().min(1).optional(),
    notes: z.string().min(1).optional()
  })
  .strict();

export const ResearchFindingSchema = z
  .object({
    id: KebabIdSchema,
    statement: z.string().min(1),
    sourceIds: z.array(KebabIdSchema).min(1),
    confidence: z.enum(["low", "medium", "high"]),
    audienceIds: z.array(KebabIdSchema).optional(),
    implication: z.string().min(1).optional()
  })
  .strict();

export const ResearchSchema = z
  .object({
    sources: z.array(ResearchSourceSchema).min(1),
    findings: z.array(ResearchFindingSchema).min(1),
    iaRationale: z.string().min(1).optional()
  })
  .strict();

export const MIGRATION_ACTIONS = ["redirect", "merge", "retire", "keep"] as const;

export const UrlMigrationEntrySchema = z
  .object({
    id: KebabIdSchema,
    legacyPath: z.string().startsWith("/"),
    action: z.enum(MIGRATION_ACTIONS),
    targetPageId: KebabIdSchema.optional(),
    note: z.string().min(1).optional()
  })
  .strict();

export const UrlMigrationSchema = z
  .object({
    urlMap: z.array(UrlMigrationEntrySchema).min(1)
  })
  .strict();

/** Optional per-page traceability fields, spread into PageSchema. */
export const PageBlueprintShape = {
  purpose: z.string().min(1).optional(),
  rationale: z.string().min(1).optional(),
  audienceIds: z.array(KebabIdSchema).optional(),
  goalIds: z.array(KebabIdSchema).optional(),
  evidenceIds: z.array(KebabIdSchema).optional()
};
