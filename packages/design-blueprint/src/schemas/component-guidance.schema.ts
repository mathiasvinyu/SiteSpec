import { z } from "zod";

export const ComponentFamilySchema = z.enum([
  "hero",
  "card",
  "testimonial",
  "cta",
  "form",
  "navigation",
  "footer",
  "content-section",
]);

export type ComponentFamily = z.infer<typeof ComponentFamilySchema>;

export const ComponentGuidanceItemSchema = z.object({
  family: ComponentFamilySchema,
  visualHierarchy: z.enum(["primary", "secondary", "subtle"]),
  backgroundTreatment: z.enum([
    "neutral-surface",
    "primary-tint",
    "muted",
    "transparent",
  ]),
  borderStyle: z.enum(["none", "subtle", "prominent"]),
  radiusTier: z.enum(["none", "sm", "md", "lg", "full"]),
  shadowTier: z.enum(["none", "low", "medium", "high"]),
  layoutDensity: z.enum(["compact", "comfortable", "spacious"]),
  roleColorBindings: z.object({
    backgroundToken: z.string().min(1),
    foregroundToken: z.string().min(1),
    accentToken: z.string().optional(),
  }),
  designIntentNotes: z.string().min(1),
});

export type ComponentGuidanceItem = z.infer<typeof ComponentGuidanceItemSchema>;

export const ComponentGuidanceRecordSchema = z.record(
  ComponentFamilySchema,
  ComponentGuidanceItemSchema
);

export type ComponentGuidanceRecord = z.infer<typeof ComponentGuidanceRecordSchema>;

