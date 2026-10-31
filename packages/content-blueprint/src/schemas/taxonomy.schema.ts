import { z } from 'zod';

export const TaxonomyTypeSchema = z.enum(['hierarchical', 'flat']);
export type TaxonomyType = z.infer<typeof TaxonomyTypeSchema>;

export interface BaseTaxonomyTerm {
  name: string;
  slug: string;
  description?: string;
  parent_slug?: string;
  children?: BaseTaxonomyTerm[];
}

export const TaxonomyTermSchema: z.ZodType<BaseTaxonomyTerm> = z.lazy(() =>
  z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().optional(),
    parent_slug: z.string().optional(),
    children: z.array(TaxonomyTermSchema).optional(),
  })
);

export type TaxonomyTerm = z.infer<typeof TaxonomyTermSchema>;

export const ContentTaxonomySchema = z.object({
  name: z
    .string()
    .min(1)
    .regex(/^[a-z][a-z0-9_]*$/, {
      message: 'Taxonomy name must be in snake_case starting with a letter',
    }),
  display_name: z.string().min(1),
  plural_name: z.string().min(1),
  taxonomy_type: TaxonomyTypeSchema,
  associated_entities: z.array(z.string().min(1)).min(1),
  predefined_terms: z.array(TaxonomyTermSchema).default([]),
  allow_user_terms: z.boolean().default(true),
});

export type ContentTaxonomy = z.infer<typeof ContentTaxonomySchema>;

