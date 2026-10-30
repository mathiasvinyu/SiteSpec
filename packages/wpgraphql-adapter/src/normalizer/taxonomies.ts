import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type { GraphQLTaxonomyExposure } from '../types/ir.js';
import type { WPGraphQLAdapterOptions } from '../types/options.js';
import { toPascalCase, toSnakeCase, pluralize } from '../utils/naming.js';
import { isReservedTypeName } from '../validators/reserved-words.js';

export function normalizeTaxonomies(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): GraphQLTaxonomyExposure[] {
  const taxonomies = (spec as any).taxonomies || (spec as any).content?.taxonomies || {};
  const taxList = Array.isArray(taxonomies) ? taxonomies : Object.values(taxonomies);
  const prefix = options?.typePrefix ?? '';

  const results: GraphQLTaxonomyExposure[] = [];

  for (const tax of taxList as any[]) {
    const rawKey = tax.slug || tax.id || tax.name;
    if (!rawKey) continue;

    const taxonomySlug = options?.wpManifest?.taxonomies?.find(t => t.name === rawKey || t.slug === rawKey)?.slug
      ?? toSnakeCase(rawKey);

    let baseSingle = toPascalCase(rawKey);
    if (!prefix && isReservedTypeName(baseSingle)) {
      baseSingle = `Site${baseSingle}`;
    }

    const graphqlSingleName = prefix ? `${prefix}${baseSingle}` : baseSingle;
    const graphqlPluralName = pluralize(graphqlSingleName);

    const connectedPostTypes = (tax.entities || []).map((e: string) =>
      options?.wpManifest?.cpts?.find(c => c.name === e || c.slug === e)?.slug ?? toSnakeCase(e)
    );

    results.push({
      taxonomyKey: rawKey,
      taxonomySlug,
      connectedPostTypes,
      graphqlSingleName,
      graphqlPluralName,
      hierarchical: Boolean(tax.hierarchical)
    });
  }

  return results;
}

