import { z } from 'zod';

export const SectionArchetypeSchema = z.enum([
  'hero',
  'value_proposition',
  'offerings_grid',
  'offering_featured',
  'social_proof',
  'process_steps',
  'metrics_counter',
  'team_overview',
  'faq_accordion',
  'location_directory',
  'conversion_banner',
  'contact_intake',
  'rich_content'
]);

export const SectionContentRequirementSchema = z.object({
  name: z.string().min(1, 'Requirement name is required'),
  intentDescription: z.string().min(1, 'Intent description is required'),
  isRequired: z.boolean().default(true)
});

export const SectionCtaBindingSchema = z.object({
  label: z.string().min(1, 'CTA label is required'),
  actionType: z.string().min(1, 'Action type is required'),
  targetPageId: z.string().optional()
});

export const SectionPlanSchema = z.object({
  id: z.string().min(1, 'Section id is required'),
  archetype: SectionArchetypeSchema,
  titleIntent: z.string().min(1, 'Title intent is required'),
  functionalPurpose: z.string().min(1, 'Functional purpose is required'),
  contentRequirements: z.array(SectionContentRequirementSchema).default([]),
  ctaBinding: SectionCtaBindingSchema.optional(),
  isHumanModified: z.boolean().optional()
});

export type SectionArchetype = z.infer<typeof SectionArchetypeSchema>;
export type SectionContentRequirement = z.infer<typeof SectionContentRequirementSchema>;
export type SectionCtaBinding = z.infer<typeof SectionCtaBindingSchema>;
export type SectionPlan = z.infer<typeof SectionPlanSchema>;

