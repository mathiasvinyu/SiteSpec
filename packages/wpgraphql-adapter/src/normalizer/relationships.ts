import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type { GraphQLRelationshipExposure } from '../types/ir.js';
import type { WPGraphQLAdapterOptions } from '../types/options.js';
import { toPascalCase, toCamelCase, toSnakeCase } from '../utils/naming.js';
import { isReservedTypeName } from '../validators/reserved-words.js';

export function normalizeRelationships(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): GraphQLRelationshipExposure[] {
  const entities = (spec as any).entities || (spec as any).content?.entities || {};
  const entityList = Array.isArray(entities) ? entities : Object.values(entities);
  const prefix = options?.typePrefix ?? '';

  const results: GraphQLRelationshipExposure[] = [];

  for (const entity of entityList as any[]) {
    const rawKey = entity.slug || entity.id || entity.name;
    if (!rawKey) continue;

    const sourcePostType = options?.wpManifest?.cpts?.find(c => c.name === rawKey || c.slug === rawKey)?.slug
      ?? toSnakeCase(rawKey);

    let baseSourceType = toPascalCase(rawKey);
    if (!prefix && isReservedTypeName(baseSourceType)) {
      baseSourceType = `Site${baseSourceType}`;
    }
    const sourceType = prefix ? `${prefix}${baseSourceType}` : baseSourceType;

    const fields = entity.fields || entity.acf?.fields || [];
    for (const field of fields) {
      if (field.type !== 'relationship' && !field.targetEntity && !field.target) continue;

      const rawFieldName = field.name || field.id || field.slug;
      const fieldName = toCamelCase(rawFieldName);
      const targetEntity = field.target || field.targetEntity || '';
      if (!targetEntity) continue;

      let baseTargetType = toPascalCase(targetEntity);
      if (!prefix && isReservedTypeName(baseTargetType)) {
        baseTargetType = `Site${baseTargetType}`;
      }
      const targetType = prefix ? `${prefix}${baseTargetType}` : baseTargetType;

      const cardinality = field.cardinality === 'one-to-one'
        ? 'one-to-one'
        : (field.cardinality === 'many-to-many' ? 'many-to-many' : 'one-to-many');

      results.push({
        sourceEntity: rawKey,
        sourcePostType,
        sourceType,
        fieldName,
        targetEntity,
        targetType,
        cardinality,
        storageType: 'acf_relationship',
        storageKey: rawFieldName
      });
    }
  }

  return results;
}

