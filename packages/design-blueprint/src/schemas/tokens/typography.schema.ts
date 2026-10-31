import { z } from "zod";

export const FontCategorySchema = z.enum([
  "humanist-sans",
  "geometric-sans",
  "editorial-serif",
  "transitional-serif",
  "monospace",
]);

export type FontCategory = z.infer<typeof FontCategorySchema>;

export const TypographyScaleStepSchema = z.object({
  fontSize: z.string().min(1),
  lineHeight: z.string().min(1),
  letterSpacing: z.string().optional(),
  fontWeight: z.number().int().min(100).max(900),
});

export type TypographyScaleStep = z.infer<typeof TypographyScaleStepSchema>;

export const FontFamilyDefinitionSchema = z.object({
  category: FontCategorySchema,
  suggestedFamily: z.string().min(1),
  fallbackStack: z.array(z.string()).min(1),
});

export type FontFamilyDefinition = z.infer<typeof FontFamilyDefinitionSchema>;

export const TypographySystemSchema = z.object({
  fontFamilies: z.object({
    heading: FontFamilyDefinitionSchema,
    body: FontFamilyDefinitionSchema,
    accent: FontFamilyDefinitionSchema.optional(),
  }),
  modularScale: z.object({
    ratio: z.number().positive(),
    baseFontSize: z.string().default("16px"),
  }),
  scale: z.object({
    display: TypographyScaleStepSchema,
    h1: TypographyScaleStepSchema,
    h2: TypographyScaleStepSchema,
    h3: TypographyScaleStepSchema,
    h4: TypographyScaleStepSchema,
    h5: TypographyScaleStepSchema,
    h6: TypographyScaleStepSchema,
    bodyLarge: TypographyScaleStepSchema,
    body: TypographyScaleStepSchema,
    bodySmall: TypographyScaleStepSchema,
    caption: TypographyScaleStepSchema,
  }),
  rationale: z.string().min(1),
});

export type TypographySystem = z.infer<typeof TypographySystemSchema>;

