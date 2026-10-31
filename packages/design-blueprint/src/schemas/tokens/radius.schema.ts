import { z } from "zod";

export const RadiusScaleSchema = z.object({
  none: z.string().default("0px"),
  sm: z.string().min(1),
  md: z.string().min(1),
  lg: z.string().min(1),
  full: z.string().default("9999px"),
});

export type RadiusScale = z.infer<typeof RadiusScaleSchema>;

export const RadiusSystemSchema = z.object({
  scale: RadiusScaleSchema,
});

export type RadiusSystem = z.infer<typeof RadiusSystemSchema>;

