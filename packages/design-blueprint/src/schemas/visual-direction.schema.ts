import { z } from "zod";

export const VisualStyleSchema = z.enum([
  "corporate-clean",
  "modern-minimal",
  "luxury-editorial",
  "bold-expressive",
  "warm-approachable",
  "technical-precision",
]);

export type VisualStyle = z.infer<typeof VisualStyleSchema>;

export const LayoutDensitySchema = z.enum(["compact", "comfortable", "spacious"]);

export type LayoutDensity = z.infer<typeof LayoutDensitySchema>;

export const VisualDirectionSchema = z.object({
  style: VisualStyleSchema,
  density: LayoutDensitySchema,
  visualRhythm: z.object({
    baselineGridUnit: z.number().int().positive().default(8),
    verticalSpacingPreference: z.enum(["tight", "balanced", "open"]),
  }),
  surfacePhilosophy: z.object({
    useElevation: z.boolean(),
    useBorders: z.boolean(),
    useGlassmorphism: z.boolean().default(false),
    contrastPreference: z.enum(["subtle", "high-contrast"]).default("subtle"),
  }),
  rationale: z.string().min(1),
});

export type VisualDirection = z.infer<typeof VisualDirectionSchema>;

