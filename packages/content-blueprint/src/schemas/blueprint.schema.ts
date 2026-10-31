import { z } from 'zod';
import { BlueprintMetadataSchema, BlueprintStatusSchema, ReviewRecordSchema } from './metadata.schema.js';
import { ContentEntitySchema } from './entity.schema.js';
import { ContentRelationshipSchema } from './relationship.schema.js';
import { ContentTaxonomySchema } from './taxonomy.schema.js';
import { GlobalSettingsDefinitionSchema } from './global-settings.schema.js';
import { ReusableContentBlockSchema } from './reusable.schema.js';

export const ContentModelBlueprintSchema = z.object({
  blueprint_version: z.string().default('1.0.0'),
  metadata: BlueprintMetadataSchema,
  status: BlueprintStatusSchema.default('draft'),
  entities: z.array(ContentEntitySchema).min(1),
  relationships: z.array(ContentRelationshipSchema).default([]),
  taxonomies: z.array(ContentTaxonomySchema).default([]),
  global_settings: GlobalSettingsDefinitionSchema,
  reusable_content: z.array(ReusableContentBlockSchema).default([]),
  review_history: z.array(ReviewRecordSchema).default([]),
});

export type ContentModelBlueprint = z.infer<typeof ContentModelBlueprintSchema>;

