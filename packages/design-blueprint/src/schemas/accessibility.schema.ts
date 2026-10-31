import { z } from "zod";

export const ContrastPairingResultSchema = z.object({
  foregroundRole: z.string().min(1),
  backgroundRole: z.string().min(1),
  foregroundColor: z.string().min(1),
  backgroundColor: z.string().min(1),
  contrastRatio: z.number().positive(),
  wcagAANormalText: z.boolean(),
  wcagAALargeText: z.boolean(),
  wcagAAANormalText: z.boolean(),
});

export type ContrastPairingResult = z.infer<typeof ContrastPairingResultSchema>;

export const AccessibilityReportSchema = z.object({
  overallCompliance: z.enum(["AA", "AAA", "non-compliant"]),
  pairings: z.array(ContrastPairingResultSchema),
  typographyStandards: z.object({
    minimumBodyFontSize: z.string().default("16px"),
    minimumContrastRatioBody: z.number().default(4.5),
    minimumLineHeightBody: z.number().default(1.5),
  }),
  interactiveStandards: z.object({
    minimumTouchTarget: z.string().default("44x44px"),
    focusIndicatorRequired: z.boolean().default(true),
  }),
  warnings: z.array(z.string()).default([]),
});

export type AccessibilityReport = z.infer<typeof AccessibilityReportSchema>;

