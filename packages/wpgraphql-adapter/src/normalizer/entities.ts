import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type { GraphQLEntityExposure } from '../types/ir.js';
import type { WPGraphQLAdapterOptions } from '../types/options.js';
import { toPascalCase, toCamelCase, toSnakeCase, pluralize } from '../utils/naming.js';
import { isReservedTypeName } from '../validators/reserved-words.js';

export function normalizeEntities(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): GraphQLEntityExposure[] {
  const entities = (spec as any).entities || (spec as any).content?.entities || {};
  const entityList = Array.isArray(entities) ? entities : Object.values(entities);
  const prefix = options?.typePrefix ?? '';

  const results: GraphQLEntityExposure[] = [];

  for (const entity of entityList as any[]) {
    const rawKey = entity.slug || entity.id || entity.name;
    if (!rawKey) continue;

    const postType = options?.wpManifest?.cpts?.find(c => c.name === rawKey || c.slug === rawKey)?.slug
      ?? toSnakeCase(rawKey);

    let baseSingle = toPascalCase(rawKey);
    if (!prefix && isReservedTypeName(baseSingle)) {
      baseSingle = `Site${baseSingle}`;
    }

    const graphqlSingleName = prefix ? `${prefix}${baseSingle}` : baseSingle;
    const graphqlPluralName = pluralize(graphqlSingleName);

    const rootQuerySingle = toCamelCase(graphqlSingleName);
    const rootQueryPlural = toCamelCase(graphqlPluralName);

    results.push({
      entityKey: rawKey,
      postType,
      graphqlSingleName,
      graphqlPluralName,
      description: entity.description,
      hierarchical: Boolean(entity.hierarchical),
      rootQuerySingle,
      rootQueryPlural
    });
  }

  return results;
}

