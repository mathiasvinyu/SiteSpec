import { z } from 'zod';
import { ContentFieldSchema } from './field.schema.js';

export const EntityProvenanceSchema = z.enum([
  'architecture_page',
  'architecture_section',
  'business_profile',
  'manual',
]);

export type EntityProvenance = z.infer<typeof EntityProvenanceSchema>;

export const ContentEntitySchema = z.object({
  name: z
    .string()
    .min(1)
    .regex(/^[a-z][a-z0-9_]*$/, {
      message: 'Entity name must be in snake_case starting with a letter',
    }),
  display_name: z.string().min(1),
  plural_name: z.string().min(1),
  description: z.string().min(1),
  is_reusable: z.boolean().default(false),
  primary_field: z.string().min(1),
  fields: z.array(ContentFieldSchema).min(1),
  derived_from: EntityProvenanceSchema.default('business_profile'),
});

export type ContentEntity = z.infer<typeof ContentEntitySchema>;

