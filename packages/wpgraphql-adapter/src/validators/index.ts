import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type { WPGraphQLAdapterOptions, ValidationResult, ValidationError } from '../types/options.js';
import { toPascalCase } from '../utils/naming.js';
import { isReservedTypeName } from './reserved-words.js';

export * from './reserved-words.js';

export function validateWPGraphQLMapping(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];
  const prefix = options?.typePrefix ?? '';

  const entities = (spec as any).entities || (spec as any).content?.entities || {};
  const entityList = Array.isArray(entities) ? entities : Object.values(entities);

  const registeredTypes = new Set<string>();

  for (const entity of entityList as any[]) {
    const key = entity.slug || entity.id || entity.name;
    if (!key) continue;

    const baseTypeName = toPascalCase(key);
    const candidateTypeName = prefix ? `${prefix}${baseTypeName}` : baseTypeName;

    if (!prefix && isReservedTypeName(baseTypeName)) {
      warnings.push(
        `Entity '${key}' produces reserved GraphQL type '${baseTypeName}'. It will be aliased automatically or consider providing typePrefix.`
      );
    }

    if (registeredTypes.has(candidateTypeName)) {
      errors.push({
        path: `entities.${key}`,
        message: `GraphQL type collision: '${candidateTypeName}' is registered multiple times.`,
        code: 'TYPE_COLLISION'
      });
    } else {
      registeredTypes.add(candidateTypeName);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

