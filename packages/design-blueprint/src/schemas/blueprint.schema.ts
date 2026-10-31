import { z } from "zod";
import { BlueprintMetadataSchema, DesignReviewSchema } from "./metadata.schema.js";
import { BrandPersonalitySchema } from "./personality.schema.js";
import { VisualDirectionSchema } from "./visual-direction.schema.js";
import { DesignTokensSchema } from "./tokens/index.js";
import { ComponentGuidanceRecordSchema } from "./component-guidance.schema.js";
import { AccessibilityReportSchema } from "./accessibility.schema.js";

export const DesignSystemBlueprintSchema = z.object({
  schemaVersion: z.literal("1.0.0").default("1.0.0"),
  id: z.string().uuid("id must be a valid UUID v4"),
  metadata: BlueprintMetadataSchema,
  brandPersonality: BrandPersonalitySchema,
  visualDirection: VisualDirectionSchema,
  tokens: DesignTokensSchema,
  componentGuidance: ComponentGuidanceRecordSchema,
  accessibility: AccessibilityReportSchema,
  review: DesignReviewSchema,
});

export type DesignSystemBlueprint = z.infer<typeof DesignSystemBlueprintSchema>;

