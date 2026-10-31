import { z } from "zod";

export const SpacingScaleSchema = z.object({
  xxs: z.string().min(1),
  xs: z.string().min(1),
  sm: z.string().min(1),
  md: z.string().min(1),
  lg: z.string().min(1),
  xl: z.string().min(1),
  xxl: z.string().min(1),
  xxxl: z.string().min(1),
});

export type SpacingScale = z.infer<typeof SpacingScaleSchema>;

export const ContainerConstraintsSchema = z.object({
  narrow: z.string().min(1),
  standard: z.string().min(1),
  wide: z.string().min(1),
});

export type ContainerConstraints = z.infer<typeof ContainerConstraintsSchema>;

export const SpacingSystemSchema = z.object({
  baseUnit: z.number().int().positive().default(8),
  scale: SpacingScaleSchema,
  containerConstraints: ContainerConstraintsSchema,
});

export type SpacingSystem = z.infer<typeof SpacingSystemSchema>;

