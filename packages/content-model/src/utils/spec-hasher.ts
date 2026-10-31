import { createHash } from 'node:crypto';
import type { ContentModelBlueprint } from '@sitespec/content-blueprint';

export function computeSpecHash(blueprint: ContentModelBlueprint): string {
  // Hash blueprint content excluding mutable transient review history & spec_hash itself
  const normalized = {
    blueprint_version: blueprint.blueprint_version,
    site_id: blueprint.metadata.site_id,
    business_profile_id: blueprint.metadata.business_profile_id,
    architecture_blueprint_id: blueprint.metadata.architecture_blueprint_id,
    entities: blueprint.entities,
    relationships: blueprint.relationships,
    taxonomies: blueprint.taxonomies,
    global_settings: blueprint.global_settings,
    reusable_content: blueprint.reusable_content,
  };

  return createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
}

