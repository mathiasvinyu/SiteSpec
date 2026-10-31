import { z } from 'zod';

export const CardinalityTypeSchema = z.enum([
  'one_to_one',
  'one_to_many',
  'many_to_many',
]);

export type CardinalityType = z.infer<typeof CardinalityTypeSchema>;

export const DeleteBehaviorSchema = z.enum([
  'restrict',
  'cascade',
  'set_null',
]);

export type DeleteBehavior = z.infer<typeof DeleteBehaviorSchema>;

export const ContentRelationshipSchema = z.object({
  relationship_id: z.string().min(1),
  name: z.string().min(1),
  source_entity: z.string().min(1),
  source_field: z.string().min(1),
  target_entity: z.string().min(1),
  inverse_field: z.string().optional(),
  cardinality: CardinalityTypeSchema,
  is_bidirectional: z.boolean().default(false),
  on_delete: DeleteBehaviorSchema.default('restrict'),
});

export type ContentRelationship = z.infer<typeof ContentRelationshipSchema>;

