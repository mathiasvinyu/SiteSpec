import { z } from 'zod';
import { BusinessProfileSchema } from '@sitespec/business-discovery';
import { ArchitectureBlueprintSchema } from '@sitespec/architecture-blueprint/schemas';
import { ContentModelBlueprintSchema } from '@sitespec/content-blueprint/schemas';
import { DesignSystemBlueprintSchema } from '@sitespec/design-blueprint/schemas';

export const BundleMetadataSchema = z.object({
  bundleId: z.string().default(() => `bundle-${Date.now()}`),
  createdAt: z.string().default(() => new Date().toISOString()),
  sourceLocations: z.object({
    businessProfile: z.string().optional(),
    architectureBlueprint: z.string().optional(),
    contentModelBlueprint: z.string().optional(),
    designSystemBlueprint: z.string().optional(),
  }).default({}),
  versions: z.object({
    businessProfile: z.string().optional(),
    architectureBlueprint: z.string().optional(),
    contentModelBlueprint: z.string().optional(),
    designSystemBlueprint: z.string().optional(),
  }).default({}),
});

export type BundleMetadata = z.infer<typeof BundleMetadataSchema>;

export const BlueprintBundleSchema = z.object({
  businessProfile: BusinessProfileSchema,
  architectureBlueprint: ArchitectureBlueprintSchema,
  contentModelBlueprint: ContentModelBlueprintSchema,
  designSystemBlueprint: DesignSystemBlueprintSchema,
  metadata: BundleMetadataSchema.optional(),
});

export type BlueprintBundle = z.infer<typeof BlueprintBundleSchema>;

