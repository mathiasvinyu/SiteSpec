import { z } from "zod";

export const PersonalityTraitSchema = z.enum([
  "professional",
  "premium",
  "trusted",
  "modern",
  "friendly",
  "authoritative",
  "innovative",
  "corporate",
  "minimalist",
  "bold",
  "editorial",
  "accessible",
]);

export type PersonalityTrait = z.infer<typeof PersonalityTraitSchema>;

export const DesignPrincipleSchema = z.object({
  title: z.string().min(1),
  statement: z.string().min(1),
  implication: z.string().min(1),
});

export type DesignPrinciple = z.infer<typeof DesignPrincipleSchema>;

export const BrandPersonalitySchema = z.object({
  primaryTraits: z
    .array(PersonalityTraitSchema)
    .min(1, "At least one primary trait required")
    .max(5, "At most 5 primary traits"),
  brandVoice: z.object({
    adjectives: z.array(z.string()).min(1),
    toneDescription: z.string().min(1),
    targetAudienceResonance: z.string().min(1),
  }),
  designPrinciples: z.array(DesignPrincipleSchema).min(1),
  selectionRationale: z.string().min(1),
});

export type BrandPersonality = z.infer<typeof BrandPersonalitySchema>;

