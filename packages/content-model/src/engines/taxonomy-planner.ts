import type { ContentEntity, ContentTaxonomy } from '@sitespec/content-blueprint';
import { StandardTaxonomyRules } from './taxonomy-heuristics.js';

export class TaxonomyPlanner {
  public planTaxonomies(entities: ContentEntity[]): ContentTaxonomy[] {
    const entityNames = new Set(entities.map((e) => e.name));
    const taxonomies: ContentTaxonomy[] = [];

    for (const rule of StandardTaxonomyRules) {
      if (entityNames.has(rule.associatedEntity)) {
        taxonomies.push({
          name: rule.name,
          display_name: rule.displayName,
          plural_name: rule.pluralName,
          taxonomy_type: rule.type,
          associated_entities: [rule.associatedEntity],
          predefined_terms: rule.defaultTerms.map((t) => ({
            name: t.name,
            slug: t.slug,
          })),
          allow_user_terms: true,
        });
      }
    }

    return taxonomies;
  }
}

