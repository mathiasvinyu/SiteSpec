import { z } from "zod";

export const ShadowDefinitionSchema = z.object({
  boxShadow: z.string().min(1),
  elevationLevel: z.number().int().nonnegative(),
});

export type ShadowDefinition = z.infer<typeof ShadowDefinitionSchema>;

export const ShadowTiersSchema = z.object({
  none: ShadowDefinitionSchema,
  low: ShadowDefinitionSchema,
  medium: ShadowDefinitionSchema,
  high: ShadowDefinitionSchema,
});

export type ShadowTiers = z.infer<typeof ShadowTiersSchema>;

export const ShadowSystemSchema = z.object({
  tiers: ShadowTiersSchema,
});

export type ShadowSystem = z.infer<typeof ShadowSystemSchema>;

