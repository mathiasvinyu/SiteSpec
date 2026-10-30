import { z } from 'zod';
import { SectionPlanSchema } from './section.schema.js';

export const PageArchetypeSchema = z.enum([
  'home',
  'about',
  'services_hub',
  'service_detail',
  'products_hub',
  'product_detail',
  'locations_hub',
  'location_detail',
  'case_studies_hub',
  'case_study_detail',
  'testimonials',
  'blog_hub',
  'blog_detail',
  'faq',
  'contact',
  'legal',
  'landing'
]);

export const PageDefinitionSchema = z.object({
  id: z.string().min(1, 'Page id is required'),
  title: z.string().min(1, 'Page title is required'),
  slug: z.string(), // Root page can have empty slug ""
  path: z.string().min(1, 'Path is required'),
  archetype: PageArchetypeSchema,
  parentPageId: z.string().optional(),
  descriptionIntent: z.string().min(1, 'Description intent is required'),
  targetPersonaIds: z.array(z.string()).default([]),
  sectionPlans: z.array(SectionPlanSchema).default([]),
  isHumanModified: z.boolean().optional()
});

export type PageArchetype = z.infer<typeof PageArchetypeSchema>;
export type PageDefinition = z.infer<typeof PageDefinitionSchema>;
