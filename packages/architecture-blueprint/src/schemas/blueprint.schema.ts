import { z } from 'zod';
import { BlueprintMetadataSchema } from './metadata.schema.js';
import { PageDefinitionSchema } from './page.schema.js';
import { NavigationArchitectureSchema } from './navigation.schema.js';
import { UserJourneySchema } from './journey.schema.js';
import { ConversionStrategySchema } from './conversion.schema.js';

export const ArchitectureBlueprintSchema = z.object({
  metadata: BlueprintMetadataSchema,
  siteName: z.string().min(1, 'Site name is required'),
  industry: z.string().min(1, 'Industry is required'),
  businessModel: z.string().min(1, 'Business model is required'),
  pages: z.array(PageDefinitionSchema).min(1, 'At least one page is required'),
  navigation: NavigationArchitectureSchema,
  userJourneys: z.array(UserJourneySchema).default([]),
  conversionStrategy: ConversionStrategySchema
});

export type ArchitectureBlueprint = z.infer<typeof ArchitectureBlueprintSchema>;

