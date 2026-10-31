import type { ContentEntity, ContentTaxonomy } from '@sitespec/content-blueprint';

export class TaxonomyInjector {
  public injectTaxonomyFields(entities: ContentEntity[], taxonomies: ContentTaxonomy[]): ContentEntity[] {
    const entityMap = new Map<string, ContentEntity>(entities.map((e) => [e.name, { ...e, fields: [...e.fields] }]));

    for (const tax of taxonomies) {
      for (const entName of tax.associated_entities) {
        const ent = entityMap.get(entName);
        if (ent && !ent.fields.some((f) => f.target_taxonomy === tax.name)) {
          ent.fields.push({
            key: tax.name,
            label: tax.display_name,
            field_type: 'taxonomy_reference',
            target_taxonomy: tax.name,
            is_required: false,
          });
        }
      }
    }

    return Array.from(entityMap.values());
  }
}

