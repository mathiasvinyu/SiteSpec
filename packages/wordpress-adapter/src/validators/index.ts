import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type { ValidationResult, ValidationIssue, WordPressAdapterOptions } from '../types.js';
import {
  CPT_MAX_KEY_LENGTH,
  TAXONOMY_MAX_KEY_LENGTH,
  isValidWordPressKey,
  isReservedPostType,
  isReservedTaxonomy
} from './slug-rules.js';
import { toSnakeCase } from '../utils/formatting.js';

export function validateWordPressMapping(
  spec: SiteSpec,
  options?: WordPressAdapterOptions
): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const entityKeys = new Set<string>();

  const entities = spec.contentModel?.contentTypes ?? (spec.contentModel as any)?.entities ?? [];
  for (const entity of entities) {
    const rawKey = toSnakeCase(entity.name || entity.id);
    const key = options?.prefix ? `${options.prefix}_${rawKey}` : rawKey;

    if (key.length > CPT_MAX_KEY_LENGTH) {
      errors.push({
        path: `contentModel.contentTypes[id='${entity.id}']`,
        message: `Resolved WordPress CPT key '${key}' exceeds maximum length of ${CPT_MAX_KEY_LENGTH} characters.`,
        severity: 'error'
      });
    }

    if (!isValidWordPressKey(key)) {
      errors.push({
        path: `contentModel.contentTypes[id='${entity.id}']`,
        message: `Resolved WordPress CPT key '${key}' contains invalid characters. Must be lowercase alphanumeric and underscores.`,
        severity: 'error'
      });
    }

    if (isReservedPostType(key)) {
      if (!options?.prefix) {
        errors.push({
          path: `contentModel.contentTypes[id='${entity.id}']`,
          message: `CPT key '${key}' is a reserved WordPress post type. Provide an options.prefix or rename the entity.`,
          severity: 'error'
        });
      } else {
        warnings.push({
          path: `contentModel.contentTypes[id='${entity.id}']`,
          message: `CPT key '${rawKey}' matched a reserved post type, but is prefixed to '${key}'.`,
          severity: 'warning'
        });
      }
    }

    entityKeys.add(entity.id);
    entityKeys.add(rawKey);
  }

  const taxonomies = spec.contentModel?.taxonomies ?? [];
  for (const taxonomy of taxonomies) {
    const rawKey = toSnakeCase(taxonomy.name || taxonomy.id);
    const key = options?.prefix ? `${options.prefix}_${rawKey}` : rawKey;

    if (key !== 'category' && key !== 'post_tag') {
      if (key.length > TAXONOMY_MAX_KEY_LENGTH) {
        errors.push({
          path: `contentModel.taxonomies[id='${taxonomy.id}']`,
          message: `Resolved WordPress taxonomy key '${key}' exceeds maximum length of ${TAXONOMY_MAX_KEY_LENGTH} characters.`,
          severity: 'error'
        });
      }

      if (!isValidWordPressKey(key)) {
        errors.push({
          path: `contentModel.taxonomies[id='${taxonomy.id}']`,
          message: `Resolved WordPress taxonomy key '${key}' contains invalid characters.`,
          severity: 'error'
        });
      }

      if (isReservedTaxonomy(key)) {
        errors.push({
          path: `contentModel.taxonomies[id='${taxonomy.id}']`,
          message: `Taxonomy key '${key}' is a reserved WordPress taxonomy.`,
          severity: 'error'
        });
      }
    }

    // Verify entity references
    const appliesTo = (taxonomy as any).appliesTo ?? (taxonomy as any).entities ?? [];
    for (const entityRef of appliesTo) {
      if (!entityKeys.has(entityRef)) {
        errors.push({
          path: `contentModel.taxonomies[id='${taxonomy.id}'].appliesTo`,
          message: `Taxonomy '${taxonomy.id}' references unknown entity '${entityRef}'.`,
          severity: 'error'
        });
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}
