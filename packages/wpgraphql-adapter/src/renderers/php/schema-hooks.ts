import type { GraphQLSchemaModel } from '../../types/ir.js';
import type { WPGraphQLAdapterOptions } from '../../types/options.js';
import { generatePhpProvenanceHeader } from '../../utils/provenance.js';
import { renderPostTypeExposureHooks } from './post-types.js';
import { renderTaxonomyExposureHooks } from './taxonomies.js';
import { renderFieldExposureHooks } from './fields.js';
import { renderRelationshipHooks } from './relationships.js';
import { renderSettingsHooks } from './settings.js';

export function renderSchemaHooksPhp(
  model: GraphQLSchemaModel,
  options?: WPGraphQLAdapterOptions
): string {
  const parts: string[] = [];

  if (options?.provenanceHeaders !== false) {
    parts.push(
      generatePhpProvenanceHeader({
        siteSpecId: model.meta.siteSpecId,
        specHash: model.meta.specHash,
        adapterVersion: model.meta.adapterVersion,
        timestamp: model.meta.generatedAt
      })
    );
  } else {
    parts.push('<?php\ndefined(\'ABSPATH\') || exit;\n');
  }

  // CPT exposures
  const cptHooks = renderPostTypeExposureHooks(model.entities);
  if (cptHooks) {
    parts.push(cptHooks);
  }

  // Taxonomy exposures
  const taxHooks = renderTaxonomyExposureHooks(model.taxonomies);
  if (taxHooks) {
    parts.push(taxHooks);
  }

  // Field exposures
  const fieldHooks = renderFieldExposureHooks(model.fieldGroups);
  if (fieldHooks) {
    parts.push(fieldHooks);
  }

  // Relationship exposures
  const relHooks = renderRelationshipHooks(model.relationships);
  if (relHooks) {
    parts.push(relHooks);
  }

  // Global settings exposures
  const settingsHooks = renderSettingsHooks(model.settings);
  if (settingsHooks) {
    parts.push(settingsHooks);
  }

  return parts.join('\n\n');
}
