import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type { GraphQLSchemaModel } from './types/ir.js';
import type { WPGraphQLAdapterOptions } from './types/options.js';
import type { WPGraphQLArtifactBundle, RenderedFile } from './types/bundle.js';
import { validateWPGraphQLMapping } from './validators/index.js';
import { normalizeEntities } from './normalizer/entities.js';
import { normalizeTaxonomies } from './normalizer/taxonomies.js';
import { normalizeFieldGroups } from './normalizer/fields.js';
import { normalizeRelationships } from './normalizer/relationships.js';
import { normalizeSettings } from './normalizer/settings.js';
import { renderSchemaHooksPhp } from './renderers/php/schema-hooks.js';
import { renderManifestJson } from './renderers/manifest/manifest.js';
import { computeSpecHash } from './utils/provenance.js';

export * from './types/ir.js';
export * from './types/options.js';
export * from './types/bundle.js';
export * from './validators/index.js';
export * from './normalizer/entities.js';
export * from './normalizer/taxonomies.js';
export * from './normalizer/fields.js';
export * from './normalizer/relationships.js';
export * from './normalizer/settings.js';
export * from './renderers/php/post-types.js';
export * from './renderers/php/taxonomies.js';
export * from './renderers/php/fields.js';
export * from './renderers/php/relationships.js';
export * from './renderers/php/settings.js';
export * from './renderers/php/schema-hooks.js';
export * from './renderers/manifest/manifest.js';

export function compileGraphQLModel(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): GraphQLSchemaModel {
  const specId = (spec as any).id || (spec as any).meta?.id || 'sitespec';
  const specVersion = (spec as any).version || (spec as any).meta?.version || '1.0.0';
  const specHash = computeSpecHash(spec);

  const entities = normalizeEntities(spec, options);
  const taxonomies = normalizeTaxonomies(spec, options);
  const fieldGroups = normalizeFieldGroups(spec, options);
  const relationships = normalizeRelationships(spec, options);
  const settings = normalizeSettings(spec, options);

  const symbols: Record<string, any> = {};
  for (const ent of entities) {
    symbols[`entity:${ent.entityKey}`] = {
      siteSpecId: ent.entityKey,
      kind: 'entity',
      wpSlug: ent.postType,
      graphqlType: ent.graphqlSingleName,
      graphqlField: ent.rootQuerySingle
    };
  }

  for (const tax of taxonomies) {
    symbols[`taxonomy:${tax.taxonomyKey}`] = {
      siteSpecId: tax.taxonomyKey,
      kind: 'taxonomy',
      wpSlug: tax.taxonomySlug,
      graphqlType: tax.graphqlSingleName,
      graphqlField: tax.graphqlPluralName
    };
  }

  for (const group of fieldGroups) {
    symbols[`fieldGroup:${group.targetPostType}`] = {
      siteSpecId: group.targetPostType,
      kind: 'field',
      wpSlug: group.targetPostType,
      graphqlType: group.graphqlTypeName,
      graphqlField: group.graphqlFieldName
    };
  }

  for (const rel of relationships) {
    symbols[`relationship:${rel.sourceEntity}->${rel.targetEntity}`] = {
      siteSpecId: `${rel.sourceEntity}->${rel.targetEntity}`,
      kind: 'relationship',
      wpSlug: rel.storageKey,
      graphqlType: rel.sourceType,
      graphqlField: rel.fieldName
    };
  }

  if (settings) {
    symbols['settings:global'] = {
      siteSpecId: 'settings',
      kind: 'settings',
      wpSlug: 'options',
      graphqlType: settings.typeName,
      graphqlField: settings.queryFieldName
    };
  }

  return {
    meta: {
      siteSpecId: specId,
      siteSpecVersion: specVersion,
      specHash,
      adapterVersion: '1.0.0',
      generatedAt: new Date().toISOString()
    },
    entities,
    taxonomies,
    fieldGroups,
    relationships,
    settings,
    symbols
  };
}

export function renderWPGraphQLBundle(
  model: GraphQLSchemaModel,
  options?: WPGraphQLAdapterOptions
): WPGraphQLArtifactBundle {
  const format = options?.format ?? 'both';
  const files: RenderedFile[] = [];

  if (format === 'php' || format === 'both') {
    files.push({
      path: 'inc/wpgraphql-schema.php',
      content: renderSchemaHooksPhp(model, options)
    });
  }

  if (format === 'json' || format === 'both') {
    files.push({
      path: 'manifest.json',
      content: renderManifestJson(model)
    });
  }

  return {
    success: true,
    model,
    files,
    warnings: []
  };
}

export function compileWPGraphQLAdapter(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): WPGraphQLArtifactBundle {
  const validation = validateWPGraphQLMapping(spec, options);
  if (!validation.valid) {
    const details = validation.errors.map(e => `[${e.path}] ${e.message}`).join('\n');
    throw new Error(`WPGraphQL Adapter pre-flight validation failed:\n${details}`);
  }

  const model = compileGraphQLModel(spec, options);
  const bundle = renderWPGraphQLBundle(model, options);
  bundle.warnings.push(...validation.warnings);
  return bundle;
}
