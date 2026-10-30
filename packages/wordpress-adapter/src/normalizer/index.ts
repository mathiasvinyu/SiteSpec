import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type { WordPressModelDefinition, WordPressAdapterOptions, WordPressManifest } from '../types.js';
import { normalizeCPTs } from './post-types.js';
import { normalizeTaxonomies } from './taxonomies.js';
import { normalizeNavigation } from './navigation.js';
import { normalizeSettings } from './settings.js';
import { normalizeRelationships } from './relationships.js';
import { createProvenanceMetadata } from '../utils/provenance.js';

export function compileWordPressModel(
  spec: SiteSpec,
  options?: WordPressAdapterOptions
): WordPressModelDefinition {
  const specId = (spec as any).id || (spec.metadata as any)?.title || spec.site?.name || 'sitespec-project';
  const specVersion = spec.specVersion || (spec as any).version || '1.0.0';
  const provenance = createProvenanceMetadata(specId, specVersion, spec);

  // 1. Normalize CPTs from contentModel.contentTypes or fallback to contentModel.entities
  const contentTypes = spec.contentModel?.contentTypes ?? (spec.contentModel as any)?.entities ?? [];
  const postTypes = normalizeCPTs(contentTypes, options);

  // Symbol lookup map: Entity ID -> WordPress CPT key
  const cptMap = new Map<string, string>();
  const cptsManifest: Record<string, string> = {};
  for (const cpt of postTypes) {
    cptMap.set(cpt.sourceEntityId, cpt.key);
    cptsManifest[cpt.key] = cpt.sourceEntityId;
  }

  // 2. Normalize Taxonomies
  const rawTaxonomies = spec.contentModel?.taxonomies ?? [];
  const taxonomies = normalizeTaxonomies(rawTaxonomies, cptMap, options);
  const taxonomiesManifest: Record<string, string> = {};
  for (const tax of taxonomies) {
    taxonomiesManifest[tax.key] = tax.sourceTaxonomyId;
  }

  // 3. Normalize Navigation
  const navigation = normalizeNavigation(spec.navigation ?? {}, options);

  // 4. Normalize Settings (combines site and business metadata)
  const settingsInput = {
    ...spec.site,
    business: spec.business,
    socialLinks: (spec.site as any)?.socialLinks || (spec.business as any)?.socialLinks
  };
  const settings = normalizeSettings(settingsInput, options);

  // 5. Normalize Relationships
  const rawRelationships = spec.contentModel?.relationships ?? [];
  const relationships = normalizeRelationships(contentTypes, rawTaxonomies, cptMap, options);

  // 6. Build Manifest
  const manifest: WordPressManifest = {
    adapterVersion: provenance.generatorVersion,
    specId,
    specHash: provenance.specHash,
    cpts: cptsManifest,
    taxonomies: taxonomiesManifest,
    menuLocations: navigation.locations.map(l => l.key),
    settingsKeys: settings.settings.map(s => s.name),
    metaKeys: relationships.filter(r => r.metaKey).map(r => r.metaKey!)
  };

  return {
    provenance,
    postTypes,
    taxonomies,
    navigation,
    settings,
    relationships,
    manifest
  };
}
